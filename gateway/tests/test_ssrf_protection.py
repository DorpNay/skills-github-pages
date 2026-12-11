"""Regression tests for the fail-closed SSRF destination validator."""
import pytest

from gateway.security.ssrf_protection import SSRFRejected, validate_resolved_destination


def test_canonicalizes_https_host_and_uses_default_port_only_when_absent():
    result = validate_resolved_destination(
        "https://Example.COM./docs",
        ["93.184.216.34"],
    )
    assert result.canonical_url == "https://example.com/docs"
    assert result.hostname == "example.com"
    assert result.port == 443
    explicit = validate_resolved_destination(
        "https://example.com:443/docs",
        ["93.184.216.34"],
    )
    assert explicit.canonical_url == result.canonical_url


@pytest.mark.parametrize("url", [
    "http://example.com/",
    "https://user@example.com/",
    "https://user:password@example.com/",
    "https://example.com/?token=x",
    "https://example.com/#fragment",
    "https://example.com:0/",
    "https://example.com:65536/",
])
def test_rejects_non_https_credentials_query_fragment_and_invalid_ports(url):
    with pytest.raises(SSRFRejected):
        validate_resolved_destination(url, ["93.184.216.34"])


@pytest.mark.parametrize("allowed_ports", [set(), frozenset(), {0}, {65536}, {True}, [443]])
def test_rejects_invalid_port_policy(allowed_ports):
    with pytest.raises(SSRFRejected):
        validate_resolved_destination(
            "https://example.com/",
            ["93.184.216.34"],
            allowed_ports=allowed_ports,
        )


def test_rejects_any_non_public_member_in_a_mixed_dns_answer_set():
    with pytest.raises(SSRFRejected, match="entire answer set"):
        validate_resolved_destination(
            "https://example.com/",
            ["93.184.216.34", "127.0.0.1"],
        )


@pytest.mark.parametrize("resolved_ips", [[], ["not-an-ip"], [None], [134744072]])
def test_rejects_missing_malformed_or_non_string_dns_answers(resolved_ips):
    with pytest.raises(SSRFRejected):
        validate_resolved_destination("https://example.com/", resolved_ips)


def test_allowlist_is_exact_and_idna_normalized():
    result = validate_resolved_destination(
        "https://bücher.example/",
        ["93.184.216.34"],
        allowed_hosts={"xn--bcher-kva.example"},
    )
    assert result.hostname == "xn--bcher-kva.example"
    with pytest.raises(SSRFRejected, match="allowlist"):
        validate_resolved_destination(
            "https://sub.example.com/",
            ["93.184.216.34"],
            allowed_hosts={"example.com"},
        )


@pytest.mark.parametrize("url", [
    "https://localhost/",
    "https://127.0.0.1/",
    "https://192.168.1.10/",
    "https://example.com/",
])
def test_rejects_non_public_destinations_and_unresolved_hosts(url):
    resolved = [] if "example.com" in url else ["93.184.216.34"]
    with pytest.raises(SSRFRejected):
        validate_resolved_destination(url, resolved)
