from __future__ import annotations

import hashlib
import importlib.util
import subprocess
import sys
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[2] / "scripts" / "download_model_artifacts.py"
SPEC = importlib.util.spec_from_file_location("download_model_artifacts", SCRIPT)
assert SPEC and SPEC.loader
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


def test_git_blob_hash_matches_git_object_format(tmp_path: Path) -> None:
    payload = b"alandi model artifact fixture"
    target = tmp_path / "fixture.bin"
    target.write_bytes(payload)
    sha256, git_sha1 = MODULE.hashes(target, len(payload))
    expected_git = hashlib.sha1(f"blob {len(payload)}\0".encode() + payload).hexdigest()
    assert git_sha1 == expected_git
    assert sha256 == hashlib.sha256(payload).hexdigest()


def test_verify_file_checks_size_and_hash(tmp_path: Path) -> None:
    payload = b"verified"
    target = tmp_path / "artifact.bin"
    target.write_bytes(payload)
    expected = {
        "size_bytes": len(payload),
        "sha256": hashlib.sha256(payload).hexdigest(),
        "git_blob_sha1": hashlib.sha1(f"blob {len(payload)}\0".encode() + payload).hexdigest(),
    }
    assert MODULE.verify_file(target, expected)[0] is True
    assert MODULE.verify_file(target, {**expected, "size_bytes": len(payload) + 1})[0] is False


def test_safe_relative_path_rejects_traversal() -> None:
    for value in ("../escape", "/absolute", "nested/../../escape"):
        try:
            MODULE.safe_relative_path(value)
        except ValueError:
            continue
        raise AssertionError(f"Unsafe path was accepted: {value}")


def test_destination_stays_inside_package_root(tmp_path: Path) -> None:
    target = MODULE.destination(tmp_path, "qwen3_embedding_06b", "model.safetensors")
    assert target == (tmp_path / "qwen3_embedding_06b" / "model.safetensors").resolve()


def test_manifest_pins_downloadable_artifacts_and_excludes_primary_model() -> None:
    manifest = MODULE.load_manifest()
    packages = manifest["packages"]
    ids = [package["id"] for package in packages]
    assert len(ids) == len(set(ids))
    main = next(package for package in packages if package["id"] == "qwen35_uncensored_main")
    assert main["download"] is False
    downloadable = [package for package in packages if package.get("download")]
    total = sum(item.get("size_bytes", 0) for package in downloadable for item in package.get("files", []))
    assert total == manifest["expected_download_bytes"]
    for package in downloadable:
        files = package.get("files", [])
        if files:
            for item in files:
                assert item.get("size_bytes", 0) > 0
                assert item.get("sha256") or item.get("git_blob_sha1")
        elif package["source"] == "ollama_cli":
            # Ollama packages are pinned by tag+digest, not Hugging Face snapshot paths.
            assert package.get("model_tag")
            assert package.get("expected_digest_prefix")
        else:
            assert package.get("estimated_download_bytes", 0) > 0
            assert package.get("required_paths")
    exact_bytes, estimated_bytes = MODULE.cache_size_budget(downloadable)
    assert exact_bytes == manifest["expected_download_bytes"]
    assert estimated_bytes == manifest["expected_estimated_snapshot_download_bytes"]


def test_download_cli_dry_run_is_offline_and_succeeds() -> None:
    result = subprocess.run(
        [sys.executable, str(SCRIPT), "--dry-run"],
        check=False,
        capture_output=True,
        text=True,
    )
    assert result.returncode == 0, result.stderr
    assert "6033970026" in result.stdout
    assert "2800000000" in result.stdout
    assert "qwen3_tts_voice_clone_06b" in result.stdout
    assert "qwen35_uncensored_main" not in result.stdout
    assert "qwen35_4b_base_reference" in result.stdout
    assert "qwen3_embedding_06b_ollama" in result.stdout
    assert "qwen3_embedding_06b [" not in result.stdout


def test_cache_root_rejects_repository_paths(tmp_path: Path) -> None:
    try:
        MODULE.resolve_cache_root(MODULE.REPO_ROOT / "models" / "cache")
    except ValueError as exc:
        assert "outside the Git repository" in str(exc)
    else:
        raise AssertionError("Repository-local model cache was accepted")


def test_sha256_inventory_covers_downloaded_files(tmp_path: Path) -> None:
    package = tmp_path / "package"
    package.mkdir()
    payload = b"model sidecar fixture"
    (package / "weights.bin").write_bytes(payload)
    sums = MODULE.write_sha256sums(package)
    assert sums.read_text(encoding="utf-8") == f"{hashlib.sha256(payload).hexdigest()}  weights.bin\n"


def test_disabled_primary_package_is_not_in_download_plan() -> None:
    result = subprocess.run(
        [sys.executable, str(SCRIPT), "--dry-run", "--package", "qwen35_uncensored_main"],
        check=False,
        capture_output=True,
        text=True,
    )
    assert result.returncode == 2
    assert "intentionally not downloadable" in result.stderr


def test_ollama_reference_digest_prefix_is_checked() -> None:
    package = {
        "model_tag": "qwen3.5:4b",
        "expected_digest_prefix": "d8b0f5e9760c",
    }
    output = "NAME ID SIZE MODIFIED\nqwen3.5:4b d8b0f5e9760c 3.3 GB 2 weeks ago\n"
    assert MODULE.ollama_digest_matches(output, package)[0] is True
    bad = "NAME ID SIZE MODIFIED\nqwen3.5:4b 000000000000 3.3 GB 2 weeks ago\n"
    assert MODULE.ollama_digest_matches(bad, package)[0] is False


def test_verify_package_checks_required_support_files(tmp_path: Path) -> None:
    package_root = tmp_path / "support_package"
    package_root.mkdir()
    (package_root / "config.json").write_text("{}", encoding="utf-8")
    package = {"id": "support_package", "files": [], "required_paths": ["config.json"]}
    assert MODULE.verify_package(tmp_path, package) == []
    (package_root / "config.json").unlink()
    assert MODULE.verify_package(tmp_path, package)


def test_disk_preflight_reserves_minimum_and_scaled_margin() -> None:
    assert MODULE.required_free_bytes(0) == 0
    assert MODULE.required_free_bytes(1) == 1 + 64 * 1024 * 1024
    payload = 2_000_000_000
    assert MODULE.required_free_bytes(payload) == payload + payload // 20

class _FakeArtifactResponse:
    def __init__(self, body: bytes, *, status: int, headers: dict[str, str] | None = None,
                 fail_after_body: bool = False,
                 final_url: str = "https://raw.githubusercontent.com/example/artifact.bin") -> None:
        self.body = body
        self.status = status
        self.headers = headers or {}
        self.fail_after_body = fail_after_body
        self.final_url = final_url
        self.read_count = 0

    def __enter__(self):
        return self

    def __exit__(self, *_args) -> None:
        return None

    def geturl(self) -> str:
        return self.final_url

    def getcode(self) -> int:
        return self.status

    def read(self, _size: int = -1) -> bytes:
        if self.fail_after_body and self.read_count:
            raise OSError("simulated interrupted transfer")
        self.read_count += 1
        body, self.body = self.body, b""
        return body


class _FakeArtifactOpener:
    def __init__(self, response: _FakeArtifactResponse) -> None:
        self.response = response
        self.request = None

    def open(self, request, timeout: int):
        assert timeout == 90
        self.request = request
        return self.response


def _install_fake_artifact_response(monkeypatch, response: _FakeArtifactResponse) -> _FakeArtifactOpener:
    opener = _FakeArtifactOpener(response)
    monkeypatch.setattr(MODULE.urllib.request, "build_opener", lambda *_args: opener)
    return opener


def test_download_url_resumes_valid_partial_and_promotes_after_hash_verification(tmp_path: Path, monkeypatch) -> None:
    payload = b"prefix-suffix"
    target = tmp_path / "artifact.bin"
    target.with_name(target.name + ".partial").write_bytes(b"prefix")
    response = _FakeArtifactResponse(
        b"-suffix", status=206, headers={"Content-Range": f"bytes 6-12/{len(payload)}"}
    )
    opener = _install_fake_artifact_response(monkeypatch, response)

    MODULE.download_url(
        "https://raw.githubusercontent.com/example/artifact.bin",
        target,
        len(payload),
        hashlib.sha256(payload).hexdigest(),
    )

    assert opener.request is not None
    assert opener.request.get_header("Range") == "bytes=6-"
    assert target.read_bytes() == payload
    assert not target.with_name(target.name + ".partial").exists()


def test_download_url_restarts_when_server_ignores_range(tmp_path: Path, monkeypatch) -> None:
    payload = b"complete"
    target = tmp_path / "artifact.bin"
    target.with_name(target.name + ".partial").write_bytes(b"stale")
    response = _FakeArtifactResponse(payload, status=200)
    opener = _install_fake_artifact_response(monkeypatch, response)

    MODULE.download_url(
        "https://raw.githubusercontent.com/example/artifact.bin",
        target,
        len(payload),
        hashlib.sha256(payload).hexdigest(),
    )

    assert opener.request is not None
    assert opener.request.get_header("Range") == "bytes=5-"
    assert target.read_bytes() == payload


def test_download_url_preserves_partial_after_interruption_and_resumes_again(tmp_path: Path, monkeypatch) -> None:
    payload = b"prefixchunk!"
    target = tmp_path / "artifact.bin"
    partial = target.with_name(target.name + ".partial")
    partial.write_bytes(b"prefix")
    interrupted = _FakeArtifactResponse(
        b"chunk", status=206, headers={"Content-Range": f"bytes 6-11/{len(payload)}"},
        fail_after_body=True,
    )
    _install_fake_artifact_response(monkeypatch, interrupted)
    try:
        MODULE.download_url(
            "https://raw.githubusercontent.com/example/artifact.bin",
            target,
            len(payload),
            hashlib.sha256(payload).hexdigest(),
        )
    except OSError as exc:
        assert "interrupted" in str(exc)
    else:
        raise AssertionError("Interrupted transfer unexpectedly succeeded")
    assert partial.read_bytes() == b"prefixchunk"

    resumed = _FakeArtifactResponse(
        b"!", status=206, headers={"Content-Range": f"bytes 11-11/{len(payload)}"}
    )
    _install_fake_artifact_response(monkeypatch, resumed)
    MODULE.download_url(
        "https://raw.githubusercontent.com/example/artifact.bin",
        target,
        len(payload),
        hashlib.sha256(payload).hexdigest(),
    )
    assert target.read_bytes() == payload
    assert not partial.exists()


def test_download_url_rejects_mismatched_content_range_without_appending(tmp_path: Path, monkeypatch) -> None:
    target = tmp_path / "artifact.bin"
    partial = target.with_name(target.name + ".partial")
    partial.write_bytes(b"prefix")
    response = _FakeArtifactResponse(
        b"suffix", status=206, headers={"Content-Range": "bytes 5-10/11"}
    )
    _install_fake_artifact_response(monkeypatch, response)

    try:
        MODULE.download_url(
            "https://raw.githubusercontent.com/example/artifact.bin", target, 11
        )
    except ValueError as exc:
        assert "does not match the partial file" in str(exc)
    else:
        raise AssertionError("Mismatched Content-Range was accepted")
    assert partial.read_bytes() == b"prefix"
    assert not target.exists()


def test_download_url_rejects_bad_hash_before_atomic_promotion(tmp_path: Path, monkeypatch) -> None:
    target = tmp_path / "artifact.bin"
    response = _FakeArtifactResponse(b"complete", status=200)
    _install_fake_artifact_response(monkeypatch, response)

    try:
        MODULE.download_url(
            "https://raw.githubusercontent.com/example/artifact.bin",
            target,
            8,
            hashlib.sha256(b"not-complete").hexdigest(),
        )
    except ValueError as exc:
        assert "SHA-256 mismatch" in str(exc)
    else:
        raise AssertionError("Bad SHA-256 was accepted")
    assert not target.exists()
    assert not target.with_name(target.name + ".partial").exists()


def test_download_url_promotes_only_a_complete_verified_416_partial(tmp_path: Path, monkeypatch) -> None:
    payload = b"complete"
    target = tmp_path / "artifact.bin"
    target.with_name(target.name + ".partial").write_bytes(payload)
    response = _FakeArtifactResponse(
        b"", status=416, headers={"Content-Range": f"bytes */{len(payload)}"}
    )
    opener = _install_fake_artifact_response(monkeypatch, response)

    MODULE.download_url(
        "https://raw.githubusercontent.com/example/artifact.bin",
        target,
        len(payload),
        hashlib.sha256(payload).hexdigest(),
    )

    assert opener.request is not None
    assert opener.request.get_header("Range") == f"bytes={len(payload)}-"
    assert target.read_bytes() == payload

def test_download_url_rejects_symlinked_partial_path(tmp_path: Path, monkeypatch) -> None:
    target = tmp_path / "artifact.bin"
    outside = tmp_path / "outside.bin"
    outside.write_bytes(b"do-not-touch")
    target.with_name(target.name + ".partial").symlink_to(outside)
    response = _FakeArtifactResponse(b"replacement", status=200)
    _install_fake_artifact_response(monkeypatch, response)

    try:
        MODULE.download_url(
            "https://raw.githubusercontent.com/example/artifact.bin", target, 11
        )
    except ValueError as exc:
        assert "Unsafe partial artifact path" in str(exc)
    else:
        raise AssertionError("Symlinked partial path was accepted")
    assert outside.read_bytes() == b"do-not-touch"
    assert not target.exists()



def test_snapshot_estimate_is_included_in_free_space_preflight() -> None:
    packages = [{
        "id": "snapshot",
        "source": "huggingface",
        "files": [{"size_bytes": 1000}],
        "estimated_download_bytes": 2800,
    }]
    exact_bytes, estimated_bytes = MODULE.cache_size_budget(packages)
    assert exact_bytes == 1000
    assert estimated_bytes == 2800
    assert MODULE.required_free_bytes(exact_bytes + estimated_bytes) > exact_bytes + estimated_bytes


def _huggingface_package(payload: bytes, revision: str = "a" * 40) -> dict:
    return {
        "id": "hf-fixture",
        "source": "huggingface",
        "repo_id": "example/model",
        "revision": revision,
        "allow_patterns": ["weights.bin", "config.json"],
        "files": [{
            "path": "weights.bin",
            "size_bytes": len(payload),
            "sha256": hashlib.sha256(payload).hexdigest(),
        }],
        "required_paths": ["config.json"],
    }


def _fake_snapshot(payload: bytes):
    def snapshot_download(*, repo_id, revision, local_dir, allow_patterns, max_workers):
        assert repo_id == "example/model"
        assert revision == "a" * 40
        assert allow_patterns == ["weights.bin", "config.json"]
        assert max_workers == 2
        target = Path(local_dir)
        target.mkdir(parents=True, exist_ok=True)
        (target / "weights.bin").write_bytes(payload)
        (target / "config.json").write_text("{}", encoding="utf-8")
    return snapshot_download


def test_huggingface_snapshot_is_verified_then_atomically_promoted(tmp_path: Path) -> None:
    cache = tmp_path / "cache"
    cache.mkdir()
    payload = b"verified snapshot"
    backup = MODULE.download_huggingface_package(
        cache, _huggingface_package(payload), _fake_snapshot(payload)
    )
    package = cache / "hf-fixture"
    assert backup is None
    assert (package / "weights.bin").read_bytes() == payload
    assert (package / "config.json").read_text(encoding="utf-8") == "{}"
    assert (package / "SHA256SUMS.local").is_file()
    assert MODULE.verify_package(cache, _huggingface_package(payload)) == []
    assert not list(cache.glob(".hf-fixture.staging-*"))


def test_huggingface_download_failure_preserves_existing_package_and_cleans_staging(tmp_path: Path) -> None:
    cache = tmp_path / "cache"
    package = cache / "hf-fixture"
    package.mkdir(parents=True)
    (package / "weights.bin").write_bytes(b"previous")
    previous = (package / "weights.bin").read_bytes()

    def fail_after_staging(**kwargs):
        target = Path(kwargs["local_dir"])
        target.mkdir(parents=True, exist_ok=True)
        (target / "weights.bin").write_bytes(b"partial")
        raise OSError("interrupted snapshot transfer")

    try:
        MODULE.download_huggingface_package(
            cache, _huggingface_package(b"verified snapshot"), fail_after_staging
        )
    except OSError as exc:
        assert "interrupted" in str(exc)
    else:
        raise AssertionError("Interrupted Hugging Face transfer unexpectedly succeeded")
    assert (package / "weights.bin").read_bytes() == previous
    assert not list(cache.glob(".hf-fixture.staging-*"))


def test_huggingface_verification_failure_keeps_existing_package_untouched(tmp_path: Path) -> None:
    cache = tmp_path / "cache"
    package = cache / "hf-fixture"
    package.mkdir(parents=True)
    (package / "weights.bin").write_bytes(b"old package")
    old = (package / "weights.bin").read_bytes()
    bad_snapshot = _fake_snapshot(b"tampered")
    try:
        MODULE.download_huggingface_package(
            cache, _huggingface_package(b"expected"), bad_snapshot
        )
    except ValueError as exc:
        assert "pinned verification" in str(exc)
    else:
        raise AssertionError("Unverified Hugging Face snapshot was promoted")
    assert (package / "weights.bin").read_bytes() == old
    assert not list(cache.glob(".hf-fixture.staging-*"))


def test_huggingface_replacement_preserves_previous_package_for_rollback(tmp_path: Path) -> None:
    cache = tmp_path / "cache"
    package = cache / "hf-fixture"
    package.mkdir(parents=True)
    (package / "weights.bin").write_bytes(b"stale package")
    old = (package / "weights.bin").read_bytes()
    new = b"verified snapshot"
    backup = MODULE.download_huggingface_package(
        cache, _huggingface_package(new), _fake_snapshot(new)
    )
    assert backup is not None and backup.is_dir()
    assert (backup / "weights.bin").read_bytes() == old
    assert (package / "weights.bin").read_bytes() == new
    assert not list(cache.glob(".hf-fixture.staging-*"))


def test_huggingface_requires_an_immutable_full_commit_revision(tmp_path: Path) -> None:
    package = _huggingface_package(b"payload", revision="main")
    try:
        MODULE.download_huggingface_package(tmp_path, package, _fake_snapshot(b"payload"))
    except ValueError as exc:
        assert "full immutable commit SHA" in str(exc)
    else:
        raise AssertionError("Mutable Hugging Face branch reference was accepted")


def test_destination_and_package_verification_reject_symlinks(tmp_path: Path) -> None:
    cache = tmp_path / "cache"
    cache.mkdir()
    outside = tmp_path / "outside"
    outside.mkdir()
    (outside / "weights.bin").write_bytes(b"outside")
    (cache / "hf-fixture").symlink_to(outside, target_is_directory=True)
    try:
        MODULE.destination(cache, "hf-fixture", "weights.bin")
    except ValueError as exc:
        assert "symlink" in str(exc)
    else:
        raise AssertionError("Symlinked package root was accepted")
    assert MODULE.verify_package(cache, _huggingface_package(b"outside"))


def test_download_url_supports_an_explicit_non_github_https_allowlist(tmp_path: Path, monkeypatch) -> None:
    payload = b"kiwix-data"
    target = tmp_path / "archive.zim"
    response = _FakeArtifactResponse(
        payload,
        status=200,
        final_url="https://download.kiwix.org/zim/wikipedia/archive.zim",
    )
    _install_fake_artifact_response(monkeypatch, response)
    allowed = {"download.kiwix.org", "lb.download.kiwix.org"}
    MODULE.download_url(
        "https://download.kiwix.org/zim/wikipedia/archive.zim",
        target,
        len(payload),
        hashlib.sha256(payload).hexdigest(),
        allowed_hosts=allowed,
    )
    assert target.read_bytes() == payload

    rejected = tmp_path / "rejected.zim"
    response = _FakeArtifactResponse(
        payload,
        status=200,
        final_url="https://evil.example/archive.zim",
    )
    _install_fake_artifact_response(monkeypatch, response)
    try:
        MODULE.download_url(
            "https://download.kiwix.org/zim/wikipedia/archive.zim",
            rejected,
            len(payload),
            hashlib.sha256(payload).hexdigest(),
            allowed_hosts=allowed,
        )
    except ValueError as exc:
        assert "redirect host" in str(exc)
    else:
        raise AssertionError("Unapproved final host was accepted")
    assert not rejected.exists()
