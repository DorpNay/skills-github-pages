from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

import pytest

import scripts.download_ollama_registry_models as downloader


def make_model():
    config = b'{"architecture":"test"}'
    weights = b"pinned test model layer"
    config_type = "application/vnd.docker.container.image.v1+json"
    model_type = "application/vnd.ollama.image.model"

    def digest(payload: bytes) -> str:
        return "sha256:" + hashlib.sha256(payload).hexdigest()

    config_digest = digest(config)
    weights_digest = digest(weights)
    manifest = {
        "schemaVersion": 2,
        "mediaType": "application/vnd.docker.distribution.manifest.v2+json",
        "config": {"mediaType": config_type, "digest": config_digest, "size": len(config)},
        "layers": [{"mediaType": model_type, "digest": weights_digest, "size": len(weights)}],
    }
    raw = json.dumps(manifest, sort_keys=True).encode("utf-8")
    model = {
        "id": "tiny_model",
        "namespace": "library",
        "model": "tiny",
        "tag": "test",
        "source_url": "https://ollama.com/library/tiny",
        "registry_manifest_url": "https://registry.ollama.ai/v2/library/tiny/manifests/test",
        "config": {
            "digest": config_digest,
            "size_bytes": len(config),
            "media_type": config_type,
            "filename": "config.json",
        },
        "layers": [{
            "media_type": model_type,
            "digest": weights_digest,
            "size_bytes": len(weights),
        }],
        "total_bytes": len(config) + len(weights),
    }
    model["manifest_sha256"] = hashlib.sha256(raw).hexdigest()
    return model, raw, manifest, {config_digest: config, weights_digest: weights}


def patch_network(monkeypatch, raw, manifest, payloads, *, fail_digest=None):
    manifest_sha = hashlib.sha256(raw).hexdigest()
    monkeypatch.setattr(
        downloader,
        "fetch_manifest",
        lambda _model, _timeout: (raw, manifest, manifest_sha),
    )

    def fake_download(_namespace, _model_name, digest, expected_size, target, _timeout):
        if digest == fail_digest:
            raise downloader.DownloadError("injected blob transfer failure")
        payload = payloads[digest]
        assert len(payload) == expected_size
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(payload)
        return (
            hashlib.sha256(payload).hexdigest(),
            hashlib.sha1(payload, usedforsecurity=False).hexdigest(),
            len(payload),
        )

    monkeypatch.setattr(downloader, "download_blob", fake_download)


def test_fetch_manifest_requires_pinned_raw_manifest_digest_before_network(tmp_path, monkeypatch):
    model, _raw, _manifest, _payloads = make_model()
    model.pop("manifest_sha256")
    monkeypatch.setattr(
        downloader,
        "opener",
        lambda: pytest.fail("must reject a missing manifest digest before network access"),
    )

    with pytest.raises(downloader.DownloadError, match="SHA-256 is missing or malformed"):
        downloader.fetch_manifest(model, timeout=10)


def test_fetch_manifest_rejects_raw_manifest_digest_mismatch(monkeypatch):
    model, raw, _manifest, _payloads = make_model()
    model["manifest_sha256"] = "0" * 64

    class Response:
        headers = {}

        def __enter__(self):
            return self

        def __exit__(self, *_args):
            return None

        def geturl(self):
            return model["registry_manifest_url"]

        def read(self, _limit):
            return raw

    class FakeOpener:
        def open(self, _request, timeout):
            assert timeout == 10
            return Response()

    monkeypatch.setattr(downloader, "opener", lambda: FakeOpener())

    with pytest.raises(downloader.DownloadError, match="registry manifest SHA-256 mismatch"):
        downloader.fetch_manifest(model, timeout=10)


def test_acquire_model_rejects_duplicate_layer_media_types_before_network(tmp_path, monkeypatch):
    model, _raw, _manifest, _payloads = make_model()
    model["layers"].append(dict(model["layers"][0]))
    monkeypatch.setattr(
        downloader,
        "fetch_manifest",
        lambda *_args: pytest.fail("must reject duplicate layer types before network access"),
    )

    with pytest.raises(downloader.DownloadError, match="duplicate pinned layer media types"):
        downloader.acquire_model(model, tmp_path, timeout=10)
    assert not list(tmp_path.iterdir())


def test_acquire_model_publishes_complete_package_atomically(tmp_path, monkeypatch):
    model, raw, manifest, payloads = make_model()
    patch_network(monkeypatch, raw, manifest, payloads)

    results = downloader.acquire_model(model, tmp_path, timeout=10)

    package = tmp_path / "tiny_model"
    assert package.is_dir()
    assert (package / "manifest" / "manifest.json").read_bytes() == raw
    assert (package / "config" / "config.json").read_bytes() == payloads[model["config"]["digest"]]
    assert (package / "model" / "model.gguf").read_bytes() == payloads[model["layers"][0]["digest"]]
    metadata = json.loads((package / "metadata" / "package-metadata.json").read_text(encoding="utf-8"))
    assert metadata["registry_manifest_digest"] == "sha256:" + hashlib.sha256(raw).hexdigest()
    assert len(results) == 4
    assert not list(tmp_path.glob(".tiny_model.staging-*"))
    assert not (tmp_path / ".tiny_model.acquire.lock").exists()


def test_failed_later_blob_leaves_no_partial_package_or_staging_residue(tmp_path, monkeypatch):
    model, raw, manifest, payloads = make_model()
    failed_digest = model["layers"][0]["digest"]
    patch_network(monkeypatch, raw, manifest, payloads, fail_digest=failed_digest)

    with pytest.raises(downloader.DownloadError, match="injected blob transfer failure"):
        downloader.acquire_model(model, tmp_path, timeout=10)

    assert not (tmp_path / "tiny_model").exists()
    assert not list(tmp_path.glob(".tiny_model.staging-*"))
    assert not (tmp_path / ".tiny_model.acquire.lock").exists()


def test_existing_package_is_never_overwritten_or_reused_as_staging(tmp_path, monkeypatch):
    model, _raw, _manifest, _payloads = make_model()
    package = tmp_path / "tiny_model"
    package.mkdir()
    sentinel = package / "keep.txt"
    sentinel.write_text("preserve", encoding="utf-8")
    monkeypatch.setattr(
        downloader, "fetch_manifest",
        lambda *_args: pytest.fail("must reject an existing package before network access"),
    )

    with pytest.raises(downloader.DownloadError, match="already exists"):
        downloader.acquire_model(model, tmp_path, timeout=10)

    assert sentinel.read_text(encoding="utf-8") == "preserve"


def test_acquisition_rejects_symlinked_output_root(tmp_path, monkeypatch):
    model, _raw, _manifest, _payloads = make_model()
    outside = tmp_path / "outside"
    outside.mkdir()
    output_link = tmp_path / "output-link"
    output_link.symlink_to(outside, target_is_directory=True)
    monkeypatch.setattr(
        downloader, "fetch_manifest",
        lambda *_args: pytest.fail("must reject output symlink before network access"),
    )

    with pytest.raises(downloader.DownloadError, match="symlink"):
        downloader.acquire_model(model, output_link, timeout=10)
    assert list(outside.iterdir()) == []


def test_artifacts_lock_path_rejects_symlinks_without_touching_target(tmp_path):
    output_root = tmp_path / "artifacts"
    output_root.mkdir()
    external = tmp_path / "external.json"
    external.write_text("preserve", encoding="utf-8")
    lock_path = output_root / "artifacts-lock.json"
    lock_path.symlink_to(external)

    with pytest.raises(downloader.DownloadError, match="must not be a symlink"):
        downloader.validate_artifacts_lock_target(output_root)
    with pytest.raises(downloader.DownloadError, match="must not be a symlink"):
        downloader.write_artifacts_lock(output_root, {"results": [], "failures": []})

    assert external.read_text(encoding="utf-8") == "preserve"
    assert lock_path.is_symlink()
    assert not list(output_root.glob(".artifacts-lock.*.tmp"))


def test_main_rejects_symlinked_artifacts_lock_before_model_download(tmp_path, monkeypatch):
    output_root = tmp_path / "artifacts"
    output_root.mkdir()
    external = tmp_path / "external.json"
    external.write_text("preserve", encoding="utf-8")
    (output_root / "artifacts-lock.json").symlink_to(external)
    manifest = tmp_path / "manifest.json"
    manifest.write_text(json.dumps({
        "schema_version": 1,
        "models": [{"id": "tiny_model"}],
    }), encoding="utf-8")
    monkeypatch.setattr(
        "sys.argv",
        ["download_ollama_registry_models.py", "--manifest", str(manifest),
         "--output-dir", str(output_root)],
    )
    monkeypatch.setattr(
        downloader,
        "acquire_model",
        lambda *_args, **_kwargs: pytest.fail("must refuse the lock symlink before downloading"),
    )

    assert downloader.main() == 2
    assert external.read_text(encoding="utf-8") == "preserve"
    assert (output_root / "artifacts-lock.json").is_symlink()


def test_write_artifacts_lock_atomically_replaces_regular_file(tmp_path):
    output_root = tmp_path / "artifacts"
    output_root.mkdir()
    target = output_root / "artifacts-lock.json"
    target.write_text('{"old": true}\n', encoding="utf-8")
    expected = {"schema_version": 1, "results": [{"id": "tiny_model"}], "failures": []}

    downloader.write_artifacts_lock(output_root, expected)

    assert json.loads(target.read_text(encoding="utf-8")) == expected
    assert not list(output_root.glob(".artifacts-lock.*.tmp"))


def test_concurrent_acquisition_lock_fails_closed(tmp_path, monkeypatch):
    model, _raw, _manifest, _payloads = make_model()
    (tmp_path / ".tiny_model.acquire.lock").write_text("active", encoding="utf-8")
    monkeypatch.setattr(
        downloader, "fetch_manifest",
        lambda *_args: pytest.fail("must respect an existing acquisition lock"),
    )

    with pytest.raises(downloader.DownloadError, match="already in progress"):
        downloader.acquire_model(model, tmp_path, timeout=10)
    assert not (tmp_path / "tiny_model").exists()



class FakeManifestResponse:
    def __init__(self, raw: bytes, url: str):
        self._raw = raw
        self._url = url
        self.headers = {"Content-Length": str(len(raw))}

    def __enter__(self):
        return self

    def __exit__(self, *_args):
        return None

    def geturl(self):
        return self._url

    def read(self, _limit: int):
        return self._raw


class FakeManifestOpener:
    def __init__(self, raw: bytes, url: str):
        self._raw = raw
        self._url = url

    def open(self, _request, timeout: int):
        assert timeout == 10
        return FakeManifestResponse(self._raw, self._url)


def test_fetch_manifest_enforces_captured_raw_manifest_sha256_pin(monkeypatch):
    model, raw, _manifest, _payloads = make_model()
    model["manifest_sha256"] = "0" * 64
    monkeypatch.setattr(
        downloader, "opener",
        lambda: FakeManifestOpener(raw, model["registry_manifest_url"]),
    )
    with pytest.raises(downloader.DownloadError, match="manifest SHA-256 mismatch"):
        downloader.fetch_manifest(model, timeout=10)


def test_fetch_manifest_accepts_exact_captured_raw_manifest_sha256_pin(monkeypatch):
    model, raw, manifest, _payloads = make_model()
    model["manifest_sha256"] = hashlib.sha256(raw).hexdigest()
    monkeypatch.setattr(
        downloader, "opener",
        lambda: FakeManifestOpener(raw, model["registry_manifest_url"]),
    )
    returned_raw, returned_manifest, digest = downloader.fetch_manifest(model, timeout=10)
    assert returned_raw == raw
    assert returned_manifest == manifest
    assert digest == model["manifest_sha256"]


def test_stage1_model_registry_pins_full_raw_manifest_sha256():
    manifest_path = Path(__file__).resolve().parents[1] / "models" / "manifest-ollama-registry.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    selected = {
        item["id"]: item
        for item in manifest["models"]
        if item["id"] in {"qwen35_abliterated_huihui_4b", "qwen35_abliterated_huihui_2b"}
    }
    assert set(selected) == {"qwen35_abliterated_huihui_4b", "qwen35_abliterated_huihui_2b"}
    for item in selected.values():
        assert re.fullmatch(r"[0-9a-f]{64}", item["manifest_sha256"])
        assert item["manifest_sha256"].startswith(item["model_page_short_digest"])
