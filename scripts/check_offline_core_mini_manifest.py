#!/usr/bin/env python3
"""Validate the candidate-only Offline Core mini-edition inventory."""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "models" / "offline-core-mini.manifest.json"
RUNTIME_LOCK_PATH = ROOT / "models" / "runtime-stack.lock.json"
ARTIFACTS_PATH = ROOT / "models" / "artifacts.manifest.json"
REGISTRY_PATH = ROOT / "models" / "manifest-ollama-registry.json"


def load_json(path: Path) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def validate_manifest(manifest: dict[str, Any], runtime_lock: dict[str, Any], artifacts_manifest: dict[str, Any], registry_manifest: dict[str, Any] | None = None) -> list[str]:
    errors: list[str] = []
    if registry_manifest is None:
        registry_manifest = load_json(REGISTRY_PATH)
    if manifest.get("schema_version") != 1:
        errors.append("schema_version must be 1")
    if manifest.get("manifest_id") != "alandi-offline-core-mini-candidate":
        errors.append("manifest_id is not the Offline Core mini candidate")
    if manifest.get("status") != "CANDIDATE_NOT_SHIPPABLE":
        errors.append("candidate manifest must remain CANDIDATE_NOT_SHIPPABLE")
    for key in ("is_complete_offline_core", "is_full_alandi_installer", "single_archive_ready"):
        if manifest.get(key) is not False:
            errors.append(f"{key} must remain false until acceptance is complete")
    profile = manifest.get("target_profile") or {}
    locked_profile = runtime_lock.get("target_profile", {})
    if profile.get("status") != "PROVISIONAL_NOT_VERIFIED":
        errors.append("target profile must remain provisional until owner-host verification")
    if profile.get("architecture") != locked_profile.get("architecture"):
        errors.append("target architecture differs from runtime-stack.lock.json")
    if profile.get("ram_gb_reference") != locked_profile.get("ram_gb"):
        errors.append("reference RAM differs from runtime-stack.lock.json")
    if profile.get("disk_free_recommended_gb") != locked_profile.get("disk_free_recommended_gb"):
        errors.append("recommended disk differs from runtime-stack.lock.json")
    if manifest.get("install_layout", {}).get("status") != "NOT_IMPLEMENTED":
        errors.append("mini-edition install/rollback layout must not be marked implemented")
    if not manifest.get("non_shippable_reasons"):
        errors.append("non_shippable_reasons must explain every open gate")
    if not manifest.get("owner_gates"):
        errors.append("owner_gates must remain explicit")

    components = manifest.get("components")
    if not isinstance(components, list) or not components:
        return errors + ["components must be a non-empty list"]
    ids = [item.get("id") for item in components if isinstance(item, dict)]
    if len(ids) != len(components) or len(set(ids)) != len(ids):
        errors.append("component ids must be present and unique")

    declared_features = {item.get("feature") for item in manifest.get("feature_matrix", [])}
    known_bytes = 0
    for component in components:
        component_id = component.get("id", "<missing>")
        size_bytes = component.get("size_bytes")
        if size_bytes is not None:
            if not isinstance(size_bytes, int) or size_bytes < 0:
                errors.append(f"{component_id}: size_bytes must be a non-negative integer or null")
            else:
                known_bytes += size_bytes
        if not component.get("role") or not component.get("version"):
            errors.append(f"{component_id}: role and version are required")
        if not component.get("license"):
            errors.append(f"{component_id}: license/provenance status is required")
        if not component.get("source", {}).get("url"):
            errors.append(f"{component_id}: source URL is required")
        if not isinstance(component.get("required_for_features"), list):
            errors.append(f"{component_id}: required_for_features must be a list")
        elif not set(component.get("required_for_features", [])).issubset(declared_features):
            errors.append(f"{component_id}: required_for_features references an unknown feature")
        source = component.get("source", {})
        if not source.get("revision"):
            errors.append(f"{component_id}: source revision/tag is required")
        for hash_field in ("sha256", "archive_sha256"):
            hash_value = component.get(hash_field)
            if hash_value and not re.fullmatch(r"[0-9a-f]{64}", hash_value):
                errors.append(f"{component_id}: {hash_field} must be a 64-character lowercase SHA-256")
        archive_hash = component.get("provenance", {}).get("archive_sha256")
        if archive_hash and not re.fullmatch(r"[0-9a-f]{64}", archive_hash):
            errors.append(f"{component_id}: provenance archive_sha256 must be a 64-character lowercase SHA-256")
        git_blob = component.get("git_blob_sha1")
        if git_blob and not re.fullmatch(r"[0-9a-f]{40}", git_blob):
            errors.append(f"{component_id}: git_blob_sha1 must be a 40-character lowercase SHA-1")
        file_sha256s = component.get("file_sha256s", {})
        if file_sha256s and (
            not isinstance(file_sha256s, dict)
            or any(not re.fullmatch(r"[0-9a-f]{64}", value) for value in file_sha256s.values())
        ):
            errors.append(f"{component_id}: file_sha256s values must be 64-character lowercase SHA-256")
        for git_blob in component.get("git_blob_sha1s", []):
            if not re.fullmatch(r"[0-9a-f]{40}", git_blob):
                errors.append(f"{component_id}: git_blob_sha1s entries must be 40-character lowercase SHA-1 values")
        state = component.get("state")
        if state in {"READY", "INSTALLED", "SHIPPABLE"}:
            errors.append(f"{component_id}: candidate inventory cannot mark a component ready or installed")
        if state == "DOWNLOADED_VERIFIED_NOT_INSTALLED" and not (
            component.get("sha256") or component.get("archive_sha256")
            or component.get("provenance", {}).get("archive_sha256")
            or component.get("file_sha256s")
        ):
            errors.append(f"{component_id}: downloaded component requires a committed SHA-256")
        if state == "BLOCKED_SHA256_MISSING" and not component.get("blocking_reason"):
            errors.append(f"{component_id}: missing-SHA blocker must be documented")
        resource = component.get("resource_estimate", {})
        if resource.get("status") != "NOT_MEASURED_ON_TARGET_HOST":
            errors.append(f"{component_id}: resource estimate must remain explicitly unmeasured")
        rollback = component.get("removal_rollback", {})
        if rollback.get("status") != "NOT_IMPLEMENTED" or not rollback.get("rollback"):
            errors.append(f"{component_id}: rollback must remain explicit and not falsely implemented")

    budget = manifest.get("size_budget", {})
    if budget.get("known_candidate_payload_bytes") != known_bytes:
        errors.append(
            "known_candidate_payload_bytes mismatch: "
            f"manifest={budget.get('known_candidate_payload_bytes')} computed={known_bytes}"
        )
    if budget.get("known_component_count") != len(components):
        errors.append("known_component_count mismatch")
    if budget.get("estimated_archive_bytes") is not None:
        errors.append("estimated_archive_bytes must remain null until single-archive build exists")
    if any(item.get("status") == "READY" for item in manifest.get("feature_matrix", [])):
        errors.append("feature matrix cannot mark any feature READY before target-host acceptance")

    by_id = {item.get("id"): item for item in components}
    registry_models = registry_manifest.get("models", []) if isinstance(registry_manifest, dict) else []
    registry_by_id = {item.get("id"): item for item in registry_models if isinstance(item, dict)}

    # The selected Stage 1 primary and Offline Core fallback are both pinned to
    # the same upstream abliterated family. Validate them against the immutable
    # Ollama registry manifest, not the historical plain-Qwen staging artifacts.
    abliterated_models = (
        ("qwen35_abliterated_huihui_4b", False),
        ("qwen35_abliterated_huihui_2b", True),
    )
    for component_id, optional in abliterated_models:
        component = by_id.get(component_id, {})
        registry_entry = registry_by_id.get(component_id)
        if not registry_entry:
            errors.append(f"{component_id}: immutable Ollama registry manifest entry is missing")
            continue
        expected_tag = f"{registry_entry.get('namespace')}/{registry_entry.get('model')}:{registry_entry.get('tag')}"
        if component.get("version") != expected_tag:
            errors.append(f"{component_id}: model tag differs from the pinned Ollama registry manifest")
        if component.get("model_digest_prefix") != registry_entry.get("model_page_short_digest"):
            errors.append(f"{component_id}: model digest prefix differs from the pinned Ollama registry manifest")
        if component.get("size_bytes") != registry_entry.get("total_bytes"):
            errors.append(f"{component_id}: model package size differs from the pinned Ollama registry manifest")
        if component.get("license") != registry_entry.get("license"):
            errors.append(f"{component_id}: license differs from the pinned Ollama registry manifest")
        if component.get("source", {}).get("url") != registry_entry.get("source_url"):
            errors.append(f"{component_id}: source URL differs from the pinned Ollama registry manifest")
        if component.get("provenance", {}).get("registry_manifest_sha256") != registry_entry.get("manifest_sha256"):
            errors.append(f"{component_id}: registry manifest SHA-256 differs from the pinned Ollama registry manifest")
        model_layer = next((item for item in registry_entry.get("layers", []) if item.get("filename") == "model.gguf"), {})
        if component.get("provenance", {}).get("model_layer_sha256") != model_layer.get("digest", "").removeprefix("sha256:"):
            errors.append(f"{component_id}: model layer SHA-256 differs from the pinned Ollama registry manifest")
        if component.get("state") != "REGISTRY_PINNED_DOWNLOAD_NOT_STAGED":
            errors.append(f"{component_id}: registry-pinned model must not be claimed downloaded before a portable package exists")
        if component.get("optional") is not optional:
            errors.append(f"{component_id}: optional flag differs from the selected model role")

    if by_id.get("qwen35_abliterated_huihui_4b", {}).get("role") != "primary_chat_model":
        errors.append("4B abliterated Qwen model must remain the primary chat model")
    if by_id.get("qwen35_abliterated_huihui_2b", {}).get("role") != "compact_abliterated_chat_fallback":
        errors.append("2B abliterated Qwen model must remain the compact fallback")
    if by_id.get("qwen35_abliterated_huihui_2b", {}).get("version", "").split(":")[0] != by_id.get("qwen35_abliterated_huihui_4b", {}).get("version", "").split(":")[0]:
        errors.append("primary and fallback chat models must use the same abliterated model family")


    artifacts_by_id = {item.get("id"): item for item in artifacts_manifest.get("packages", [])}
    package_component_ids = (
        "ollama_runtime_linux_amd64_v04016",
        "whisper_large_v3_turbo_q5_0",
        "piper_runtime_linux_x86_64_v180",
        "piper_ru_dmitri_medium",
        "piper_en_joe_medium",
        "silero_vad_16k_op15",
        "onnxruntime_cpu_linux_x86_64_cp312",
        "tesseract_fast_ru_en_th",
    )
    for component_id in package_component_ids:
        component = by_id.get(component_id, {})
        package = artifacts_by_id.get(component_id)
        if not package:
            errors.append(f"{component_id}: artifact-manifest provenance reference is missing")
            continue
        if component.get("source", {}).get("revision") != package.get("revision"):
            errors.append(f"{component_id}: source revision differs from artifacts.manifest.json")
        if component.get("license") != package.get("license"):
            errors.append(f"{component_id}: license differs from artifacts.manifest.json")
        files = package.get("files", [])
        if component_id == "tesseract_fast_ru_en_th":
            if sum(item.get("size_bytes", 0) for item in files) != component.get("size_bytes"):
                errors.append("tesseract_fast_ru_en_th: total language-data size differs from artifacts.manifest.json")
            blobs = sorted(item.get("git_blob_sha1") for item in files)
            if blobs != sorted(component.get("git_blob_sha1s", [])):
                errors.append("tesseract_fast_ru_en_th: Git blob SHA-1 values differ from artifacts.manifest.json")
            expected_hashes = {item.get("path"): item.get("sha256") for item in files}
            if component.get("file_sha256s") != expected_hashes:
                errors.append("tesseract_fast_ru_en_th: per-file SHA-256 values differ from artifacts.manifest.json")
            lock_hashes = runtime_lock.get("runtimes", {}).get("tesseract", {}).get("language_data_sha256s", {})
            if component.get("file_sha256s") != lock_hashes:
                errors.append("tesseract_fast_ru_en_th: per-file SHA-256 values differ from runtime-stack.lock.json")
        elif component_id == "silero_vad_16k_op15":
            source_file = files[0] if len(files) == 1 else {}
            if component.get("size_bytes") != source_file.get("size_bytes") or component.get("git_blob_sha1") != source_file.get("git_blob_sha1"):
                errors.append("silero_vad_16k_op15: size/Git blob SHA-1 differs from artifacts.manifest.json")
            if component.get("sha256") != source_file.get("sha256"):
                errors.append("silero_vad_16k_op15: file SHA-256 differs from artifacts.manifest.json")
            vad_lock = runtime_lock.get("runtimes", {}).get("silero_vad", {})
            if component.get("sha256") != vad_lock.get("sha256") or component.get("size_bytes") != vad_lock.get("size_bytes"):
                errors.append("silero_vad_16k_op15: SHA-256/size differs from runtime-stack.lock.json")
        elif component_id == "onnxruntime_cpu_linux_x86_64_cp312":
            source_file = files[0] if len(files) == 1 else {}
            if component.get("size_bytes") != source_file.get("size_bytes"):
                errors.append("onnxruntime CPU wheel size differs from artifacts.manifest.json")
            if component.get("sha256") != source_file.get("sha256"):
                errors.append("onnxruntime CPU wheel SHA-256 differs from artifacts.manifest.json")
            ort_lock = runtime_lock.get("runtimes", {}).get("onnxruntime_cpu", {})
            if (
                component.get("version") != ort_lock.get("version")
                or component.get("size_bytes") != ort_lock.get("wheel_size_bytes")
                or component.get("sha256") != ort_lock.get("wheel_sha256")
                or component.get("source", {}).get("revision") != ort_lock.get("version")
            ):
                errors.append("onnxruntime CPU wheel version/size/SHA-256 differs from runtime-stack.lock.json")
            voice = next((item for item in manifest.get("feature_matrix", []) if item.get("feature") == "voice_input"), {})
            if component_id not in voice.get("components", []) or "silero_vad_16k_op15" not in voice.get("components", []):
                errors.append("voice_input must include both the VAD model and its ONNX Runtime CPU dependency")
            ci_evidence = component.get("ci_evidence", {})
            wheelhouse = ort_lock.get("wheelhouse", {})
            support_pack = wheelhouse.get("support_pack", {})
            if component.get("state") != "STAGED_CI_VERIFIED_NOT_INSTALLED":
                errors.append("onnxruntime CPU component must remain staged, CI-verified and not host-installed")
            for field in ("run_id", "source_sha", "artifact_id", "artifact_size_bytes", "artifact_sha256"):
                if ci_evidence.get(field) != support_pack.get(field):
                    errors.append(f"onnxruntime CPU CI evidence {field} differs from runtime-stack.lock.json")
            if (
                ci_evidence.get("wheel_count") != wheelhouse.get("wheel_count")
                or ci_evidence.get("offline_install_verified") is not True
                or ci_evidence.get("silero_onnx_session_verified") is not True
                or ci_evidence.get("execution_provider") != "CPUExecutionProvider"
            ):
                errors.append("onnxruntime CPU wheelhouse CI verification evidence is incomplete")
        else:
            source_file = files[0] if len(files) == 1 else {}
            if component.get("size_bytes") != source_file.get("size_bytes"):
                errors.append(f"{component_id}: file size differs from artifacts.manifest.json")
            if component.get("sha256") != source_file.get("sha256"):
                errors.append(f"{component_id}: file SHA-256 differs from artifacts.manifest.json")

    # Bind the signed Tesseract engine source pin independently from its language-data files.
    tesseract_component = by_id.get("tesseract_5_5_5_runtime", {})
    tesseract_lock = runtime_lock.get("runtimes", {}).get("tesseract", {})
    if (
        tesseract_component.get("version") != tesseract_lock.get("version")
        or tesseract_component.get("source", {}).get("revision") != tesseract_lock.get("commit")
        or tesseract_component.get("license") != tesseract_lock.get("license")
        or tesseract_component.get("provenance", {}).get("tag_signature_verified") is not True
    ):
        errors.append("Tesseract 5.5.5 signed source pin/version/license differs from runtime-stack.lock.json")

    # Bind the embedding, Python cache and OpenShell artifacts to the runtime lock.
    embedding_lock = runtime_lock.get("runtimes", {}).get("ollama", {}).get("model_tags", {}).get("rag_embedding", {})
    embedding = by_id.get("qwen3_embedding_06b_q8_0", {})
    registry_artifacts = runtime_lock.get("acquisition", {}).get("ollama_registry", {}).get("artifacts", [])
    if embedding.get("version") != embedding_lock.get("tag") or embedding.get("model_digest_prefix") != embedding_lock.get("digest_prefix"):
        errors.append("Qwen3 embedding tag/digest differs from runtime-stack.lock.json")
    embedding_artifact = next((item for item in registry_artifacts if item.get("id") == embedding.get("provenance", {}).get("artifact_id")), None)
    if not embedding_artifact or embedding_artifact.get("artifact_sha256") != embedding.get("provenance", {}).get("archive_sha256"):
        errors.append("Qwen3 embedding staged archive SHA-256 differs from runtime-stack.lock.json")

    python_lock = runtime_lock.get("acquisition", {}).get("python_runtime_cache", {})
    python_component = by_id.get("python_runtime_cache_py312", {})
    python_artifact = next((item for item in python_lock.get("artifacts", []) if item.get("id") == python_component.get("provenance", {}).get("artifact_id")), None)
    if not python_artifact or python_artifact.get("artifact_sha256") != python_component.get("archive_sha256"):
        errors.append("Python runtime cache archive SHA-256 differs from runtime-stack.lock.json")
    elif python_artifact.get("size_bytes") != python_component.get("size_bytes"):
        errors.append("Python runtime cache size differs from runtime-stack.lock.json")
    if python_lock.get("workflow_run") != python_component.get("provenance", {}).get("artifact_run_id") or python_lock.get("uv_version") != python_component.get("source", {}).get("revision"):
        errors.append("Python runtime cache run/uv version differs from runtime-stack.lock.json")

    openshell = by_id.get("openshell_v0_1_11", {})
    openshell_lock = runtime_lock.get("acquisition", {}).get("openshell_runtime", {})
    if openshell_lock.get("artifact_state") == "DEFERRED_STAGE_2":
        if openshell.get("state") != "DEFERRED_STAGE_2_NOT_STAGED":
            errors.append("OpenShell stage-2 asset must remain deferred")
        if openshell.get("size_bytes") is not None or openshell.get("archive_sha256") is not None:
            errors.append("OpenShell deferred component cannot claim staged bytes or archive SHA-256")
        provenance = openshell.get("provenance", {})
        if any(key in provenance for key in ("artifact_id", "artifact_run_id", "archive_bytes", "archive_sha256")):
            errors.append("OpenShell deferred component cannot retain expired Actions artifact identifiers")
        if openshell_lock.get("artifact_id") is not None or openshell_lock.get("artifact_bytes") != 0 or openshell_lock.get("artifact_sha256") is not None or openshell_lock.get("expires_on") is not None:
            errors.append("OpenShell deferred runtime lock must not claim an expired artifact")
    else:
        if (openshell_lock.get("artifact_id") != openshell.get("provenance", {}).get("artifact_id") or openshell_lock.get("artifact_sha256") != openshell.get("archive_sha256") or openshell_lock.get("artifact_bytes") != openshell.get("size_bytes")):
            errors.append("OpenShell artifact id/SHA-256 differs from runtime-stack.lock.json")
        # The source commit remains pinned even though the Stage 2 binary is not staged.\n    if openshell_lock.get("tag_commit") != openshell.get("source", {}).get("revision"):
        errors.append("OpenShell source commit differs from runtime-stack.lock.json")

    ollama_lock = runtime_lock.get("runtimes", {}).get("ollama", {})
    ollama_component = by_id.get("ollama_runtime_linux_amd64_v04016", {})
    if ollama_component.get("version") != ollama_lock.get("version") or ollama_component.get("sha256") != ollama_lock.get("linux_amd64_archive_sha256"):
        errors.append("Ollama runtime version/SHA-256 differs from runtime-stack.lock.json")
    piper_lock = runtime_lock.get("runtimes", {}).get("piper", {})
    piper_component = by_id.get("piper_runtime_linux_x86_64_v180", {})
    if piper_component.get("version") != piper_lock.get("version") or piper_component.get("sha256") != piper_lock.get("linux_x86_64_wheel_sha256"):
        errors.append("Piper runtime version/SHA-256 differs from runtime-stack.lock.json")

    whisper_lock = runtime_lock.get("runtimes", {}).get("whisper_cpp", {})
    whisper_runtime = by_id.get("whisper_cpp_runtime_1_9_5", {})
    if whisper_runtime.get("version") != whisper_lock.get("version") or whisper_runtime.get("source", {}).get("revision") != whisper_lock.get("commit"):
        errors.append("whisper.cpp runtime version/commit differs from runtime-stack.lock.json")
    tesseract_lock = runtime_lock.get("runtimes", {}).get("tesseract", {})
    tesseract_runtime = by_id.get("tesseract_5_5_5_runtime", {})
    if tesseract_runtime.get("version") != tesseract_lock.get("version") or tesseract_runtime.get("source", {}).get("revision") != tesseract_lock.get("commit"):
        errors.append("Tesseract runtime version/commit differs from runtime-stack.lock.json")
    return errors


def main() -> int:
    manifest = load_json(MANIFEST_PATH)
    runtime_lock = load_json(RUNTIME_LOCK_PATH)
    artifacts_manifest = load_json(ARTIFACTS_PATH)
    errors = validate_manifest(manifest, runtime_lock, artifacts_manifest)
    if errors:
        for error in errors:
            print(f"ERROR: {error}")
        return 1
    print(
        "Offline Core mini candidate inventory valid: "
        f"{len(manifest['components'])} components, "
        f"{manifest['size_budget']['known_candidate_payload_bytes']:,} known payload bytes; "
        "NOT SHIPPABLE."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
