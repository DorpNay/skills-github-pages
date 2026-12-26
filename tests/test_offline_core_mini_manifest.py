from __future__ import annotations

import copy
import json
from pathlib import Path

from scripts.check_offline_core_mini_manifest import validate_manifest

ROOT = Path(__file__).resolve().parents[1]


def load_inputs():
    manifest = json.loads((ROOT / "models/offline-core-mini.manifest.json").read_text(encoding="utf-8"))
    runtime_lock = json.loads((ROOT / "models/runtime-stack.lock.json").read_text(encoding="utf-8"))
    artifacts = json.loads((ROOT / "models/artifacts.manifest.json").read_text(encoding="utf-8"))
    return manifest, runtime_lock, artifacts


def test_candidate_inventory_is_valid_but_explicitly_not_shippable():
    manifest, runtime_lock, artifacts = load_inputs()
    assert validate_manifest(manifest, runtime_lock, artifacts) == []
    assert manifest["status"] == "CANDIDATE_NOT_SHIPPABLE"
    assert manifest["is_complete_offline_core"] is False
    assert manifest["single_archive_ready"] is False


def test_known_payload_budget_matches_component_sizes():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(manifest)
    changed["components"][0]["size_bytes"] += 1
    assert any("known_candidate_payload_bytes mismatch" in item for item in validate_manifest(changed, runtime_lock, artifacts))


def test_duplicate_component_ids_are_rejected():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(manifest)
    changed["components"][1]["id"] = changed["components"][0]["id"]
    assert any("component ids must be present and unique" in item for item in validate_manifest(changed, runtime_lock, artifacts))


def test_downloaded_component_cannot_drop_its_sha256():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(manifest)
    changed["components"][0]["sha256"] = None
    changed["components"][0]["archive_sha256"] = None
    changed["components"][0]["provenance"]["archive_sha256"] = None
    assert any("downloaded component requires a committed SHA-256" in item for item in validate_manifest(changed, runtime_lock, artifacts))


def test_candidate_cannot_be_promoted_to_ready_without_owner_acceptance():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(manifest)
    changed["components"][0]["state"] = "READY"
    changed["status"] = "READY"
    assert any("candidate manifest must remain CANDIDATE_NOT_SHIPPABLE" in item for item in validate_manifest(changed, runtime_lock, artifacts))
    assert any("cannot mark a component ready" in item for item in validate_manifest(changed, runtime_lock, artifacts))


def test_abliterated_primary_and_fallback_are_bound_to_the_immutable_registry():
    manifest, runtime_lock, artifacts = load_inputs()
    components = {item["id"]: item for item in manifest["components"]}
    primary = components["qwen35_abliterated_huihui_4b"]
    fallback = components["qwen35_abliterated_huihui_2b"]

    assert primary["version"] == "huihui_ai/qwen3.5-abliterated:4B"
    assert primary["role"] == "primary_chat_model"
    assert primary["optional"] is False
    assert fallback["version"] == "huihui_ai/qwen3.5-abliterated:2B"
    assert fallback["role"] == "compact_abliterated_chat_fallback"
    assert fallback["optional"] is True
    assert primary["version"].split(":")[0] == fallback["version"].split(":")[0]
    assert primary["state"] == fallback["state"] == "REGISTRY_PINNED_DOWNLOAD_NOT_STAGED"


def test_abliterated_primary_registry_digest_cannot_drift():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(manifest)
    candidate = next(item for item in changed["components"] if item["id"] == "qwen35_abliterated_huihui_4b")
    candidate["model_digest_prefix"] = "000000000000"
    assert any("qwen35_abliterated_huihui_4b: model digest prefix differs" in item for item in validate_manifest(changed, runtime_lock, artifacts))


def test_abliterated_fallback_registry_manifest_sha_cannot_drift():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(manifest)
    candidate = next(item for item in changed["components"] if item["id"] == "qwen35_abliterated_huihui_2b")
    candidate["provenance"]["registry_manifest_sha256"] = "0" * 64
    assert any("qwen35_abliterated_huihui_2b: registry manifest SHA-256 differs" in item for item in validate_manifest(changed, runtime_lock, artifacts))


def test_sha256_format_is_checked():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(manifest)
    changed["components"][0]["sha256"] = "not-a-sha256"
    assert any("sha256 must be a 64-character lowercase SHA-256" in item for item in validate_manifest(changed, runtime_lock, artifacts))


def test_component_feature_references_must_be_declared():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(manifest)
    changed["components"][0]["required_for_features"].append("unknown_feature")
    assert any("required_for_features references an unknown feature" in item for item in validate_manifest(changed, runtime_lock, artifacts))


def test_artifact_manifest_file_hash_is_bound_to_candidate_inventory():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(artifacts)
    package = next(item for item in changed["packages"] if item["id"] == "piper_runtime_linux_x86_64_v180")
    package["files"][0]["sha256"] = "0" * 64
    assert any("file SHA-256 differs from artifacts.manifest.json" in item for item in validate_manifest(manifest, runtime_lock, changed))


def test_embedding_candidate_is_bound_to_runtime_lock():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(manifest)
    candidate = next(item for item in changed["components"] if item["id"] == "qwen3_embedding_06b_q8_0")
    candidate["model_digest_prefix"] = "000000000000"
    assert any("Qwen3 embedding tag/digest differs" in item for item in validate_manifest(changed, runtime_lock, artifacts))


def test_tesseract_language_data_git_blobs_are_bound_to_artifact_manifest():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(manifest)
    candidate = next(item for item in changed["components"] if item["id"] == "tesseract_fast_ru_en_th")
    candidate["git_blob_sha1s"][0] = "0" * 40
    assert any("Git blob SHA-1 values differ" in item for item in validate_manifest(changed, runtime_lock, artifacts))


def test_openshell_artifact_remains_deferred_until_stage_two():
    manifest, runtime_lock, artifacts = load_inputs()
    candidate = next(item for item in manifest["components"] if item["id"] == "openshell_v0_1_11")
    assert candidate["state"] == "DEFERRED_STAGE_2_NOT_STAGED"
    assert runtime_lock["acquisition"]["openshell_runtime"]["artifact_state"] == "DEFERRED_STAGE_2"

    changed = copy.deepcopy(manifest)
    candidate = next(item for item in changed["components"] if item["id"] == "openshell_v0_1_11")
    candidate["state"] = "DOWNLOADED_VERIFIED_NOT_INSTALLED"
    assert any("OpenShell stage-2 asset must remain deferred" in item for item in validate_manifest(changed, runtime_lock, artifacts))


def test_openshell_source_commit_is_bound_to_runtime_lock():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(manifest)
    candidate = next(item for item in changed["components"] if item["id"] == "openshell_v0_1_11")
    candidate["source"]["revision"] = "0" * 40
    assert any("OpenShell source commit differs from runtime-stack.lock.json" in item for item in validate_manifest(changed, runtime_lock, artifacts))

def test_support_pack_rebuilds_when_embedded_owner_guide_changes():
    workflow = (ROOT / ".github/workflows/offline-core-pack.yml").read_text(encoding="utf-8")
    assert '      - "docs/archive/reference/ALANDI_OFFLINE_CORE_PACK_RU.md"' in workflow


def test_vad_sha256_is_bound_to_artifact_manifest():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(artifacts)
    package = next(item for item in changed["packages"] if item["id"] == "silero_vad_16k_op15")
    package["files"][0]["sha256"] = "0" * 64
    assert any("silero_vad_16k_op15: file SHA-256 differs" in item for item in validate_manifest(manifest, runtime_lock, changed))


def test_tesseract_language_data_file_sha256s_are_bound_to_artifact_manifest():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(artifacts)
    package = next(item for item in changed["packages"] if item["id"] == "tesseract_fast_ru_en_th")
    package["files"][0]["sha256"] = "0" * 64
    assert any("per-file SHA-256 values differ" in item for item in validate_manifest(manifest, runtime_lock, changed))


def test_tesseract_language_data_requires_all_file_hashes():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(manifest)
    candidate = next(item for item in changed["components"] if item["id"] == "tesseract_fast_ru_en_th")
    candidate["file_sha256s"].pop("tha.traineddata")
    assert any("per-file SHA-256 values differ" in item for item in validate_manifest(changed, runtime_lock, artifacts))


def test_vad_sha256_is_bound_to_runtime_lock():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(runtime_lock)
    changed["runtimes"]["silero_vad"]["sha256"] = "0" * 64
    assert any("silero_vad_16k_op15: SHA-256/size differs from runtime-stack.lock.json" in item for item in validate_manifest(manifest, changed, artifacts))


def test_tesseract_language_data_sha256s_are_bound_to_runtime_lock():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(runtime_lock)
    changed["runtimes"]["tesseract"]["language_data_sha256s"]["tha.traineddata"] = "0" * 64
    assert any("per-file SHA-256 values differ from runtime-stack.lock.json" in item for item in validate_manifest(manifest, changed, artifacts))

def test_onnxruntime_cpu_wheel_is_bound_to_artifact_manifest_and_runtime_lock():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(artifacts)
    package = next(item for item in changed["packages"] if item["id"] == "onnxruntime_cpu_linux_x86_64_cp312")
    package["files"][0]["sha256"] = "0" * 64
    assert any("onnxruntime CPU wheel SHA-256 differs" in item for item in validate_manifest(manifest, runtime_lock, changed))

    changed_lock = copy.deepcopy(runtime_lock)
    changed_lock["runtimes"]["onnxruntime_cpu"]["wheel_sha256"] = "0" * 64
    assert any("onnxruntime CPU wheel version/size/SHA-256 differs" in item for item in validate_manifest(manifest, changed_lock, artifacts))


def test_onnxruntime_ci_artifact_evidence_is_bound_to_runtime_lock():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(manifest)
    component = next(item for item in changed["components"] if item["id"] == "onnxruntime_cpu_linux_x86_64_cp312")
    component["ci_evidence"]["artifact_sha256"] = "0" * 64
    assert any("onnxruntime CPU CI evidence artifact_sha256 differs" in item for item in validate_manifest(changed, runtime_lock, artifacts))


def test_voice_input_requires_the_vad_model_and_its_cpu_runtime():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(manifest)
    voice = next(item for item in changed["feature_matrix"] if item["feature"] == "voice_input")
    voice["components"].remove("onnxruntime_cpu_linux_x86_64_cp312")
    assert any("voice_input must include both the VAD model and its ONNX Runtime CPU dependency" in item for item in validate_manifest(changed, runtime_lock, artifacts))

def test_tesseract_runtime_uses_the_signed_5_5_5_source_pin():
    manifest, runtime_lock, artifacts = load_inputs()
    changed = copy.deepcopy(manifest)
    candidate = next(item for item in changed["components"] if item["id"] == "tesseract_5_5_5_runtime")
    candidate["source"]["revision"] = "0" * 40
    assert any("Tesseract 5.5.5 signed source pin/version/license differs" in item for item in validate_manifest(changed, runtime_lock, artifacts))


def test_onnxruntime_requirements_file_matches_the_locked_cpu_runtime():
    manifest, runtime_lock, artifacts = load_inputs()
    requirements = (ROOT / "models/requirements-vad-runtime.txt").read_text(encoding="utf-8").splitlines()
    assert "onnxruntime==" + runtime_lock["runtimes"]["onnxruntime_cpu"]["version"] in requirements

