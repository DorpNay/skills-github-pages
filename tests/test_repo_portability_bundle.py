from __future__ import annotations

import hashlib
import json
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts/create_repo_portability_bundle.sh"


def git(cwd: Path, *args: str) -> str:
    result = subprocess.run(["git", *args], cwd=cwd, text=True, capture_output=True, check=False)
    if result.returncode:
        raise AssertionError(result.stderr or result.stdout)
    return result.stdout.strip()


def make_repo(root: Path) -> None:
    root.mkdir(parents=True)
    git(root, "init", "-b", "main")
    git(root, "config", "user.name", "aLandi portability test")
    git(root, "config", "user.email", "portability@example.invalid")
    (root / "README.md").write_text("portable repository fixture\n", encoding="utf-8")
    git(root, "add", "README.md")
    git(root, "commit", "-m", "initial")
    

class RepositoryPortabilityBundleTests(unittest.TestCase):
    def test_bundle_manifest_and_checksum_are_created_and_verifiable(self):
        with tempfile.TemporaryDirectory() as temporary:
            base = Path(temporary)
            repo = base / "repo"
            make_repo(repo)
            git(repo, "switch", "-c", "portable/secondary")
            (repo / "SECONDARY.md").write_text("secondary ref survives bundle restore\n", encoding="utf-8")
            git(repo, "add", "SECONDARY.md")
            git(repo, "commit", "-m", "secondary portable ref")
            secondary_sha = git(repo, "rev-parse", "HEAD")
            git(repo, "switch", "main")
            git(repo, "tag", "v1.0.0")
            bundle = base / "alandi.bundle"
            result = subprocess.run(
                ["bash", str(SCRIPT), str(bundle)],
                cwd=repo, text=True, capture_output=True, check=False,
            )
            self.assertEqual(result.returncode, 0, result.stderr or result.stdout)
            self.assertTrue(bundle.is_file())
            self.assertTrue(Path(str(bundle) + ".sha256").is_file())
            manifest_path = Path(str(bundle) + ".manifest.json")
            self.assertTrue(manifest_path.is_file())
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            self.assertEqual(manifest["head_commit"], git(repo, "rev-parse", "HEAD"))
            self.assertEqual(manifest["main_commit"], git(repo, "rev-parse", "refs/heads/main"))
            self.assertEqual(manifest["bundle_sha256"], hashlib.sha256(bundle.read_bytes()).hexdigest())
            self.assertIn("refs/heads/main", manifest["refs"])
            self.assertFalse(manifest["git_lfs_objects_included"])
            self.assertFalse(manifest["submodule_objects_included"])
            verified = subprocess.run(
                ["git", "bundle", "verify", str(bundle)],
                cwd=repo, text=True, capture_output=True, check=False,
            )
            self.assertEqual(verified.returncode, 0, verified.stderr or verified.stdout)

            restored = base / "restored"
            cloned = subprocess.run(
                ["git", "clone", "--quiet", str(bundle), str(restored)],
                cwd=base, text=True, capture_output=True, check=False,
            )
            self.assertEqual(cloned.returncode, 0, cloned.stderr or cloned.stdout)
            self.assertEqual(git(restored, "rev-parse", "refs/heads/main"), manifest["main_commit"])
            self.assertEqual(git(restored, "rev-parse", "refs/remotes/origin/portable/secondary"), secondary_sha)
            self.assertTrue(git(restored, "show-ref", "--verify", "refs/tags/v1.0.0"))
            self.assertEqual((restored / "README.md").read_text(encoding="utf-8"), "portable repository fixture\n")
            self.assertEqual(git(restored, "show", "refs/remotes/origin/portable/secondary:SECONDARY.md"), "secondary ref survives bundle restore")

            bare_target = base / "independent-host.git"
            initialized = subprocess.run(
                ["git", "init", "--bare", "--initial-branch=main", str(bare_target)],
                cwd=base, text=True, capture_output=True, check=False,
            )
            self.assertEqual(initialized.returncode, 0, initialized.stderr or initialized.stdout)
            imported = subprocess.run(
                [
                    "git", "--git-dir", str(bare_target), "fetch", "--quiet", str(bundle),
                    "+refs/heads/*:refs/heads/*", "+refs/tags/*:refs/tags/*",
                ],
                cwd=base, text=True, capture_output=True, check=False,
            )
            self.assertEqual(imported.returncode, 0, imported.stderr or imported.stdout)
            self.assertEqual(git(bare_target, "rev-parse", "refs/heads/main"), manifest["main_commit"])
            self.assertEqual(git(bare_target, "rev-parse", "refs/heads/portable/secondary"), secondary_sha)
            self.assertTrue(git(bare_target, "show-ref", "--verify", "refs/tags/v1.0.0"))

            bare_clone = base / "bare-target-clone"
            cloned_bare = subprocess.run(
                ["git", "clone", "--quiet", str(bare_target), str(bare_clone)],
                cwd=base, text=True, capture_output=True, check=False,
            )
            self.assertEqual(cloned_bare.returncode, 0, cloned_bare.stderr or cloned_bare.stdout)
            self.assertEqual(git(bare_clone, "rev-parse", "refs/heads/main"), manifest["main_commit"])
            self.assertEqual(git(bare_clone, "rev-parse", "refs/remotes/origin/portable/secondary"), secondary_sha)
            self.assertEqual(git(bare_clone, "show", "refs/remotes/origin/portable/secondary:SECONDARY.md"), "secondary ref survives bundle restore")

    def test_dangling_output_sidecar_symlinks_are_rejected_without_following_them(self):
        with tempfile.TemporaryDirectory() as temporary:
            base = Path(temporary)
            repo = base / "repo"
            make_repo(repo)
            for suffix in ("", ".sha256", ".manifest.json"):
                with self.subTest(suffix=suffix):
                    bundle = base / ("symlink" + suffix.replace(".", "-") + ".bundle")
                    link = Path(str(bundle) + suffix)
                    target = base / ("protected-target" + str(len(suffix)))
                    link.symlink_to(target)
                    result = subprocess.run(
                        ["bash", str(SCRIPT), str(bundle)],
                        cwd=repo, text=True, capture_output=True, check=False,
                    )
                    self.assertEqual(result.returncode, 2, result.stderr or result.stdout)
                    self.assertIn("output, checksum or manifest already exists", result.stderr)
                    self.assertTrue(link.is_symlink())
                    self.assertFalse(target.exists())

    def test_gitlink_entries_are_rejected_without_gitmodules_file(self):
        with tempfile.TemporaryDirectory() as temporary:
            base = Path(temporary)
            repo = base / "repo"
            make_repo(repo)
            nested = repo / "vendor" / "external"
            nested.mkdir(parents=True)
            git(nested, "init", "-b", "main")
            git(nested, "config", "user.name", "nested portability fixture")
            git(nested, "config", "user.email", "nested@example.invalid")
            (nested / "NESTED.md").write_text("submodule object database\n", encoding="utf-8")
            git(nested, "add", "NESTED.md")
            git(nested, "commit", "-m", "nested repository")
            nested_sha = git(nested, "rev-parse", "HEAD")
            git(repo, "update-index", "--add", "--cacheinfo", "160000", nested_sha, "vendor/external")
            git(repo, "commit", "-m", "add gitlink without .gitmodules")
            self.assertFalse((repo / ".gitmodules").exists())
            self.assertEqual(git(repo, "status", "--porcelain"), "")
            bundle = base / "gitlink.bundle"
            result = subprocess.run(
                ["bash", str(SCRIPT), str(bundle)],
                cwd=repo, text=True, capture_output=True, check=False,
            )
            self.assertEqual(result.returncode, 4, result.stderr or result.stdout)
            self.assertIn("repository uses Git submodules", result.stderr)
            self.assertIn("vendor/external", result.stderr)
            self.assertFalse(bundle.exists())

    def test_dirty_worktree_is_rejected_without_creating_bundle(self):
        with tempfile.TemporaryDirectory() as temporary:
            base = Path(temporary)
            repo = base / "repo"
            make_repo(repo)
            (repo / "untracked.txt").write_text("do not lose me", encoding="utf-8")
            bundle = base / "dirty.bundle"
            result = subprocess.run(
                ["bash", str(SCRIPT), str(bundle)],
                cwd=repo, text=True, capture_output=True, check=False,
            )
            self.assertNotEqual(result.returncode, 0)
            self.assertIn("working tree is not clean", result.stderr)
            self.assertFalse(bundle.exists())

    def test_git_submodules_are_explicitly_rejected(self):
        with tempfile.TemporaryDirectory() as temporary:
            base = Path(temporary)
            repo = base / "repo"
            make_repo(repo)
            (repo / ".gitmodules").write_text("[submodule \"external\"]\n path = vendor/external\n", encoding="utf-8")
            git(repo, "add", ".gitmodules")
            git(repo, "commit", "-m", "declare submodule")
            bundle = base / "submodule.bundle"
            result = subprocess.run(
                ["bash", str(SCRIPT), str(bundle)],
                cwd=repo, text=True, capture_output=True, check=False,
            )
            self.assertNotEqual(result.returncode, 0)
            self.assertIn("repository uses Git submodules", result.stderr)
            self.assertFalse(bundle.exists())


if __name__ == "__main__":
    unittest.main()
