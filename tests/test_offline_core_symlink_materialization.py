from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from scripts.materialize_offline_core_symlinks import materialize_internal_file_symlinks


class MaterializeOfflineCoreSymlinksTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name) / "package"
        self.root.mkdir()

    def test_materializes_internal_file_symlink_and_preserves_payload(self) -> None:
        target = self.root / "lib" / "libcodec.so.1"
        target.parent.mkdir()
        target.write_bytes(b"verified-runtime-library")
        link = target.parent / "libcodec.so"
        link.symlink_to(target.name)
        self.assertEqual(materialize_internal_file_symlinks(self.root), 1)
        self.assertFalse(link.is_symlink())
        self.assertEqual(link.read_bytes(), target.read_bytes())

    def test_materializes_symlink_chain_to_internal_regular_file(self) -> None:
        target = self.root / "runtime.bin"
        target.write_bytes(b"runtime")
        alias = self.root / "alias.bin"
        alias.symlink_to(target.name)
        public = self.root / "public.bin"
        public.symlink_to(alias.name)
        self.assertEqual(materialize_internal_file_symlinks(self.root), 2)
        self.assertEqual(public.read_bytes(), b"runtime")
        self.assertFalse(alias.is_symlink())
        self.assertFalse(public.is_symlink())

    def test_rejects_symlink_that_escapes_package_root(self) -> None:
        outside = Path(self.temp.name) / "outside.bin"
        outside.write_bytes(b"do-not-copy")
        link = self.root / "outside.bin"
        link.symlink_to(outside)
        with self.assertRaisesRegex(ValueError, "escapes the package root"):
            materialize_internal_file_symlinks(self.root)
        self.assertTrue(link.is_symlink())

    def test_rejects_directory_symlink(self) -> None:
        target = self.root / "real-directory"
        target.mkdir()
        (target / "file.bin").write_bytes(b"payload")
        (self.root / "directory-alias").symlink_to(target, target_is_directory=True)
        with self.assertRaisesRegex(ValueError, "Directory symlink"):
            materialize_internal_file_symlinks(self.root)

    def test_rejects_broken_symlink(self) -> None:
        (self.root / "broken.bin").symlink_to("missing.bin")
        with self.assertRaisesRegex(ValueError, "Dangling or cyclic artifact symlink: broken.bin"):
            materialize_internal_file_symlinks(self.root)
        self.assertTrue((self.root / "broken.bin").is_symlink())


if __name__ == "__main__":
    unittest.main()
