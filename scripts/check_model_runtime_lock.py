#!/usr/bin/env python3
"""Validate pinned model/runtime and sandbox artifact inventory without downloading or installing."""
from __future__ import annotations

import json
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
SHA256 = re.compile(r"^[0-9a-f]{64}$")


def fail(message: str) -> None:
    raise ValueError(message)


def require(condition: bool, message: str) -> None:
    if not condition:
        fail(message)


def read_json(path: Path) -> dict[str, Any]:
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        fail(f"{path.relative_to(ROOT)}: cannot parse JSON ({type(exc).__name__})")
    require(isinstance(value, dict), f"{path.relative_to(ROOT)}: top-level object required")
    return value


def digest(value: Any, label: str) -> None:
    require(isinstance(value, str) and SHA256.fullmatch(value) is not None, f"{label}: invalid SHA-256")


def expiry(value: Any, label: str) -> None:
    require(isinstance(value, str), f"{label}: expiry timestamp required")
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        fail(f"{label}: invalid ISO-8601 expiry")
    require(parsed.tzinfo is not None, f"{label}: expiry must include timezone")
    require(parsed > datetime.now(timezone.utc), f"{label}: artifact is expired")


def artifact(record: dict[str, Any], label: str, *, inner_hash: bool = False) -> int:
    require(isinstance(record.get("id"), int) and record["id"] > 0, f"{label}: artifact ID missing")
    require(isinstance(record.get("name"), str) and record["name"], f"{label}: artifact name missing")
    require(isinstance(record.get("size_bytes"), int) and record["size_bytes"] > 0, f"{label}: invalid size")
    digest(record.get("artifact_sha256"), f"{label}.artifact_sha256")
    if inner_hash:
        digest(record.get("sha256"), f"{label}.sha256")
    return record["size_bytes"]



OPEN_SHELL_ASSETS = {
    "openshell_0.1.11-1_amd64.deb",
    "openshell-gateway-x86_64-unknown-linux-gnu.tar.gz",
    "openshell-sandbox-x86_64-unknown-linux-musl.tar.gz",
    "openshell-supervisor-x86_64-unknown-linux-gnu.tar.gz",
    "openshell-driver-vm-x86_64-unknown-linux-gnu.tar.gz",
    "openshell-driver-docker-x86_64-unknown-linux-gnu.tar.gz",
    "openshell-driver-podman-x86_64-unknown-linux-gnu.tar.gz",
    "openshell-prover-x86_64-unknown-linux-musl.tar.gz",
}


def validate_openshell_runtime(openshell: dict[str, Any], root: Path = ROOT) -> int:
    """Validate the selected OpenShell manifest and staging state without installing it."""
    require(isinstance(openshell, dict), "openshell_runtime metadata missing")
    require(openshell.get("install_state") == "CANDIDATE_NOT_INSTALLED", "OpenShell must remain candidate/not installed")
    require(openshell.get("target") == "Ubuntu 24.04 x86_64", "OpenShell target mismatch")
    version = openshell.get("version")
    require(isinstance(version, str) and len(version.split(".")) == 3 and all(part.isdigit() for part in version.split(".")), "OpenShell version invalid")
    tag_commit = openshell.get("tag_commit")
    require(isinstance(tag_commit, str) and re.fullmatch(r"[0-9a-f]{40}", tag_commit), "OpenShell tag commit invalid")
    require(openshell.get("artifact_name") == f"openshell-v{version}-ubuntu24.04-x86_64", "OpenShell artifact name/version mismatch")
    try:
        import yaml
        manifest_path = root / "infra" / "sandbox" / f"openshell-v{version}-manifest.yaml"
        manifest = yaml.safe_load(manifest_path.read_text(encoding="utf-8"))
    except Exception as exc:
        fail(f"OpenShell manifest cannot be parsed ({type(exc).__name__})")
    require(isinstance(manifest, dict), "OpenShell manifest top-level mapping required")
    require(manifest.get("version") == version and manifest.get("tag") == f"v{version}", "OpenShell manifest filename/version mismatch")
    require(manifest.get("tag_commit") == tag_commit, "OpenShell runtime lock commit differs from manifest")
    require(manifest.get("tag_commit_signature") == "GITHUB_VERIFIED", "OpenShell tag signature has not been verified")
    require(manifest.get("status") == "CANDIDATE_NOT_INSTALLED", "OpenShell manifest must remain candidate/not installed")
    require(manifest.get("license") == "Apache-2.0", "OpenShell license mismatch")
    require(manifest.get("target_platform", {}).get("os") == "Ubuntu 24.04", "OpenShell manifest OS mismatch")
    require(manifest.get("target_platform", {}).get("architecture") == "x86_64", "OpenShell manifest architecture mismatch")
    require(manifest.get("artifact_policy", {}).get("install_before_host_preflight") is False, "OpenShell install must wait for host preflight")
    listed = manifest.get("assets")
    require(isinstance(listed, list) and len(listed) == len(OPEN_SHELL_ASSETS), "OpenShell asset list incomplete")
    names = [item.get("name") for item in listed if isinstance(item, dict)]
    require(len(names) == len(listed) and set(names) == OPEN_SHELL_ASSETS, "OpenShell manifest asset set mismatch")
    for index, item in enumerate(listed):
        digest(item.get("sha256"), f"openshell.assets[{index}].sha256")
        require(isinstance(item.get("bytes"), int) and item["bytes"] > 0, f"openshell.assets[{index}].bytes invalid")

    if openshell.get("artifact_state") == "DEFERRED_STAGE_2":
        require(openshell.get("workflow_run") is None and openshell.get("artifact_id") is None, "deferred Stage 2 OpenShell must not claim a downloadable artifact")
        require(openshell.get("artifact_bytes") == 0 and openshell.get("artifact_sha256") is None, "deferred Stage 2 OpenShell must not claim staged bytes or SHA-256")
        require(openshell.get("expires_on") is None, "deferred Stage 2 OpenShell must not retain an expired artifact expiry")
        require(isinstance(openshell.get("deferred_reason"), str) and "Stage 2" in openshell["deferred_reason"], "deferred OpenShell reason must identify the Stage 2 boundary")
        return 0

    if openshell.get("artifact_state") == "PENDING_VERIFICATION":
        require(openshell.get("workflow_run") is None and openshell.get("artifact_id") is None, "pending OpenShell artifact must not claim a run or ID")
        require(openshell.get("artifact_bytes") == 0 and openshell.get("artifact_sha256") is None, "pending OpenShell artifact must not claim verified bytes or digest")
        require(openshell.get("expires_on") is None, "pending OpenShell artifact must not claim an expiry")
        previous = openshell.get("previous_verified_artifact")
        require(isinstance(previous, dict), "pending OpenShell refresh must preserve the prior verified fallback")
        previous_version = previous.get("version")
        require(isinstance(previous_version, str) and len(previous_version.split(".")) == 3 and all(part.isdigit() for part in previous_version.split(".")), "fallback OpenShell version invalid")
        require(tuple(map(int, previous_version.split("."))) < tuple(map(int, version.split("."))), "OpenShell fallback must be older than the selected candidate")
        require(previous.get("artifact_name") == f"openshell-v{previous_version}-ubuntu24.04-x86_64", "fallback OpenShell artifact name mismatch")
        require(isinstance(previous.get("workflow_run"), int) and previous["workflow_run"] > 0, "fallback OpenShell workflow run missing")
        require(isinstance(previous.get("artifact_id"), int) and previous["artifact_id"] > 0, "fallback OpenShell artifact ID missing")
        require(isinstance(previous.get("artifact_bytes"), int) and previous["artifact_bytes"] > 0, "fallback OpenShell artifact size invalid")
        digest(previous.get("artifact_sha256"), "fallback OpenShell artifact SHA-256")
        expiry(previous.get("expires_on"), "fallback OpenShell artifact")
        return previous["artifact_bytes"]

    require(openshell.get("artifact_state") == "VERIFIED_DOWNLOADED_NOT_INSTALLED", "OpenShell artifact state invalid")
    require(isinstance(openshell.get("workflow_run"), int) and openshell["workflow_run"] > 0, "OpenShell workflow run missing")
    require(isinstance(openshell.get("artifact_id"), int) and openshell["artifact_id"] > 0, "OpenShell artifact ID missing")
    require(isinstance(openshell.get("artifact_bytes"), int) and openshell["artifact_bytes"] > 0, "OpenShell artifact size invalid")
    digest(openshell.get("artifact_sha256"), "OpenShell artifact SHA-256")
    expiry(openshell.get("expires_on"), "OpenShell artifact")
    return openshell["artifact_bytes"]


def validate_offline_runtime_pins(runtimes: dict[str, Any], requirements_text: str) -> None:
    """Keep the selected CPU VAD and security-patched OCR engine pins explicit."""
    tesseract = runtimes.get("tesseract")
    require(isinstance(tesseract, dict), "Tesseract runtime metadata missing")
    require(tesseract.get("version") == "5.5.5", "Tesseract must remain pinned to security release 5.5.5")
    require(tesseract.get("commit") == "4292f6890aa86ef64eba32090358f40f69dd6d28", "Tesseract 5.5.5 source commit mismatch")
    require(tesseract.get("license") == "Apache-2.0", "Tesseract license mismatch")
    require(tesseract.get("binary_downloaded") is False, "Tesseract engine must not be claimed downloaded before packaging")
    require(tesseract.get("install_state") == "LANGUAGE_DATA_DOWNLOADED_ENGINE_AND_LEPTONICA_NOT_ACQUIRED", "Tesseract engine/shared-library blocker must remain explicit")

    ort = runtimes.get("onnxruntime_cpu")
    require(isinstance(ort, dict), "ONNX Runtime CPU metadata missing")
    require(ort.get("version") == "1.32.0", "ONNX Runtime CPU version mismatch")
    require(ort.get("license") == "MIT", "ONNX Runtime CPU license mismatch")
    require(ort.get("python") == "CPython 3.12", "ONNX Runtime wheel Python ABI mismatch")
    require(ort.get("target") == "Ubuntu 24.04 x86_64; manylinux_2_28+", "ONNX Runtime wheel target mismatch")
    require(ort.get("wheel") == "onnxruntime-1.32.0-cp312-cp312-manylinux_2_28_x86_64.whl", "ONNX Runtime CPU wheel filename mismatch")
    require(ort.get("wheel_size_bytes") == 27780211, "ONNX Runtime CPU wheel size mismatch")
    digest(ort.get("wheel_sha256"), "onnxruntime_cpu.wheel_sha256")
    require(ort.get("wheel_sha256") == "99e1074c4b2197accd5073052a465361be17b89c093b8ffb6e6bd8f986c52df8", "ONNX Runtime CPU wheel digest mismatch")
    require(str(ort.get("wheel_url", "")).startswith("https://files.pythonhosted.org/"), "ONNX Runtime wheel must use canonical PyPI file hosting")
    require(ort.get("activation") == "OPTIONAL_DISABLED_UNTIL_P6_ACCEPTANCE", "ONNX Runtime VAD must remain disabled pending P6 acceptance")
    require("onnxruntime==1.32.0" in requirements_text.splitlines(), "VAD runtime requirements pin differs from runtime lock")

    ort_state = ort.get("install_state")
    vad = runtimes.get("silero_vad")
    require(isinstance(vad, dict), "Silero VAD metadata missing")
    require("ONNX Runtime CPU 1.32.0" in vad.get("runtime", ""), "Silero VAD runtime does not reference the pinned ONNX Runtime")
    if ort_state == "PINNED_PENDING_SUPPORT_PACK_BUILD":
        require(vad.get("install_state") == "MODEL_DOWNLOADED_RUNTIME_PINNED_PENDING_WHEELHOUSE_BUILD", "Silero VAD pending build state mismatch")
    elif ort_state == "WHEELHOUSE_STAGED_CI_VERIFIED_NOT_INSTALLED":
        wheelhouse = ort.get("wheelhouse")
        require(isinstance(wheelhouse, dict), "ONNX Runtime wheelhouse CI evidence missing")
        require(wheelhouse.get("python") == "CPython 3.12" and wheelhouse.get("platform") == "Ubuntu 24.04 x86_64", "ONNX Runtime wheelhouse target mismatch")
        require(wheelhouse.get("wheel_count") == 5, "ONNX Runtime wheelhouse must contain five resolved wheels")
        expected_packages = {
            "onnxruntime": "1.32.0",
            "flatbuffers": "25.12.19",
            "numpy": "2.5.5",
            "packaging": "26.4",
            "protobuf": "7.36.2",
        }
        actual_packages = {item.get("name"): item.get("version") for item in wheelhouse.get("packages", []) if isinstance(item, dict)}
        require(actual_packages == expected_packages, "ONNX Runtime wheelhouse dependency versions differ from verified CI closure")
        require(wheelhouse.get("offline_install_verified") is True, "ONNX Runtime offline installation is not CI-verified")
        require(wheelhouse.get("silero_onnx_session_verified") is True, "Silero ONNX graph session is not CI-verified")
        require(wheelhouse.get("execution_provider") == "CPUExecutionProvider", "Silero VAD must be verified with CPUExecutionProvider")
        evidence = wheelhouse.get("support_pack")
        require(isinstance(evidence, dict), "ONNX Runtime support-pack artifact evidence missing")
        require(isinstance(evidence.get("run_id"), int) and evidence["run_id"] > 0, "ONNX Runtime support-pack run ID missing")
        require(isinstance(evidence.get("artifact_id"), int) and evidence["artifact_id"] > 0, "ONNX Runtime support-pack artifact ID missing")
        require(isinstance(evidence.get("artifact_size_bytes"), int) and evidence["artifact_size_bytes"] > 0, "ONNX Runtime support-pack artifact size missing")
        require(bool(re.fullmatch(r"[0-9a-f]{40}", str(evidence.get("source_sha", "")))), "ONNX Runtime support-pack source SHA invalid")
        digest(evidence.get("artifact_sha256"), "onnxruntime_cpu.support_pack.artifact_sha256")
        require(evidence.get("artifact_name") == "alandi-offline-core-01-runtime-and-speech-v1", "ONNX Runtime support-pack artifact name mismatch")
        require(vad.get("install_state") == "MODEL_AND_CPU_RUNTIME_STAGED_CI_VERIFIED_NOT_INSTALLED", "Silero VAD staged CI state mismatch")
        require(vad.get("ci_verified_runtime") == "onnxruntime_cpu" and vad.get("execution_provider") == "CPUExecutionProvider", "Silero VAD runtime evidence mismatch")
    else:
        fail(f"Unsupported ONNX Runtime CPU install state: {ort_state}")


def main() -> int:
    try:
        lock = read_json(ROOT / "models/runtime-stack.lock.json")
        requirements_path = ROOT / "models/requirements-vad-runtime.txt"
        try:
            requirements_text = requirements_path.read_text(encoding="utf-8")
        except OSError as exc:
            fail(f"models/requirements-vad-runtime.txt: cannot read ({type(exc).__name__})")
        validate_offline_runtime_pins(lock.get("runtimes", {}), requirements_text)
        require(lock.get("schema_version") == 1, "runtime-stack.lock.json: schema_version must be 1")
        require(lock.get("status") == "ARTIFACTS_VERIFIED_NOT_INSTALLED", "runtime lock must not imply installed runtimes")
        acquisition = lock.get("acquisition")
        require(isinstance(acquisition, dict), "runtime lock: acquisition object required")
        require(acquisition.get("state") == "VERIFIED_DOWNLOADED_NOT_INSTALLED", "acquisition state must remain downloaded/not installed")
        require(acquisition.get("target_installation") == "NOT_STARTED_HOST_PLATFORM_NOT_VERIFIED", "target host must remain explicitly unverified")

        seen_ids: set[int] = set()
        external = acquisition.get("external_cache")
        require(isinstance(external, dict), "external_cache metadata missing")
        require(isinstance(external.get("artifact_id"), int), "external_cache artifact ID missing")
        seen_ids.add(external["artifact_id"])
        require(isinstance(external.get("artifact_name"), str) and external["artifact_name"], "external_cache artifact name missing")
        require(isinstance(external.get("artifact_bytes"), int) and external["artifact_bytes"] > 0, "external_cache size invalid")
        digest(external.get("artifact_sha256"), "external_cache.archive_sha256")
        expiry(external.get("expires_on"), "external_cache")

        ollama = acquisition.get("ollama_registry")
        require(isinstance(ollama, dict) and isinstance(ollama.get("artifacts"), list), "ollama_registry artifacts missing")
        require(len(ollama["artifacts"]) == 5, "ollama_registry must contain four packages and one lock")
        ollama_bytes = 0
        for index, record in enumerate(ollama["artifacts"]):
            ollama_bytes += artifact(record, f"ollama_registry[{index}]", inner_hash=True)
            require(record["id"] not in seen_ids, "duplicate Actions artifact ID")
            seen_ids.add(record["id"])
        require(ollama_bytes == ollama.get("artifact_bytes"), "ollama_registry artifact_bytes mismatch")
        require(ollama.get("package_count") == 4, "ollama_registry package_count must be four")
        expiry(ollama.get("expires_on"), "ollama_registry")

        python_cache = acquisition.get("python_runtime_cache")
        require(isinstance(python_cache, dict) and isinstance(python_cache.get("artifacts"), list), "python_runtime_cache artifacts missing")
        require(python_cache.get("target") == "Ubuntu 24.04 x86_64", "python runtime cache target mismatch")
        require(python_cache.get("offline_sync_verified") is True and python_cache.get("pip_check_verified") is True, "python cache offline checks not verified")
        python_bytes = 0
        for index, record in enumerate(python_cache["artifacts"]):
            python_bytes += artifact(record, f"python_runtime_cache[{index}]")
            require(record["id"] not in seen_ids, "duplicate Actions artifact ID")
            seen_ids.add(record["id"])
        require(python_bytes == python_cache.get("artifact_bytes"), "python_runtime_cache artifact_bytes mismatch")
        expiry(python_cache.get("expires_on"), "python_runtime_cache")

        bonsai = acquisition.get("bonsai_helper")
        require(isinstance(bonsai, dict), "bonsai_helper metadata missing")
        require(bonsai.get("install_state") == "DOWNLOADED_VERIFIED_NOT_INSTALLED", "Bonsai helper must remain uninstalled")
        digest(bonsai.get("artifact_sha256"), "bonsai_helper.archive_sha256")
        digest(bonsai.get("model_file_sha256"), "bonsai_helper.model_file_sha256")
        require(isinstance(bonsai.get("artifact_id"), int) and bonsai["artifact_id"] not in seen_ids, "Bonsai artifact ID invalid/duplicate")
        seen_ids.add(bonsai["artifact_id"])
        require(isinstance(bonsai.get("artifact_bytes"), int) and bonsai["artifact_bytes"] > 0, "Bonsai artifact size invalid")
        expiry(bonsai.get("expires_on"), "bonsai_helper")

        openshell = acquisition.get("openshell_runtime")
        openshell_bytes = validate_openshell_runtime(openshell, ROOT)
        if openshell.get("artifact_state") == "VERIFIED_DOWNLOADED_NOT_INSTALLED":
            require(openshell["artifact_id"] not in seen_ids, "duplicate Actions artifact ID")
            seen_ids.add(openshell["artifact_id"])

        expected_total = external["artifact_bytes"] + ollama_bytes + python_bytes + bonsai["artifact_bytes"] + openshell_bytes
        require(acquisition.get("total_all_artifact_bytes") == expected_total, "total_all_artifact_bytes mismatch")

        bonsai_manifest = read_json(ROOT / "models/manifest-prismml-bonsai.json")
        source = bonsai_manifest.get("source", {})
        runtime = bonsai_manifest.get("runtime", {})
        require(source.get("sha256") == bonsai.get("model_file_sha256"), "Bonsai source hash differs from acquisition lock")
        require(source.get("license") == "Apache-2.0", "Bonsai license mismatch")
        require(runtime.get("install_enabled") is False and runtime.get("ollama_compatible") is False, "Bonsai must remain disabled and not Ollama-compatible")

        try:
            import yaml
            sandbox_manifests = list((ROOT / "infra/sandbox").glob("openshell-v*-manifest.yaml"))
            require(bool(sandbox_manifests), "pinned OpenShell manifest missing")
            def version_key(path: Path) -> tuple[int, int, int]:
                match = re.fullmatch(r"openshell-v(\d+)\.(\d+)\.(\d+)-manifest\.yaml", path.name)
                require(match is not None, f"invalid OpenShell manifest filename: {path.name}")
                return tuple(int(part) for part in match.groups())
            sandbox_manifest = max(sandbox_manifests, key=version_key)
            sandbox = yaml.safe_load(sandbox_manifest.read_text(encoding="utf-8"))
        except Exception as exc:  # parser/environment failure is a hard gate
            fail(f"OpenShell manifest cannot be parsed ({type(exc).__name__})")
        require(isinstance(sandbox, dict), "OpenShell manifest top-level mapping required")
        require(sandbox.get("version") == ".".join(map(str, version_key(sandbox_manifest))), "OpenShell filename/version mismatch")
        require(sandbox.get("tag") == f"v{sandbox.get('version')}", "OpenShell tag/version mismatch")
        require(openshell.get("version") == sandbox.get("version"), "OpenShell runtime lock version differs from current manifest")
        require(openshell.get("tag_commit") == sandbox.get("tag_commit"), "OpenShell runtime lock commit differs from current manifest")
        require(openshell.get("artifact_name") == f"openshell-v{openshell.get('version')}-ubuntu24.04-x86_64", "OpenShell artifact name/version mismatch")
        require(sandbox.get("status") == "CANDIDATE_NOT_INSTALLED", "OpenShell manifest must remain candidate/not installed")
        require(sandbox.get("license") == "Apache-2.0", "OpenShell license mismatch")
        require(sandbox.get("artifact_policy", {}).get("install_before_host_preflight") is False, "OpenShell install must wait for host preflight")
        assets = sandbox.get("assets")
        require(isinstance(assets, list) and len(assets) >= 5, "OpenShell asset list incomplete")
        for index, item in enumerate(assets):
            digest(item.get("sha256"), f"openshell.assets[{index}].sha256")
            require(isinstance(item.get("bytes"), int) and item["bytes"] > 0, f"openshell.assets[{index}].bytes invalid")
        package_script = (ROOT / "scripts/package_offline_core_artifact.sh").read_text(encoding="utf-8")
        require("models/runtime-stack.lock.json" in package_script, "support pack must read the selected OpenShell version from the runtime lock")
        require('openshell-v${OPENSHELL_VERSION}-ubuntu24.04-x86_64' in package_script, "support pack must derive its OpenShell artifact name from the locked version")

    except ValueError as exc:
        print(f"MODEL RUNTIME INVENTORY FAILED: {exc}")
        return 1
    print(f"MODEL RUNTIME INVENTORY OK: {len(seen_ids)} unique, unexpired staging artifacts; no target runtime enabled")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
