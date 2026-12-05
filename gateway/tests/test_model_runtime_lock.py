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

def offline_runtime_fixture():
    return {
        "tesseract": {
            "version": "5.5.5",
            "commit": "4292f6890aa86ef64eba32090358f40f69dd6d28",
            "license": "Apache-2.0",
            "binary_downloaded": False,
            "install_state": "LANGUAGE_DATA_DOWNLOADED_ENGINE_AND_LEPTONICA_NOT_ACQUIRED",
        },
        "onnxruntime_cpu": {
            "version": "1.32.0",
            "license": "MIT",
            "python": "CPython 3.12",
            "target": "Ubuntu 24.04 x86_64; manylinux_2_28+",
            "wheel": "onnxruntime-1.32.0-cp312-cp312-manylinux_2_28_x86_64.whl",
            "wheel_size_bytes": 27780211,
            "wheel_sha256": "99e1074c4b2197accd5073052a465361be17b89c093b8ffb6e6bd8f986c52df8",
            "wheel_url": "https://files.pythonhosted.org/packages/a3/81/55845186c20cba59f614991f4065dea148e48eeb9749893768c85ce64327/onnxruntime-1.32.0-cp312-cp312-manylinux_2_28_x86_64.whl",
            "install_state": "PINNED_PENDING_SUPPORT_PACK_BUILD",
            "activation": "OPTIONAL_DISABLED_UNTIL_P6_ACCEPTANCE",
        },
        "silero_vad": {
            "runtime": "ONNX Runtime CPU 1.32.0; pinned CPython 3.12 manylinux_2_28 x86_64 wheelhouse",
            "install_state": "MODEL_DOWNLOADED_RUNTIME_PINNED_PENDING_WHEELHOUSE_BUILD",
        },
    }


def test_offline_vad_and_ocr_runtime_pins_are_valid():
    CHECKER.validate_offline_runtime_pins(offline_runtime_fixture(), "onnxruntime==1.32.0\n")


def staged_offline_runtime_fixture():
    runtimes = offline_runtime_fixture()
    ort = runtimes["onnxruntime_cpu"]
    ort["install_state"] = "WHEELHOUSE_STAGED_CI_VERIFIED_NOT_INSTALLED"
    ort["wheelhouse"] = {
        "python": "CPython 3.12",
        "platform": "Ubuntu 24.04 x86_64",
        "wheel_count": 5,
        "packages": [
            {"name": "onnxruntime", "version": "1.32.0"},
            {"name": "flatbuffers", "version": "25.12.19"},
            {"name": "numpy", "version": "2.5.5"},
            {"name": "packaging", "version": "26.4"},
            {"name": "protobuf", "version": "7.36.2"},
        ],
        "offline_install_verified": True,
        "silero_onnx_session_verified": True,
        "execution_provider": "CPUExecutionProvider",
        "support_pack": {
            "workflow": "offline-core-pack.yml",
            "run_id": 47523461297,
            "source_sha": "518e931f81ed57ed62e7bcbff7b1d7aef8c0cad4",
            "artifact_id": 15934945325,
            "artifact_name": "alandi-offline-core-01-runtime-and-speech-v1",
            "artifact_size_bytes": 8637191481,
            "artifact_sha256": "04125f455ce7fd2473eec5c3328a8677d8decfc62146959ed241d45749d87621",
        },
    }
    runtimes["silero_vad"]["install_state"] = "MODEL_AND_CPU_RUNTIME_STAGED_CI_VERIFIED_NOT_INSTALLED"
    runtimes["silero_vad"]["ci_verified_runtime"] = "onnxruntime_cpu"
    runtimes["silero_vad"]["execution_provider"] = "CPUExecutionProvider"
    return runtimes


def test_staged_vad_wheelhouse_requires_verified_offline_install_and_artifact():
    CHECKER.validate_offline_runtime_pins(staged_offline_runtime_fixture(), "onnxruntime==1.32.0\n")


def test_staged_vad_wheelhouse_rejects_malformed_artifact_digest():
    runtimes = staged_offline_runtime_fixture()
    runtimes["onnxruntime_cpu"]["wheelhouse"]["support_pack"]["artifact_sha256"] = "not-a-sha256"
    with pytest.raises(ValueError):
        CHECKER.validate_offline_runtime_pins(runtimes, "onnxruntime==1.32.0\n")


def test_onnxruntime_cpu_digest_drift_is_rejected():
    runtimes = offline_runtime_fixture()
    runtimes["onnxruntime_cpu"]["wheel_sha256"] = "0" * 64
    with pytest.raises(ValueError, match="wheel digest mismatch"):
        CHECKER.validate_offline_runtime_pins(runtimes, "onnxruntime==1.32.0\n")


def test_tesseract_security_pin_drift_is_rejected():
    runtimes = offline_runtime_fixture()
    runtimes["tesseract"]["commit"] = "0" * 40
    with pytest.raises(ValueError, match="source commit mismatch"):
        CHECKER.validate_offline_runtime_pins(runtimes, "onnxruntime==1.32.0\n")


def test_vad_requirements_cannot_silently_change_onnxruntime_version():
    with pytest.raises(ValueError, match="requirements pin differs"):
        CHECKER.validate_offline_runtime_pins(offline_runtime_fixture(), "onnxruntime==1.31.0\n")

