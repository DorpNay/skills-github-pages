"""Read-only adapter for an operator-managed local kiwix-serve instance.

The GPL-3.0 Kiwix server remains a separate optional process. This module uses only its
documented public HTTP search API and never starts processes, downloads archives or accepts
a service URL from a request.
"""
from __future__ import annotations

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
        if (
            not isinstance(filename, str) or Path(filename).name != filename
            or not filename.endswith(".zim") or len(filename) > 255
            or not isinstance(languages, list) or not languages
            or any(not isinstance(code, str) or (code != "multilingual" and re.fullmatch(r"[a-z]{3}", code) is None) for code in languages)
            or not isinstance(license_text, str) or not license_text or len(license_text) > 1200
            or not isinstance(catalog_url, str) or not catalog_url.startswith("https://")
            or not isinstance(snapshot_date, str) or not snapshot_date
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
