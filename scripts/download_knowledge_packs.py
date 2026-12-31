#!/usr/bin/env python3
"""Download and verify explicit Kiwix ZIM knowledge packs outside the Git repository."""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import sys
import urllib.request
import xml.etree.ElementTree as ET  # nosec B405 -- DTD/entity declarations are rejected before parsing
from pathlib import Path
from typing import Any
from urllib.parse import urlsplit

from download_model_artifacts import (
    ArtifactRedirectHandler,
    download_url,
    hashes,
    required_free_bytes,
    resolve_cache_root,
    safe_relative_path,
)

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "models" / "offline-knowledge-packs.manifest.json"
DEFAULT_ROOT = Path(
    os.environ.get("ALANDI_KNOWLEDGE_CACHE", "~/.local/share/alandi/knowledge-packs")
).expanduser()
META4_MAX_BYTES = 8 * 1024 * 1024
META4_ALLOWED_HOSTS = {
    "download.kiwix.org",
    "lb.download.kiwix.org",
    "mirror.download.kiwix.org",
}
DATA_ALLOWED_HOSTS = META4_ALLOWED_HOSTS | {
    "dumps.wikimedia.org",
    "ftp.nluug.nl",
    "mirrors.dotsrc.org",
    "ftpmirror.your.org",
    "mirror-sites-ca.mblibrary.info",
}
REMOTE_PATHS = {"wikipedia", "stack_exchange", "wikisource", "books", "gutenberg"}


def load_manifest() -> dict[str, Any]:
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    if data.get("schema_version") != 1 or data.get("id") != "alandi-offline-knowledge-packs":
        raise ValueError("Unsupported offline knowledge pack manifest")
    archives = data.get("archives")
    if not isinstance(archives, list) or not archives:
        raise ValueError("Knowledge pack manifest has no archives")
    ids: set[str] = set()
    for item in archives:
        pack_id = item.get("id")
        if not isinstance(pack_id, str) or not re.fullmatch(r"[a-z0-9][a-z0-9-]{1,80}", pack_id):
            raise ValueError(f"Invalid knowledge pack ID: {pack_id!r}")
        if pack_id in ids:
            raise ValueError(f"Duplicate knowledge pack ID: {pack_id}")
        ids.add(pack_id)
        filename = item.get("filename")
        if not isinstance(filename, str) or safe_relative_path(filename).name != filename:
            raise ValueError(f"Unsafe archive filename for {pack_id}")
        if item.get("remote_path") not in REMOTE_PATHS:
            raise ValueError(f"Unsupported Kiwix source path for {pack_id}")
        if not isinstance(item.get("size_bytes"), int) or item["size_bytes"] <= 0:
            raise ValueError(f"Invalid size for {pack_id}")
        digest = item.get("sha256")
        if not isinstance(digest, str) or not re.fullmatch(r"[0-9a-f]{64}", digest):
            raise ValueError(f"Invalid SHA-256 for {pack_id}")
        meta = urlsplit(str(item.get("meta4_url", "")))
        if (
            meta.scheme != "https"
            or meta.hostname != "download.kiwix.org"
            or meta.username
            or meta.password
            or meta.port not in (None, 443)
            or not meta.path.endswith(".zim.meta4")
        ):
            raise ValueError(f"Unapproved META4 source for {pack_id}")
    return data


def pack_directory(root: Path, pack_id: str) -> Path:
    safe_relative_path(pack_id)
    root = root.resolve()
    directory = root / pack_id
    if directory.is_symlink():
        raise ValueError(f"Refusing symlinked pack directory: {directory}")
    directory.mkdir(mode=0o700, parents=True, exist_ok=True)
    resolved = directory.resolve()
    if not resolved.is_relative_to(root):
        raise ValueError(f"Pack directory escapes cache root: {directory}")
    return resolved


def archive_path(root: Path, item: dict[str, Any]) -> Path:
    directory = pack_directory(root, item["id"])
    name = item["filename"]
    if Path(name).name != name or name in {"", ".", ".."}:
        raise ValueError(f"Unsafe archive filename: {name!r}")
    target = directory / name
    if target.is_symlink() or (target.exists() and not target.is_file()):
        raise ValueError(f"Refusing non-regular archive target: {target}")
    return target


def fetch_meta4(item: dict[str, Any]) -> list[str]:
    request = urllib.request.Request(
        item["meta4_url"],
        headers={"User-Agent": "aLandi-knowledge-pack-fetcher/1.0", "Accept": "application/metalink4+xml, application/xml"},
    )
    opener = urllib.request.build_opener(ArtifactRedirectHandler(META4_ALLOWED_HOSTS))
    with opener.open(request, timeout=45) as response:
        final = urlsplit(response.geturl())
        if (
            final.scheme != "https"
            or final.hostname not in META4_ALLOWED_HOSTS
            or final.username
            or final.password
            or final.port not in (None, 443)
        ):
            raise ValueError(f"Unapproved Kiwix META4 redirect target: {response.geturl()!r}")
        body = response.read(META4_MAX_BYTES + 1)
    if len(body) > META4_MAX_BYTES:
        raise ValueError("Kiwix META4 document exceeds the 8 MiB metadata limit")
    if re.search(rb"<!\\s*(?:DOCTYPE|ENTITY)\\b", body, re.IGNORECASE):
        raise ValueError("Kiwix META4 must not contain DTD or entity declarations")
    try:
        document = ET.fromstring(body)  # nosec B314 -- DTD/entities are rejected above; input is size-bounded.
    except ET.ParseError as exc:
        raise ValueError(f"Invalid Kiwix META4 XML: {exc}") from exc

    def local_name(tag: str) -> str:
        return tag.rsplit("}", 1)[-1]

    file_node = next(
        (
            node for node in document.iter()
            if local_name(node.tag) == "file" and node.attrib.get("name") == item["filename"]
        ),
        None,
    )
    if file_node is None:
        raise ValueError(f"Kiwix META4 does not describe {item['filename']}")
    metadata: dict[str, str] = {}
    mirrors: list[str] = []
    for node in file_node.iter():
        tag = local_name(node.tag)
        value = (node.text or "").strip()
        if tag == "size":
            metadata["size_bytes"] = value
        elif tag == "hash" and node.attrib.get("type", "").lower() == "sha-256":
            metadata["sha256"] = value.lower()
        elif tag == "url" and value:
            mirrors.append(value)
    if metadata.get("size_bytes") != str(item["size_bytes"]):
        raise ValueError(
            f"Kiwix size drift for {item['id']}: manifest={item['size_bytes']} META4={metadata.get('size_bytes')}"
        )
    if metadata.get("sha256") != item["sha256"]:
        raise ValueError(f"Kiwix SHA-256 drift for {item['id']}; review and repin the new snapshot explicitly")
    return mirrors


def data_candidates(item: dict[str, Any], mirrors: list[str]) -> list[str]:
    filename = item["filename"]
    candidates = [f"https://download.kiwix.org/zim/{item['remote_path']}/{filename}"]
    for value in mirrors:
        parsed = urlsplit(value)
        if (
            parsed.scheme == "https"
            and parsed.hostname in DATA_ALLOWED_HOSTS
            and not parsed.username
            and not parsed.password
            and parsed.port in (None, 443)
            and parsed.path.endswith("/" + filename)
            and not parsed.query
            and not parsed.fragment
        ):
            candidates.append(value)
    return list(dict.fromkeys(candidates))


def verify_archive(target: Path, item: dict[str, Any]) -> tuple[bool, str]:
    if target.is_symlink() or not target.is_file():
        return False, "missing or non-regular file"
    size = target.stat().st_size
    if size != item["size_bytes"]:
        return False, f"size mismatch: expected {item['size_bytes']}, got {size}"
    sha256, _ = hashes(target, size)
    if sha256 != item["sha256"]:
        return False, f"SHA-256 mismatch: expected {item['sha256']}, got {sha256}"
    return True, f"verified size={size} sha256={sha256}"


def write_receipts(directory: Path, item: dict[str, Any]) -> None:
    from datetime import datetime, timezone

    receipt = {
        "schema_version": 1,
        "pack_id": item["id"],
        "publisher": item["publisher"],
        "format": item["format"],
        "filename": item["filename"],
        "snapshot_date": item["snapshot_date"],
        "languages": item["language_codes"],
        "size_bytes": item["size_bytes"],
        "sha256": item["sha256"],
        "meta4_url": item["meta4_url"],
        "catalog_url": item["source_catalog_url"],
        "content_license": item["content_license"],
        "required_runtime": item["required_runtime"],
        "downloaded_at_utc": datetime.now(timezone.utc).isoformat(),
        "archive_extracted": False,
    }
    for name, content in (
        ("SOURCE.json", json.dumps(receipt, ensure_ascii=False, indent=2) + "\n"),
        ("SHA256SUMS.local", f"{item['sha256']}  {item['filename']}\n"),
    ):
        path = directory / name
        temporary = directory / (name + ".partial")
        if path.is_symlink() or temporary.is_symlink():
            raise ValueError(f"Refusing symlinked receipt path: {path}")
        temporary.write_text(content, encoding="utf-8")
        temporary.replace(path)


def select_packs(manifest: dict[str, Any], pack_ids: list[str]) -> list[dict[str, Any]]:
    all_packs = {item["id"]: item for item in manifest["archives"]}
    if not pack_ids:
        raise ValueError("Select at least one archive with --pack; there are no default downloads")
    unknown = sorted(set(pack_ids) - set(all_packs))
    if unknown:
        raise ValueError(f"Unknown knowledge pack ID(s): {', '.join(unknown)}")
    return [all_packs[pack_id] for pack_id in dict.fromkeys(pack_ids)]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pack", action="append", default=[], help="Explicit archive ID; may be repeated")
    parser.add_argument("--root", type=Path, default=DEFAULT_ROOT, help="External cache directory, never inside the Git repository")
    parser.add_argument("--download", action="store_true", help="Actually download selected archives; without this flag the command is a dry-run")
    parser.add_argument("--verify-only", action="store_true", help="Verify selected local files without network access")
    parser.add_argument("--list", action="store_true", help="List all pinned archives and sizes")
    args = parser.parse_args()
    if args.download and args.verify_only:
        parser.error("--download and --verify-only are mutually exclusive")

    try:
        manifest = load_manifest()
        if args.list:
            for item in manifest["archives"]:
                print(f"{item['id']}\t{item['size_bytes']}\t{item['snapshot_date']}\t{','.join(item['language_codes'])}")
            return 0
        selected = select_packs(manifest, args.pack)
        cache_root = resolve_cache_root(args.root)
    except (OSError, json.JSONDecodeError, ValueError) as exc:
        parser.error(str(exc))

    total = sum(item["size_bytes"] for item in selected)
    print(
        f"Selected {len(selected)} pack(s); payload={total} bytes; "
        f"required free space including safety margin={required_free_bytes(total)} bytes; "
        f"external cache={cache_root}"
    )
    for item in selected:
        print(f"- {item['id']}: {item['filename']} ({item['size_bytes']} bytes, {item['snapshot_date']})")
    if not args.download and not args.verify_only:
        print("DRY RUN ONLY. Add --download to fetch these exact archives. No default packs are downloaded.")
        return 0

    cache_root.mkdir(parents=True, exist_ok=True)
    if args.download:
        free = shutil.disk_usage(cache_root).free
        required = required_free_bytes(total)
        if free < required:
            print(
                f"Insufficient free space: need {required} bytes including safety margin, have {free}. "
                "Choose a larger owner-controlled disk with --root.",
                file=sys.stderr,
            )
            return 2

    failures: list[str] = []
    for item in selected:
        try:
            target = archive_path(cache_root, item)
            if args.verify_only:
                ok, detail = verify_archive(target, item)
                print(f"{'OK' if ok else 'INVALID'} {item['id']}: {detail}")
                if ok:
                    write_receipts(target.parent, item)
                else:
                    failures.append(f"{item['id']}: {detail}")
                continue

            ok, detail = verify_archive(target, item)
            if not ok:
                mirrors = fetch_meta4(item)
                errors: list[str] = []
                for url in data_candidates(item, mirrors):
                    try:
                        print(f"Downloading {item['id']} from {urlsplit(url).hostname}")
                        download_url(
                            url,
                            target,
                            item["size_bytes"],
                            item["sha256"],
                            allowed_hosts=DATA_ALLOWED_HOSTS,
                        )
                        ok, detail = verify_archive(target, item)
                        if ok:
                            break
                        errors.append(detail)
                    except Exception as exc:
                        errors.append(f"{urlsplit(url).hostname}: {type(exc).__name__}: {exc}")
                if not ok:
                    raise RuntimeError("; ".join(errors) or "no approved Kiwix mirrors were available")
            write_receipts(target.parent, item)
            print(f"OK {item['id']}: {detail}")
        except Exception as exc:
            failure = f"{item['id']}: {type(exc).__name__}: {exc}"
            failures.append(failure)
            print(f"FAIL {failure}", file=sys.stderr)

    if failures:
        print("Knowledge pack operation incomplete:", file=sys.stderr)
        for failure in failures:
            print(f"- {failure}", file=sys.stderr)
        return 1
    print("All explicitly selected knowledge archives are verified. No extraction or runtime activation was performed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
