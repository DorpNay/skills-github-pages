"""Exact source citation utilities. Offsets are Unicode code-point offsets into the normalized source text."""
from __future__ import annotations

import hashlib
import ipaddress
import re
from dataclasses import dataclass
from urllib.parse import urlsplit


class CitationError(ValueError):
    pass


@dataclass(frozen=True)
class Citation:
    document_id: str
    chunk_id: str
    source_uri: str
    source_sha256: str
    page_number: int | None
    section: str | None
    start_offset: int
    end_offset: int
    text_snippet: str


class CitationManager:
    _CONTROL = re.compile(r"[\\x00-\\x20\\x7f]")

    @classmethod
    def validate_source_uri(cls, source_uri: str) -> None:
        if not isinstance(source_uri, str) or not source_uri or len(source_uri) > 2048 or cls._CONTROL.search(source_uri):
            raise CitationError("citation source must be a bounded HTTPS URL without control characters")
        try:
            parsed = urlsplit(source_uri)
            port = parsed.port
            hostname = parsed.hostname
        except ValueError as exc:
            raise CitationError("citation source has an invalid URL authority or port") from exc
        if (
            parsed.scheme.lower() != "https" or not hostname
            or parsed.username is not None or parsed.password is not None
            or parsed.query or parsed.fragment
        ):
            raise CitationError("citation source must be an HTTPS URL without credentials, query or fragment")
        if port is not None and not 1 <= port <= 65535:
            raise CitationError("citation source port must be a valid TCP port")
        try:
            try:
                ipaddress.ip_address(hostname)
            except ValueError:
                ascii_host = hostname.encode("idna").decode("ascii").lower().rstrip(".")
                if not ascii_host or len(ascii_host) > 253:
                    raise CitationError("citation source hostname is invalid")
        except UnicodeError as exc:
            raise CitationError("citation source hostname must be valid IDNA text") from exc

    def create(self, *, document_id: str, chunk_id: str, source_uri: str,
               source_text: str, start_offset: int, end_offset: int,
               page_number: int | None = None, section: str | None = None):
        if not isinstance(document_id, str) or not document_id or len(document_id) > 160:
            raise CitationError("document_id is required and bounded")
        if not isinstance(chunk_id, str) or not chunk_id or len(chunk_id) > 160:
            raise CitationError("chunk_id is required and bounded")
        self.validate_source_uri(source_uri)
        if not isinstance(source_text, str) or len(source_text) > 5_000_000:
            raise CitationError("source_text must be bounded text")
        if (isinstance(start_offset, bool) or isinstance(end_offset, bool) or
                not isinstance(start_offset, int) or not isinstance(end_offset, int) or
                start_offset < 0 or end_offset <= start_offset or end_offset > len(source_text)):
            raise CitationError("citation offsets must be a valid non-empty source span")
        if page_number is not None and (isinstance(page_number, bool) or not isinstance(page_number, int) or page_number < 1):
            raise CitationError("page_number must be a positive integer")
        if section is not None and (not isinstance(section, str) or len(section) > 256):
            raise CitationError("section must be bounded text")
        snippet = source_text[start_offset:end_offset]
        if not snippet.strip():
            raise CitationError("citation span cannot contain only whitespace")
        try:
            source_digest = hashlib.sha256(source_text.encode("utf-8")).hexdigest()
        except UnicodeError as exc:
            raise CitationError("source_text must contain valid Unicode") from exc
        return Citation(document_id, chunk_id, source_uri, source_digest,
                        page_number, section, start_offset, end_offset, snippet)

    @staticmethod
    def validate(citation: Citation, *, source_text: str) -> bool:
        if not isinstance(citation, Citation) or not isinstance(source_text, str):
            return False
        try:
            actual_hash = hashlib.sha256(source_text.encode("utf-8")).hexdigest()
        except UnicodeError:
            return False
        return (
            actual_hash == citation.source_sha256
            and 0 <= citation.start_offset < citation.end_offset <= len(source_text)
            and source_text[citation.start_offset:citation.end_offset] == citation.text_snippet
            and bool(citation.text_snippet.strip())
        )
