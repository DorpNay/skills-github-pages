from __future__ import annotations

import hashlib
import importlib.util
import io
import json
import tarfile
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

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


class ServerTransferSetTests(unittest.TestCase):
    def test_transfer_artifact_checksum_inventory_verifies_exact_files(self):
        with tempfile.TemporaryDirectory() as temporary:
            artifact = Path(temporary) / "artifact"
            write_sealed_tree(artifact, {"payload.bin": b"verified", "nested/meta.json": b"{}"})
            result = TRANSFER.verify_checksum_tree(artifact)
            self.assertEqual(result["file_count"], 2)
            self.assertEqual(result["payload_bytes"], 10)

    def test_transfer_artifact_rejects_tampering_and_unlisted_files(self):
        with tempfile.TemporaryDirectory() as temporary:
            artifact = Path(temporary) / "artifact"
            write_sealed_tree(artifact, {"payload.bin": b"original"})
            (artifact / "payload.bin").write_bytes(b"tampered")
            with self.assertRaisesRegex(TRANSFER.TransferSetError, "SHA-256 mismatch"):
                TRANSFER.verify_checksum_tree(artifact)
            (artifact / "payload.bin").write_bytes(b"original")
            (artifact / "extra.txt").write_text("unlisted", encoding="utf-8")
            with self.assertRaisesRegex(TRANSFER.TransferSetError, "inventory mismatch"):
                TRANSFER.verify_checksum_tree(artifact)

    def test_transfer_artifact_rejects_path_traversal(self):
        with tempfile.TemporaryDirectory() as temporary:
            artifact = Path(temporary) / "artifact"
            artifact.mkdir()
            (artifact / "SHA256SUMS").write_text("0" * 64 + "  ../outside\n", encoding="utf-8")
            with self.assertRaisesRegex(TRANSFER.TransferSetError, "Unsafe checksum path"):
                TRANSFER.verify_checksum_tree(artifact)

    def test_top_level_transfer_checksums_cover_nested_sha256sum_files(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            nested = root / "support" / "SHA256SUMS"
            nested.parent.mkdir()
            nested.write_text("nested digest file", encoding="utf-8")
            payload = root / "support" / "payload.bin"
            payload.write_bytes(b"payload")
            TRANSFER.write_transfer_checksums(root)
            entries = (root / "SHA256SUMS").read_text(encoding="utf-8")
            self.assertIn("support/SHA256SUMS", entries)
            self.assertIn("support/payload.bin", entries)

    def test_server_archive_source_is_read_without_extracting(self):
        with tempfile.TemporaryDirectory() as temporary:
            archive_path = Path(temporary) / "server.tar.gz"
            source = {"source_commit": "a" * 40, "built_site_revision": "a" * 40}
            payload = json.dumps(source).encode("utf-8")
            with tarfile.open(archive_path, "w:gz") as archive:
                info = tarfile.TarInfo("alandi-server-release/SOURCE.json")
                info.size = len(payload)
                archive.addfile(info, io.BytesIO(payload))
            self.assertEqual(TRANSFER.server_pack_source(archive_path), source)

    def test_server_archive_source_rejects_duplicate_metadata_members(self):
        with tempfile.TemporaryDirectory() as temporary:
            archive_path = Path(temporary) / "server.tar.gz"
            payload = json.dumps({"source_commit": "a" * 40}).encode("utf-8")
            with tarfile.open(archive_path, "w:gz") as archive:
                for _ in range(2):
                    info = tarfile.TarInfo("alandi-server-release/SOURCE.json")
                    info.size = len(payload)
                    archive.addfile(info, io.BytesIO(payload))
            with self.assertRaisesRegex(TRANSFER.TransferSetError, "exactly one SOURCE.json"):
                TRANSFER.server_pack_source(archive_path)

    def test_server_archive_source_rejects_oversized_metadata(self):
        with tempfile.TemporaryDirectory() as temporary:
            archive_path = Path(temporary) / "server.tar.gz"
            payload = b" " * (64 * 1024 + 1)
            with tarfile.open(archive_path, "w:gz") as archive:
                info = tarfile.TarInfo("alandi-server-release/SOURCE.json")
                info.size = len(payload)
                archive.addfile(info, io.BytesIO(payload))
            with self.assertRaisesRegex(TRANSFER.TransferSetError, "64 KiB metadata limit"):
                TRANSFER.server_pack_source(archive_path)

    def test_server_archive_source_rejects_symlink_member(self):
        with tempfile.TemporaryDirectory() as temporary:
            archive_path = Path(temporary) / "server.tar.gz"
            with tarfile.open(archive_path, "w:gz") as archive:
                info = tarfile.TarInfo("alandi-server-release/SOURCE.json")
                info.type = tarfile.SYMTYPE
                info.linkname = "../../outside.json"
                archive.addfile(info)
            with self.assertRaisesRegex(TRANSFER.TransferSetError, "must be a regular file"):
                TRANSFER.server_pack_source(archive_path)

    def test_transfer_download_requires_clean_exact_main_ancestor_checkout(self):
        expected = "a" * 40
        with patch.object(TRANSFER, "REPO_ROOT", Path("/tmp/repo")), patch.object(
            TRANSFER, "run_command", side_effect=["/tmp/repo", expected, "", ""]
        ):
            TRANSFER.verify_local_checkout(expected)
        with patch.object(TRANSFER, "REPO_ROOT", Path("/tmp/repo")), patch.object(
            TRANSFER, "run_command", side_effect=["/tmp/repo", "b" * 40, ""]
        ):
            with self.assertRaisesRegex(TRANSFER.TransferSetError, "exact successful pack SHA"):
                TRANSFER.verify_local_checkout(expected)
        with patch.object(TRANSFER, "REPO_ROOT", Path("/tmp/repo")), patch.object(
            TRANSFER, "run_command", side_effect=["/tmp/repo", expected, " M index.md"]
        ):
            with self.assertRaisesRegex(TRANSFER.TransferSetError, "not clean"):
                TRANSFER.verify_local_checkout(expected)

    def test_latest_common_successful_runs_selects_newest_matching_main_sha(self):
        server_runs = [
            {"id": 100, "head_sha": "a" * 40, "head_branch": "main", "conclusion": "success"},
            {"id": 90, "head_sha": "b" * 40, "head_branch": "main", "conclusion": "success"},
        ]
        support_runs = [
            {"id": 200, "head_sha": "c" * 40, "head_branch": "main", "conclusion": "success"},
            {"id": 190, "head_sha": "b" * 40, "head_branch": "main", "conclusion": "success"},
        ]
        with patch.object(TRANSFER, "successful_main_runs", side_effect=[server_runs, support_runs]):
            server_run, support_run = TRANSFER.latest_common_successful_runs("owner/repo")
        self.assertEqual(server_run["head_sha"], "b" * 40)
        self.assertEqual(support_run["head_sha"], "b" * 40)

    def test_transfer_set_rejects_dangling_destination_symlink_before_network_or_staging(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            destination = root / "transfer-set"
            target = root / "redirected-output"
            destination.symlink_to(target, target_is_directory=True)
            with patch.object(
                TRANSFER, "latest_common_successful_runs",
                side_effect=AssertionError("GitHub workflow discovery must not run for an unsafe destination"),
            ):
                with self.assertRaisesRegex(TRANSFER.TransferSetError, "Destination already exists"):
                    TRANSFER.create_transfer_set("owner/repo", destination)
            self.assertTrue(destination.is_symlink())
            self.assertFalse(target.exists())

    def test_transfer_set_assembles_revision_matched_artifacts_atomically_and_seals_output(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            repository_root = root / "checkout"
            repository_root.mkdir()
            destination = root / "export" / "transfer-set"
            source_sha = "a" * 40
            server_run = {"id": 100, "head_sha": source_sha}
            support_run = {"id": 200, "head_sha": source_sha}

            def download_artifact(repository, run_id, artifact_name, artifact_dir):
                if artifact_name.startswith("alandi-server-release-"):
                    write_sealed_tree(artifact_dir, {"alandi-server-release.tar.gz": b"verified server archive"})
                elif artifact_name.startswith("alandi-server-runtime-"):
                    write_sealed_tree(artifact_dir, {
                        "SOURCE.json": json.dumps({
                            "source_commit": source_sha,
                            "primary_model_included": True,
                            "installed": False,
                            "host_mutated": False,
                        }).encode(),
                        "payload.bin": b"pinned ollama runtime and model packages",
                    })
                elif artifact_name == TRANSFER.SUPPORT_ARTIFACTS[0]:
                    write_sealed_tree(
                        artifact_dir,
                        {"SOURCE.json": json.dumps({"source_commit": source_sha, "source_branch": "main"}).encode()},
                    )
                else:
                    write_sealed_tree(artifact_dir, {"payload.bin": artifact_name.encode()})

            with patch.object(TRANSFER, "REPO_ROOT", repository_root), patch.object(
                TRANSFER, "latest_common_successful_runs", return_value=(server_run, support_run)
            ), patch.object(TRANSFER, "verify_local_checkout"), patch.object(
                TRANSFER, "download_run_artifact", side_effect=download_artifact
            ), patch.object(
                TRANSFER, "server_pack_source",
                return_value={"source_commit": source_sha, "built_site_revision": source_sha},
            ), patch.object(TRANSFER, "run_command", return_value=""):
                manifest = TRANSFER.create_transfer_set("owner/repo", destination)

            self.assertTrue(destination.is_dir())
            self.assertEqual(manifest["source_commit"], source_sha)
            self.assertEqual(len(manifest["artifacts"]), 5)
            self.assertEqual(manifest["server_release_run_id"], 100)
            self.assertEqual(manifest["support_assets_run_id"], 200)
            self.assertTrue(manifest["primary_model_included"])
            self.assertFalse(manifest["secrets_included"])
            self.assertFalse(manifest["user_data_included"])
            inventory = TRANSFER.verify_checksum_tree(destination)
            self.assertEqual(inventory["file_count"], 13)
            self.assertEqual(inventory["sha256sums_sha256"], TRANSFER.sha256_file(destination / "SHA256SUMS"))
            self.assertEqual(
                json.loads((destination / "TRANSFER_SET.json").read_text(encoding="utf-8"))["source_commit"],
                source_sha,
            )
            self.assertEqual(
                [item.name for item in destination.parent.iterdir()],
                ["transfer-set"],
                "temporary staging directories must not remain after atomic publication",
            )

    def test_transfer_set_refuses_when_no_common_successful_sha_exists(self):
        with tempfile.TemporaryDirectory() as temporary:
            server_runs = [{"id": 100, "head_sha": "a" * 40, "head_branch": "main", "conclusion": "success"}]
            support_runs = [{"id": 200, "head_sha": "b" * 40, "head_branch": "main", "conclusion": "success"}]
            with patch.object(TRANSFER, "successful_main_runs", side_effect=[server_runs, support_runs]), patch.object(
                TRANSFER, "download_run_artifact", side_effect=AssertionError("download must not start without a common SHA")
            ):
                with self.assertRaisesRegex(TRANSFER.TransferSetError, "No common successful main SHA"):
                    TRANSFER.create_transfer_set("owner/repo", Path(temporary) / "transfer")
            self.assertFalse((Path(temporary) / "transfer").exists())


if __name__ == "__main__":
    unittest.main()
