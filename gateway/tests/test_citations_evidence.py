import pytest

from gateway.rag.citations import CitationError, CitationManager
from gateway.rag.evidence_ledger import EvidenceLedger, EvidenceLedgerError


def create_citation(uri="https://example.com/article", source_text="quoted text"):
    return CitationManager().create(
        document_id="source-1",
        chunk_id="chunk-1",
        source_uri=uri,
        source_text=source_text,
        start_offset=0,
        end_offset=min(6, len(source_text)),
    )


@pytest.mark.parametrize("uri", [
    "http://example.com/article",
    "https://user@example.com/article",
    "https://example.com/article?token=x",
    "https://example.com/article#fragment",
    "https://example.com:0/article",
    "https://example.com:65536/article",
    "https://example.com:abc/article",
    "https://[invalid-ipv6]/article",
    "https://example.com/with space",
    "https://example.com/" + "x" * 2050,
])
def test_citation_rejects_malformed_or_unbounded_source_urls(uri):
    with pytest.raises(CitationError):
        create_citation(uri)


def test_citation_accepts_idna_and_ipv6_https_hosts():
    assert create_citation("https://bücher.example/article").source_uri.startswith("https://")
    assert create_citation("https://[2001:4860:4860::8888]/article").source_uri.startswith("https://")


def test_citation_rejects_invalid_unicode_source_text_without_leaking_encode_error():
    with pytest.raises(CitationError, match="valid Unicode"):
        create_citation(source_text="\ud800")


def test_evidence_ledger_wraps_invalid_source_uri_and_recursive_metadata():
    ledger = EvidenceLedger(":memory:")
    ledger.initialize()
    with pytest.raises(EvidenceLedgerError):
        ledger.add_quote(
            scope="conversation", scope_id="chat-1", source_id="source-1",
            source_uri="https://example.com:0/article", source_text="quoted text",
            chunk_id="chunk-1", start_offset=0, end_offset=6,
        )

    nested = {}
    cursor = nested
    for _ in range(1500):
        cursor["child"] = {}
        cursor = cursor["child"]
    with pytest.raises(EvidenceLedgerError, match="bounded JSON"):
        EvidenceLedger._validate_record_metadata(nested)


def test_evidence_scope_rejects_non_string_values():
    ledger = EvidenceLedger(":memory:")
    ledger.initialize()
    with pytest.raises(EvidenceLedgerError):
        ledger.list_evidence(scope=[], scope_id="chat-1")
