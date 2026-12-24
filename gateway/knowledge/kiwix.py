"""Read-only adapter for an operator-managed local kiwix-serve instance.

The GPL-3.0 Kiwix server remains a separate optional process. This module uses only its
documented public HTTP search API and never starts processes, downloads archives or accepts
a service URL from a request.
"""
from __future__ import annotations

import hashlib
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from typing import Any
from urllib.parse import quote, unquote, urljoin, urlsplit

import httpx

_MAX_SEARCH_RESPONSE_BYTES = 1_000_000
_MAX_QUERY_CHARS = 300


class KiwixServiceError(RuntimeError):
    """The local Kiwix service returned an unusable response."""


class KiwixPackUnavailable(KiwixServiceError):
    """The selected pinned archive is not loaded by the local Kiwix service."""


class _SearchAnchorParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.anchors: list[tuple[str, str]] = []
        self._href: str | None = None
        self._text: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag.lower() != "a":
            return
        if self._href is not None:
            self._finish_anchor()
        href = dict(attrs).get("href")
        self._href = href if isinstance(href, str) else None
        self._text = []

    def handle_data(self, data: str) -> None:
        if self._href is not None:
            self._text.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() == "a" and self._href is not None:
            self._finish_anchor()

    def close(self) -> None:
        super().close()
        if self._href is not None:
            self._finish_anchor()

    def _finish_anchor(self) -> None:
        href = self._href
        title = " ".join("".join(self._text).split())
        if href and title:
            self.anchors.append((href, title[:300]))
        self._href = None
        self._text = []


def list_knowledge_packs() -> list[dict[str, Any]]:
    """Return safe pinned-catalog metadata; never claim an archive is downloaded or served."""
    manifest_path = Path(__file__).resolve().parents[2] / "models" / "offline-knowledge-packs.manifest.json"
    raw = manifest_path.read_bytes()
    if len(raw) > 256 * 1024:
        raise ValueError("knowledge-pack manifest exceeds its size limit")
    manifest = json.loads(raw)
    archives = manifest.get("archives") if isinstance(manifest, dict) else None
    if not isinstance(archives, list) or len(archives) > 100:
        raise ValueError("knowledge-pack manifest has an invalid archive list")
    result: list[dict[str, Any]] = []
    for item in archives:
        if not isinstance(item, dict):
            raise ValueError("knowledge-pack manifest entry is invalid")
        pack = load_knowledge_pack(item.get("id"))
        size_bytes = item.get("size_bytes")
        sha256 = item.get("sha256")
        title = item.get("title") or pack["filename"][:-4]
        if (
            isinstance(size_bytes, bool) or not isinstance(size_bytes, int) or size_bytes <= 0
            or not isinstance(sha256, str) or re.fullmatch(r"[a-f0-9]{64}", sha256) is None
            or not isinstance(title, str) or not title.strip() or len(title) > 240
        ):
            raise ValueError("knowledge-pack size, digest or title is invalid")
        result.append({
            "id": pack["id"], "title": title, "filename": pack["filename"],
            "language_codes": pack["language_codes"], "size_bytes": size_bytes,
            "sha256": sha256, "snapshot_date": pack["snapshot_date"],
            "content_license": pack["content_license"],
            "source_catalog_url": pack["source_catalog_url"],
            "availability": "not_verified",
        })
    def priority(item: dict[str, Any]) -> tuple[int, str]:
        if "rus" in item["language_codes"]:
            language_priority = 0
        elif "eng" in item["language_codes"]:
            language_priority = 1
        elif "tha" in item["language_codes"]:
            language_priority = 2
        else:
            language_priority = 3
        return language_priority, item["title"].casefold()
    return sorted(result, key=priority)


def load_knowledge_pack(pack_id: str) -> dict[str, Any]:
    """Resolve only a pinned pack from the committed manifest; never accept a filename."""
    if not isinstance(pack_id, str) or re.fullmatch(r"[a-z0-9][a-z0-9-]{1,79}", pack_id) is None:
        raise KeyError(pack_id)
    manifest_path = Path(__file__).resolve().parents[2] / "models" / "offline-knowledge-packs.manifest.json"
    raw = manifest_path.read_bytes()
    if len(raw) > 256 * 1024:
        raise ValueError("knowledge-pack manifest exceeds its size limit")
    manifest = json.loads(raw)
    archives = manifest.get("archives") if isinstance(manifest, dict) else None
    if not isinstance(archives, list):
        raise ValueError("knowledge-pack manifest has no archive list")
    for item in archives:
        if not isinstance(item, dict) or item.get("id") != pack_id:
            continue
        filename = item.get("filename")
        languages = item.get("language_codes")
        license_text = item.get("content_license")
        catalog_url = item.get("source_catalog_url")
        snapshot_date = item.get("snapshot_date")
        size_bytes = item.get("size_bytes")
        archive_sha256 = item.get("sha256")
        if (
            not isinstance(filename, str) or Path(filename).name != filename
            or not filename.endswith(".zim") or len(filename) > 255
            or not isinstance(languages, list) or not languages
            or any(not isinstance(code, str) or (code != "multilingual" and re.fullmatch(r"[a-z]{3}", code) is None) for code in languages)
            or not isinstance(license_text, str) or not license_text or len(license_text) > 1200
            or not isinstance(catalog_url, str) or not catalog_url.startswith("https://")
            or not isinstance(snapshot_date, str) or not snapshot_date
            or isinstance(size_bytes, bool) or not isinstance(size_bytes, int) or size_bytes <= 0
            or not isinstance(archive_sha256, str) or re.fullmatch(r"[a-f0-9]{64}", archive_sha256) is None
        ):
            raise ValueError("knowledge-pack manifest entry is invalid")
        return {
            "id": pack_id,
            "filename": filename,
            "book_name": filename[:-4],
            "snapshot_date": snapshot_date,
            "language_codes": languages,
            "content_license": license_text,
            "source_catalog_url": catalog_url,
            "size_bytes": size_bytes,
            "sha256": archive_sha256,
        }
    raise KeyError(pack_id)


def _article_path_from_href(base_url: str, book_name: str, href: str) -> str | None:
    if not isinstance(href, str) or not href or len(href) > 4096:
        return None
    base = urlsplit(base_url)
    candidate = urlsplit(urljoin(base_url.rstrip("/") + "/", href))
    try:
        same_origin = (
            candidate.scheme == base.scheme
            and candidate.hostname == base.hostname
            and candidate.port == base.port
        )
    except ValueError:
        return None
    if not same_origin or candidate.query or candidate.fragment:
        return None
    root_path = base.path.rstrip("/")
    book_prefix = root_path + "/" + quote(book_name, safe="") + "/"
    if not candidate.path.startswith(book_prefix):
        return None
    article_path = unquote(candidate.path[len(book_prefix):])
    if (
        not article_path or len(article_path) > 2048
        or any(ord(char) < 32 for char in article_path)
        or "\\" in article_path
        or any(part in {"", ".", ".."} for part in article_path.split("/"))
    ):
        return None
    return article_path


class KiwixArticleUnavailable(KiwixServiceError):
    """The selected ZIM article is not present in the served archive."""


class _ArticleParser(HTMLParser):
    _IGNORED = {"script", "style", "svg", "nav", "header", "footer", "aside", "form", "button", "noscript"}

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.title_parts: list[str] = []
        self.body_parts: list[str] = []
        self.main_parts: list[str] = []
        self.meta: dict[str, list[str]] = {}
        self.canonical_url: str | None = None
        self.license_links: list[str] = []
        self._title_depth = 0
        self._body_depth = 0
        self._main_container_tag: str | None = None
        self._main_container_depth = 0
        self._ignored_stack: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag = tag.lower()
        values = {key.lower(): value for key, value in attrs if value is not None}
        if tag in self._IGNORED:
            self._ignored_stack.append(tag)
        if tag == "title":
            self._title_depth += 1
        if tag == "body":
            self._body_depth += 1
        classes = set((values.get("class") or "").split())
        is_main_container = (
            tag in {"main", "article"} or values.get("id") == "mw-content-text"
            or "s-prose" in classes or "js-post-body" in classes
        )
        if self._main_container_tag is None and is_main_container:
            self._main_container_tag = tag
            self._main_container_depth = 1
        elif self._main_container_tag == tag:
            self._main_container_depth += 1
        if tag == "meta":
            key = (values.get("property") or values.get("name") or values.get("itemprop") or "").strip().casefold()
            value = (values.get("content") or "").strip()
            if key and value:
                self.meta.setdefault(key, []).append(value[:1000])
        if tag == "link" and "canonical" in (values.get("rel") or "").casefold().split():
            href = values.get("href")
            if href and len(href) <= 4096:
                self.canonical_url = href
        if tag in {"a", "link"} and "license" in (values.get("rel") or "").casefold().split():
            href = values.get("href")
            if href and len(href) <= 4096:
                self.license_links.append(href)

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        if tag in self._IGNORED and tag in self._ignored_stack:
            self._ignored_stack.remove(tag)
        if tag == "title" and self._title_depth:
            self._title_depth -= 1
        if tag == "body" and self._body_depth:
            self._body_depth -= 1
        if tag == self._main_container_tag and self._main_container_depth:
            self._main_container_depth -= 1
            if self._main_container_depth == 0:
                self._main_container_tag = None

    def handle_data(self, data: str) -> None:
        if self._ignored_stack:
            return
        if self._title_depth:
            self.title_parts.append(data)
        if self._main_container_depth:
            self.main_parts.append(data)
        elif self._body_depth:
            self.body_parts.append(data)

    @staticmethod
    def _clean(parts: list[str]) -> str:
        return " ".join(" ".join(parts).split())

    def result(self) -> dict[str, Any]:
        title = self._clean(self.title_parts) or self._clean(self.meta.get("og:title", []))
        raw_text = self._clean(self.main_parts) or self._clean(self.body_parts)
        authors: list[str] = []
        for key in ("author", "citation_author", "article:author", "dc.creator"):
            for value in self.meta.get(key, []):
                normalized = " ".join(value.split())
                if normalized and normalized not in authors:
                    authors.append(normalized[:200])
                if len(authors) >= 12:
                    break
        license_url = next((item for item in self.license_links if item.startswith("https://")), None)
        if license_url is None:
            for key in ("license", "dcterms.license", "dc.rights"):
                license_url = next((item for item in self.meta.get(key, []) if item.startswith("https://")), None)
                if license_url:
                    break
        return {
            "title": title[:300] or "Untitled article",
            "text": raw_text,
            "canonical_url": self.canonical_url or next(iter(self.meta.get("og:url", [])), None),
            "authors": authors,
            "license_url": license_url,
        }


_PACK_SOURCE_HOSTS = {
    "wikipedia-en-full": "en.wikipedia.org", "wikipedia-en-mini": "en.wikipedia.org",
    "wikipedia-ru-full": "ru.wikipedia.org", "wikipedia-ru-mini": "ru.wikipedia.org",
    "wikipedia-th-mini": "th.wikipedia.org", "wikipedia-th-full-nopic": "th.wikipedia.org",
    "stackoverflow-en-full": "stackoverflow.com", "stackoverflow-ru": "ru.stackoverflow.com",
    "unix-linux-stackexchange": "unix.stackexchange.com",
    "engineering-stackexchange": "engineering.stackexchange.com",
    "network-engineering-stackexchange": "networkengineering.stackexchange.com",
    "electronics-stackexchange": "electronics.stackexchange.com",
    "reverse-engineering-stackexchange": "reverseengineering.stackexchange.com",
    "software-engineering-stackexchange": "softwareengineering.stackexchange.com",
    "serverfault-stackexchange": "serverfault.com", "superuser-stackexchange": "superuser.com",
    "wikisource-en": "en.wikisource.org", "wikisource-ru": "ru.wikisource.org",
    "wikisource-th": "th.wikisource.org",
    "gutenberg-ru": "www.gutenberg.org", "gutenberg-multilingual": "www.gutenberg.org",
    "gutenberg-en-full": "www.gutenberg.org",
}


def _verified_license_url(raw_url: object) -> str | None:
    if not isinstance(raw_url, str) or len(raw_url) > 4096:
        return None
    try:
        parsed = urlsplit(raw_url)
        port = parsed.port
    except ValueError:
        return None
    if (
        parsed.scheme != "https" or not parsed.hostname
        or parsed.username or parsed.password or port is not None
        or parsed.query or parsed.fragment
    ):
        return None
    return raw_url


def _verified_canonical_url(pack_id: str, raw_url: object) -> str | None:
    if not isinstance(raw_url, str) or len(raw_url) > 4096:
        return None
    try:
        parsed = urlsplit(raw_url)
        port = parsed.port
    except ValueError:
        return None
    if (
        parsed.scheme != "https" or parsed.hostname != _PACK_SOURCE_HOSTS.get(pack_id)
        or parsed.username or parsed.password or port is not None or parsed.query or parsed.fragment
    ):
        return None
    return raw_url


async def fetch_kiwix_article(
    client: httpx.AsyncClient,
    base_url: str,
    *,
    pack_id: str,
    book_name: str,
    article_path: str,
) -> dict[str, Any]:
    """Fetch bounded raw ZIM content and expose only allowlisted canonical source URLs."""
    if re.fullmatch(r"[a-z0-9][a-z0-9-]{1,79}", pack_id) is None:
        raise ValueError("pack_id is invalid")
    if not isinstance(book_name, str) or re.fullmatch(r"[A-Za-z0-9._-]{1,255}", book_name) is None:
        raise ValueError("book_name is invalid")
    if (
        not isinstance(article_path, str) or not article_path or len(article_path) > 2048
        or article_path.startswith("/") or "\\" in article_path
        or any(ord(char) < 32 for char in article_path)
        or any(part in {"", ".", ".."} for part in article_path.split("/"))
    ):
        raise ValueError("article_path is invalid")

    endpoint = base_url.rstrip("/") + "/raw/" + quote(book_name, safe="") + "/content/" + quote(article_path, safe="/")
    async with client.stream(
        "GET", endpoint, headers={"Accept": "text/html, application/xhtml+xml, text/plain"},
        timeout=8.0, follow_redirects=False,
    ) as response:
        if response.status_code in {400, 404}:
            raise KiwixArticleUnavailable("article is not present")
        if response.status_code != 200:
            raise KiwixServiceError(f"local Kiwix returned HTTP {response.status_code}")
        content_type = response.headers.get("content-type", "").split(";", 1)[0].strip().lower()
        if content_type not in {"text/html", "application/xhtml+xml", "text/plain"}:
            raise KiwixServiceError("local Kiwix article has an unsupported content type")
        declared_length = response.headers.get("content-length", "")
        if declared_length.isdigit() and int(declared_length) > 2_000_000:
            raise KiwixServiceError("local Kiwix article exceeds its byte limit")
        body = bytearray()
        async for chunk in response.aiter_bytes():
            body.extend(chunk)
            if len(body) > 2_000_000:
                raise KiwixServiceError("local Kiwix article exceeds its byte limit")

    if content_type == "text/plain":
        extracted = {
            "title": article_path.rsplit("/", 1)[-1],
            "text": body.decode("utf-8", errors="replace"),
            "canonical_url": None, "authors": [], "license_url": None,
        }
    else:
        parser = _ArticleParser()
        try:
            parser.feed(body.decode("utf-8", errors="replace"))
            parser.close()
            extracted = parser.result()
        except Exception as exc:
            raise KiwixServiceError("local Kiwix article HTML could not be parsed") from exc

    text_value = extracted["text"]
    truncated = len(text_value) > 80_000
    text_value = text_value[:80_000]
    canonical_url = _verified_canonical_url(pack_id, extracted["canonical_url"])
    item_license_url = _verified_license_url(extracted["license_url"])
    wikipedia_license = pack_id.startswith("wikipedia-")
    indexable = bool(wikipedia_license and canonical_url and text_value.strip() and not truncated)
    return {
        "title": extracted["title"],
        "article_path": article_path,
        "source_uri": canonical_url,
        "source_uri_verified": canonical_url is not None,
        "text": text_value,
        "character_count": len(text_value),
        "raw_sha256": hashlib.sha256(body).hexdigest(),
        "raw_size_bytes": len(body),
        "raw_content_type": content_type,
        "untrusted_content": True,
        "authors": extracted["authors"] or (["Wikipedia contributors"] if wikipedia_license else []),
        "item_license_url": item_license_url,
        "truncated": truncated,
        "indexable": indexable,
        "indexing_block_reason": None if indexable else (
            "item_level_license_and_attribution_not_verified" if not wikipedia_license
            else "canonical_source_url_missing_or_unverified"
        ),
    }


async def search_kiwix(
    client: httpx.AsyncClient,
    base_url: str,
    *,
    pack_id: str,
    book_name: str,
    query: str,
    limit: int,
) -> list[dict[str, str]]:
    if not isinstance(query, str) or not query.strip() or len(query) > _MAX_QUERY_CHARS:
        raise ValueError("query is invalid")
    if not isinstance(limit, int) or isinstance(limit, bool) or not 1 <= limit <= 25:
        raise ValueError("limit is invalid")
    if re.fullmatch(r"[a-z0-9][a-z0-9-]{1,79}", pack_id) is None:
        raise ValueError("pack_id is invalid")
    if not isinstance(book_name, str) or re.fullmatch(r"[A-Za-z0-9._-]{1,255}", book_name) is None:
        raise ValueError("book_name is invalid")

    async with client.stream(
        "GET",
        base_url.rstrip("/") + "/search",
        params={
            "pattern": query.strip(),
            "books.name": book_name,
            "pageLength": limit,
            "format": "html",
        },
        headers={"Accept": "text/html"},
        timeout=8.0,
        follow_redirects=False,
    ) as response:
        if response.status_code in {400, 404}:
            raise KiwixPackUnavailable("selected pack is not available")
        if response.status_code != 200:
            raise KiwixServiceError(f"local Kiwix returned HTTP {response.status_code}")
        content_type = response.headers.get("content-type", "").lower()
        if "text/html" not in content_type and "application/xhtml+xml" not in content_type:
            raise KiwixServiceError("local Kiwix returned an unexpected content type")
        declared_length = response.headers.get("content-length", "")
        if declared_length.isdigit() and int(declared_length) > _MAX_SEARCH_RESPONSE_BYTES:
            raise KiwixServiceError("local Kiwix search response exceeds its byte limit")
        body = bytearray()
        async for chunk in response.aiter_bytes():
            body.extend(chunk)
            if len(body) > _MAX_SEARCH_RESPONSE_BYTES:
                raise KiwixServiceError("local Kiwix search response exceeds its byte limit")

    parser = _SearchAnchorParser()
    try:
        parser.feed(body.decode("utf-8", errors="replace"))
        parser.close()
    except Exception as exc:
        raise KiwixServiceError("local Kiwix search HTML could not be parsed") from exc

    results: list[dict[str, str]] = []
    seen_paths: set[str] = set()
    for href, title in parser.anchors:
        article_path = _article_path_from_href(base_url, book_name, href)
        if article_path is None or article_path in seen_paths:
            continue
        seen_paths.add(article_path)
        results.append({
            "title": title,
            "article_path": article_path,
            "source_uri": "kiwix://" + pack_id + "/" + quote(article_path, safe="/"),
        })
        if len(results) >= limit:
            break
    return results


def build_kiwix_chunks(text: str, *, document_id: str, max_chunk_chars: int = 8000,
                       overlap_chars: int = 200) -> list[dict[str, Any]]:
    """Create deterministic Unicode-code-point chunks with exact, validated source offsets."""
    if not isinstance(text, str) or not text.strip():
        return []
    if not isinstance(document_id, str) or not document_id or len(document_id) > 160:
        raise ValueError("document_id is invalid")
    if (
        isinstance(max_chunk_chars, bool) or not 100 <= max_chunk_chars <= 20_000
        or isinstance(overlap_chars, bool) or overlap_chars < 0
    ):
        raise ValueError("chunk limits are invalid")
    overlap_chars = min(overlap_chars, max_chunk_chars // 10)
    chunks: list[dict[str, Any]] = []
    start = 0
    while start < len(text):
        end = min(start + max_chunk_chars, len(text))
        if end < len(text):
            boundary = text.rfind(" ", start + max_chunk_chars // 2, end)
            if boundary > start:
                end = boundary + 1
        content = text[start:end]
        if content.strip():
            chunk_id = hashlib.sha256(f"{document_id}:{start}:{end}".encode("utf-8")).hexdigest()[:32]
            chunks.append({
                "chunk_id": chunk_id,
                "content": content,
                "start_offset": start,
                "end_offset": end,
            })
        if end >= len(text):
            break
        start = max(start + 1, end - overlap_chars)
    return chunks
