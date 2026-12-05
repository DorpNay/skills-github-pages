from __future__ import annotations

import hashlib
import importlib.util
import io
import json
import tarfile
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("server_transfer_set", ROOT / "scripts/download_server_transfer_set.py")
assert SPEC and SPEC.loader
TRANSFER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(TRANSFER)


def write_sealed_tree(root: Path, files: dict[str, bytes]) -> None:
    root.mkdir(parents=True)
    lines = []
    for name, payload in files.items():
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(payload)
        lines.append(f"{hashlib.sha256(payload).hexdigest()}  {name}")
    (root / "SHA256SUMS").write_text("\n".join(lines) + "\n", encoding="utf-8")


def test_transfer_artifact_checksum_inventory_verifies_exact_files(tmp_path):
    artifact = tmp_path / "artifact"
    write_sealed_tree(artifact, {"payload.bin": b"verified", "nested/meta.json": b"{}"})
    result = TRANSFER.verify_checksum_tree(artifact)
    assert result["file_count"] == 2
    assert result["payload_bytes"] == 10


def test_transfer_artifact_rejects_tampering_and_unlisted_files(tmp_path):
    artifact = tmp_path / "artifact"
    write_sealed_tree(artifact, {"payload.bin": b"original"})
    (artifact / "payload.bin").write_bytes(b"tampered")
    with pytest.raises(TRANSFER.TransferSetError, match="SHA-256 mismatch"):
        TRANSFER.verify_checksum_tree(artifact)
    (artifact / "payload.bin").write_bytes(b"original")
    (artifact / "extra.txt").write_text("unlisted", encoding="utf-8")
    with pytest.raises(TRANSFER.TransferSetError, match="inventory mismatch"):
        TRANSFER.verify_checksum_tree(artifact)


def test_transfer_artifact_rejects_path_traversal(tmp_path):
    artifact = tmp_path / "artifact"
    artifact.mkdir()
    (artifact / "SHA256SUMS").write_text("0" * 64 + "  ../outside\n", encoding="utf-8")
    with pytest.raises(TRANSFER.TransferSetError, match="Unsafe checksum path"):
        TRANSFER.verify_checksum_tree(artifact)


def test_server_archive_source_is_read_without_extracting(tmp_path):
    archive_path = tmp_path / "server.tar.gz"
    source = {"source_commit": "a" * 40, "built_site_revision": "a" * 40}
    payload = json.dumps(source).encode("utf-8")
    with tarfile.open(archive_path, "w:gz") as archive:
        info = tarfile.TarInfo("alandi-server-release/SOURCE.json")
        info.size = len(payload)
        archive.addfile(info, io.BytesIO(payload))
    assert TRANSFER.server_pack_source(archive_path) == source


def test_transfer_set_refuses_mixed_source_revisions_before_download(tmp_path, monkeypatch):
    runs = iter([
        {"id": 100, "head_sha": "a" * 40, "head_branch": "main", "conclusion": "success"},
        {"id": 200, "head_sha": "b" * 40, "head_branch": "main", "conclusion": "success"},
    ])
    monkeypatch.setattr(TRANSFER, "latest_successful_run", lambda *_: next(runs))
    monkeypatch.setattr(TRANSFER, "download_run_artifact", lambda *args: pytest.fail("download must not start for mixed SHAs"))
    with pytest.raises(TRANSFER.TransferSetError, match="different main commits"):
        TRANSFER.create_transfer_set("owner/repo", tmp_path / "transfer")
    assert not (tmp_path / "transfer").exists()
