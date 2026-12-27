#!/usr/bin/env python3
"""Build, verify, install and roll back a portable aLandi server release pack."""
from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import os
import pwd
import grp
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import tomllib
from pathlib import Path, PurePosixPath
from typing import Iterable

REPO_ROOT = Path(__file__).resolve().parents[1]
PACK_ROOT_NAME = "alandi-server-release"
OWNER_RUNBOOK_SOURCE = "docs/OWNER_DEPLOYMENT_RUNBOOK_RU.md"
OWNER_RUNBOOK_NAME = "OWNER_DEPLOYMENT_RUNBOOK_RU.md"
SHA_RE = re.compile(r"^[0-9a-f]{40}$")
FORBIDDEN_SUFFIXES = {
    ".gguf", ".ggml", ".safetensors", ".onnx", ".zim", ".sqlite", ".sqlite3",
    ".db", ".bin", ".pt", ".pth", ".model", ".weights"
}
FORBIDDEN_PARTS = {
    ".git", ".venv", "venv", "node_modules", "__pycache__", ".pytest_cache",
    ".mypy_cache", ".ruff_cache", ".lighthouseci"
}
MODEL_TEXT_SUFFIXES = {
    ".json", ".jsonl", ".md", ".yaml", ".yml", ".txt", ".toml", ".lock",
    ".meta4", ".sha256", ".sha"
}
SCRIPT_FILES = (
    "check_deploy_preflight.py",
    "diagnose_model_runtime.sh",
    "download_offline_core_pack.sh",
    "download_server_transfer_set.py",
    "download_primary_model.sh",
    "download_ollama_registry_models.py",
    "install_ollama_registry_model.py",
    "install_server_runtime_bundle.sh",
    "normalize_artifact_symlinks.py",
    "seal_offline_core_artifact.sh",
    "server_pack.py",
)

CODER_SKILL_IDS = (
    "repository-navigation",
    "test-first-delivery",
    "security-boundaries",
    "performance-engineering",
    "api-contract-design",
    "database-engineering",
    "debugging-observability",
    "accessibility-runtime",
)
CODER_SKILL_MAX_BYTES = 6_000
CODER_SKILL_SHA256_RE = re.compile(r"^[0-9a-f]{64}$")


class PackError(RuntimeError):
    pass


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def _is_forbidden(path: Path) -> bool:
    if any(part in FORBIDDEN_PARTS for part in path.parts):
        return True
    if path.name == ".env" or (path.name.startswith(".env.") and path.name != ".env.example"):
        return True
    return path.suffix.lower() in FORBIDDEN_SUFFIXES


def _copy_tree(source: Path, destination: Path, *, excluded_parts: Iterable[str] = (),
               allowed_suffixes: set[str] | None = None) -> None:
    if not source.is_dir():
        raise PackError(f"Required source directory is missing: {source}")
    excluded = set(excluded_parts)
    destination.mkdir(parents=True, exist_ok=True)
    for path in sorted(source.rglob("*")):
        relative = path.relative_to(source)
        if any(part in excluded for part in relative.parts):
            continue
        if path.is_symlink():
            raise PackError(f"Symlink is not allowed in release input: {path}")
        if path.is_dir():
            (destination / relative).mkdir(parents=True, exist_ok=True)
            continue
        if not path.is_file():
            continue
        if _is_forbidden(relative):
            raise PackError(f"Forbidden runtime payload found: {path}")
        if allowed_suffixes is not None and path.suffix.lower() not in allowed_suffixes:
            continue
        target = destination / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(path, target)


def _copy_file(source: Path, destination: Path) -> None:
    if not source.is_file() or source.is_symlink():
        raise PackError(f"Required release file is missing or unsafe: {source}")
    if _is_forbidden(source):
        raise PackError(f"Forbidden release file: {source}")
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, destination)


def write_checksums(root: Path) -> None:
    entries = []
    for path in sorted(root.rglob("*")):
        relative = path.relative_to(root).as_posix()
        if path.is_file() and relative != "SHA256SUMS":
            entries.append(f"{sha256_file(path)}  {relative}")
    if not entries:
        raise PackError("Refusing to seal an empty release pack")
    (root / "SHA256SUMS").write_text("\n".join(entries) + "\n", encoding="utf-8")


def verify_checksums(root: Path) -> None:
    checksum_file = root / "SHA256SUMS"
    if not checksum_file.is_file():
        raise PackError("SHA256SUMS is missing")
    expected: dict[str, str] = {}
    for line in checksum_file.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        parts = line.split("  ", 1)
        if len(parts) != 2 or not re.fullmatch(r"[0-9a-f]{64}", parts[0]):
            raise PackError(f"Invalid checksum entry: {line}")
        relative = PurePosixPath(parts[1])
        if relative.is_absolute() or ".." in relative.parts or not relative.parts:
            raise PackError(f"Unsafe checksum path: {parts[1]}")
        key = relative.as_posix()
        if key in expected:
            raise PackError(f"Duplicate checksum path: {key}")
        expected[key] = parts[0]
    actual = {
        path.relative_to(root).as_posix()
        for path in root.rglob("*")
        if path.is_file() and path.relative_to(root).as_posix() != "SHA256SUMS"
    }
    if actual != set(expected):
        missing = sorted(set(expected) - actual)
        extra = sorted(actual - set(expected))
        raise PackError(f"Checksum inventory mismatch; missing={missing}, extra={extra}")
    for relative, digest in expected.items():
        path = root.joinpath(*PurePosixPath(relative).parts)
        if sha256_file(path) != digest:
            raise PackError(f"SHA-256 mismatch: {relative}")



def verify_coder_skill_bundle(root: Path) -> None:
    skill_root = root / "skills" / "coder"
    manifest_path = skill_root / "manifest.json"
    if manifest_path.is_symlink() or not manifest_path.is_file():
        raise PackError("Trusted Coder Skills manifest is missing or unsafe")
    try:
        manifest_bytes = manifest_path.read_bytes()
        if not manifest_bytes or len(manifest_bytes) > 16_000:
            raise PackError("Trusted Coder Skills manifest is empty or oversized")
        manifest = json.loads(manifest_bytes.decode("utf-8"))
    except (OSError, UnicodeError, json.JSONDecodeError) as error:
        raise PackError("Trusted Coder Skills manifest is unreadable") from error
    if not isinstance(manifest, dict):
        raise PackError("Trusted Coder Skills manifest must be an object")
    if (
        type(manifest.get("schema_version")) is not int
        or manifest.get("schema_version") != 1
        or manifest.get("package_id") != "alandi-coder"
        or manifest.get("profile_id") != "coder"
        or manifest.get("license") != "MIT"
    ):
        raise PackError("Trusted Coder Skills package identity is invalid")
    for field in ("package_version", "profile_version"):
        if not isinstance(manifest.get(field), str) or not re.fullmatch(r"\d+\.\d+\.\d+", manifest[field]):
            raise PackError(f"Trusted Coder Skills {field} is invalid")
    source = manifest.get("source")
    if (
        not isinstance(source, dict)
        or not isinstance(source.get("repository"), str)
        or not source["repository"].strip()
        or source.get("path") != "skills/coder"
        or not isinstance(source.get("commit"), str)
        or not SHA_RE.fullmatch(source["commit"])
    ):
        raise PackError("Trusted Coder Skills provenance is invalid")
    if manifest.get("runtime_capabilities") != [] or manifest.get("tool_permissions") != []:
        raise PackError("Trusted Coder Skills must not grant runtime capabilities or tools")
    entries = manifest.get("skills")
    if not isinstance(entries, list) or [item.get("id") if isinstance(item, dict) else None for item in entries] != list(CODER_SKILL_IDS):
        raise PackError("Trusted Coder Skills must match the fixed eight-skill allowlist")
    for skill_id, entry in zip(CODER_SKILL_IDS, entries, strict=True):
        expected_path = f"{skill_id}/SKILL.md"
        if entry.get("path") != expected_path or not isinstance(entry.get("version"), str) or not re.fullmatch(r"\d+\.\d+\.\d+", entry["version"]):
            raise PackError(f"Trusted Coder Skill {skill_id!r} has invalid metadata")
        size = entry.get("bytes")
        digest = entry.get("sha256")
        if isinstance(size, bool) or not isinstance(size, int) or not 0 < size <= CODER_SKILL_MAX_BYTES:
            raise PackError(f"Trusted Coder Skill {skill_id!r} has invalid size")
        if not isinstance(digest, str) or not CODER_SKILL_SHA256_RE.fullmatch(digest):
            raise PackError(f"Trusted Coder Skill {skill_id!r} has invalid SHA-256")
        path = skill_root / skill_id / "SKILL.md"
        if path.is_symlink() or not path.is_file():
            raise PackError(f"Trusted Coder Skill {skill_id!r} is missing or unsafe")
        raw = path.read_bytes()
        if len(raw) != size or hashlib.sha256(raw).hexdigest() != digest:
            raise PackError(f"Trusted Coder Skill {skill_id!r} does not match its manifest")



def verify_tree(root: Path, expected_sha: str | None = None) -> dict:
    if root.is_symlink():
        raise PackError(f"Release root must not be a symlink: {root}")
    if not root.is_dir():
        raise PackError(f"Release root is not a directory: {root}")
    for path in root.rglob("*"):
        if path.is_symlink():
            raise PackError(f"Symlink is not allowed in release pack: {path}")
        if not path.is_dir() and not path.is_file():
            raise PackError(f"Unsupported filesystem entry in release pack: {path.relative_to(root)}")
        if path.is_file() and _is_forbidden(path.relative_to(root)):
            raise PackError(f"Forbidden file in release pack: {path.relative_to(root)}")
    required = (
        "SOURCE.json", "PACK_README_RU.md", "MANIFEST.txt", "SHA256SUMS",
        "web/index.html", "gateway/app.py", "gateway/requirements.txt",
        "gateway/.env.example", "gateway/alandi-gateway.service",
        "skills/coder/manifest.json",
        "models/runtime-stack.lock.json", "models/offline-core-pack.manifest.json",
        "pyproject.toml", "uv.lock",
        "scripts/server_pack.py", "scripts/download_primary_model.sh", "scripts/download_ollama_registry_models.py", "scripts/download_server_transfer_set.py", "infra/deploy/Caddyfile.example", "infra/deploy/Caddyfile.ip.example",
        "infra/search/settings.example.yml", "infra/search/docker-compose.yml", "infra/search/README_RU.md", OWNER_RUNBOOK_NAME,
    )
    missing = [name for name in required if not (root / name).is_file()]
    if missing:
        raise PackError(f"Required release files are missing: {missing}")
    verify_coder_skill_bundle(root)

    manifest_entries = (root / "MANIFEST.txt").read_text(encoding="utf-8").splitlines()
    if manifest_entries != sorted(set(manifest_entries)):
        raise PackError("MANIFEST.txt entries must be unique and sorted")
    for entry in manifest_entries:
        relative = PurePosixPath(entry)
        if relative.is_absolute() or ".." in relative.parts or not relative.parts or relative.as_posix() != entry:
            raise PackError(f"Unsafe manifest path: {entry}")
    expected_manifest = {
        path.relative_to(root).as_posix()
        for path in root.rglob("*")
        if path.is_file() and path.relative_to(root).as_posix() not in {"MANIFEST.txt", "SHA256SUMS"}
    }
    if set(manifest_entries) != expected_manifest:
        raise PackError("MANIFEST.txt does not match the release payload inventory")

    if any((root / name).exists() for name in ("INTEL.md", "NOW.md", "AGENTS.md", "ALANDI_MASTER_PLAN_RU.md")):
        raise PackError("Internal project working documents must not ship to the server")
    project = tomllib.loads((root / "pyproject.toml").read_text(encoding="utf-8"))
    lock = tomllib.loads((root / "uv.lock").read_text(encoding="utf-8"))
    if project.get("project", {}).get("requires-python") != ">=3.12":
        raise PackError("Server pack Python requirement must remain pinned to >=3.12")
    if lock.get("requires-python") != project["project"]["requires-python"]:
        raise PackError("uv.lock Python requirement does not match pyproject.toml")
    if lock.get("version") != 1:
        raise PackError("Unsupported uv.lock format version")
    source = json.loads((root / "SOURCE.json").read_text(encoding="utf-8"))
    source_sha = source.get("source_commit", "")
    if not isinstance(source_sha, str) or not SHA_RE.fullmatch(source_sha):
        raise PackError("SOURCE.json has no valid 40-character source_commit")
    if source.get("schema_version") != 1 or source.get("package_kind") != "alandi-self-hosted-server-release":
        raise PackError("SOURCE.json has an unsupported package schema or kind")
    if source.get("built_site_revision") != source_sha:
        raise PackError("SOURCE.json built_site_revision does not match source_commit")
    for field, limit in (("source_repository", 512), ("source_branch", 255)):
        value = source.get(field)
        if (not isinstance(value, str) or not value.strip() or value != value.strip() or len(value) > limit
                or any(ord(character) < 0x20 or ord(character) == 0x7F for character in value)):
            raise PackError(f"SOURCE.json has invalid {field}")
    if expected_sha and source_sha != expected_sha:
        raise PackError(f"Source SHA mismatch: expected {expected_sha}, found {source_sha}")
    if source.get("primary_model_included") is not False or source.get("model_weights_included") is not False:
        raise PackError("Primary model and all model weights must remain outside the server source pack")
    if source.get("secrets_included") is not False or source.get("user_data_included") is not False:
        raise PackError("Secrets and user data must remain outside the server source pack")
    html = (root / "web/index.html").read_text(encoding="utf-8")
    marker = f'name="alandi-build-revision" content="{source_sha}"'
    if marker not in html:
        raise PackError("Built static site does not carry the exact source commit SHA")
    if re.search(r'(?:src|href)=["\']/skills-github-pages/', html, re.IGNORECASE):
        raise PackError("Self-hosted static site still contains the GitHub Pages baseurl")
    if "https://dorpnay.github.io/skills-github-pages" in html.lower():
        raise PackError("Self-hosted static site still advertises the GitHub Pages canonical URL")
    search_settings = (root / "infra/search/settings.example.yml").read_text(encoding="utf-8")
    search_compose = (root / "infra/search/docker-compose.yml").read_text(encoding="utf-8")
    for marker in ("formats:", "- json", 'secret_key: "CHANGE_ME"', "valkey://valkey:6379/0"):
        if marker not in search_settings:
            raise PackError(f"SearXNG settings template is missing required contract: {marker}")
    for marker in ('searxng/searxng@sha256:c281bde50694745180b854bc01ee829216bade6cc70accf28912b1dc1a383f99',
                   'valkey/valkey:9.2.2-alpine', '"127.0.0.1:8888:8080"', "searxng-cache:"):
        if marker not in search_compose:
            raise PackError(f"Private SearXNG compose template is missing required contract: {marker}")
    env_example = (root / "gateway/.env.example").read_text(encoding="utf-8")
    if "ALANDI_API_KEY=" not in env_example:
        raise PackError("Gateway environment example is missing ALANDI_API_KEY")
    service = (root / "gateway/alandi-gateway.service").read_text(encoding="utf-8")
    for marker in ("User=alandi", "EnvironmentFile=/etc/alandi-gateway.env",
                   "WorkingDirectory=/opt/alandi/skills-github-pages/gateway",
                   "--host 127.0.0.1", "--port 8000"):
        if marker not in service:
            raise PackError(f"Gateway systemd unit is missing required contract: {marker}")
    caddy = (root / "infra/deploy/Caddyfile.example").read_text(encoding="utf-8")
    for marker in ("http://:8080", "bind 127.0.0.1", "reverse_proxy 127.0.0.1:8000",
                   "/opt/alandi/skills-github-pages/web"):
        if marker not in caddy:
            raise PackError(f"Caddy template is missing required contract: {marker}")
    ip_caddy = (root / "infra/deploy/Caddyfile.ip.example").read_text(encoding="utf-8")
    for marker in ("default_sni YOUR_PUBLIC_IPV4", "issuer acme", "profile shortlived",
                   "YOUR_PUBLIC_IPV4 {", "reverse_proxy 127.0.0.1:8000", 'respond "Not Found" 404'):
        if marker not in ip_caddy:
            raise PackError(f"Direct-IP Caddy template is missing required contract: {marker}")
    if "0.0.0.0:8000" in ip_caddy or "127.0.0.1:11434" not in (root / "gateway/.env.example").read_text(encoding="utf-8"):
        raise PackError("Direct-IP front door must proxy only to the loopback Gateway; Ollama must remain loopback-only")
    verify_checksums(root)
    return source


def _tar_add_path(archive: tarfile.TarFile, path: Path, arcname: str) -> None:
    info = archive.gettarinfo(str(path), arcname=arcname)
    info.uid = 0
    info.gid = 0
    info.uname = ""
    info.gname = ""
    info.mtime = 0
    if path.is_dir():
        info.mode = 0o755
        archive.addfile(info)
    else:
        source_mode = path.stat().st_mode
        info.mode = 0o755 if source_mode & 0o111 else 0o644
        with path.open("rb") as stream:
            archive.addfile(info, stream)


def create_archive(root: Path, archive_path: Path) -> None:
    temporary = archive_path.with_suffix(archive_path.suffix + ".tmp")
    archive_path.parent.mkdir(parents=True, exist_ok=True)
    with temporary.open("wb") as raw:
        with gzip.GzipFile(filename="", mode="wb", fileobj=raw, compresslevel=9, mtime=0) as compressed:
            with tarfile.open(fileobj=compressed, mode="w", format=tarfile.PAX_FORMAT) as archive:
                _tar_add_path(archive, root, PACK_ROOT_NAME)
                for path in sorted(root.rglob("*")):
                    relative = path.relative_to(root).as_posix()
                    _tar_add_path(archive, path, f"{PACK_ROOT_NAME}/{relative}")
    os.replace(temporary, archive_path)


def verify_archive(archive_path: Path, expected_sha: str | None = None) -> dict:
    if not archive_path.is_file():
        raise PackError(f"Archive does not exist: {archive_path}")
    with tempfile.TemporaryDirectory(prefix="alandi-pack-verify-") as temporary:
        destination = Path(temporary)
        with tarfile.open(archive_path, "r:gz") as archive:
            members = archive.getmembers()
            seen: set[str] = set()
            member_kinds: dict[str, bool] = {}
            expanded_bytes = 0
            if len(members) > 100_000:
                raise PackError("Archive contains too many members")
            for member in members:
                if "\\" in member.name:
                    raise PackError(f"Unsafe archive member path: {member.name}")
                name = PurePosixPath(member.name)
                if name.is_absolute() or ".." in name.parts or not name.parts:
                    raise PackError(f"Unsafe archive member: {member.name}")
                if name.parts[0] != PACK_ROOT_NAME or (len(name.parts) == 1 and not member.isdir()):
                    raise PackError(f"Archive member is outside the release root: {member.name}")
                normalized = name.as_posix().rstrip("/")
                if normalized in seen:
                    raise PackError(f"Duplicate archive member: {member.name}")
                seen.add(normalized)
                if not (member.isdir() or member.isfile()):
                    raise PackError(f"Unsupported archive member type: {member.name}")
                member_kinds[normalized] = member.isfile()
                if member.isfile():
                    expanded_bytes += member.size
                    if member.size < 0 or expanded_bytes > 2_000_000_000:
                        raise PackError("Archive exceeds the 2 GB expanded-size safety limit")

            # Validate path topology before extracting any member. An archive
            # must not place a child beneath a regular-file member, regardless
            # of member order; otherwise extraction can fail after partial writes.
            for member_path in member_kinds:
                for parent_path in PurePosixPath(member_path).parents:
                    if member_kinds.get(parent_path.as_posix()) is True:
                        raise PackError(
                            f"Archive member is nested beneath a regular file: {member_path}"
                        )

            for member in members:
                target = destination.joinpath(*PurePosixPath(member.name).parts)
                if member.isdir():
                    target.mkdir(parents=True, exist_ok=True)
                    continue
                target.parent.mkdir(parents=True, exist_ok=True)
                stream = archive.extractfile(member)
                if stream is None:
                    raise PackError(f"Cannot read archive member: {member.name}")
                with stream, target.open("wb") as output:
                    shutil.copyfileobj(stream, output)
        return verify_tree(destination / PACK_ROOT_NAME, expected_sha)


def _copy_release_inputs(stage: Path, site_dir: Path) -> None:
    if not site_dir.is_dir() or not (site_dir / "index.html").is_file():
        raise PackError("A built Jekyll site is required at --site-dir")
    _copy_tree(site_dir, stage / "web")
    _copy_tree(REPO_ROOT / "gateway", stage / "gateway",
               excluded_parts={".git", ".venv", "__pycache__", ".pytest_cache", ".mypy_cache", ".ruff_cache", "tests"})
    _copy_tree(REPO_ROOT / "skills" / "coder", stage / "skills" / "coder")
    _copy_tree(REPO_ROOT / "models", stage / "models", allowed_suffixes=MODEL_TEXT_SUFFIXES)
    for name in SCRIPT_FILES:
        _copy_file(REPO_ROOT / "scripts" / name, stage / "scripts" / name)
    _copy_file(REPO_ROOT / "infra/deploy/Caddyfile.example", stage / "infra/deploy/Caddyfile.example")
    _copy_file(REPO_ROOT / "infra/deploy/Caddyfile.ip.example", stage / "infra/deploy/Caddyfile.ip.example")
    _copy_tree(REPO_ROOT / "infra/search", stage / "infra/search", allowed_suffixes={".yml", ".md"})
    _copy_file(REPO_ROOT / OWNER_RUNBOOK_SOURCE, stage / OWNER_RUNBOOK_NAME)
    _copy_file(REPO_ROOT / "pyproject.toml", stage / "pyproject.toml")
    _copy_file(REPO_ROOT / "uv.lock", stage / "uv.lock")
    for name in ("LICENSE", "README.md"):
        source = REPO_ROOT / name
        if source.is_file():
            _copy_file(source, stage / name)


def _write_readme(path: Path, source_sha: str) -> None:
    text = f"""# aLandi Server Release Pack

Source commit: {source_sha}

Этот пакет содержит собранный статический интерфейс aLandi, исходный код Gateway,
проверенный manifest и все восемь фиксированных Coder Skills, systemd unit, обычный и direct-IP Caddy templates,
приватный SearXNG/Valkey, runtime manifests и установочные скрипты. Распаковка
и проверка пакета не изменяют сервер.

## Парный runtime artifact

Этот source pack поставляется вместе с `alandi-server-runtime-{source_sha}`
того же полного SHA. Companion artifact содержит:
- pinned Ollama 0.40.16 и точные 4B primary + 2B sequential fallback packages;
- hash-locked Python 3.12 wheelhouse, включая uv 0.13.6;
- preloaded SearXNG и Valkey OCI images с image IDs и RepoDigests;
- SOURCE.json и SHA256SUMS для каждого файла.

После установки Docker Engine и Python 3.12 на Ubuntu 24.04 владелец может
загрузить OCI archive и выполнить locked Python sync полностью offline.
Инсталлятор проверяет соответствие SHA обоих artifacts и устанавливает Ollama
с локальными моделями. Подробная последовательная инструкция находится в
`OWNER_DEPLOYMENT_RUNBOOK_RU.md`.

## Что не включено

- секреты, пользовательские данные, SQLite и runtime state;
- host Docker Engine, Python 3.12 interpreter, Caddy и cloudflared;
- DNS, домен, Cloudflare Tunnel token и настройки firewall;
- ZIM/Kiwix архивы и большие офлайн-корпуса;
- optional ASR/TTS/OCR/embedding assets, не нужные для базового online Gateway.

## 1. Проверить и распаковать

Запускайте команды из каталога, куда скачан Actions artifact ZIP:

```bash
sha256sum -c SHA256SUMS
STAGING="$PWD/alandi-release-staging"
mkdir -p "$STAGING"
tar -xzf alandi-server-release.tar.gz -C "$STAGING"
cd "$STAGING/alandi-server-release"
python3 scripts/server_pack.py verify --pack-root . --expected-sha "{source_sha}"
python3 scripts/server_pack.py install --pack-root . --expected-sha "{source_sha}"  # dry-run; ничего не меняет
python3 scripts/check_deploy_preflight.py
```

До применения проверьте ОС, архитектуру, свободное место и резервную копию.
Если на сервере уже есть aLandi, сохраните /etc/alandi-gateway.env и всё
/var/lib/alandi-gateway, включая SQLite/WAL и ключ шифрования, вне каталога релиза.

## 2. Установить версионный release

Только после backup и успешного dry-run примените:

```bash
sudo python3 scripts/server_pack.py install --pack-root . --expected-sha "{source_sha}" --apply
```

Установщик создаёт /opt/alandi/releases/<source SHA> и атомарно переключает
/opt/alandi/skills-github-pages, сохраняя предыдущий release для rollback.
Он создаёт env-файл из примера только если файла ещё нет, не перезаписывает
секреты и не включает/не запускает сервисы. Приватный SearXNG разворачивается отдельно по
infra/search/README_RU.md; его settings.yml и secret не входят в Git или release.
Несовпадающий systemd unit
сохраняется; новый вариант помещается рядом как .alandi-new.

## 3. Подготовить Python runtime полностью offline

После проверки парного runtime artifact и установки host Python 3.12:

```bash
RUNTIME_DIR="/opt/alandi/server-runtime/{source_sha}"
sudo python3.12 -m venv /opt/alandi/uv-bootstrap
sudo /opt/alandi/uv-bootstrap/bin/python -m pip install --no-index --find-links "$RUNTIME_DIR/python-wheelhouse" uv==0.13.6
sudo env UV_PROJECT_ENVIRONMENT=/opt/alandi/venv /opt/alandi/uv-bootstrap/bin/uv sync --project /opt/alandi/skills-github-pages --locked --offline --no-index --find-links "$RUNTIME_DIR/python-wheelhouse" --no-dev --no-install-project
```

Все Python packages и hashes берутся из runtime wheelhouse; сетевой package
index не используется. Не переносите wheelhouse на другую ОС, архитектуру
или Python ABI.

## 4. Настроить и проверить локальный Gateway

Отредактируйте секретный env-файл через защищённый shell:

```bash
sudoedit /etc/alandi-gateway.env
openssl rand -hex 32
```

Задайте новый ALANDI_API_KEY, точный Ollama model tag и
OLLAMA_BASE_URL=http://127.0.0.1:11434. Не публикуйте ключи и не открывайте
порты 8000/11434 наружу. После установки Docker Engine и Python 3.12 загрузите
search images и установите Ollama + обе модели из paired runtime artifact:

```bash
RUNTIME_DIR="/opt/alandi/server-runtime/{source_sha}"
sudo docker load --input "$RUNTIME_DIR/container-images/search-stack.tar"
sudo bash scripts/install_server_runtime_bundle.sh --runtime-dir "$RUNTIME_DIR" --expected-sha "{source_sha}"
```

После проверки runtime и конфигурации владелец вручную включает Gateway:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now alandi-gateway
curl -fsS http://127.0.0.1:8000/livez
curl -fsS http://127.0.0.1:8000/readyz
```

Если Ollama уже настроен, не переустанавливайте его и не включайте повторно.
Перед публичным ingress проверьте отказ без Bearer key и один authenticated
completion с реальной моделью.

## 5. Front door, перенос и rollback

Для self-hosted UI используйте infra/deploy/Caddyfile.example: Caddy слушает
только 127.0.0.1:8080 и проксирует Gateway на 127.0.0.1:8000. Сначала выполните
caddy validate. Домен, DNS, Cloudflare Tunnel/Access, TLS и firewall — отдельные
owner-only действия; Tunnel должен вести только на Caddy, не на Ollama.

Для переноса на другой Git host, компьютер или сервер копируйте исходный
репозиторий и owner-controlled state отдельно. Переносите базы, ключи,
конфигурацию и модели через защищённый backup/restore; не коммитьте их в Git.

Rollback переключает current на предыдущий проверенный release:

```bash
sudo python3 /opt/alandi/skills-github-pages/scripts/server_pack.py rollback --apply
sudo systemctl restart alandi-gateway
```

После rollback повторите health/auth smoke. Не удаляйте предыдущий release и
backup, пока новая версия не принята.
"""
    path.write_text(text, encoding="utf-8")

def resolve_source_identity(repository: str | None = None, branch: str | None = None) -> tuple[str, str]:
    source_repository = repository or os.environ.get("GITHUB_REPOSITORY") or "local-checkout"
    source_branch = branch or os.environ.get("GITHUB_REF_NAME") or "local"
    if not isinstance(source_repository, str) or not source_repository.strip() or "\n" in source_repository or len(source_repository) > 512:
        raise PackError("Source repository metadata must be a non-empty single-line value of at most 512 characters")
    if not isinstance(source_branch, str) or not source_branch.strip() or "\n" in source_branch or len(source_branch) > 255:
        raise PackError("Source branch metadata must be a non-empty single-line value of at most 255 characters")
    return source_repository.strip(), source_branch.strip()


def build_pack(site_dir: Path, out_dir: Path, source_sha: str,
               source_repository: str | None = None, source_branch: str | None = None) -> Path:
    source_sha = source_sha.lower()
    if not SHA_RE.fullmatch(source_sha):
        raise PackError("--source-sha must be a full 40-character commit SHA")
    source_repository, source_branch = resolve_source_identity(source_repository, source_branch)
    out_dir.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="alandi-server-release-") as temporary:
        stage = Path(temporary) / PACK_ROOT_NAME
        stage.mkdir()
        _copy_release_inputs(stage, site_dir.resolve())
        source = {
            "schema_version": 1,
            "package_kind": "alandi-self-hosted-server-release",
            "source_repository": source_repository,
            "source_branch": source_branch,
            "source_commit": source_sha,
            "built_site_revision": source_sha,
            "primary_model_included": False,
            "model_weights_included": False,
            "offline_knowledge_archives_included": False,
            "secrets_included": False,
            "user_data_included": False,
            "host_mutated": False,
            "deployment_performed": False,
        }
        (stage / "SOURCE.json").write_text(json.dumps(source, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        _write_readme(stage / "PACK_README_RU.md", source_sha)
        manifest = sorted(path.relative_to(stage).as_posix() for path in stage.rglob("*") if path.is_file())
        (stage / "MANIFEST.txt").write_text("\n".join(manifest) + "\n", encoding="utf-8")
        write_checksums(stage)
        verify_tree(stage, source_sha)
        archive_path = out_dir / "alandi-server-release.tar.gz"
        create_archive(stage, archive_path)
        verify_archive(archive_path, source_sha)
        shutil.copy2(stage / "SOURCE.json", out_dir / "SOURCE.json")
        shutil.copy2(stage / "PACK_README_RU.md", out_dir / "PACK_README_RU.md")
    outer = []
    for name in ("alandi-server-release.tar.gz", "SOURCE.json", "PACK_README_RU.md"):
        path = out_dir / name
        outer.append(f"{sha256_file(path)}  {name}")
    (out_dir / "SHA256SUMS").write_text("\n".join(outer) + "\n", encoding="utf-8")
    return archive_path


def _atomic_symlink(target: Path, link: Path) -> None:
    link.parent.mkdir(parents=True, exist_ok=True)
    temporary = link.with_name(f".{link.name}.new")
    if temporary.is_symlink() or temporary.exists():
        temporary.unlink()
    temporary.symlink_to(target, target_is_directory=True)
    os.replace(temporary, link)


def _ensure_service_account() -> None:
    try:
        group = grp.getgrnam("alandi")
    except KeyError:
        subprocess.run(["groupadd", "--system", "alandi"], check=True)
        group = grp.getgrnam("alandi")
    try:
        user = pwd.getpwnam("alandi")
    except KeyError:
        subprocess.run([
            "useradd", "--system", "--gid", "alandi", "--home-dir", "/var/lib/alandi-gateway",
            "--create-home", "--shell", "/usr/sbin/nologin", "alandi"
        ], check=True)
        user = pwd.getpwnam("alandi")
    state = Path("/var/lib/alandi-gateway")
    state.mkdir(parents=True, exist_ok=True)
    os.chown(state, user.pw_uid, group.gr_gid)
    os.chmod(state, 0o750)


def install_pack(pack_root: Path, root_prefix: Path = Path("/"), apply: bool = False,
                 expected_sha: str | None = None) -> dict:
    source = verify_tree(pack_root, expected_sha)
    prefix = root_prefix.resolve()
    base = prefix / "opt/alandi"
    releases = base / "releases"
    release = releases / source["source_commit"]
    app_link = base / "skills-github-pages"
    previous_link = base / "previous-release"
    env_file = prefix / "etc/alandi-gateway.env"
    service_file = prefix / "etc/systemd/system/alandi-gateway.service"
    if release.exists():
        raise PackError(f"Release already exists: {release}")
    if app_link.exists() and not app_link.is_symlink():
        raise PackError(f"Refusing to replace a non-symlink app path: {app_link}")
    if previous_link.exists() and not previous_link.is_symlink():
        raise PackError(f"Refusing to replace a non-symlink rollback path: {previous_link}")
    plan = {
        "release": str(release),
        "current_link": str(app_link),
        "previous_link": str(previous_link),
        "environment_file": str(env_file),
        "service_file": str(service_file),
        "will_start_services": False,
        "will_overwrite_existing_environment": False,
    }
    if not apply:
        print(json.dumps({"mode": "dry-run", **plan}, ensure_ascii=False, indent=2))
        return plan
    if prefix == Path("/") and os.geteuid() != 0:
        raise PackError("Applying a host installation requires root; use sudo")
    releases.mkdir(parents=True, exist_ok=True)
    shutil.copytree(pack_root, release, symlinks=False)
    if app_link.is_symlink():
        current_target = app_link.resolve()
        if current_target.exists():
            _atomic_symlink(current_target, previous_link)
    _atomic_symlink(release, app_link)
    env_file.parent.mkdir(parents=True, exist_ok=True)
    if not env_file.exists():
        shutil.copy2(release / "gateway/.env.example", env_file)
        os.chmod(env_file, 0o600)
    service_file.parent.mkdir(parents=True, exist_ok=True)
    if not service_file.exists():
        shutil.copy2(release / "gateway/alandi-gateway.service", service_file)
        os.chmod(service_file, 0o644)
    elif service_file.read_bytes() != (release / "gateway/alandi-gateway.service").read_bytes():
        candidate = service_file.with_name("alandi-gateway.service.alandi-new")
        if not candidate.exists():
            shutil.copy2(release / "gateway/alandi-gateway.service", candidate)
    state = prefix / "var/lib/alandi-gateway"
    state.mkdir(parents=True, exist_ok=True)
    if prefix == Path("/"):
        _ensure_service_account()
        if shutil.which("systemctl"):
            subprocess.run(["systemctl", "daemon-reload"], check=True)
    return plan


def rollback_pack(root_prefix: Path = Path("/"), apply: bool = False) -> dict:
    prefix = root_prefix.resolve()
    base = prefix / "opt/alandi"
    app_link = base / "skills-github-pages"
    previous_link = base / "previous-release"
    if not app_link.is_symlink() or not previous_link.is_symlink():
        raise PackError("Rollback requires both current and previous release symlinks")
    current = app_link.resolve()
    previous = previous_link.resolve()
    if not current.is_dir() or not previous.is_dir():
        raise PackError("Current or previous release directory is missing")
    verify_tree(previous)
    plan = {"current": str(current), "rollback_target": str(previous), "restart_required": "systemctl restart alandi-gateway"}
    if not apply:
        print(json.dumps({"mode": "dry-run", **plan}, ensure_ascii=False, indent=2))
        return plan
    if prefix == Path("/") and os.geteuid() != 0:
        raise PackError("Applying a rollback requires root; use sudo")
    _atomic_symlink(previous, app_link)
    _atomic_symlink(current, previous_link)
    return plan


def main() -> int:
    parser = argparse.ArgumentParser(description="Build and operate portable aLandi server release packs")
    sub = parser.add_subparsers(dest="command", required=True)
    build = sub.add_parser("build")
    build.add_argument("--site-dir", type=Path, required=True)
    build.add_argument("--out-dir", type=Path, required=True)
    build.add_argument("--source-sha", required=True)
    build.add_argument("--source-repository", default=os.environ.get("GITHUB_REPOSITORY") or "local-checkout")
    build.add_argument("--source-branch", default=os.environ.get("GITHUB_REF_NAME") or "local")
    verify = sub.add_parser("verify")
    verify.add_argument("--archive", type=Path)
    verify.add_argument("--pack-root", type=Path)
    verify.add_argument("--expected-sha")
    install = sub.add_parser("install")
    install.add_argument("--pack-root", type=Path, default=Path("."))
    install.add_argument("--root-prefix", type=Path, default=Path("/"))
    install.add_argument("--apply", action="store_true")
    install.add_argument("--expected-sha")
    rollback = sub.add_parser("rollback")
    rollback.add_argument("--root-prefix", type=Path, default=Path("/"))
    rollback.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    try:
        if args.command == "build":
            archive = build_pack(args.site_dir, args.out_dir, args.source_sha, args.source_repository, args.source_branch)
            print(f"SERVER_PACK_READY={archive} SHA256={sha256_file(archive)}")
        elif args.command == "verify":
            if bool(args.archive) == bool(args.pack_root):
                raise PackError("Provide exactly one of --archive or --pack-root")
            source = verify_archive(args.archive, args.expected_sha) if args.archive else verify_tree(args.pack_root, args.expected_sha)
            print(json.dumps({"verified": True, "source": source}, ensure_ascii=False, indent=2))
        elif args.command == "install":
            install_pack(args.pack_root.resolve(), args.root_prefix, args.apply, args.expected_sha)
        elif args.command == "rollback":
            rollback_pack(args.root_prefix, args.apply)
    except (PackError, OSError, subprocess.CalledProcessError, json.JSONDecodeError) as error:
        print(f"SERVER_PACK_ERROR: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
