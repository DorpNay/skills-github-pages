import json

import httpx
from fastapi.testclient import TestClient

from gateway.app import Settings, create_app, validate_fixed_service_base_url

API_KEY = "s" * 64


def config(**overrides):
    values = dict(
        api_key=API_KEY,
        ollama_base_url="http://ollama.test:11434",
        allowed_models=("qwen3.5:4b",),
        cors_origins=("https://dorpnay.github.io",),
        cache_enabled=False,
    )
    values.update(overrides)
    return Settings(**values)


def app_client(settings, handler):
    return TestClient(create_app(settings, transport=httpx.MockTransport(handler)))


def test_tavily_keyless_search_is_available_by_default_and_requires_authentication():
    requests = []

    def handler(request):
        if request.url.path == "/api/tags":
            return httpx.Response(200, json={"models": []})
        requests.append(request)
        assert request.url == httpx.URL("https://api.tavily.com/search")
        assert request.headers.get("x-tavily-access-mode") == "keyless"
        assert "authorization" not in request.headers
        assert json.loads(request.content) == {
            "query": "safe search", "search_depth": "basic", "max_results": 3, "include_answer": False,
        }
        return httpx.Response(200, json={"results": [{
            "title": "Tavily result", "url": "https://docs.example.test/search",
            "content": "A bounded search excerpt.", "published_date": "2026-12-01",
        }]})

    with app_client(config(), handler) as client:
        assert client.get("/v1/search/web", params={"q": "safe search"}).status_code == 401
        response = client.get("/v1/search/web", params={"q": "safe search", "limit": 3},
                              headers={"Authorization": f"Bearer {API_KEY}", "X-aLandi-Internet": "on"})
    assert response.status_code == 200, response.text
    assert response.headers["cache-control"] == "no-store"
    assert response.json() == {
        "provider": "tavily-keyless", "query": "safe search", "count": 1,
        "results": [{
            "title": "Tavily result", "url": "https://docs.example.test/search",
            "snippet": "A bounded search excerpt.", "engines": [], "published_at": "2026-12-01",
        }],
    }
    assert len(requests) == 1


def test_tavily_keyless_search_supports_advanced_depth_and_can_be_disabled():
    requested = []

    def handler(request):
        if request.url.path == "/api/tags":
            return httpx.Response(200, json={"models": []})
        requested.append(request)
        return httpx.Response(200, json={"results": []})

    auth = {"Authorization": f"Bearer {API_KEY}", "X-aLandi-Internet": "on"}
    with app_client(config(), handler) as client:
        advanced = client.get("/v1/search/web", params={"q": "thorough", "limit": 6, "depth": "advanced"}, headers=auth)
        invalid_depth = client.get("/v1/search/web", params={"q": "thorough", "depth": "unbounded"}, headers=auth)
    assert advanced.status_code == 200
    assert json.loads(requested[0].content)["search_depth"] == "advanced"
    assert json.loads(requested[0].content)["max_results"] == 6
    assert invalid_depth.status_code == 400
    with app_client(config(), handler) as client:
        too_many = client.get("/v1/search/web", params={"q": "too many", "limit": 7}, headers=auth)
    assert too_many.status_code == 400

    with app_client(config(tavily_keyless_enabled=False), handler) as client:
        disabled = client.get("/v1/search/web", params={"q": "blocked"}, headers=auth)
    assert disabled.status_code == 503


def test_tavily_keyless_rate_limit_returns_retryable_status_and_retry_after():
    def handler(request):
        if request.url.path == "/api/tags":
            return httpx.Response(200, json={"models": []})
        return httpx.Response(429, headers={"Retry-After": "17"}, json={"error": {"retry_after_seconds": 99}, "detail": "rate limit"})

    with app_client(config(), handler) as client:
        response = client.get("/v1/search/web", params={"q": "rate limited"},
                              headers={"Authorization": f"Bearer {API_KEY}", "X-aLandi-Internet": "on"})
    assert response.status_code == 429
    assert response.headers["retry-after"] == "17"
    assert response.json()["detail"] == "Tavily keyless search limit reached"

def test_tavily_keyless_rate_limit_uses_retry_after_seconds_from_error_envelope():
    def handler(request):
        if request.url.path == "/api/tags":
            return httpx.Response(200, json={"models": []})
        return httpx.Response(429, json={
            "error": {
                "code": "keyless_limit_exceeded",
                "retry_after_seconds": 37,
                "window": "minute",
            }
        })

    with app_client(config(), handler) as client:
        response = client.get("/v1/search/web", params={"q": "rate limited"},
                              headers={"Authorization": f"Bearer {API_KEY}", "X-aLandi-Internet": "on"})
    assert response.status_code == 429
    assert response.headers["retry-after"] == "37"
    assert response.json()["detail"] == "Tavily keyless search limit reached"


def test_searxng_normalizes_deduplicates_and_rejects_non_https_results():
    requested = []

    def handler(request):
        requested.append(request)
        if request.url.path == "/api/tags":
            return httpx.Response(200, json={"models": []})
        assert request.url == httpx.URL(
            "http://searxng.internal:8080/search?q=zero+trust&format=json&categories=general&safesearch=1"
        )
        return httpx.Response(200, json={"results": [
            {"title": "First result", "url": "https://docs.example.test/guide", "content": "Evidence A",
             "engines": ["engine-a", "engine-b"], "publishedDate": "2026-10-01"},
            {"title": "Duplicate", "url": "https://docs.example.test/guide", "content": "duplicate"},
            {"title": "Insecure", "url": "http://insecure.example.test/page", "content": "must not pass"},
            {"title": "Credential URL", "url": "https://user:pass@example.test/private", "content": "must not pass"},
            {"title": "Second result", "url": "https://research.example.test/paper", "content": "Evidence B"},
        ]})

    cfg = config(searxng_enabled=True, searxng_base_url="http://searxng.internal:8080",
                 searxng_max_results=3)
    with app_client(cfg, handler) as client:
        response = client.get("/v1/search/web", params={"q": "zero trust", "limit": 3},
                              headers={"Authorization": f"Bearer {API_KEY}", "X-aLandi-Internet": "on"})
    assert response.status_code == 200, response.text
    assert response.headers["cache-control"] == "no-store"
    payload = response.json()
    assert payload["provider"] == "searxng"
    assert payload["count"] == 2
    assert payload["results"][0] == {
        "title": "First result",
        "url": "https://docs.example.test/guide",
        "snippet": "Evidence A",
        "engines": ["engine-a", "engine-b"],
        "published_at": "2026-10-01",
    }
    assert all(item["url"].startswith("https://") for item in payload["results"])
    assert len([item for item in requested if item.url.path == "/search"]) == 1


def test_searxng_query_and_result_limit_are_bounded():
    def handler(request):
        if request.url.path == "/api/tags":
            return httpx.Response(200, json={"models": []})
        raise AssertionError("invalid request must not reach SearXNG")

    cfg = config(searxng_enabled=True, searxng_base_url="http://searxng.internal:8080",
                 searxng_max_results=4)
    auth = {"Authorization": f"Bearer {API_KEY}", "X-aLandi-Internet": "on"}
    with app_client(cfg, handler) as client:
        assert client.get("/v1/search/web", params={"q": "   "}, headers=auth).status_code == 400
        assert client.get("/v1/search/web", params={"q": "x" * 301}, headers=auth).status_code == 400
        assert client.get("/v1/search/web", params={"q": "bounded", "limit": 5}, headers=auth).status_code == 400
        assert client.get("/v1/search/web", params={"q": "bounded", "limit": 0}, headers=auth).status_code == 400


def test_fixed_service_url_rejects_credentials_query_and_fragments():
    assert validate_fixed_service_base_url("http://searxng.internal:8080/", "S") == "http://searxng.internal:8080"
    for value in (
        "http://user:pass@searxng.internal:8080",
        "http://searxng.internal:8080/?q=untrusted",
        "https://searxng.internal/#fragment",
        "file:///etc/passwd",
    ):
        try:
            validate_fixed_service_base_url(value, "S")
        except ValueError:
            pass
        else:
            raise AssertionError(f"Expected fixed service URL to be rejected: {value}")


def test_searxng_environment_flag_requires_fixed_base_url(monkeypatch):
    monkeypatch.setenv("ALANDI_SEARXNG_ENABLED", "true")
    monkeypatch.delenv("ALANDI_SEARXNG_BASE_URL", raising=False)
    try:
        Settings.from_env()
    except ValueError as exc:
        assert "ALANDI_SEARXNG_BASE_URL" in str(exc)
    else:
        raise AssertionError("Enabling SearXNG without a fixed base URL must fail closed")
