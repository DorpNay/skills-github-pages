#!/usr/bin/env python3
"""Download one revision-matched aLandi server source pack and Offline Core support set."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
from datetime import datetime, timezone
from pathlib import Path, PurePosixPath
from typing import Any

REPO_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_REPOSITORY = "DorpNay/skills-github-pages"
SHA_RE = re.compile(r"^[0-9a-f]{40}$")
SUPPORT_ARTIFACTS = (
    "alandi-offline-core-00-bootstrap-v1",
    "alandi-offline-core-01-runtime-and-speech-v1",
    "alandi-offline-core-02-helpers-and-server-runtime-v1",
)


class TransferSetError(RuntimeError):
    pass


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def run_command(args: list[str]) -> str:
    result = subprocess.run(args, cwd=REPO_ROOT, text=True, capture_output=True, check=False)
    if result.returncode:
        detail = (result.stderr or result.stdout).strip()
        raise TransferSetError(f"Command failed ({result.returncode}): {' '.join(args)}\n{detail}")
    return result.stdout


def successful_main_runs(repository: str, workflow: str) -> list[dict[str, Any]]:
    raw = run_command([
        "gh", "api",
        f"repos/{repository}/actions/workflows/{workflow}/runs?branch=main&status=completed&per_page=100",
    ])
    try:
        payload = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise TransferSetError(f"GitHub returned invalid JSON for {workflow}") from exc
    runs = payload.get("workflow_runs")
    if not isinstance(runs, list):
        raise TransferSetError(f"GitHub returned no workflow_runs for {workflow}")
    return [
        run for run in runs
        if (
            isinstance(run, dict)
            and run.get("head_branch") == "main"
            and run.get("conclusion") == "success"
            and isinstance(run.get("id"), int)
            and isinstance(run.get("head_sha"), str)
            and SHA_RE.fullmatch(run["head_sha"])
        )
    ]


def latest_common_successful_runs(repository: str) -> tuple[dict[str, Any], dict[str, Any]]:
    server_runs = successful_main_runs(repository, "server-release-pack.yml")
    support_runs = successful_main_runs(repository, "offline-core-pack.yml")
    support_by_sha: dict[str, dict[str, Any]] = {}
    for run in support_runs:
        support_by_sha.setdefault(run["head_sha"], run)
    for server_run in server_runs:
        support_run = support_by_sha.get(server_run["head_sha"])
        if support_run is not None:
            return server_run, support_run
    latest_server = server_runs[0]["head_sha"] if server_runs else "none"
    latest_support = support_runs[0]["head_sha"] if support_runs else "none"
    raise TransferSetError(
        "No common successful main SHA exists for Server Release Pack and Offline support-assets. "
        f"Latest successful SHAs: server={latest_server}, support={latest_support}. "
        "Wait for a matching pair or use --show-source-sha again after both complete."
    )

def verify_local_checkout(expected_sha: str) -> None:
    top = Path(run_command(["git", "rev-parse", "--show-toplevel"]).strip()).resolve()
    head = run_command(["git", "rev-parse", "HEAD"]).strip()
    status = run_command(["git", "status", "--porcelain", "--untracked-files=all"]).strip()
    if top != REPO_ROOT:
        raise TransferSetError("Run this script from the repository checkout, not a copied server-pack directory")
    if head != expected_sha:
        raise TransferSetError(
            f"Local checkout must be at the exact successful pack SHA {expected_sha}; found HEAD={head}. "
            "Fetch origin/main and check out that SHA before retrying."
        )
    if status:
        raise TransferSetError("Local checkout is not clean; preserve or commit changes before creating a transfer set")
    try:
        run_command(["git", "merge-base", "--is-ancestor", expected_sha, "refs/remotes/origin/main"])
    except TransferSetError as exc:
        raise TransferSetError("The matched pack SHA is not reachable from origin/main; fetch origin/main first") from exc


def verify_checksum_tree(root: Path) -> dict[str, Any]:
    if root.is_symlink() or not root.is_dir():
        raise TransferSetError(f"Artifact directory is missing or unsafe: {root}")
    checksum_file = root / "SHA256SUMS"
    if checksum_file.is_symlink() or not checksum_file.is_file():
        raise TransferSetError(f"SHA256SUMS is missing: {root}")
    expected: dict[str, str] = {}
    for line in checksum_file.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        parts = line.split("  ", 1)
        if len(parts) != 2 or not re.fullmatch(r"[0-9a-f]{64}", parts[0]):
            raise TransferSetError(f"Invalid checksum row in {checksum_file}: {line}")
        relative = PurePosixPath(parts[1])
        if relative.is_absolute() or ".." in relative.parts or not relative.parts or relative.as_posix() != parts[1]:
            raise TransferSetError(f"Unsafe checksum path: {parts[1]}")
        if relative.as_posix() in expected:
            raise TransferSetError(f"Duplicate checksum path: {parts[1]}")
        expected[relative.as_posix()] = parts[0]
    actual: set[str] = set()
    for path in root.rglob("*"):
        if path.is_symlink():
            raise TransferSetError(f"Symlink found in downloaded artifact: {path}")
        if path.is_file() and path != checksum_file:
            actual.add(path.relative_to(root).as_posix())
    if actual != set(expected):
        raise TransferSetError(
            f"Checksum inventory mismatch in {root}; missing={sorted(set(expected)-actual)}, "
            f"extra={sorted(actual-set(expected))}"
        )
    total_bytes = 0
    for relative, expected_sha in expected.items():
        path = root.joinpath(*PurePosixPath(relative).parts)
        digest = sha256_file(path)
        if digest != expected_sha:
            raise TransferSetError(f"SHA-256 mismatch: {path}")
        total_bytes += path.stat().st_size
    return {
        "directory": root.name,
        "file_count": len(expected),
        "payload_bytes": total_bytes,
        "sha256sums_sha256": sha256_file(checksum_file),
    }


def write_transfer_checksums(root: Path) -> None:
    lines = []
    for path in sorted(item for item in root.rglob("*") if item.is_file() and item != root / "SHA256SUMS"):
        relative = path.relative_to(root).as_posix()
        lines.append(f"{sha256_file(path)}  {relative}")
    (root / "SHA256SUMS").write_text("\n".join(lines) + "\n", encoding="utf-8")


def server_pack_source(archive_path: Path) -> dict[str, Any]:
    try:
        with tarfile.open(archive_path, "r:gz") as archive:
            source_members = [
                member for member in archive.getmembers()
                if member.name == "alandi-server-release/SOURCE.json"
            ]
            if len(source_members) != 1:
                raise TransferSetError("Server release archive must contain exactly one SOURCE.json")
            member = source_members[0]
            if not member.isfile():
                raise TransferSetError("Server release SOURCE.json must be a regular file")
            if member.size > 64 * 1024:
                raise TransferSetError("Server release SOURCE.json exceeds the 64 KiB metadata limit")
            stream = archive.extractfile(member)
            if stream is None:
                raise TransferSetError("Server pack SOURCE.json cannot be read")
            source = json.loads(stream.read(64 * 1024 + 1).decode("utf-8"))
    except (OSError, KeyError, UnicodeError, json.JSONDecodeError, tarfile.TarError) as exc:
        raise TransferSetError("Server release archive has no valid SOURCE.json") from exc
    if not isinstance(source, dict) or not isinstance(source.get("source_commit"), str):
        raise TransferSetError("Server release SOURCE.json is invalid")
    return source


def download_run_artifact(repository: str, run_id: int, artifact_name: str, destination: Path) -> None:
    destination.mkdir(parents=True, exist_ok=False)
    run_command([
        "gh", "run", "download", str(run_id),
        "--repo", repository,
        "--name", artifact_name,
        "--dir", str(destination),
    ])


def create_transfer_set(repository: str, destination: Path) -> dict[str, Any]:
    destination = destination.expanduser()
    if destination.is_symlink():
        raise TransferSetError(f"Destination already exists; refusing to overwrite: {destination}")
    destination = destination.resolve()
    if destination == REPO_ROOT or REPO_ROOT in destination.parents:
        raise TransferSetError("Transfer-set output must be outside the repository working tree")
    if destination.exists():
        raise TransferSetError(f"Destination already exists; refusing to overwrite: {destination}")

    server_run, support_run = latest_common_successful_runs(repository)
    server_sha = server_run["head_sha"]
    support_sha = support_run["head_sha"]
    verify_local_checkout(server_sha)
    destination.parent.mkdir(parents=True, exist_ok=True)
    temporary = Path(tempfile.mkdtemp(prefix=f".{destination.name}.staging-", dir=destination.parent))
    try:
        server_dir = temporary / "server-release"
        server_artifact_name = f"alandi-server-release-{server_sha}"
        download_run_artifact(repository, server_run["id"], server_artifact_name, server_dir)
        server_inventory = verify_checksum_tree(server_dir)
        server_archive = server_dir / "alandi-server-release.tar.gz"
        if not server_archive.is_file():
            raise TransferSetError("Server release archive is missing from its Actions artifact")
        source = server_pack_source(server_archive)
        if source.get("source_commit") != server_sha or source.get("built_site_revision") != server_sha:
            raise TransferSetError("Server archive source revision does not match its Actions run SHA")
        run_command([
            sys.executable, str(REPO_ROOT / "scripts/server_pack.py"),
            "verify", "--archive", str(server_archive), "--expected-sha", server_sha,
        ])

        runtime_dir = temporary / "server-runtime"
        runtime_artifact_name = f"alandi-server-runtime-{server_sha}"
        download_run_artifact(repository, server_run["id"], runtime_artifact_name, runtime_dir)
        runtime_inventory = verify_checksum_tree(runtime_dir)
        runtime_source = json.loads((runtime_dir / "SOURCE.json").read_text(encoding="utf-8"))
        if runtime_source.get("source_commit") != server_sha or runtime_source.get("primary_model_included") is not True:
            raise TransferSetError("Server runtime artifact does not match the source SHA or lacks the pinned primary model")
        if runtime_source.get("installed") is not False or runtime_source.get("host_mutated") is not False:
            raise TransferSetError("Server runtime artifact must remain a portable, non-installing payload")

        support_root = temporary / "offline-core-support-assets"
        support_root.mkdir()
        support_inventories = []
        for artifact_name in SUPPORT_ARTIFACTS:
            artifact_dir = support_root / artifact_name
            download_run_artifact(repository, support_run["id"], artifact_name, artifact_dir)
            support_inventories.append(verify_checksum_tree(artifact_dir))

        bootstrap = json.loads((support_root / SUPPORT_ARTIFACTS[0] / "SOURCE.json").read_text(encoding="utf-8"))
        if bootstrap.get("source_commit") != support_sha or bootstrap.get("source_branch") != "main":
            raise TransferSetError("Support bootstrap source revision does not match its Actions run SHA")

        artifact_records = [
            {
                "name": server_artifact_name,
                "path": "server-release",
                "workflow": "server-release-pack.yml",
                "run_id": server_run["id"],
                "source_sha": server_sha,
                **server_inventory,
            },
            {
                "name": runtime_artifact_name,
                "path": "server-runtime",
                "workflow": "server-release-pack.yml",
                "run_id": server_run["id"],
                "source_sha": server_sha,
                **runtime_inventory,
            },
            *[
                {
                    "name": artifact_name,
                    "path": f"offline-core-support-assets/{artifact_name}",
                    "workflow": "offline-core-pack.yml",
                    "run_id": support_run["id"],
                    "source_sha": support_sha,
                    **inventory,
                }
                for artifact_name, inventory in zip(SUPPORT_ARTIFACTS, support_inventories, strict=True)
            ],
        ]
        total_bytes = sum(item["payload_bytes"] for item in artifact_records)
        manifest = {
            "schema_version": 1,
            "repository": repository,
            "branch": "main",
            "source_commit": server_sha,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "server_release_run_id": server_run["id"],
            "server_runtime_artifact": runtime_artifact_name,
            "support_assets_run_id": support_run["id"],
            "artifacts": artifact_records,
            "total_payload_bytes": total_bytes,
            "primary_model_included": True,
            "secrets_included": False,
            "user_data_included": False,
            "transfer_order": [
                "server-release/alandi-server-release.tar.gz",
                "server-runtime/",
                *[f"offline-core-support-assets/{name}/" for name in SUPPORT_ARTIFACTS],
            ],
        }
        (temporary / "TRANSFER_SET.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        (temporary / "TRANSFER_README_RU.md").write_text(
            "# aLandi — согласованный набор для переноса на сервер\n\n"
            f"- Repository: {repository}\n- Main SHA: {server_sha}\n"
            f"- Server Release Pack run: {server_run['id']}\n"
            f"- Server runtime artifact: {runtime_artifact_name}\n"
            f"- Offline support-assets run: {support_run['id']}\n"
            f"- Payload: {total_bytes:,} bytes (включая 4B primary и 2B fallback)\n\n"
            "## Порядок\n\n"
            "1. Перенесите source release, server runtime и три каталога Offline Core support assets на сервер вне Git checkout.\n"
            "2. Проверьте верхний SHA256SUMS, затем внутренние SHA256SUMS каждого каталога.\n"
            "3. Сначала выполните host preflight и dry-run Server Release Pack по OWNER_DEPLOYMENT_RUNBOOK_RU.md.\n"
            "4. Устанавливайте только необходимые runtime/model assets после проверки ОС, архитектуры, RAM/VRAM, диска и лицензий.\n"
            "5. Runtime bundle содержит pinned Ollama 0.40.16, 4B primary и 2B fallback; секреты и пользовательские данные переносите отдельно по owner-controlled процедуре.\n\n"
            "Это transfer set, а не installer. Никаких серверных изменений этот скрипт не выполняет.\n",
            encoding="utf-8",
        )
        write_transfer_checksums(temporary)
        temporary.rename(destination)
        return manifest
    except Exception:
        shutil.rmtree(temporary, ignore_errors=True)
        raise


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", default=os.environ.get("ALANDI_GITHUB_REPOSITORY", DEFAULT_REPOSITORY))
    parser.add_argument("--destination", default="../alandi-server-transfer-set")
    parser.add_argument("--show-source-sha", action="store_true", help="print the latest common successful main SHA and exit")
    args = parser.parse_args()
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", args.repo):
        parser.error("--repo must be owner/name")
    try:
        run_command(["gh", "auth", "status"])
        if args.show_source_sha:
            server_run, _ = latest_common_successful_runs(args.repo)
            print(server_run["head_sha"])
            return 0
        manifest = create_transfer_set(args.repo, Path(args.destination))
    except TransferSetError as exc:
        print(f"TRANSFER SET FAILED: {exc}", file=sys.stderr)
        return 1
    print(f"Transfer set created: {Path(args.destination).expanduser().resolve()}")
    print(f"Main SHA: {manifest['source_commit']}")
    print(f"Payload bytes: {manifest['total_payload_bytes']:,}")
    print("Artifacts: 1 server source + 1 server runtime (4B+2B) + 3 Offline Core support-assets")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
