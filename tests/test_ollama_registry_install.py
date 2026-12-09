from __future__ import annotations

import hashlib
import json
from pathlib import Path

import pytest

from scripts.install_ollama_registry_model import InstallError, install, main, verify_installed


def _digest(data: bytes) -> str:
    return "sha256:" + hashlib.sha256(data).hexdigest()


def make_package(tmp_path: Path):
    package = tmp_path / "package"
    (package / "metadata").mkdir(parents=True)
    (package / "registry").mkdir()
    (package / "config").mkdir()
    (package / "model").mkdir()
    (package / "license").mkdir()

    config = b'{"architecture":"test"}'
    model = b"pinned model layer"
    license_text = b"MIT License\n"
    config_path = package / "config" / "config.json"
    model_path = package / "model" / "model.gguf"
    license_path = package / "license" / "LICENSE"
    config_path.write_bytes(config)
    model_path.write_bytes(model)
    license_path.write_bytes(license_text)

    config_digest, model_digest, license_digest = _digest(config), _digest(model), _digest(license_text)
    config_type = "application/vnd.docker.container.image.v1+json"
    model_type = "application/vnd.ollama.image.model"
    license_type = "application/vnd.ollama.image.license"
    manifest = {
        "schemaVersion": 2,
        "config": {"mediaType": config_type, "digest": config_digest, "size": len(config)},
        "layers": [
            {"mediaType": model_type, "digest": model_digest, "size": len(model)},
            {"mediaType": license_type, "digest": license_digest, "size": len(license_text)},
        ],
    }
    raw_manifest = json.dumps(manifest, sort_keys=True).encode()
    (package / "registry" / "manifest.json").write_bytes(raw_manifest)
    metadata = {
        "schema_version": 1,
        "id": "test_model",
        "namespace": "library",
        "model": "tiny",
        "tag": "test",
        "registry_manifest_digest": _digest(raw_manifest),
        "files": {
            "registry_manifest": "registry/manifest.json",
            "config": "config/config.json",
            "model": "model/model.gguf",
            "license": "license/LICENSE",
        },
    }
    (package / "metadata" / "package-metadata.json").write_text(json.dumps(metadata), encoding="utf-8")
    pinned = {
        "schema_version": 1,
        "models": [{
            "id": "test_model",
            "namespace": "library",
            "model": "tiny",
            "tag": "test",
            "manifest_sha256": hashlib.sha256(raw_manifest).hexdigest(),
            "config": {"media_type": config_type, "digest": config_digest, "size_bytes": len(config)},
            "layers": [
                {"media_type": model_type, "digest": model_digest, "size_bytes": len(model)},
                {"media_type": license_type, "digest": license_digest, "size_bytes": len(license_text)},
            ],
        }],
    }
    registry_pin = tmp_path / "registry-pins.json"
    registry_pin.write_text(json.dumps(pinned), encoding="utf-8")
    return package, registry_pin, config, model, license_text


def test_install_copies_only_exact_pinned_ollama_blobs_and_manifest(tmp_path: Path):
    package, registry_pin, config, model, license_text = make_package(tmp_path)
    models_dir = tmp_path / "ollama-models"

    assert install(package, models_dir, registry_pin) == "tiny:test"

    assert (models_dir / "blobs" / ("sha256-" + hashlib.sha256(config).hexdigest())).read_bytes() == config
    assert (models_dir / "blobs" / ("sha256-" + hashlib.sha256(model).hexdigest())).read_bytes() == model
    assert (models_dir / "blobs" / ("sha256-" + hashlib.sha256(license_text).hexdigest())).read_bytes() == license_text
    assert (models_dir / "manifests" / "registry.ollama.ai" / "library" / "tiny" / "test").is_file()


def test_install_verifies_each_source_when_config_and_layer_share_a_digest(tmp_path: Path):
    package, registry_pin, config, _model, _license_text = make_package(tmp_path)
    manifest_path = package / "registry" / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest["layers"][0]["digest"] = _digest(config)
    manifest["layers"][0]["size"] = len(config)
    raw_manifest = json.dumps(manifest, sort_keys=True).encode()
    manifest_path.write_bytes(raw_manifest)

    metadata_path = package / "metadata" / "package-metadata.json"
    metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
    metadata["registry_manifest_digest"] = _digest(raw_manifest)
    metadata_path.write_text(json.dumps(metadata), encoding="utf-8")

    pinned = json.loads(registry_pin.read_text(encoding="utf-8"))
    entry = pinned["models"][0]
    entry["manifest_sha256"] = hashlib.sha256(raw_manifest).hexdigest()
    entry["layers"][0]["digest"] = _digest(config)
    entry["layers"][0]["size_bytes"] = len(config)
    registry_pin.write_text(json.dumps(pinned), encoding="utf-8")

    # The config source is valid, but the distinct layer source is not. A
    # duplicate digest must never let the valid config mask the bad layer.
    (package / "model" / "model.gguf").write_bytes(b"tampered model source")
    models_dir = tmp_path / "ollama-models"

    with pytest.raises(InstallError, match="source blob failed SHA-256 or size verification"):
        install(package, models_dir, registry_pin)

    assert not (models_dir / "blobs").exists()


def test_install_rejects_symlinked_package_root(tmp_path: Path):
    package, registry_pin, *_ = make_package(tmp_path)
    package_link = tmp_path / "package-link"
    package_link.symlink_to(package, target_is_directory=True)
    with pytest.raises(InstallError, match="symlink"):
        install(package_link, tmp_path / "ollama-models", registry_pin)


def test_install_rejects_symlinked_package_subdirectory(tmp_path: Path):
    package, registry_pin, *_ = make_package(tmp_path)
    outside = tmp_path / "outside"
    outside.mkdir()
    (outside / "config.json").write_text("attacker controlled", encoding="utf-8")
    (package / "config" / "config.json").unlink()
    (package / "config").rmdir()
    (package / "config").symlink_to(outside, target_is_directory=True)
    with pytest.raises(InstallError, match="symlink"):
        install(package, tmp_path / "ollama-models", registry_pin)


def test_install_rejects_symlinked_blob_directory_before_writing(tmp_path: Path):
    package, registry_pin, *_ = make_package(tmp_path)
    models_dir = tmp_path / "ollama-models"
    models_dir.mkdir()
    outside = tmp_path / "outside"
    outside.mkdir()
    (models_dir / "blobs").symlink_to(outside, target_is_directory=True)
    with pytest.raises(InstallError, match="symlink"):
        install(package, models_dir, registry_pin)
    assert list(outside.iterdir()) == []


def test_install_rejects_symlinked_manifest_directory_before_writing(tmp_path: Path):
    package, registry_pin, *_ = make_package(tmp_path)
    models_dir = tmp_path / "ollama-models"
    outside = tmp_path / "outside"
    outside.mkdir()
    registry_root = models_dir / "manifests" / "registry.ollama.ai"
    registry_root.mkdir(parents=True)
    (registry_root / "library").symlink_to(outside, target_is_directory=True)
    with pytest.raises(InstallError, match="symlink"):
        install(package, models_dir, registry_pin)
    assert list(outside.iterdir()) == []


def test_install_rejects_manifest_that_does_not_match_the_immutable_pin(tmp_path: Path):
    package, registry_pin, *_ = make_package(tmp_path)
    metadata_path = package / "metadata" / "package-metadata.json"
    metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
    metadata["registry_manifest_digest"] = "sha256:" + ("0" * 64)
    metadata_path.write_text(json.dumps(metadata), encoding="utf-8")
    with pytest.raises(InstallError, match="SHA-256"):
        install(package, tmp_path / "ollama-models", registry_pin)


def test_install_rejects_symlinked_models_root(tmp_path: Path):
    package, registry_pin, *_ = make_package(tmp_path)
    outside = tmp_path / "outside"
    outside.mkdir()
    models_link = tmp_path / "models-link"
    models_link.symlink_to(outside, target_is_directory=True)
    with pytest.raises(InstallError, match="symlink"):
        install(package, models_link, registry_pin)
    assert list(outside.iterdir()) == []



def test_install_preflights_all_layer_hashes_before_publishing_any_blob(tmp_path: Path):
    package, registry_pin, *_ = make_package(tmp_path)
    (package / "model" / "model.gguf").write_bytes(b"tampered model layer")
    models_dir = tmp_path / "ollama-models"
    with pytest.raises(InstallError, match="source blob failed SHA-256"):
        install(package, models_dir, registry_pin)
    assert not (models_dir / "blobs").exists()
    assert not (models_dir / "manifests").exists()


def test_install_preflights_all_layer_paths_before_publishing_any_blob(tmp_path: Path):
    package, registry_pin, *_ = make_package(tmp_path)
    metadata_path = package / "metadata" / "package-metadata.json"
    metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
    del metadata["files"]["license"]
    metadata_path.write_text(json.dumps(metadata), encoding="utf-8")
    models_dir = tmp_path / "ollama-models"
    with pytest.raises(InstallError, match="missing Ollama layer media type"):
        install(package, models_dir, registry_pin)
    assert not (models_dir / "blobs").exists()
    assert not (models_dir / "manifests").exists()



def test_install_preflights_existing_blob_conflicts_before_copying_new_blobs(tmp_path: Path):
    package, registry_pin, config, model, _license_text = make_package(tmp_path)
    models_dir = tmp_path / "ollama-models"
    blobs = models_dir / "blobs"
    blobs.mkdir(parents=True)
    conflicting_path = blobs / ("sha256-" + hashlib.sha256(model).hexdigest())
    conflicting_path.write_bytes(b"conflicting existing content")

    with pytest.raises(InstallError, match="existing Ollama blob conflicts"):
        install(package, models_dir, registry_pin)

    config_path = blobs / ("sha256-" + hashlib.sha256(config).hexdigest())
    assert not config_path.exists()
    assert conflicting_path.read_bytes() == b"conflicting existing content"
    assert not (models_dir / "manifests" / "registry.ollama.ai" / "library" / "tiny" / "test").exists()



def test_verify_installed_checks_pinned_manifest_and_every_blob_without_mutation(tmp_path: Path):
    package, registry_pin, *_ = make_package(tmp_path)
    models_dir = tmp_path / "ollama-models"
    install(package, models_dir, registry_pin)
    before = sorted(
        (str(path.relative_to(models_dir)), hashlib.sha256(path.read_bytes()).hexdigest())
        for path in models_dir.rglob("*") if path.is_file()
    )

    result = verify_installed(models_dir, registry_pin, "test_model")

    after = sorted(
        (str(path.relative_to(models_dir)), hashlib.sha256(path.read_bytes()).hexdigest())
        for path in models_dir.rglob("*") if path.is_file()
    )
    assert result["status"] == "verified"
    assert result["model_tag"] == "tiny:test"
    assert result["blob_count"] == 3
    assert result["runtime_started"] is False
    assert result["inference_run"] is False
    assert before == after


def test_verify_installed_rejects_tampered_blob(tmp_path: Path):
    package, registry_pin, *_ = make_package(tmp_path)
    models_dir = tmp_path / "ollama-models"
    install(package, models_dir, registry_pin)
    model_digest = hashlib.sha256(b"pinned model layer").hexdigest()
    (models_dir / "blobs" / ("sha256-" + model_digest)).write_bytes(b"tampered")
    with pytest.raises(InstallError, match="failed SHA-256 or size verification"):
        verify_installed(models_dir, registry_pin, "test_model")


def test_verify_installed_rejects_symlinked_blob(tmp_path: Path):
    package, registry_pin, *_ = make_package(tmp_path)
    models_dir = tmp_path / "ollama-models"
    install(package, models_dir, registry_pin)
    model_digest = hashlib.sha256(b"pinned model layer").hexdigest()
    blob = models_dir / "blobs" / ("sha256-" + model_digest)
    outside = tmp_path / "outside-blob"
    outside.write_bytes(b"pinned model layer")
    blob.unlink()
    blob.symlink_to(outside)
    with pytest.raises(InstallError, match="symlink"):
        verify_installed(models_dir, registry_pin, "test_model")


def test_verify_installed_cli_is_read_only_and_uses_registry_pin(tmp_path: Path, capsys):
    package, registry_pin, *_ = make_package(tmp_path)
    models_dir = tmp_path / "ollama-models"
    install(package, models_dir, registry_pin)
    assert main([
        "--models-dir", str(models_dir),
        "--registry-manifest", str(registry_pin),
        "--verify-installed-model-id", "test_model",
    ]) == 0
    captured = capsys.readouterr()
    result = json.loads(captured.out)
    assert result["status"] == "verified"
    assert result["model_tag"] == "tiny:test"
    assert result["runtime_started"] is False
    assert "does not restart Ollama" in captured.err
