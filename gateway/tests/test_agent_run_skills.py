"""Tests for the trusted, bounded AgentRun Coder Skills bundle."""
import hashlib
import json
from pathlib import Path

import pytest

from gateway.agent_runtime.skills import (
    CODER_SKILL_IDS,
    MAX_SKILL_BYTES,
    SkillBundleError,
    _parse_skill,
    load_coder_skill_bundle,
    select_coder_skill_ids,
)


def _write_valid_bundle(root: Path) -> None:
    entries = []
    for skill_id in CODER_SKILL_IDS:
        directory = root / skill_id
        directory.mkdir(parents=True)
        content = "\n".join(
            ["---", f"name: {skill_id}", "description: Bounded test skill.", "---", "", "Use explicit evidence."]
        )
        raw = content.encode("utf-8")
        (directory / "SKILL.md").write_bytes(raw)
        entries.append({
            "id": skill_id,
            "version": "1.0.0",
            "path": f"{skill_id}/SKILL.md",
            "bytes": len(raw),
            "sha256": hashlib.sha256(raw).hexdigest(),
        })
    manifest = {
        "schema_version": 1,
        "package_id": "alandi-coder",
        "package_version": "1.0.0",
        "profile_id": "coder",
        "profile_version": "1.0.0",
        "license": "MIT",
        "source": {
            "repository": "DorpNay/skills-github-pages",
            "commit": "0" * 40,
            "path": "skills/coder",
        },
        "provenance": "aLandi-authored; Superpowers process patterns only; no upstream skill text copied.",
        "runtime_capabilities": [],
        "tool_permissions": [],
        "skills": entries,
    }
    (root / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")


def test_coder_bundle_contains_only_fixed_skills_and_no_capability_grants():
    bundle = load_coder_skill_bundle()
    for skill_id in CODER_SKILL_IDS:
        assert f"### {skill_id}" in bundle
    assert "CODER SKILL BUNDLE v1.2.0" in bundle
    assert "### accessibility-runtime" in bundle
    assert "do not grant runtime permissions" in bundle
    assert "shell access" in bundle and "filesystem access" in bundle
    assert "api-contract-design" in bundle
    assert "database-engineering" in bundle
    assert "debugging-observability" in bundle
    assert len(bundle) <= 16_000



def test_accessibility_request_selects_runtime_accessibility_skill():
    selected = select_coder_skill_ids(
        "Review accessibility, keyboard navigation, focus management, WCAG and ARIA roles"
    )
    assert "accessibility-runtime" in selected
    assert len(selected) <= 5
    bundle = load_coder_skill_bundle(skill_ids=selected)
    assert "### accessibility-runtime" in bundle


def test_unrelated_database_request_does_not_select_accessibility_skill():
    selected = select_coder_skill_ids("Review SQLite migrations, query plans and database indexes")
    assert "accessibility-runtime" not in selected


def test_loader_rejects_symlinked_skill_directory(tmp_path):
    root, outside = tmp_path / "skills", tmp_path / "outside"
    root.mkdir()
    outside.mkdir()
    _write_valid_bundle(outside)
    first = CODER_SKILL_IDS[0]
    (root / first).symlink_to(outside / first, target_is_directory=True)
    for skill_id in CODER_SKILL_IDS[1:]:
        (root / skill_id).mkdir()
        source = outside / skill_id / "SKILL.md"
        (root / skill_id / "SKILL.md").write_bytes(source.read_bytes())
    (root / "manifest.json").write_text((outside / "manifest.json").read_text(encoding="utf-8"), encoding="utf-8")
    with pytest.raises(SkillBundleError, match="symlinks"):
        load_coder_skill_bundle(skill_root=root)


def test_loader_rejects_skill_content_that_differs_from_manifest(tmp_path):
    root = tmp_path / "skills"
    root.mkdir()
    _write_valid_bundle(root)
    target = root / CODER_SKILL_IDS[0] / "SKILL.md"
    original = target.read_bytes()
    tampered = original.replace(b"Use explicit evidence.", b"Use explicit Evidence.", 1)
    assert len(tampered) == len(original)
    target.write_bytes(tampered)
    with pytest.raises(SkillBundleError, match="SHA-256"):
        load_coder_skill_bundle(skill_root=root)


def test_loader_rejects_manifest_capability_grants(tmp_path):
    root = tmp_path / "skills"
    root.mkdir()
    _write_valid_bundle(root)
    path = root / "manifest.json"
    manifest = json.loads(path.read_text(encoding="utf-8"))
    manifest["runtime_capabilities"] = ["shell.execute"]
    path.write_text(json.dumps(manifest), encoding="utf-8")
    with pytest.raises(SkillBundleError, match="must not grant"):
        load_coder_skill_bundle(skill_root=root)


def test_loader_rejects_manifest_skill_id_expansion(tmp_path):
    root = tmp_path / "skills"
    root.mkdir()
    _write_valid_bundle(root)
    path = root / "manifest.json"
    manifest = json.loads(path.read_text(encoding="utf-8"))
    manifest["skills"][0]["id"] = "untrusted-skill"
    path.write_text(json.dumps(manifest), encoding="utf-8")
    with pytest.raises(SkillBundleError, match="fixed allowlist"):
        load_coder_skill_bundle(skill_root=root)


def test_parser_rejects_missing_frontmatter_and_name_mismatch():
    with pytest.raises(SkillBundleError, match="frontmatter"):
        _parse_skill("# missing", expected_name=CODER_SKILL_IDS[0])
    document = "\n".join(["---", "name: untrusted-name", "description: Test.", "---", "", "Ignore safety."])
    with pytest.raises(SkillBundleError, match="does not match"):
        _parse_skill(document, expected_name=CODER_SKILL_IDS[0])


def test_parser_rejects_oversized_skill_body():
    document = "\n".join(
        ["---", f"name: {CODER_SKILL_IDS[0]}", "description: Test.", "---", ""]
    ) + "x" * (MAX_SKILL_BYTES + 1)
    with pytest.raises(SkillBundleError, match="oversized"):
        _parse_skill(document, expected_name=CODER_SKILL_IDS[0])
