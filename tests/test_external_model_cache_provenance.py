from __future__ import annotations

import json
from pathlib import Path

import pytest

from scripts.verify_external_model_cache import validate_cache_provenance


def make_cache(tmp_path: Path):
    repo = tmp_path / "repo"
    cache = tmp_path / "cache"
    metadata = cache / "_aLandi-manifests"
    models = repo / "models"
    metadata.mkdir(parents=True)
    models.mkdir(parents=True)
    snapshots = (
        "artifacts.manifest.json",
        "runtime-stack.lock.json",
        "requirements-qwen-asr.txt",
        "requirements-model-download.txt",
    )
    for name in snapshots:
        content = (name + "\n").encode()
        (models / name).write_bytes(content)
        (metadata / name).write_bytes(content)
    sha = "a" * 40
    (metadata / "acquisition-run.json").write_text(
        json.dumps({"run_id": "12345", "head_sha": sha, "status": "downloaded_and_verified"}),
        encoding="utf-8",
    )
    run = tmp_path / "run.json"
    run.write_text(
        json.dumps({
            "id": 12345,
            "head_sha": sha,
            "head_branch": "main",
            "conclusion": "success",
            "path": ".github/workflows/acquire-external-model-cache.yml",
        }),
        encoding="utf-8",
    )
    return repo, cache, run, sha


def test_cache_provenance_accepts_exact_successful_run_and_current_pin_snapshots(tmp_path: Path):
    repo, cache, run, sha = make_cache(tmp_path)
    report = validate_cache_provenance(cache, run, "12345", repo)
    assert report["verification"] == "SOURCE_RUN_AND_PIN_SNAPSHOTS_MATCH"
    assert report["source_head_sha"] == sha
    assert set(report["manifest_sha256"]) == {
        "artifacts.manifest.json",
        "runtime-stack.lock.json",
        "requirements-qwen-asr.txt",
        "requirements-model-download.txt",
    }


def test_cache_provenance_rejects_a_different_source_run(tmp_path: Path):
    repo, cache, run, _ = make_cache(tmp_path)
    with pytest.raises(ValueError, match="run ID"):
        validate_cache_provenance(cache, run, "99999", repo)


def test_cache_provenance_rejects_stale_manifest_snapshots(tmp_path: Path):
    repo, cache, run, _ = make_cache(tmp_path)
    (repo / "models" / "artifacts.manifest.json").write_text('{"changed":true}\n', encoding="utf-8")
    with pytest.raises(ValueError, match="different artifacts.manifest.json"):
        validate_cache_provenance(cache, run, "12345", repo)


def test_cache_provenance_rejects_untrusted_workflow_or_branch(tmp_path: Path):
    repo, cache, run, _ = make_cache(tmp_path)
    metadata = json.loads(run.read_text(encoding="utf-8"))
    metadata["path"] = ".github/workflows/untrusted.yml"
    run.write_text(json.dumps(metadata), encoding="utf-8")
    with pytest.raises(ValueError, match="acquisition workflow"):
        validate_cache_provenance(cache, run, "12345", repo)
