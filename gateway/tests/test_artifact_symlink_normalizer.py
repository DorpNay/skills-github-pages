from __future__ import annotations
import importlib.util
import subprocess
from pathlib import Path
import pytest

MODULE_PATH = Path(__file__).resolve().parents[2] / "scripts" / "normalize_artifact_symlinks.py"
SPEC = importlib.util.spec_from_file_location("alandi_artifact_symlinks", MODULE_PATH)
normalizer = importlib.util.module_from_spec(SPEC)
assert SPEC.loader is not None
SPEC.loader.exec_module(normalizer)

def test_internal_file_symlink_is_materialized_as_regular_file(tmp_path: Path) -> None:
    root = tmp_path / "artifact"
    payload = root / "blobs" / "runtime.bin"
    payload.parent.mkdir(parents=True)
    payload.write_bytes(b"pinned-runtime-bytes")
    alias = root / "snapshot" / "runtime.bin"
    alias.parent.mkdir()
    alias.symlink_to("../blobs/runtime.bin")
    assert normalizer.normalize_artifact_symlinks(root) == ["snapshot/runtime.bin"]
    assert not alias.is_symlink()
    assert alias.read_bytes() == payload.read_bytes()
    assert alias.stat().st_ino == payload.stat().st_ino

def test_symlink_chain_is_resolved_only_inside_artifact_root(tmp_path: Path) -> None:
    root = tmp_path / "artifact"
    (root / "payload").mkdir(parents=True)
    (root / "payload" / "runtime.bin").write_bytes(b"runtime")
    (root / "first").symlink_to("payload/runtime.bin")
    (root / "second").symlink_to("first")
    assert normalizer.normalize_artifact_symlinks(root) == ["first", "second"]
    assert (root / "first").read_bytes() == b"runtime"
    assert (root / "second").read_bytes() == b"runtime"

def test_external_symlink_is_rejected_without_replacing_it(tmp_path: Path) -> None:
    root = tmp_path / "artifact"
    root.mkdir()
    external = tmp_path / "private.bin"
    external.write_bytes(b"must-not-be-copied")
    link = root / "external.bin"
    link.symlink_to(external)
    with pytest.raises(normalizer.SymlinkNormalizationError, match="escapes"):
        normalizer.normalize_artifact_symlinks(root)
    assert link.is_symlink()

def test_dangling_symlink_is_rejected(tmp_path: Path) -> None:
    root = tmp_path / "artifact"
    root.mkdir()
    (root / "missing.bin").symlink_to("not-present.bin")
    with pytest.raises(normalizer.SymlinkNormalizationError, match="Dangling or cyclic"):
        normalizer.normalize_artifact_symlinks(root)

def test_directory_symlink_is_rejected(tmp_path: Path) -> None:
    root = tmp_path / "artifact"
    root.mkdir()
    target = root / "real-directory"
    target.mkdir()
    (root / "directory-link").symlink_to(target, target_is_directory=True)
    with pytest.raises(normalizer.SymlinkNormalizationError, match="Directory symlinks"):
        normalizer.normalize_artifact_symlinks(root)

def test_empty_artifact_without_symlinks_is_unchanged(tmp_path: Path) -> None:
    root = tmp_path / "artifact"
    root.mkdir()
    assert normalizer.normalize_artifact_symlinks(root) == []

def test_artifact_root_symlink_is_rejected(tmp_path: Path) -> None:
    actual = tmp_path / "actual"
    actual.mkdir()
    alias = tmp_path / "artifact-link"
    alias.symlink_to(actual, target_is_directory=True)
    with pytest.raises(normalizer.SymlinkNormalizationError, match="root must not be a symlink"):
        normalizer.normalize_artifact_symlinks(alias)

SEAL_SCRIPT = Path(__file__).resolve().parents[2] / "scripts" / "seal_offline_core_artifact.sh"


def test_sealer_materializes_internal_links_and_checksums_the_result(tmp_path: Path) -> None:
    root = tmp_path / "artifact"
    payload = root / "blobs" / "runtime.bin"
    payload.parent.mkdir(parents=True)
    payload.write_bytes(b"runtime-payload")
    snapshot = root / "snapshot" / "runtime.bin"
    snapshot.parent.mkdir()
    snapshot.symlink_to("../blobs/runtime.bin")

    result = subprocess.run(
        ["bash", str(SEAL_SCRIPT), str(root)],
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode == 0, result.stderr
    assert not snapshot.is_symlink()
    assert snapshot.stat().st_ino == payload.stat().st_ino
    assert "snapshot/runtime.bin" in (root / "SHA256SUMS").read_text(encoding="utf-8")


def test_sealer_rejects_external_links_before_writing_checksums(tmp_path: Path) -> None:
    root = tmp_path / "artifact"
    root.mkdir()
    external = tmp_path / "outside.bin"
    external.write_bytes(b"private")
    (root / "outside.bin").symlink_to(external)

    result = subprocess.run(
        ["bash", str(SEAL_SCRIPT), str(root)],
        capture_output=True,
        text=True,
        check=False,
    )
    assert result.returncode != 0
    assert "escapes the package root" in result.stderr
    assert not (root / "SHA256SUMS").exists()
