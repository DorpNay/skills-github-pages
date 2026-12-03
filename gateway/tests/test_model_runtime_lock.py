"""Regression coverage for OpenShell release pinning and candidate artifact state."""
from __future__ import annotations

import importlib.util
from pathlib import Path

import pytest
import yaml

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location("check_model_runtime_lock", ROOT / "scripts/check_model_runtime_lock.py")
assert SPEC and SPEC.loader
CHECKER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(CHECKER)


def fixture_root(tmp_path: Path) -> Path:
    manifest_path = tmp_path / "infra" / "sandbox" / "openshell-v0.1.11-manifest.yaml"
    manifest_path.parent.mkdir(parents=True)
    (tmp_path / "scripts").mkdir()
    assets = [{"name": name, "bytes": i + 1, "sha256": f"{i + 1:064x}"} for i, name in enumerate(sorted(CHECKER.OPEN_SHELL_ASSETS))]
    manifest = {
        "schema_version": 1, "name": "openshell-sandbox-runtime", "version": "0.1.11",
        "status": "CANDIDATE_NOT_INSTALLED", "tag": "v0.1.11", "tag_commit": "a" * 40,
        "tag_commit_signature": "GITHUB_VERIFIED", "license": "Apache-2.0",
        "target_platform": {"os": "Ubuntu 24.04", "architecture": "x86_64"},
        "artifact_policy": {"install_before_host_preflight": False}, "assets": assets,
    }
    manifest_path.write_text(yaml.safe_dump(manifest, sort_keys=False), encoding="utf-8")
    package_script = (tmp_path / "scripts" / "package_offline_core_artifact.sh")
    package_script.write_text(
        'version from models/runtime-stack.lock.json\nopenshell-v${OPENSHELL_VERSION}-ubuntu24.04-x86_64\n',
        encoding="utf-8",
    )
    return tmp_path


def candidate(state: str) -> dict:
    value = {
        "version": "0.1.11", "tag_commit": "a" * 40, "license": "Apache-2.0",
        "target": "Ubuntu 24.04 x86_64", "install_state": "CANDIDATE_NOT_INSTALLED",
        "artifact_state": state, "artifact_name": "openshell-v0.1.11-ubuntu24.04-x86_64",
    }
    if state == "PENDING_VERIFICATION":
        value.update({
            "workflow_run": None, "artifact_id": None, "artifact_bytes": 0,
            "artifact_sha256": None, "expires_on": None,
            "previous_verified_artifact": {
                "workflow_run": 46426743892, "artifact_id": 15380778128,
                "artifact_name": "openshell-v0.1.10-ubuntu24.04-x86_64",
                "artifact_bytes": 220880333, "artifact_sha256": "b" * 64,
                "version": "0.1.10", "expires_on": "2099-12-14T13:16:44Z",
            },
        })
    else:
        value.update({
            "workflow_run": 47110000000, "artifact_id": 16000000000,
            "artifact_bytes": 242771068, "artifact_sha256": "c" * 64,
            "expires_on": "2099-12-14T13:16:44Z",
        })
    return value


def test_pending_candidate_keeps_prior_verified_fallback(tmp_path):
    assert CHECKER.validate_openshell_runtime(candidate("PENDING_VERIFICATION"), fixture_root(tmp_path)) == 220880333


def test_verified_candidate_requires_pinned_manifest_and_future_artifact_expiry(tmp_path):
    assert CHECKER.validate_openshell_runtime(candidate("VERIFIED_DOWNLOADED_NOT_INSTALLED"), fixture_root(tmp_path)) == 242771068


def test_pending_candidate_must_not_claim_new_artifact_id_or_digest(tmp_path):
    value = candidate("PENDING_VERIFICATION")
    value["artifact_id"] = 16000000000
    with pytest.raises(ValueError, match="pending OpenShell"):
        CHECKER.validate_openshell_runtime(value, fixture_root(tmp_path))


def test_runtime_lock_commit_must_match_manifest(tmp_path):
    value = candidate("PENDING_VERIFICATION")
    value["tag_commit"] = "d" * 40
    with pytest.raises(ValueError, match="commit differs"):
        CHECKER.validate_openshell_runtime(value, fixture_root(tmp_path))


def test_expired_previous_fallback_is_rejected_while_candidate_is_pending(tmp_path):
    value = candidate("PENDING_VERIFICATION")
    value["previous_verified_artifact"]["expires_on"] = "2020-01-01T00:00:00Z"
    with pytest.raises(ValueError, match="expired"):
        CHECKER.validate_openshell_runtime(value, fixture_root(tmp_path))


def test_locked_candidate_version_accepts_semver_and_matches_manifest(tmp_path):
    root = fixture_root(tmp_path)
    selected = candidate("PENDING_VERIFICATION")
    selected["version"] = "0.1.11"
    selected["artifact_name"] = "openshell-v0.1.11-ubuntu24.04-x86_64"
    assert CHECKER.validate_openshell_runtime(selected, root) == 220880333


def test_locked_candidate_rejects_malformed_version_before_manifest_lookup(tmp_path):
    root = fixture_root(tmp_path)
    selected = candidate("PENDING_VERIFICATION")
    selected["version"] = r"0.1.11\\"
    with pytest.raises(ValueError, match="OpenShell version invalid"):
        CHECKER.validate_openshell_runtime(selected, root)
