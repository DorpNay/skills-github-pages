#!/usr/bin/env python3
"""Verify that an external model cache matches its successful source run and current pins."""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

SNAPSHOT_FILES = (
    "artifacts.manifest.json",
    "runtime-stack.lock.json",
    "requirements-qwen-asr.txt",
    "requirements-model-download.txt",
)


def _read_json(path: Path) -> dict[str, Any]:
    value = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(value, dict):
        raise ValueError(f"Expected a JSON object: {path}")
    return value


def _sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def validate_cache_provenance(
    cache_root: Path,
    run_metadata_path: Path,
    expected_run_id: str,
    repository_root: Path,
) -> dict[str, Any]:
    """Reject stale, mismatched or incomplete source caches before packaging."""
    cache_root = cache_root.resolve(strict=True)
    repository_root = repository_root.resolve(strict=True)
    metadata_root = cache_root / "_aLandi-manifests"
    acquisition = _read_json(metadata_root / "acquisition-run.json")
    run = _read_json(run_metadata_path)

    run_id = str(run.get("id", ""))
    head_sha = run.get("head_sha")
    if run_id != str(expected_run_id) or str(acquisition.get("run_id", "")) != run_id:
        raise ValueError("External cache run ID does not match the requested successful Actions run")
    if run.get("head_branch") != "main" or run.get("conclusion") != "success":
        raise ValueError("External cache source run must be a successful main-branch run")
    if not str(run.get("path", "")).endswith("acquire-external-model-cache.yml"):
        raise ValueError("External cache source run is not the pinned acquisition workflow")
    if not isinstance(head_sha, str) or not re.fullmatch(r"[0-9a-f]{40}", head_sha):
        raise ValueError("External cache source run has an invalid head SHA")
    if acquisition.get("head_sha") != head_sha or acquisition.get("status") != "downloaded_and_verified":
        raise ValueError("External cache acquisition metadata does not match the Actions run")

    manifest_hashes: dict[str, str] = {}
    for name in SNAPSHOT_FILES:
        source = metadata_root / name
        current = repository_root / "models" / name
        if not source.is_file() or not current.is_file():
            raise ValueError(f"External cache provenance snapshot is missing: {name}")
        if source.read_bytes() != current.read_bytes():
            raise ValueError(f"External cache was acquired with a different {name}; refusing stale pins")
        manifest_hashes[name] = _sha256(source)

    return {
        "schema_version": 1,
        "verification": "SOURCE_RUN_AND_PIN_SNAPSHOTS_MATCH",
        "source_workflow": ".github/workflows/acquire-external-model-cache.yml",
        "source_run_id": int(run_id),
        "source_head_sha": head_sha,
        "source_branch": "main",
        "source_conclusion": "success",
        "manifest_sha256": manifest_hashes,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache-root", type=Path, required=True)
    parser.add_argument("--run-metadata", type=Path, required=True)
    parser.add_argument("--expected-run-id", required=True)
    parser.add_argument("--repository-root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--report-output", type=Path, required=True)
    args = parser.parse_args()

    try:
        report = validate_cache_provenance(
            args.cache_root, args.run_metadata, args.expected_run_id, args.repository_root
        )
        downloader = args.repository_root.resolve() / "scripts" / "download_model_artifacts.py"
        subprocess.run(
            [
                sys.executable,
                str(downloader),
                "--root",
                str(args.cache_root.resolve()),
                "--skip-ollama",
                "--verify-only",
            ],
            check=True,
        )
        report["payload_verification"] = "CURRENT_MANIFEST_FILES_AND_REQUIRED_PATHS_PASS"
        args.report_output.parent.mkdir(parents=True, exist_ok=True)
        args.report_output.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    except (OSError, ValueError, json.JSONDecodeError, subprocess.CalledProcessError) as exc:
        print(f"Refusing external model cache: {exc}", file=sys.stderr)
        return 1

    print(
        "EXTERNAL_CACHE_PROVENANCE_OK "
        f"run={report['source_run_id']} sha={report['source_head_sha']}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
