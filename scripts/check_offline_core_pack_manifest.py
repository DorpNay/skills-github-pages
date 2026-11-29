#!/usr/bin/env python3
"""Validate the owner-downloadable Offline Core support-assets contract."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def require(condition: bool, message: str) -> None:
    if not condition:
        raise ValueError(message)


def main() -> int:
    try:
        pack = json.loads((ROOT / "models/offline-core-pack.manifest.json").read_text(encoding="utf-8"))
        models = json.loads((ROOT / "models/artifacts.manifest.json").read_text(encoding="utf-8"))
        provenance = (ROOT / "infra/license/provenance_manifest.yaml").read_text(encoding="utf-8")
        workflow = (ROOT / ".github/workflows/offline-core-pack.yml").read_text(encoding="utf-8")
        package_script = (ROOT / "scripts/package_offline_core_artifact.sh").read_text(encoding="utf-8")
        download_script = (ROOT / "scripts/download_offline_core_pack.sh").read_text(encoding="utf-8")
    except (OSError, json.JSONDecodeError) as exc:
        print(f"OFFLINE SUPPORT-ASSETS MANIFEST FAILED: {type(exc).__name__}: {exc}")
        return 1
    try:
        require(pack.get("schema_version") == 1, "unsupported pack schema")
        require(pack.get("id") == "alandi-offline-core-support-assets", "support-assets id mismatch")
        require(pack.get("bundle_role") == "optional_support_assets_only", "bundle must be explicitly support-assets-only")
        require(pack.get("is_complete_offline_core") is False, "support-assets bundle must not claim to be Offline Core")
        require(pack.get("is_full_alandi_installer") is False, "support-assets bundle must not claim to install full aLandi")
        require(pack.get("single_archive") is False, "current three-archive asset staging must not claim single-archive delivery")
        require(pack.get("target_product_spec") == "docs/ALANDI_OFFLINE_CORE_PACK_RU.md", "mini-edition product spec missing")
        require(pack.get("future_core_delivery") == "one compact platform-appropriate archive downloaded/exported from Settings", "future single-archive Settings delivery contract missing")
        artifacts = {item["id"]: item for item in pack.get("artifacts", [])}
        require(set(artifacts) == {"bootstrap", "runtime_and_speech", "helpers_and_server_runtime"}, "three pack groups required")
        expected_names = {
            "alandi-offline-core-00-bootstrap-v1",
            "alandi-offline-core-01-runtime-and-speech-v1",
            "alandi-offline-core-02-helpers-and-server-runtime-v1",
        }
        require({item["name"] for item in artifacts.values()} == expected_names, "artifact names drifted")
        policy = pack.get("repository_policy", {})
        require(policy.get("weights_in_git") is False, "model weights must stay outside Git")
        require(policy.get("automatic_installation") is False, "automatic installation forbidden")
        require(policy.get("pack_artifact_retention_days") == 90, "retention must be 90 days")
        for key in ("runtime_and_speech", "helpers_and_server_runtime"):
            require(0 < artifacts[key].get("max_bytes", 0) < 10_000_000_000, "artifact budget invalid")
        estimated = sum(artifacts[key].get("estimated_bytes", 0) for key in ("runtime_and_speech", "helpers_and_server_runtime"))
        require(pack.get("estimated_total_payload_bytes") == estimated, "support-assets total size estimate drifted")
        models_by_id = {item["id"]: item for item in models.get("packages", [])}
        voice = models_by_id.get("qwen3_tts_voice_clone_06b")
        require(voice is not None, "Qwen3-TTS candidate missing")
        require(voice.get("repo_id") == "Qwen/Qwen3-TTS-12Hz-0.6B-Base", "voice source mismatch")
        require(voice.get("revision") == "5d83992436eae1d760afd27aff78a71d676296fc", "voice revision is not immutable")
        require(voice.get("download") is True and voice.get("estimated_download_bytes") == 2_800_000_000, "voice estimate missing")
        primary = models_by_id.get("qwen35_uncensored_main")
        comparator = models_by_id.get("qwen35_4b_base_reference")
        require(primary and primary.get("download") is False, "owner-supplied primary model must remain excluded")
        require(comparator and "qwen35_4b_base_reference" in str(pack.get("excluded")), "4B comparator exclusion missing")
        require("ship: false" in provenance and "qwen3-tts-12hz-0-6b-base-voice-clone" in provenance, "voice provenance must be evaluation-only")
        require("retention-days: 90" in workflow, "workflow retention drifted")
        require("support-assets bundle" in workflow, "workflow must label output as support assets")
        require("support assets" in download_script, "downloader must identify support-assets output")
        require("not the mini-edition" in package_script, "runtime archive must not claim to be the mini-edition")
        require("qwen35_base_4b" not in package_script, "4B comparator must not be downloaded")
        require("sha256sum -c SHA256SUMS" in download_script, "download script must verify each archive")
        require("sudo " not in package_script and "systemctl " not in package_script, "packaging must not configure host")
    except (KeyError, ValueError) as exc:
        print(f"OFFLINE SUPPORT-ASSETS MANIFEST FAILED: {exc}")
        return 1
    print("OFFLINE SUPPORT-ASSETS MANIFEST OK: 3 auxiliary groups; not Offline Core/full installer; primary/4B excluded; no auto-install")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
