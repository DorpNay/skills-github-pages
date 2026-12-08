#!/usr/bin/env python3
"""Install a pinned Ollama registry package into an explicit Ollama models directory."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import stat
import sys
import tempfile
from pathlib import Path, PurePosixPath
from typing import Any

REPO_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_REGISTRY_MANIFEST = REPO_ROOT / "models" / "manifest-ollama-registry.json"
MAX_PACKAGE_METADATA_BYTES = 256 * 1024
MAX_REGISTRY_MANIFEST_BYTES = 2 * 1024 * 1024


class InstallError(RuntimeError):
    pass


def sha256_file(path: Path) -> tuple[str, int]:
    digest, size = hashlib.sha256(), 0
    with path.open("rb") as stream:
        while chunk := stream.read(1024 * 1024):
            size += len(chunk)
            digest.update(chunk)
    return digest.hexdigest(), size


def ensure_real_directory(path: Path, *, create: bool) -> Path:
    """Walk an absolute path without following symlinks; optionally create missing directories."""
    target = Path(os.path.abspath(os.fspath(path)))
    current = Path(target.anchor)
    for part in target.parts[1:]:
        current = current / part
        try:
            info = current.lstat()
        except FileNotFoundError:
            if not create:
                raise InstallError("required directory does not exist: " + str(current))
            try:
                current.mkdir(mode=0o750)
            except FileExistsError:
                pass
            try:
                info = current.lstat()
            except OSError as exc:
                raise InstallError("cannot inspect directory: " + str(current)) from exc
        except OSError as exc:
            raise InstallError("cannot inspect directory: " + str(current)) from exc
        if stat.S_ISLNK(info.st_mode):
            raise InstallError("directory path contains a symlink: " + str(current))
        if not stat.S_ISDIR(info.st_mode):
            raise InstallError("directory path component is not a directory: " + str(current))
    return target


def safe_relative(root: Path, relative: str) -> Path:
    if not isinstance(relative, str) or not relative or "\\" in relative:
        raise InstallError("unsafe package-relative path")
    raw_parts = relative.split("/")
    if any(part in {"", ".", ".."} for part in raw_parts):
        raise InstallError("unsafe package-relative path")
    path = PurePosixPath(relative)
    if path.is_absolute() or not path.parts:
        raise InstallError("unsafe package-relative path")
    candidate = root
    for part in path.parts:
        candidate = candidate / part
        try:
            if stat.S_ISLNK(candidate.lstat().st_mode):
                raise InstallError("package path contains a symlink: " + relative)
        except FileNotFoundError as exc:
            raise InstallError("package file is missing: " + relative) from exc
    if not candidate.is_file():
        raise InstallError("package file is missing or not a regular file: " + relative)
    resolved = candidate.resolve(strict=True)
    if root not in resolved.parents:
        raise InstallError("package file escapes package directory")
    return resolved


def read_bounded_json(path: Path, maximum_bytes: int, label: str) -> dict[str, Any]:
    if path.is_symlink() or not path.is_file():
        raise InstallError(label + " must be a regular non-symlink file")
    if path.stat().st_size > maximum_bytes:
        raise InstallError(label + " exceeds the size limit")
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, json.JSONDecodeError) as exc:
        raise InstallError(label + " is not valid UTF-8 JSON") from exc
    if not isinstance(value, dict):
        raise InstallError(label + " must contain a JSON object")
    return value


def load_pinned_registry_entry(registry_manifest_path: Path, model_id: str) -> dict[str, Any]:
    manifest_path = Path(os.path.abspath(os.fspath(registry_manifest_path)))
    ensure_real_directory(manifest_path.parent, create=False)
    local_manifest = read_bounded_json(manifest_path, MAX_REGISTRY_MANIFEST_BYTES, "local registry manifest")
    if local_manifest.get("schema_version") != 1 or not isinstance(local_manifest.get("models"), list):
        raise InstallError("unsupported local registry manifest")
    matches = [item for item in local_manifest["models"] if isinstance(item, dict) and item.get("id") == model_id]
    if len(matches) != 1:
        raise InstallError("model ID is missing or duplicated in the pinned registry manifest")
    entry = matches[0]
    expected = entry.get("manifest_sha256")
    if not isinstance(expected, str) or not re.fullmatch(r"[0-9a-f]{64}", expected):
        raise InstallError("model has no immutable registry manifest SHA-256 pin")
    return entry


def validate_registry_manifest(
    metadata: dict[str, Any], manifest: dict[str, Any], manifest_hash: str, pinned: dict[str, Any]
) -> None:
    if metadata.get("registry_manifest_digest") != "sha256:" + manifest_hash or pinned.get("manifest_sha256") != manifest_hash:
        raise InstallError("registry manifest SHA-256 does not match the pinned model manifest")
    for key in ("namespace", "model", "tag"):
        if metadata.get(key) != pinned.get(key):
            raise InstallError("package " + key + " does not match the pinned model manifest")
    if manifest.get("schemaVersion") != 2:
        raise InstallError("unsupported Ollama registry manifest")

    config = manifest.get("config")
    expected_config = pinned.get("config")
    if not isinstance(config, dict) or not isinstance(expected_config, dict):
        raise InstallError("registry config descriptor is missing")
    if (
        config.get("mediaType") != expected_config.get("media_type")
        or config.get("digest") != expected_config.get("digest")
        or config.get("size") != expected_config.get("size_bytes")
    ):
        raise InstallError("registry config descriptor differs from the pinned model manifest")

    layers = manifest.get("layers")
    expected_layers = pinned.get("layers")
    if not isinstance(layers, list) or not layers or not isinstance(expected_layers, list):
        raise InstallError("registry layer descriptors are missing")

    def descriptor_key(item: dict[str, Any]) -> tuple[str, str, int]:
        media_type = item.get("mediaType", item.get("media_type"))
        digest = item.get("digest")
        size = item.get("size", item.get("size_bytes"))
        if not isinstance(media_type, str) or not isinstance(digest, str) or type(size) is not int or size < 0:
            raise InstallError("invalid registry layer descriptor")
        return media_type, digest, size

    actual = [descriptor_key(item) for item in layers if isinstance(item, dict)]
    expected = [descriptor_key(item) for item in expected_layers if isinstance(item, dict)]
    if len(actual) != len(layers) or len(expected) != len(expected_layers) or sorted(actual) != sorted(expected):
        raise InstallError("registry layer descriptors differ from the pinned model manifest")


def copy_blob(source: Path, target: Path, expected_digest: str, expected_size: int) -> None:
    if not isinstance(expected_digest, str) or not re.fullmatch(r"sha256:[0-9a-f]{64}", expected_digest):
        raise InstallError("invalid SHA-256 blob digest")
    if type(expected_size) is not int or expected_size < 0:
        raise InstallError("invalid expected blob size")
    expected_hash = expected_digest.split(":", 1)[1]
    actual_hash, actual_size = sha256_file(source)
    if actual_hash != expected_hash or actual_size != expected_size:
        raise InstallError("source blob failed SHA-256 or size verification: " + source.name)

    target_parent = ensure_real_directory(target.parent, create=True)
    target = target_parent / target.name
    if target.is_symlink():
        raise InstallError("existing Ollama blob path is a symlink: " + target.name)
    if target.exists():
        if not target.is_file():
            raise InstallError("existing Ollama blob path is not a file: " + target.name)
        existing_hash, existing_size = sha256_file(target)
        if existing_hash != expected_hash or existing_size != expected_size:
            raise InstallError("existing Ollama blob conflicts with expected digest: " + target.name)
        return
    fd, temp_name = tempfile.mkstemp(prefix=".alandi-ollama-", dir=target_parent)
    os.close(fd)
    temp = Path(temp_name)
    try:
        shutil.copyfile(source, temp)
        copied_hash, copied_size = sha256_file(temp)
        if copied_hash != expected_hash or copied_size != expected_size:
            raise InstallError("copied Ollama blob failed verification")
        os.chmod(temp, 0o640)
        os.replace(temp, target)
    finally:
        temp.unlink(missing_ok=True)


def install(package_dir: Path, models_dir: Path, registry_manifest_path: Path = DEFAULT_REGISTRY_MANIFEST) -> str:
    package_root = ensure_real_directory(package_dir, create=False)
    models_root = ensure_real_directory(models_dir, create=True)
    metadata_path = safe_relative(package_root, "metadata/package-metadata.json")
    metadata = read_bounded_json(metadata_path, MAX_PACKAGE_METADATA_BYTES, "package metadata")
    if metadata.get("schema_version") != 1:
        raise InstallError("unsupported package metadata schema")
    model_id = metadata.get("id")
    if not isinstance(model_id, str) or not model_id:
        raise InstallError("package model ID is missing")
    pinned = load_pinned_registry_entry(registry_manifest_path, model_id)

    files = metadata.get("files")
    if not isinstance(files, dict):
        raise InstallError("package file inventory is missing")
    raw_manifest_path = safe_relative(package_root, files.get("registry_manifest"))
    if raw_manifest_path.stat().st_size > MAX_REGISTRY_MANIFEST_BYTES:
        raise InstallError("raw registry manifest exceeds the size limit")
    raw_manifest = raw_manifest_path.read_bytes()
    manifest_hash = hashlib.sha256(raw_manifest).hexdigest()
    try:
        manifest = json.loads(raw_manifest)
    except (UnicodeError, json.JSONDecodeError) as exc:
        raise InstallError("raw registry manifest is not valid UTF-8 JSON") from exc
    if not isinstance(manifest, dict):
        raise InstallError("raw registry manifest must contain a JSON object")
    validate_registry_manifest(metadata, manifest, manifest_hash, pinned)

    namespace, model, tag = metadata["namespace"], metadata["model"], metadata["tag"]
    for value in (namespace, model, tag):
        if not isinstance(value, str) or not value or value in {".", ".."} or "/" in value or "\\" in value or ".." in value:
            raise InstallError("unsafe model namespace/name/tag")

    config = manifest["config"]
    layer_names = {
        "application/vnd.ollama.image.model": "model",
        "application/vnd.ollama.image.projector": "projector",
        "application/vnd.ollama.image.template": "template",
        "application/vnd.ollama.image.license": "license",
        "application/vnd.ollama.image.params": "params",
    }

    # Resolve and verify the complete package before writing any blob. The
    # manifest is the commit marker, so corrupt later layers must not leave a
    # partially installed set of otherwise valid blobs.
    blob_jobs: list[tuple[Path, Path, str, int]] = []
    config_path = safe_relative(package_root, files.get("config", ""))
    config_target = models_root / "blobs" / ("sha256-" + config["digest"].split(":", 1)[1])
    blob_jobs.append((config_path, config_target, config["digest"], config["size"]))
    seen_layer_names: set[str] = set()
    for descriptor in manifest["layers"]:
        layer_name = layer_names.get(descriptor["mediaType"])
        if not layer_name or layer_name not in files or layer_name in seen_layer_names:
            raise InstallError("unexpected, duplicate or missing Ollama layer media type")
        seen_layer_names.add(layer_name)
        source = safe_relative(package_root, files[layer_name])
        target = models_root / "blobs" / ("sha256-" + descriptor["digest"].split(":", 1)[1])
        blob_jobs.append((source, target, descriptor["digest"], descriptor["size"]))

    for source, _target, expected_digest, expected_size in blob_jobs:
        actual_hash, actual_size = sha256_file(source)
        if actual_hash != expected_digest.split(":", 1)[1] or actual_size != expected_size:
            raise InstallError("source blob failed SHA-256 or size verification: " + source.name)

    manifest_parent = ensure_real_directory(
        models_root / "manifests" / "registry.ollama.ai" / namespace / model, create=True
    )
    manifest_target = manifest_parent / tag
    if manifest_target.is_symlink():
        raise InstallError("existing Ollama manifest path is a symlink")
    publish_manifest = not manifest_target.exists()
    if not publish_manifest:
        if not manifest_target.is_file():
            raise InstallError("existing Ollama manifest path is not a file")
        if manifest_target.stat().st_size != len(raw_manifest):
            raise InstallError("existing Ollama tag points to a different manifest; refusing to overwrite")
        existing_hash, existing_size = sha256_file(manifest_target)
        if existing_hash != manifest_hash or existing_size != len(raw_manifest):
            raise InstallError("existing Ollama tag points to a different manifest; refusing to overwrite")

    # Validate every existing destination blob before publishing any missing
    # one, avoiding a half-install caused by a later conflicting digest path.
    for _source, target, expected_digest, expected_size in blob_jobs:
        target_parent = ensure_real_directory(target.parent, create=True)
        target = target_parent / target.name
        if target.is_symlink():
            raise InstallError("existing Ollama blob path is a symlink: " + target.name)
        if target.exists():
            if not target.is_file():
                raise InstallError("existing Ollama blob path is not a file: " + target.name)
            existing_hash, existing_size = sha256_file(target)
            if existing_hash != expected_digest.split(":", 1)[1] or existing_size != expected_size:
                raise InstallError("existing Ollama blob conflicts with expected digest: " + target.name)

    for source, target, expected_digest, expected_size in blob_jobs:
        copy_blob(source, target, expected_digest, expected_size)

    if publish_manifest:
        fd, temp_name = tempfile.mkstemp(prefix=".alandi-manifest-", dir=manifest_parent)
        os.close(fd)
        temp = Path(temp_name)
        try:
            temp.write_bytes(raw_manifest)
            os.chmod(temp, 0o640)
            os.replace(temp, manifest_target)
        finally:
            temp.unlink(missing_ok=True)
    return model + ":" + tag


def verify_installed(
    models_dir: Path, registry_manifest_path: Path, model_id: str
) -> dict[str, Any]:
    """Verify a previously installed pinned Ollama manifest and every referenced blob."""
    models_root = ensure_real_directory(models_dir, create=False)
    pinned = load_pinned_registry_entry(registry_manifest_path, model_id)
    namespace, model, tag = pinned.get("namespace"), pinned.get("model"), pinned.get("tag")
    for value in (namespace, model, tag):
        if not isinstance(value, str) or not value or value in {".", ".."} or "/" in value or "\\" in value or ".." in value:
            raise InstallError("unsafe model namespace/name/tag")

    manifest_parent = ensure_real_directory(
        models_root / "manifests" / "registry.ollama.ai" / namespace / model, create=False
    )
    manifest_path = manifest_parent / tag
    if manifest_path.is_symlink() or not manifest_path.is_file():
        raise InstallError("installed Ollama manifest is missing or is not a regular file")
    if manifest_path.stat().st_size > MAX_REGISTRY_MANIFEST_BYTES:
        raise InstallError("installed Ollama manifest exceeds the size limit")
    try:
        raw_manifest = manifest_path.read_bytes()
        if len(raw_manifest) > MAX_REGISTRY_MANIFEST_BYTES:
            raise InstallError("installed Ollama manifest exceeds the size limit")
        manifest = json.loads(raw_manifest)
    except (OSError, UnicodeError, json.JSONDecodeError) as exc:
        raise InstallError("installed Ollama manifest is not valid UTF-8 JSON") from exc
    if not isinstance(manifest, dict):
        raise InstallError("installed Ollama manifest must contain a JSON object")
    manifest_hash = hashlib.sha256(raw_manifest).hexdigest()
    metadata = {
        "id": model_id,
        "namespace": namespace,
        "model": model,
        "tag": tag,
        "registry_manifest_digest": "sha256:" + manifest_hash,
    }
    validate_registry_manifest(metadata, manifest, manifest_hash, pinned)

    blobs_root = ensure_real_directory(models_root / "blobs", create=False)
    descriptors = [manifest["config"], *manifest["layers"]]
    verified: list[dict[str, Any]] = []
    total_bytes = 0
    for descriptor in descriptors:
        digest = descriptor.get("digest")
        size = descriptor.get("size")
        if not isinstance(digest, str) or not re.fullmatch(r"sha256:[0-9a-f]{64}", digest):
            raise InstallError("installed manifest contains an invalid blob digest")
        if type(size) is not int or size < 0:
            raise InstallError("installed manifest contains an invalid blob size")
        blob_path = safe_relative(blobs_root, "sha256-" + digest.split(":", 1)[1])
        actual_hash, actual_size = sha256_file(blob_path)
        if actual_hash != digest.split(":", 1)[1] or actual_size != size:
            raise InstallError("installed Ollama blob failed SHA-256 or size verification: " + blob_path.name)
        total_bytes += actual_size
        verified.append({"digest": digest, "size_bytes": actual_size})
    return {
        "status": "verified",
        "model_id": model_id,
        "model_tag": model + ":" + tag,
        "manifest_sha256": manifest_hash,
        "blob_count": len(verified),
        "total_blob_bytes": total_bytes,
        "blobs": verified,
        "runtime_started": False,
        "inference_run": False,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--package-dir", type=Path)
    parser.add_argument("--verify-installed-model-id",
                        help="verify an installed model against the immutable registry pin without modifying it")
    parser.add_argument("--models-dir", required=True, type=Path,
                        help="exact directory configured by Ollama's OLLAMA_MODELS")
    parser.add_argument("--registry-manifest", type=Path, default=DEFAULT_REGISTRY_MANIFEST,
                        help="local immutable model registry manifest used to verify the package")
    args = parser.parse_args(argv)
    try:
        if args.verify_installed_model_id:
            if args.package_dir is not None:
                raise InstallError("--package-dir cannot be combined with --verify-installed-model-id")
            result = verify_installed(args.models_dir, args.registry_manifest, args.verify_installed_model_id)
        else:
            if args.package_dir is None:
                parser.error("--package-dir is required unless --verify-installed-model-id is supplied")
            model_tag = install(args.package_dir, args.models_dir, args.registry_manifest)
            result = {
                "status": "installed",
                "model_tag": model_tag,
                "runtime_started": False,
                "inference_run": False,
            }
    except InstallError as exc:
        print("Install refused: " + str(exc), file=sys.stderr)
        return 2
    print(json.dumps(result, ensure_ascii=False, sort_keys=True))
    if result["status"] == "installed":
        print("Next: run the read-only --verify-installed-model-id check, then a separately approved smoke test.", file=sys.stderr)
    print("This script does not restart Ollama, change service ownership, or run model inference.", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
