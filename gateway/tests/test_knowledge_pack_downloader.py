from __future__ import annotations

import hashlib
import importlib.util
import json
import urllib.request
from pathlib import Path

import pytest

SCRIPT = Path(__file__).resolve().parents[2] / "scripts" / "download_knowledge_packs.py"
SPEC = importlib.util.spec_from_file_location("download_knowledge_packs", SCRIPT)
assert SPEC and SPEC.loader
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


def pack(**overrides):
    item = {
        "id": "fixture-pack",
        "publisher": "Kiwix",
        "format": "zim",
        "filename": "fixture.zim",
        "remote_path": "wikipedia",
        "meta4_url": "https://download.kiwix.org/zim/wikipedia/fixture.zim.meta4",
        "snapshot_date": "2026-12-02",
        "language_codes": ["eng"],
        "article_count": 1,
        "size_bytes": 8,
        "sha256": hashlib.sha256(b"12345678").hexdigest(),
        "flavour": "full_text_no_pictures",
        "tier": "fixture",
        "content_license": "fixture terms",
        "required_runtime": "fixture",
        "source_catalog_url": "https://library.kiwix.org/catalog/v2/entries",
        "download_requires_explicit_selection": True,
        "local_status": "PINNED_NOT_DOWNLOADED",
    }
    item.update(overrides)
    return item


def test_manifest_contains_no_default_downloads_and_has_unique_pinned_archives():
    manifest = MODULE.load_manifest()
    ids = [item["id"] for item in manifest["archives"]]
    assert len(ids) == len(set(ids))
    assert manifest["policy"]["default_downloads"] == []
    assert all(item["download_requires_explicit_selection"] for item in manifest["archives"])
    assert all(len(item["sha256"]) == 64 and item["size_bytes"] > 0 for item in manifest["archives"])


def test_required_full_archives_are_catalogued_but_never_selected_by_default():
    manifest = MODULE.load_manifest()
    packs = {item["id"]: item for item in manifest["archives"]}
    assert packs["wikipedia-en-full"]["size_bytes"] > 50_000_000_000
    assert packs["wikipedia-ru-full"]["size_bytes"] > 18_000_000_000
    assert packs["stackoverflow-en-full"]["size_bytes"] > 110_000_000_000
    assert packs["stackoverflow-en-full"]["id"] not in manifest["policy"]["default_downloads"]


def test_meta4_parser_rejects_metadata_drift(monkeypatch):
    payload = b"""<?xml version="1.0"?>
    <metalink xmlns="urn:ietf:params:xml:ns:metalink">
      <file name="fixture.zim">
        <size>8</size><hash type="sha-256">""" + hashlib.sha256(b"12345678").hexdigest().encode() + b"""</hash>
        <url>https://ftp.nluug.nl/pub/kiwix/zim/wikipedia/fixture.zim</url>
        <url>https://evil.example/fixture.zim</url>
      </file>
    </metalink>"""

    class Response:
        def __enter__(self): return self
        def __exit__(self, *_): return None
        def geturl(self): return "https://lb.download.kiwix.org/fixture.zim.meta4"
        def read(self, _size=-1): return payload

    class Opener:
        def open(self, *_args, **_kwargs): return Response()

    monkeypatch.setattr(urllib.request, "build_opener", lambda *_args: Opener())
    mirrors = MODULE.fetch_meta4(pack())
    assert "https://ftp.nluug.nl/pub/kiwix/zim/wikipedia/fixture.zim" in mirrors
    assert "https://evil.example/fixture.zim" in mirrors
    with pytest.raises(ValueError, match="SHA-256 drift"):
        MODULE.fetch_meta4(pack(sha256="0" * 64))



@pytest.mark.parametrize(
    "declaration",
    [
        b'<!DOCTYPE metalink [<!ENTITY secret "expanded">]>',
        b'<!DOCTYPE metalink SYSTEM "file:///etc/passwd">',
    ],
)
def test_meta4_parser_rejects_dtd_and_entity_declarations(monkeypatch, declaration):
    payload = (
        b'<?xml version="1.0"?>'
        + declaration
        + b'<metalink xmlns="urn:ietf:params:xml:ns:metalink"><file name="fixture.zim"/></metalink>'
    )

    class Response:
        def __enter__(self):
            return self

        def __exit__(self, *_):
            return None

        def geturl(self):
            return "https://lb.download.kiwix.org/fixture.zim.meta4"

        def read(self, _size=-1):
            return payload

    class Opener:
        def open(self, *_args, **_kwargs):
            return Response()

    monkeypatch.setattr(urllib.request, "build_opener", lambda *_args: Opener())
    with pytest.raises(ValueError, match="DTD or entity declarations"):
        MODULE.fetch_meta4(pack())

def test_data_candidates_keep_only_exact_approved_https_mirrors():
    item = pack()
    candidates = MODULE.data_candidates(item, [
        "https://ftp.nluug.nl/pub/kiwix/zim/wikipedia/fixture.zim",
        "http://ftp.nluug.nl/pub/kiwix/zim/wikipedia/fixture.zim",
        "https://evil.example/fixture.zim",
        "https://ftp.nluug.nl/pub/kiwix/zim/wikipedia/other.zim",
        "https://user@ftp.nluug.nl/pub/kiwix/zim/wikipedia/fixture.zim",
    ])
    assert candidates[0] == "https://download.kiwix.org/zim/wikipedia/fixture.zim"
    assert candidates[1] == "https://ftp.nluug.nl/pub/kiwix/zim/wikipedia/fixture.zim"
    assert len(candidates) == 2


def test_cache_path_rejects_symlinked_pack_directory(tmp_path: Path):
    root = tmp_path / "cache"
    root.mkdir()
    outside = tmp_path / "outside"
    outside.mkdir()
    (root / "fixture-pack").symlink_to(outside, target_is_directory=True)
    with pytest.raises(ValueError, match="symlinked pack directory"):
        MODULE.pack_directory(root, "fixture-pack")


def test_archive_verification_checks_exact_size_and_sha(tmp_path: Path):
    item = pack()
    target = tmp_path / item["filename"]
    target.write_bytes(b"12345678")
    assert MODULE.verify_archive(target, item)[0] is True
    target.write_bytes(b"87654321")
    assert MODULE.verify_archive(target, item)[0] is False


def test_receipts_preserve_license_source_and_hash(tmp_path: Path):
    item = pack()
    MODULE.write_receipts(tmp_path, item)
    receipt = json.loads((tmp_path / "SOURCE.json").read_text(encoding="utf-8"))
    assert receipt["content_license"] == "fixture terms"
    assert receipt["sha256"] == item["sha256"]
    assert receipt["archive_extracted"] is False
    assert (tmp_path / "SHA256SUMS.local").read_text(encoding="utf-8") == f"{item['sha256']}  fixture.zim\n"


def test_pack_selection_is_explicit_and_rejects_unknown_ids():
    manifest = {"archives": [pack()]}
    assert MODULE.select_packs(manifest, ["fixture-pack", "fixture-pack"]) == [manifest["archives"][0]]
    with pytest.raises(ValueError, match="at least one"):
        MODULE.select_packs(manifest, [])
    with pytest.raises(ValueError, match="Unknown knowledge pack"):
        MODULE.select_packs(manifest, ["unknown"])
