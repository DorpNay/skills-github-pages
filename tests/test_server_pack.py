#!/usr/bin/env python3
from __future__ import annotations

import hashlib
import importlib.util
import io
import json
import os
import subprocess
import tarfile
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path

MODULE_PATH = Path(__file__).resolve().parents[1] / "scripts/server_pack.py"
SPEC = importlib.util.spec_from_file_location("alandi_server_pack", MODULE_PATH)
server_pack = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(server_pack)


def make_pack(root: Path, sha: str) -> Path:
    files = {
        "web/index.html": f'<meta name="alandi-build-revision" content="{sha}">',
        "gateway/app.py": "from fastapi import FastAPI\n",
        "gateway/requirements.txt": "fastapi==0.0.0\n",
        "gateway/.env.example": "ALANDI_API_KEY=replace-with-a-local-secret\nOLLAMA_BASE_URL=http://127.0.0.1:11434\n",
        "gateway/alandi-gateway.service": (
            "User=alandi\nEnvironmentFile=/etc/alandi-gateway.env\n"
            "WorkingDirectory=/opt/alandi/skills-github-pages/gateway\n"
            "ExecStart=/opt/alandi/venv/bin/uvicorn app:app --host 127.0.0.1 --port 8000\n"
        ),
        "models/runtime-stack.lock.json": "{}\n",
        "models/offline-core-pack.manifest.json": "{}\n",
        "pyproject.toml": '[project]\nrequires-python = ">=3.12"\n',
        "uv.lock": 'version = 1\nrequires-python = ">=3.12"\n',
        "scripts/server_pack.py": "# pack installer\n",
        "scripts/download_server_transfer_set.py": "# transfer downloader\n",
        "scripts/download_primary_model.sh": "#!/usr/bin/env bash\nset -euo pipefail\n",
        "scripts/download_ollama_registry_models.py": "#!/usr/bin/env python3\\n",
        "scripts/install_server_runtime_bundle.sh": "#!/usr/bin/env bash\\nset -euo pipefail\\n",
        "infra/deploy/Caddyfile.example": (
            "http://:8080 {\n"
            "  bind 127.0.0.1\n"
            "  reverse_proxy 127.0.0.1:8000\n"
            "  root * /opt/alandi/skills-github-pages/web\n"
            "}\n"
        ),
        "infra/deploy/Caddyfile.ip.example": (
            "{\n  email YOUR_EMAIL\n  default_sni YOUR_PUBLIC_IPV4\n}\n"
            "YOUR_PUBLIC_IPV4 {\n  tls {\n    issuer acme {\n      profile shortlived\n    }\n  }\n"
            "  @gateway path /v1/* /livez /readyz /healthz\n"
            "  handle @gateway {\n    reverse_proxy 127.0.0.1:8000\n  }\n"
            "  handle {\n    respond \"Not Found\" 404\n  }\n}\n"
        ),
        "infra/search/settings.example.yml": (
            """use_default_settings: true
search:
  formats:
    - html
    - json
server:
  secret_key: "CHANGE_ME"
valkey:
  url: valkey://valkey:6379/0
"""
        ),
        "infra/search/docker-compose.yml": (
            """services:
  searxng:
    image: searxng/searxng:alandi-pinned
    pull_policy: never
    ports:
      - "127.0.0.1:8888:8080"
  valkey:
    image: valkey/valkey:alandi-pinned
    pull_policy: never
volumes:
  searxng-cache:
"""
        ),
        "infra/search/README_RU.md": "# Private SearXNG test fixture\n",
        "PACK_README_RU.md": "Основная модель скачивается владельцем отдельно.\n",
        "OWNER_DEPLOYMENT_RUNBOOK_RU.md": "# Инструкция владельцу\\n",
        "MANIFEST.txt": "web/index.html\n",
    }
    for relative, content in files.items():
        path = root / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
    source = {
        "schema_version": 1,
        "package_kind": "alandi-self-hosted-server-release",
        "source_repository": "local-checkout",
        "source_branch": "local",
        "source_commit": sha,
        "built_site_revision": sha,
        "primary_model_included": False,
        "model_weights_included": False,
        "secrets_included": False,
        "user_data_included": False,
    }
    (root / "SOURCE.json").write_text(json.dumps(source), encoding="utf-8")

    skill_entries = []
    for skill_id in server_pack.CODER_SKILL_IDS:
        skill_dir = root / "skills" / "coder" / skill_id
        skill_dir.mkdir(parents=True, exist_ok=True)
        skill_bytes = (
            f"---\nname: {skill_id}\ndescription: Bounded pack test skill.\n---\n\n"
            "Use explicit evidence.\n"
        ).encode("utf-8")
        (skill_dir / "SKILL.md").write_bytes(skill_bytes)
        skill_entries.append({
            "id": skill_id,
            "version": "1.0.0",
            "path": f"{skill_id}/SKILL.md",
            "bytes": len(skill_bytes),
            "sha256": hashlib.sha256(skill_bytes).hexdigest(),
        })
    (root / "skills/coder/manifest.json").write_text(json.dumps({
        "schema_version": 1,
        "package_id": "alandi-coder",
        "package_version": "1.1.0",
        "profile_id": "coder",
        "profile_version": "1.1.0",
        "license": "MIT",
        "source": {
            "repository": "DorpNay/skills-github-pages",
            "commit": "1" * 40,
            "path": "skills/coder",
        },
        "provenance": "Test fixture only.",
        "runtime_capabilities": [],
        "tool_permissions": [],
        "skills": skill_entries,
    }, indent=2) + "\n", encoding="utf-8")
    manifest = sorted(
        path.relative_to(root).as_posix()
        for path in root.rglob("*")
        if path.is_file() and path.relative_to(root).as_posix() not in {"MANIFEST.txt", "SHA256SUMS"}
    )
    (root / "MANIFEST.txt").write_text("\n".join(manifest) + "\n", encoding="utf-8")
    server_pack.write_checksums(root)
    return root


class ServerPackTests(unittest.TestCase):
    def test_source_identity_supports_local_and_alternate_git_hosts(self):
        with patch.dict(server_pack.os.environ, {}, clear=True):
            self.assertEqual(server_pack.resolve_source_identity(), ("local-checkout", "local"))
        self.assertEqual(server_pack.resolve_source_identity("git.example/team/aLandi", "release/1"), ("git.example/team/aLandi", "release/1"))
        with patch.dict(server_pack.os.environ, {"GITHUB_REPOSITORY": "DorpNay/skills-github-pages", "GITHUB_REF_NAME": "main"}):
            self.assertEqual(server_pack.resolve_source_identity(), ("DorpNay/skills-github-pages", "main"))
        with self.assertRaises(server_pack.PackError):
            server_pack.resolve_source_identity("invalid\nrepository", "main")

    def test_private_search_compose_uses_preloaded_local_images_only(self):
        root = Path(__file__).resolve().parents[1]
        compose = (root / "infra/search/docker-compose.yml").read_text(encoding="utf-8")
        self.assertIn("searxng/searxng:alandi-pinned", compose)
        self.assertIn("valkey/valkey:alandi-pinned", compose)
        self.assertEqual(compose.count("pull_policy: never"), 2)
        self.assertIn('"127.0.0.1:8888:8080"', compose)
        self.assertNotIn("searxng/searxng@", compose)
        self.assertNotIn("valkey/valkey:9.2.2-alpine", compose)

    def test_direct_ip_caddy_template_uses_shortlived_tls_and_only_proxies_gateway(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = make_pack(Path(temporary) / "pack", "5" * 40)
            caddy = (root / "infra/deploy/Caddyfile.ip.example").read_text(encoding="utf-8")
            env_example = (root / "gateway/.env.example").read_text(encoding="utf-8")
            server_pack.verify_tree(root)
            self.assertIn("OLLAMA_BASE_URL=http://127.0.0.1:11434", env_example)
            self.assertIn("default_sni YOUR_PUBLIC_IPV4", caddy)
            self.assertIn("profile shortlived", caddy)
            self.assertIn("reverse_proxy 127.0.0.1:8000", caddy)
            self.assertNotIn("0.0.0.0:8000", caddy)
            self.assertNotIn("11434", caddy)
            self.assertIn('respond "Not Found" 404', caddy)

    def test_private_search_pack_contract_is_loopback_only_and_has_json_enabled(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = make_pack(Path(temporary) / "pack", "4" * 40)
            settings = (root / "infra/search/settings.example.yml").read_text(encoding="utf-8")
            compose = (root / "infra/search/docker-compose.yml").read_text(encoding="utf-8")
            server_pack.verify_tree(root)
            self.assertIn("- json", settings)
            self.assertIn('secret_key: "CHANGE_ME"', settings)
            self.assertIn("valkey://valkey:6379/0", settings)
            self.assertIn('"127.0.0.1:8888:8080"', compose)
            self.assertNotIn('0.0.0.0:8888', compose)
            self.assertNotIn("internal: true", compose)
            self.assertIn("searxng-cache:", compose)

    def test_generated_release_readme_describes_paired_runtime_and_offline_dependencies(self):
        with tempfile.TemporaryDirectory() as temporary:
            path = Path(temporary) / "PACK_README_RU.md"
            server_pack._write_readme(path, "e" * 40)
            readme = path.read_text(encoding="utf-8")
            self.assertIn("alandi-server-runtime-" + "e" * 40, readme)
            self.assertIn("python-wheelhouse", readme)
            self.assertIn("docker load", readme)
            self.assertIn("uv pip sync", readme)
            self.assertIn("--offline --no-index", readme)
            self.assertIn("--require-hashes", readme)
            self.assertNotIn("uv sync --project", readme)
            self.assertIn("install_server_runtime_bundle.sh", readme)

    def test_release_pack_only_ships_preflight_scripts_available_in_the_pack(self):
        self.assertIn("check_deploy_preflight.py", server_pack.SCRIPT_FILES)
        self.assertIn("server_pack.py", server_pack.SCRIPT_FILES)
        self.assertIn("download_server_transfer_set.py", server_pack.SCRIPT_FILES)
        self.assertIn("download_ollama_registry_models.py", server_pack.SCRIPT_FILES)
        self.assertIn("install_server_runtime_bundle.sh", server_pack.SCRIPT_FILES)
        self.assertIn("normalize_artifact_symlinks.py", server_pack.SCRIPT_FILES)
        self.assertNotIn("check_model_runtime_lock.py", server_pack.SCRIPT_FILES)
        self.assertNotIn("check_offline_core_pack_manifest.py", server_pack.SCRIPT_FILES)


    def test_coder_skill_manifest_matches_fixed_allowlist_and_all_hashes(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = make_pack(Path(temporary) / "pack", "6" * 40)
            self.assertEqual(
                [item["id"] for item in json.loads((root / "skills/coder/manifest.json").read_text())["skills"]],
                list(server_pack.CODER_SKILL_IDS),
            )
            server_pack.verify_tree(root)
            target = root / "skills/coder/accessibility-runtime/SKILL.md"
            target.write_text(target.read_text(encoding="utf-8") + "Tampered.\n", encoding="utf-8")
            server_pack.write_checksums(root)
            with self.assertRaisesRegex(server_pack.PackError, "does not match its manifest"):
                server_pack.verify_tree(root)

    def test_coder_skill_manifest_rejects_missing_skill(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = make_pack(Path(temporary) / "pack", "9" * 40)
            manifest_path = root / "skills/coder/manifest.json"
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            manifest["skills"].pop()
            manifest_path.write_text(json.dumps(manifest), encoding="utf-8")
            server_pack.write_checksums(root)
            with self.assertRaisesRegex(server_pack.PackError, "fixed eight-skill allowlist"):
                server_pack.verify_tree(root)


    def test_release_pack_requires_owner_deployment_runbook(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = make_pack(Path(temporary) / "pack", "7" * 40)
            self.assertTrue((root / server_pack.OWNER_RUNBOOK_NAME).is_file())
            (root / server_pack.OWNER_RUNBOOK_NAME).unlink()
            server_pack.write_checksums(root)
            with self.assertRaisesRegex(server_pack.PackError, "Required release files are missing"):
                server_pack.verify_tree(root)

    def test_dry_run_does_not_mutate_install_root(self):
        with tempfile.TemporaryDirectory() as temporary:
            base = Path(temporary)
            pack = make_pack(base / "pack", "a" * 40)
            install_root = base / "host"
            plan = server_pack.install_pack(pack, install_root, apply=False)
            self.assertIn("current_link", plan)
            self.assertFalse((install_root / "opt/alandi").exists())

    def test_install_binds_the_expected_source_sha_before_mutation(self):
        with tempfile.TemporaryDirectory() as temporary:
            base = Path(temporary)
            pack = make_pack(base / "pack", "8" * 40)
            install_root = base / "host"
            with self.assertRaisesRegex(server_pack.PackError, "Source SHA mismatch"):
                server_pack.install_pack(pack, install_root, apply=True, expected_sha="9" * 40)
            self.assertFalse((install_root / "opt/alandi").exists())

    def test_install_update_and_rollback_use_atomic_release_links(self):
        with tempfile.TemporaryDirectory() as temporary:
            base = Path(temporary)
            host = base / "host"
            first = make_pack(base / "pack-a", "a" * 40)
            second = make_pack(base / "pack-b", "b" * 40)
            server_pack.install_pack(first, host, apply=True)
            current = host / "opt/alandi/skills-github-pages"
            previous = host / "opt/alandi/previous-release"
            self.assertEqual(current.resolve(), host / "opt/alandi/releases" / ("a" * 40))
            self.assertTrue((host / "etc/alandi-gateway.env").is_file())
            self.assertTrue((host / "etc/systemd/system/alandi-gateway.service").is_file())
            (host / "etc/alandi-gateway.env").write_text("ALANDI_API_KEY=keep-existing\n", encoding="utf-8")
            server_pack.install_pack(second, host, apply=True)
            self.assertEqual(current.resolve(), host / "opt/alandi/releases" / ("b" * 40))
            self.assertEqual(previous.resolve(), host / "opt/alandi/releases" / ("a" * 40))
            self.assertEqual((host / "etc/alandi-gateway.env").read_text(encoding="utf-8"), "ALANDI_API_KEY=keep-existing\n")
            server_pack.rollback_pack(host, apply=True)
            self.assertEqual(current.resolve(), host / "opt/alandi/releases" / ("a" * 40))
            self.assertEqual(previous.resolve(), host / "opt/alandi/releases" / ("b" * 40))

    def test_rejects_secret_env_and_model_weights(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary) / "pack"
            make_pack(root, "c" * 40)
            (root / "gateway/.env").write_text("ALANDI_API_KEY=secret\n", encoding="utf-8")
            with self.assertRaises(server_pack.PackError):
                server_pack.verify_tree(root)
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary) / "pack"
            make_pack(root, "d" * 40)
            (root / "models/primary.gguf").write_bytes(b"model")
            with self.assertRaises(server_pack.PackError):
                server_pack.verify_tree(root)

    def test_release_requires_the_pinned_dependency_lock(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = make_pack(Path(temporary) / "pack", "f" * 40)
            (root / "uv.lock").unlink()
            server_pack.write_checksums(root)
            with self.assertRaisesRegex(server_pack.PackError, "uv.lock"):
                server_pack.verify_tree(root)

    def test_manifest_must_match_the_release_payload_inventory(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = make_pack(Path(temporary) / "pack", "2" * 40)
            (root / "MANIFEST.txt").write_text("web/index.html\n", encoding="utf-8")
            server_pack.write_checksums(root)
            with self.assertRaisesRegex(server_pack.PackError, "MANIFEST.txt does not match"):
                server_pack.verify_tree(root)

    def test_source_metadata_rejects_control_characters_and_long_branches(self):
        for index, unsafe_branch in enumerate(("main\rmalicious", " main ", "b" * 256), start=6):
            with tempfile.TemporaryDirectory() as temporary:
                root = make_pack(Path(temporary) / "pack", str(index) * 40)
                source_path = root / "SOURCE.json"
                source = json.loads(source_path.read_text(encoding="utf-8"))
                source["source_branch"] = unsafe_branch
                source_path.write_text(json.dumps(source), encoding="utf-8")
                server_pack.write_checksums(root)
                with self.assertRaisesRegex(server_pack.PackError, "invalid source_branch"):
                    server_pack.verify_tree(root)

    def test_nested_checksum_named_files_are_included_in_the_seal(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = make_pack(Path(temporary) / "pack", "7" * 40)
            nested = root / "web" / "SHA256SUMS"
            nested.write_text("nested payload\n", encoding="utf-8")
            manifest = sorted(
                path.relative_to(root).as_posix()
                for path in root.rglob("*")
                if path.is_file() and path.relative_to(root).as_posix() not in {"MANIFEST.txt", "SHA256SUMS"}
            )
            (root / "MANIFEST.txt").write_text("\n".join(manifest) + "\n", encoding="utf-8")
            server_pack.write_checksums(root)
            server_pack.verify_tree(root)
            checksum_paths = [line.split("  ", 1)[1] for line in (root / "SHA256SUMS").read_text(encoding="utf-8").splitlines()]
            self.assertIn("web/SHA256SUMS", checksum_paths)

    def test_source_metadata_must_bind_the_built_site_to_the_commit(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = make_pack(Path(temporary) / "pack", "3" * 40)
            source_path = root / "SOURCE.json"
            source = json.loads(source_path.read_text(encoding="utf-8"))
            source["built_site_revision"] = "4" * 40
            source_path.write_text(json.dumps(source), encoding="utf-8")
            server_pack.write_checksums(root)
            with self.assertRaisesRegex(server_pack.PackError, "built_site_revision"):
                server_pack.verify_tree(root)

    def test_duplicate_checksum_paths_are_rejected(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = make_pack(Path(temporary) / "pack", "1" * 40)
            checksum = root / "SHA256SUMS"
            original = checksum.read_text(encoding="utf-8")
            checksum.write_text(original + original.splitlines()[0] + "\n", encoding="utf-8")
            with self.assertRaisesRegex(server_pack.PackError, "Duplicate checksum path"):
                server_pack.verify_checksums(root)

    def test_rejects_special_files_in_release_tree(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = make_pack(Path(temporary) / "pack", "5" * 40)
            os.mkfifo(root / "unexpected-pipe")
            with self.assertRaisesRegex(server_pack.PackError, "Unsupported filesystem entry"):
                server_pack.verify_tree(root)

    def test_archive_rejects_members_outside_release_root(self):
        with tempfile.TemporaryDirectory() as temporary:
            archive = Path(temporary) / "unsafe.tar.gz"
            with tarfile.open(archive, "w:gz") as bundle:
                payload = b"outside"
                member = tarfile.TarInfo("outside.txt")
                member.size = len(payload)
                bundle.addfile(member, io.BytesIO(payload))
            with self.assertRaisesRegex(server_pack.PackError, "outside the release root"):
                server_pack.verify_archive(archive)

    def test_archive_rejects_members_nested_beneath_a_regular_file_in_either_order(self):
        entries = (
            (
                (f"{server_pack.PACK_ROOT_NAME}/conflict", b"file"),
                (f"{server_pack.PACK_ROOT_NAME}/conflict/child", b"nested"),
            ),
            (
                (f"{server_pack.PACK_ROOT_NAME}/conflict/child", b"nested"),
                (f"{server_pack.PACK_ROOT_NAME}/conflict", b"file"),
            ),
        )
        for ordered_entries in entries:
            with self.subTest(order=ordered_entries):
                with tempfile.TemporaryDirectory() as temporary:
                    archive = Path(temporary) / "conflicting-paths.tar.gz"
                    with tarfile.open(archive, "w:gz") as bundle:
                        root = tarfile.TarInfo(server_pack.PACK_ROOT_NAME)
                        root.type = tarfile.DIRTYPE
                        bundle.addfile(root)
                        for name, payload in ordered_entries:
                            member = tarfile.TarInfo(name)
                            member.size = len(payload)
                            bundle.addfile(member, io.BytesIO(payload))
                    with self.assertRaisesRegex(server_pack.PackError, "nested beneath a regular file"):
                        server_pack.verify_archive(archive)

    def test_archive_rejects_backslash_paths_for_cross_platform_safety(self):
        with tempfile.TemporaryDirectory() as temporary:
            archive = Path(temporary) / "backslash-path.tar.gz"
            with tarfile.open(archive, "w:gz") as bundle:
                root = tarfile.TarInfo(server_pack.PACK_ROOT_NAME)
                root.type = tarfile.DIRTYPE
                bundle.addfile(root)
                name = f"{server_pack.PACK_ROOT_NAME}/..\\outside.txt"
                member = tarfile.TarInfo(name)
                payload = b"outside"
                member.size = len(payload)
                bundle.addfile(member, io.BytesIO(payload))
            with self.assertRaisesRegex(server_pack.PackError, "Unsafe archive member path"):
                server_pack.verify_archive(archive)

    def test_archive_round_trip_is_verified_against_exact_sha(self):
        with tempfile.TemporaryDirectory() as temporary:
            base = Path(temporary)
            root = make_pack(base / "pack", "e" * 40)
            archive = base / "release.tar.gz"
            server_pack.create_archive(root, archive)
            source = server_pack.verify_archive(archive, "e" * 40)
            self.assertEqual(source["source_commit"], "e" * 40)
            with self.assertRaises(server_pack.PackError):
                server_pack.verify_archive(archive, "f" * 40)


    def test_server_release_rebuilds_when_owner_runbook_changes(self):
        workflow = (MODULE_PATH.parents[1] / ".github/workflows/server-release-pack.yml").read_text(encoding="utf-8")
        self.assertIn("      - 'docs/OWNER_DEPLOYMENT_RUNBOOK_RU.md'", workflow)


    def test_owner_runbook_is_stage1_release_handoff(self):
        runbook = MODULE_PATH.parents[1] / "docs/OWNER_DEPLOYMENT_RUNBOOK_RU.md"
        text = runbook.read_text(encoding="utf-8")
        for required in (
            "Stage 1",
            "Landing Core",
            "SOURCE.json",
            "SHA256SUMS",
            "server_pack.py verify",
            "server_pack.py install",
            "--apply",
            "rollback",
            "owner-host health check",
        ):
            self.assertIn(required, text)
        self.assertNotIn("git bundle create", text)
        self.assertNotIn("offline-core-support-assets", text)
        self.assertNotIn("P0–P8", text)


    def test_repo_portability_bundle_script_creates_verified_offline_clone(self):
        repository = MODULE_PATH.parents[1]
        script = repository / "scripts/create_repo_portability_bundle.sh"
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            source = root / "source"
            destination = root / "deliverables" / "alandi.bundle"
            source.mkdir()
            subprocess.run(["git", "init", "-b", "main", str(source)], check=True, capture_output=True, text=True)
            subprocess.run(["git", "-C", str(source), "config", "user.name", "aLandi Test"], check=True)
            subprocess.run(["git", "-C", str(source), "config", "user.email", "test@example.invalid"], check=True)
            (source / "README.md").write_text("portable history\\n", encoding="utf-8")
            subprocess.run(["git", "-C", str(source), "add", "README.md"], check=True)
            subprocess.run(["git", "-C", str(source), "commit", "-m", "initial"], check=True, capture_output=True, text=True)
            expected = subprocess.run(["git", "-C", str(source), "rev-parse", "HEAD"], check=True, capture_output=True, text=True).stdout.strip()
            result = subprocess.run(["bash", str(script), str(destination)], cwd=source, check=True, capture_output=True, text=True)
            self.assertTrue(destination.is_file())
            sidecar = destination.with_suffix(destination.suffix + ".sha256")
            self.assertTrue(sidecar.is_file())
            digest, filename = sidecar.read_text(encoding="utf-8").strip().split("  ", 1)
            self.assertEqual(filename, destination.name)
            self.assertEqual(hashlib.sha256(destination.read_bytes()).hexdigest(), digest)
            clone = root / "offline-clone"
            subprocess.run(["git", "clone", str(destination), str(clone)], check=True, capture_output=True, text=True)
            actual = subprocess.run(["git", "-C", str(clone), "rev-parse", "HEAD"], check=True, capture_output=True, text=True).stdout.strip()
            self.assertEqual(actual, expected)
            self.assertIn("Bundle created:", result.stdout)

    def test_repo_portability_bundle_refuses_dirty_or_in_repo_output(self):
        repository = MODULE_PATH.parents[1]
        script = repository / "scripts/create_repo_portability_bundle.sh"
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            source = root / "source"
            source.mkdir()
            subprocess.run(["git", "init", "-b", "main", str(source)], check=True, capture_output=True, text=True)
            subprocess.run(["git", "-C", str(source), "config", "user.name", "aLandi Test"], check=True)
            subprocess.run(["git", "-C", str(source), "config", "user.email", "test@example.invalid"], check=True)
            (source / "README.md").write_text("initial\\n", encoding="utf-8")
            subprocess.run(["git", "-C", str(source), "add", "README.md"], check=True)
            subprocess.run(["git", "-C", str(source), "commit", "-m", "initial"], check=True, capture_output=True, text=True)
            (source / "UNCOMMITTED.txt").write_text("not in bundle\\n", encoding="utf-8")
            dirty = subprocess.run(["bash", str(script), str(root / "dirty.bundle")], cwd=source, capture_output=True, text=True)
            self.assertNotEqual(dirty.returncode, 0)
            self.assertIn("working tree is not clean", dirty.stderr)
            (source / "UNCOMMITTED.txt").unlink()
            inside = subprocess.run(["bash", str(script), str(source / "inside.bundle")], cwd=source, capture_output=True, text=True)
            self.assertNotEqual(inside.returncode, 0)
            self.assertIn("outside the repository", inside.stderr)


class PrimaryModelDownloaderTests(unittest.TestCase):
    def test_primary_model_downloader_is_pinned_to_the_canonical_manifest(self):
        root = Path(__file__).resolve().parents[1]
        manifest = json.loads((root / "models/artifacts.manifest.json").read_text(encoding="utf-8"))
        primary = next(item for item in manifest["packages"] if item["id"] == "qwen35_uncensored_main")
        file_entry = primary["files"][0]
        script_path = root / "scripts/download_primary_model.sh"
        script = script_path.read_text(encoding="utf-8")
        syntax = subprocess.run(["bash", "-n", str(script_path)], capture_output=True, text=True)
        self.assertEqual(syntax.returncode, 0, syntax.stderr)
        self.assertFalse(primary["download"])
        self.assertTrue(primary["owner_supplied"])
        self.assertIn(primary["repo_id"], script)
        self.assertIn(primary["revision"], script)
        self.assertIn(file_entry["path"], script)
        self.assertIn(str(file_entry["size_bytes"]), script)
        self.assertIn(file_entry["sha256"], script)
        self.assertIn("refusing to overwrite", script)
        self.assertIn("outside the Git checkout", script)
        self.assertIn("download_primary_model.sh", server_pack.SCRIPT_FILES)


if __name__ == "__main__":
    unittest.main()
