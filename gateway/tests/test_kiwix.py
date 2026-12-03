from __future__ import annotations

import httpx
import pytest
import re
from fastapi.testclient import TestClient

from gateway.app import Settings, create_app, validate_kiwix_base_url
from gateway.knowledge.kiwix import _PACK_SOURCE_HOSTS, build_kiwix_chunks, load_knowledge_pack

API_KEY = "a" * 64
AUTH = {"Authorization": f"Bearer {API_KEY}"}
BOOK_NAME = "wikipedia_en_all_nopic_2026-06"
SEARCH_HTML = f"""<!doctype html><html><body>
<a href="/{BOOK_NAME}/A/Apple">Apple</a>
<a href="https://outside.example.test/poison">External result</a>
<a href="/another_book/A/Apple">Other book</a>
<a href="/{BOOK_NAME}/B/Orange">Orange</a>
<a href="/{BOOK_NAME}/A/Apple">Duplicate Apple</a>
</body></html>"""


def settings(**overrides):
    values = dict(
        api_key=API_KEY,
        ollama_base_url="http://127.0.0.1:11434",
        allowed_models=("qwen3.5:4b",),
        cors_origins=("https://dorpnay.github.io",),
        cache_enabled=False,
        kiwix_enabled=True,
        kiwix_base_url="http://127.0.0.1:8080",
        kiwix_max_results=10,
    )
    values.update(overrides)
    return Settings(**values)


def test_kiwix_search_requires_auth_and_is_disabled_by_default():
    def handler(_request):
        return httpx.Response(404)

    with TestClient(create_app(settings(kiwix_enabled=False, kiwix_base_url=""), transport=httpx.MockTransport(handler))) as client:
        assert client.post("/v1/knowledge/kiwix/search", json={"pack_id": "wikipedia-en-full", "query": "apple"}).status_code == 401
        response = client.post(
            "/v1/knowledge/kiwix/search",
            headers=AUTH,
            json={"pack_id": "wikipedia-en-full", "query": "apple"},
        )
    assert response.status_code == 503


def test_kiwix_search_uses_only_pinned_book_and_returns_attributed_local_locators():
    requests = []

    def handler(request):
        requests.append(request)
        if request.url.path == "/search":
            assert request.url.params["books.name"] == BOOK_NAME
            assert request.url.params["pattern"] == "apple"
            assert request.url.params["format"] == "html"
            return httpx.Response(200, text=SEARCH_HTML, headers={"content-type": "text/html; charset=utf-8"})
        return httpx.Response(404)

    with TestClient(create_app(settings(), transport=httpx.MockTransport(handler))) as client:
        response = client.post(
            "/v1/knowledge/kiwix/search",
            headers=AUTH,
            json={"pack_id": "wikipedia-en-full", "query": "apple", "limit": 5},
        )

    assert response.status_code == 200, response.text
    payload = response.json()
    assert payload["provider"] == "kiwix"
    assert payload["pack"]["snapshot_date"] == "2026-06-17"
    assert "CC BY-SA" in payload["pack"]["content_license"]
    assert payload["count"] == 2
    assert payload["results"] == [
        {"title": "Apple", "article_path": "A/Apple", "source_uri": "kiwix://wikipedia-en-full/A/Apple"},
        {"title": "Orange", "article_path": "B/Orange", "source_uri": "kiwix://wikipedia-en-full/B/Orange"},
    ]
    assert response.headers["cache-control"] == "no-store"
    assert len(requests) == 1


@pytest.mark.parametrize("base_url", [
    "https://127.0.0.1:8080",
    "http://example.com:8080",
    "http://192.0.2.10:8080",
    "http://127.0.0.1:8080?next=http://example.com",
])
def test_kiwix_base_url_rejects_non_loopback_or_ambiguous_targets(base_url):
    with pytest.raises(ValueError):
        validate_kiwix_base_url(base_url)


def test_kiwix_base_url_allows_loopback_with_a_root_prefix():
    assert validate_kiwix_base_url("http://[::1]:8080/kiwix/") == "http://[::1]:8080/kiwix"


def test_kiwix_search_rejects_unknown_pack_and_unbounded_request():
    def handler(_request):
        raise AssertionError("invalid request must not reach Kiwix")

    with TestClient(create_app(settings(), transport=httpx.MockTransport(handler))) as client:
        unknown = client.post("/v1/knowledge/kiwix/search", headers=AUTH,
                              json={"pack_id": "not-in-manifest", "query": "apple"})
        oversized = client.post("/v1/knowledge/kiwix/search", headers=AUTH,
                                json={"pack_id": "wikipedia-en-full", "query": "x" * 301})
        extra = client.post("/v1/knowledge/kiwix/search", headers=AUTH,
                            json={"pack_id": "wikipedia-en-full", "query": "apple", "base_url": "http://evil"})
    assert unknown.status_code == 404
    assert oversized.status_code == 400
    assert extra.status_code == 400


def test_kiwix_search_fails_closed_when_selected_pack_is_not_served():
    def handler(_request):
        return httpx.Response(404, text="missing")

    with TestClient(create_app(settings(), transport=httpx.MockTransport(handler))) as client:
        response = client.post("/v1/knowledge/kiwix/search", headers=AUTH,
                               json={"pack_id": "wikipedia-en-full", "query": "apple"})
    assert response.status_code == 404


def test_kiwix_article_fetch_returns_bounded_text_and_verified_wikipedia_canonical_url():
    html = """<!doctype html><html><head>
    <title>Apple</title>
    <link rel="canonical" href="https://en.wikipedia.org/wiki/Apple">
    <link rel="license" href="https://creativecommons.org/licenses/by-sa/4.0/">
    </head><body><nav>Navigation should not be indexed</nav>
    <div id="mw-content-text"><div><p>Apple is a fruit and a widely cultivated tree.</p></div>
    <div><p>Second paragraph remains inside the article.</p></div></div>
    <script>secret()</script></body></html>"""

    def handler(request):
        assert request.url.path == f"/raw/{BOOK_NAME}/content/A/Apple"
        return httpx.Response(200, text=html, headers={"content-type": "text/html; charset=utf-8"})

    with TestClient(create_app(settings(), transport=httpx.MockTransport(handler))) as client:
        response = client.post("/v1/knowledge/kiwix/article", headers=AUTH,
                               json={"pack_id": "wikipedia-en-full", "article_path": "A/Apple"})

    assert response.status_code == 200, response.text
    payload = response.json()
    article = payload["article"]
    assert payload["pack"]["sha256"] == load_knowledge_pack("wikipedia-en-full")["sha256"]
    assert payload["pack"]["size_bytes"] == load_knowledge_pack("wikipedia-en-full")["size_bytes"]
    assert article["title"] == "Apple"
    assert article["source_uri"] == "https://en.wikipedia.org/wiki/Apple"
    assert article["source_uri_verified"] is True
    assert article["indexable"] is True
    assert article["authors"] == ["Wikipedia contributors"]
    assert article["corpus_license"].startswith("Wikipedia text: CC BY-SA 4.0")
    assert "Apple is a fruit" in article["text"]
    assert "Second paragraph remains inside the article" in article["text"]
    assert "Navigation should not be indexed" not in article["text"]
    assert "secret()" not in article["text"]
    assert response.headers["cache-control"] == "no-store"


def test_kiwix_article_rejects_path_traversal_without_contacting_local_service():
    def handler(_request):
        raise AssertionError("unsafe article path must not reach Kiwix")

    with TestClient(create_app(settings(), transport=httpx.MockTransport(handler))) as client:
        response = client.post("/v1/knowledge/kiwix/article", headers=AUTH,
                               json={"pack_id": "wikipedia-en-full", "article_path": "../outside"})

    assert response.status_code == 400


def test_kiwix_article_keeps_stackexchange_content_non_indexable_until_item_rights_are_verified():
    html = """<!doctype html><html><head>
    <title>Example question</title>
    <link rel="canonical" href="https://stackoverflow.com/questions/1/example">
    <meta name="author" content="Example author">
    </head><body><article><p>Example post body.</p></article></body></html>"""

    def handler(request):
        assert request.url.path == "/raw/stackoverflow.com_en_all_2026-07/content/questions/1/example"
        return httpx.Response(200, text=html, headers={"content-type": "text/html; charset=utf-8"})

    with TestClient(create_app(settings(), transport=httpx.MockTransport(handler))) as client:
        response = client.post("/v1/knowledge/kiwix/article", headers=AUTH,
                               json={"pack_id": "stackoverflow-en-full", "article_path": "questions/1/example"})

    assert response.status_code == 200, response.text
    article = response.json()["article"]
    assert article["source_uri"] == "https://stackoverflow.com/questions/1/example"
    assert article["authors"] == ["Example author"]
    assert article["indexable"] is False
    assert article["indexing_block_reason"] == "item_level_license_and_attribution_not_verified"


def test_kiwix_article_fails_closed_for_unexpected_content_type():
    def handler(_request):
        return httpx.Response(200, content=b"%PDF-1.7", headers={"content-type": "application/pdf"})

    with TestClient(create_app(settings(), transport=httpx.MockTransport(handler))) as client:
        response = client.post("/v1/knowledge/kiwix/article", headers=AUTH,
                               json={"pack_id": "wikipedia-en-full", "article_path": "A/Apple"})

    assert response.status_code == 502



def test_kiwix_pack_loader_requires_pinned_archive_digest_and_size():
    pack = load_knowledge_pack("wikipedia-ru-full")
    assert pack["size_bytes"] > 0
    assert re.fullmatch(r"[a-f0-9]{64}", pack["sha256"])
    assert pack["filename"].endswith(".zim")


def test_every_pinned_knowledge_pack_has_an_explicit_canonical_host_policy():
    from pathlib import Path
    import json

    manifest_path = Path(__file__).resolve().parents[2] / "models" / "offline-knowledge-packs.manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    assert {item["id"] for item in manifest["archives"]} == set(_PACK_SOURCE_HOSTS)
    for item in manifest["archives"]:
        assert load_knowledge_pack(item["id"])["book_name"] == item["filename"][:-4]


def test_kiwix_index_wikipedia_article_creates_scoped_source_record_and_block_refs(tmp_path):
    html = """<!doctype html><html><head>
    <title>Apple</title>
    <link rel="canonical" href="https://en.wikipedia.org/wiki/Apple">
    <link rel="license" href="https://creativecommons.org/licenses/by-sa/4.0/">
    </head><body><div id="mw-content-text"><div><p>Apple is a fruit and a widely cultivated tree with many varieties.</p></div>
    <div><p>Apple trees are grown across temperate climates and provide edible fruit.</p></div></div></body></html>"""

    def handler(request):
        assert request.url.path == f"/raw/{BOOK_NAME}/content/A/Apple"
        return httpx.Response(200, text=html, headers={"content-type": "text/html; charset=utf-8"})

    config = settings(rag_enabled=True, rag_path=str(tmp_path / "rag.sqlite3"))
    with TestClient(create_app(config, transport=httpx.MockTransport(handler))) as client:
        indexed = client.post(
            "/v1/knowledge/kiwix/index", headers=AUTH,
            json={"pack_id": "wikipedia-en-full", "article_path": "A/Apple",
                  "scope": "project", "scope_id": "project-a"},
        )
        retrieved = client.post(
            "/v1/rag/retrieve", headers=AUTH,
            json={"query": "Apple fruit cultivated varieties", "scope": "project",
                  "scope_id": "project-a", "top_k": 5},
        )

    assert indexed.status_code == 200, indexed.text
    index_payload = indexed.json()
    assert index_payload["status"] == "indexed"
    assert index_payload["chunks"] >= 1
    assert index_payload["source_record"]["attribution"] == ["Wikipedia contributors"]
    assert index_payload["source_record"]["license"] == load_knowledge_pack("wikipedia-en-full")["content_license"]
    assert index_payload["source_record"]["provenance"]["parent_source_id"] == "wikipedia-en-full"
    assert index_payload["source_record"]["provenance"]["source_archive_sha256"] == load_knowledge_pack("wikipedia-en-full")["sha256"]
    assert index_payload["source_record"]["provenance"]["source_archive_filename"].endswith(".zim")
    assert index_payload["source_record"]["item_license_url"] == "https://creativecommons.org/licenses/by-sa/4.0/"
    assert retrieved.status_code == 200, retrieved.text
    chunks = retrieved.json()["chunks"]
    assert chunks
    source = chunks[0]["source_record"]
    block = chunks[0]["block_ref"]
    assert source["source_uri"] == "https://en.wikipedia.org/wiki/Apple"
    assert source["attribution"] == ["Wikipedia contributors"]
    assert source["license"] == load_knowledge_pack("wikipedia-en-full")["content_license"]
    assert source["provenance"]["source_archive_sha256"] == load_knowledge_pack("wikipedia-en-full")["sha256"]
    assert block["offset_unit"] == "unicode_code_point"
    assert block["offset_status"] == "reported_shape_validated"
    assert block["end_offset"] - block["start_offset"] == len(chunks[0]["content"])


def test_kiwix_index_refuses_stackexchange_without_item_level_license_proof(tmp_path):
    html = """<!doctype html><html><head>
    <title>Example question</title>
    <link rel="canonical" href="https://stackoverflow.com/questions/1/example">
    <meta name="author" content="Example author">
    </head><body><article><p>Example post body.</p></article></body></html>"""

    def handler(_request):
        return httpx.Response(200, text=html, headers={"content-type": "text/html; charset=utf-8"})

    config = settings(rag_enabled=True, rag_path=str(tmp_path / "rag.sqlite3"))
    with TestClient(create_app(config, transport=httpx.MockTransport(handler))) as client:
        response = client.post(
            "/v1/knowledge/kiwix/index", headers=AUTH,
            json={"pack_id": "stackoverflow-en-full", "article_path": "questions/1/example",
                  "scope": "project", "scope_id": "project-a"},
        )

    assert response.status_code == 409
    assert "item-level rights" in response.text


def test_kiwix_index_requires_enabled_rag_store():
    def handler(_request):
        raise AssertionError("RAG-disabled request must not contact Kiwix")

    with TestClient(create_app(settings(rag_enabled=False), transport=httpx.MockTransport(handler))) as client:
        response = client.post(
            "/v1/knowledge/kiwix/index", headers=AUTH,
            json={"pack_id": "wikipedia-en-full", "article_path": "A/Apple",
                  "scope": "project", "scope_id": "project-a"},
        )
    assert response.status_code == 503


def test_kiwix_chunk_builder_clamps_overlap_and_keeps_exact_unicode_offsets():
    text = ("ภาษาไทย และ Apple fruit information. " * 80) + "終"
    chunks = build_kiwix_chunks(text, document_id="doc", max_chunk_chars=100)
    assert len(chunks) > 1
    for chunk in chunks:
        assert len(chunk["content"]) <= 100
        assert chunk["end_offset"] - chunk["start_offset"] == len(chunk["content"])
        assert text[chunk["start_offset"]:chunk["end_offset"]] == chunk["content"]


def test_kiwix_pack_catalog_is_authenticated_and_never_claims_download_or_runtime_availability():
    with TestClient(create_app(settings(kiwix_enabled=False, kiwix_base_url=""))) as client:
        denied = client.get("/v1/knowledge/kiwix/packs")
        response = client.get("/v1/knowledge/kiwix/packs", headers=AUTH)

    assert denied.status_code == 401
    assert response.status_code == 200, response.text
    payload = response.json()
    assert payload["enabled"] is False
    assert payload["rag_enabled"] is False
    assert payload["availability"] == "not_verified"
    assert len(payload["packs"]) == 22
    assert "rus" in payload["packs"][0]["language_codes"]
    assert all(item["availability"] == "not_verified" for item in payload["packs"])
    assert all("sha256" in item and "size_bytes" in item for item in payload["packs"])
    assert all("path" not in item and "download_url" not in item for item in payload["packs"])
