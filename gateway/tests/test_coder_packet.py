
import asyncio
import time
from pathlib import Path

import pytest

from gateway.rag.citations import CitationManager
from gateway.rag.evidence_ledger import EvidenceLedger, EvidenceLedgerError, EvidenceLedgerConflictError
from gateway.security.approval_gates import ApprovalError, ApprovalRegistry, canonical_action_digest
from gateway.security.ssrf_protection import SSRFRejected, validate_resolved_destination
from gateway.tools.dag_engine import DAGError, RegisteredTool, ToolDAG, ToolNode
from gateway.tools.validator import ToolContract, ToolValidationError, validate_arguments
from gateway.voice.barge_in import BargeInSignal, should_interrupt
from gateway.voice.cpocket import TransactionalCPocket
from gateway.voice.endpoint_heuristic import EndpointConfig, EndpointSignal, endpoint_confirmed
from gateway.voice.native_core_interface import VoiceEvent, VoiceEventType
from gateway.voice.speculative_transaction import (
    ReadOnlyIntent, SpeculativeResponse, SpeculativeVoiceTransaction,
)
from gateway.voice.tier_router import VoiceTierRouter


def test_ssrf_policy_rejects_private_addresses_and_only_accepts_public_https():
    safe = validate_resolved_destination("https://docs.example.test/manual", ["8.8.8.8", "1.1.1.1"])
    assert safe.hostname == "docs.example.test"
    assert set(safe.resolved_public_ips) == {"8.8.8.8", "1.1.1.1"}
    assert safe.canonical_url == "https://docs.example.test/manual"
    for url, ips in [
        ("http://example.com/", ["8.8.8.8"]),
        ("https://127.0.0.1/", []),
        ("https://example.com/", ["8.8.8.8", "169.254.169.254"]),
        ("https://user:password@example.com/", ["8.8.8.8"]),
        ("https://example.com/?token=secret", ["8.8.8.8"]),
    ]:
        with pytest.raises(SSRFRejected):
            validate_resolved_destination(url, ips)
    with pytest.raises(SSRFRejected):
        validate_resolved_destination("https://docs.example.test/", ["8.8.8.8"],
                                      allowed_hosts={"allowed.example.test"})


def test_approval_tickets_are_action_scoped_expiring_and_one_time():
    registry = ApprovalRegistry()
    args = {"path": "/workspace/report.txt", "operation": "delete"}
    ticket = registry.issue_after_human_confirmation(action="delete_file", arguments=args,
        scope="project:alpha", actor_id="authenticated-user", ttl_seconds=30)
    assert not registry.consume(ticket, action="delete_file", arguments={**args, "path": "/other"},
                                scope="project:alpha", actor_id="authenticated-user")
    # A mismatched attempt burns the ticket rather than allowing replay after argument mutation.
    assert not registry.consume(ticket, action="delete_file", arguments=args,
                                scope="project:alpha", actor_id="authenticated-user")
    ticket2 = registry.issue_after_human_confirmation(action="delete_file", arguments=args,
        scope="project:alpha", actor_id="authenticated-user", ttl_seconds=30)
    assert not registry.consume(ticket2, action="delete_file", arguments=args,
                               scope="project:alpha", actor_id="another-user")
    assert not registry.consume(ticket2, action="delete_file", arguments=args,
                               scope="project:alpha", actor_id="authenticated-user")
    with pytest.raises(ApprovalError):
        registry.issue_after_human_confirmation(action="x", arguments={}, scope="global", actor_id="")

    ticket3 = registry.issue_after_human_confirmation(action="read_sensitive", arguments={"record_id": "42"},
        scope="project:alpha", actor_id="authenticated-user", ttl_seconds=30)
    assert not registry.consume(ticket3, action="read_sensitive", arguments={"record_id": "42"},
                                scope="project:alpha")
    # Missing actor identity burns the token; it cannot later be replayed with a guessed owner.
    assert not registry.consume(ticket3, action="read_sensitive", arguments={"record_id": "42"},
                                scope="project:alpha", actor_id="authenticated-user")

    unicode_actor = "оператор-เจ้าของ"
    ticket4 = registry.issue_after_human_confirmation(
        action="read_sensitive", arguments={"record_id": "43"}, scope="project:alpha",
        actor_id=unicode_actor, ttl_seconds=30
    )
    assert registry.consume(ticket4, action="read_sensitive", arguments={"record_id": "43"},
                            scope="project:alpha", actor_id=unicode_actor)
    assert not registry.consume(ticket4 + "漢", action="read_sensitive", arguments={"record_id": "43"},
                                scope="project:alpha", actor_id=unicode_actor)
    with pytest.raises(ApprovalError, match="JSON object"):
        canonical_action_digest("read_sensitive", ["not", "an", "object"], "project:alpha")


def test_json_schema_validator_enforces_types_limits_and_local_refs():
    schema = {"type": "object", "properties": {
        "count": {"type": "integer", "minimum": 1},
        "label": {"$ref": "#/$defs/label"}
    }, "required": ["count", "label"], "additionalProperties": False,
        "$defs": {"label": {"type": "string", "maxLength": 24}}}
    contract = ToolContract("example", schema, read_only=True)
    assert validate_arguments(contract, {"count": 2, "label": "ok"}) == {"count": 2, "label": "ok"}
    with pytest.raises(ToolValidationError):
        validate_arguments(contract, {"count": "two", "label": "bad"})
    with pytest.raises(ToolValidationError):
        validate_arguments(contract, {"count": 2, "label": "ok", "shell": "rm -rf"})
    with pytest.raises(ToolValidationError):
        validate_arguments(ToolContract("remote", {"type": "object", "$ref": "https://attacker.test/schema"}, True), {})


@pytest.mark.asyncio
async def test_tool_dag_runs_readonly_dependencies_and_requires_human_approval_for_mutation():
    registry = ApprovalRegistry()
    events = []
    async def read(args, dependencies):
        await asyncio.sleep(0)
        events.append(("read", args["name"]))
        return {"value": args["name"]}
    async def write(args, dependencies):
        events.append(("write", args["destination"]))
        return "written"
    tools = {
        "read": RegisteredTool(ToolContract("read", {"type": "object", "properties": {
            "name": {"type": "string"}}, "required": ["name"], "additionalProperties": False}, read_only=True), read),
        "write": RegisteredTool(ToolContract("write", {"type": "object", "properties": {
            "destination": {"type": "string"}}, "required": ["destination"], "additionalProperties": False},
            read_only=False, requires_approval=True), write),
    }
    dag = ToolDAG(tools, max_parallel_readers=2)
    nodes = [
        ToolNode("a", "read", {"name": "A"}),
        ToolNode("b", "read", {"name": "B"}),
        ToolNode("c", "write", {"destination": "report"}, dependencies=("a", "b")),
    ]
    with pytest.raises(DAGError):
        await dag.execute(nodes, scope="project:alpha")
    ticket = registry.issue_after_human_confirmation(action="write", arguments={"destination": "report"},
        scope="project:alpha", actor_id="user", ttl_seconds=30)
    result = await dag.execute(nodes, scope="project:alpha", approvals={"c": ticket},
                               approval_registry=registry, actor_id="user")
    assert result["a"] == {"value": "A"} and result["b"] == {"value": "B"}
    assert result["c"] == "written"
    assert events[-1] == ("write", "report")
    with pytest.raises(DAGError):
        dag._plan([ToolNode("cycle-a", "read", {"name": "a"}, ("cycle-b",)),
                   ToolNode("cycle-b", "read", {"name": "b"}, ("cycle-a",))])


@pytest.mark.asyncio
async def test_tool_dag_requires_explicit_approval_for_sensitive_read_and_actor_identity():
    registry = ApprovalRegistry()
    calls = []

    async def read_sensitive(args, dependencies):
        calls.append(args["record_id"])
        return {"record_id": args["record_id"]}

    tools = {
        "read_sensitive": RegisteredTool(
            ToolContract(
                "read_sensitive",
                {"type": "object", "properties": {"record_id": {"type": "string"}},
                 "required": ["record_id"], "additionalProperties": False},
                read_only=True,
                requires_approval=True,
            ),
            read_sensitive,
        )
    }
    dag = ToolDAG(tools)
    nodes = [ToolNode("read-1", "read_sensitive", {"record_id": "42"})]
    scope = "project:alpha"

    with pytest.raises(DAGError, match="approval"):
        await dag.execute(nodes, scope=scope, approval_registry=registry, actor_id="owner")
    assert calls == []

    missing_actor_ticket = registry.issue_after_human_confirmation(
        action="read_sensitive", arguments={"record_id": "42"}, scope=scope, actor_id="owner"
    )
    with pytest.raises(DAGError, match="approval"):
        await dag.execute(
            nodes, scope=scope, approvals={"read-1": missing_actor_ticket},
            approval_registry=registry,
        )
    assert calls == []

    ticket = registry.issue_after_human_confirmation(
        action="read_sensitive", arguments={"record_id": "42"}, scope=scope, actor_id="owner"
    )
    result = await dag.execute(
        nodes, scope=scope, approvals={"read-1": ticket},
        approval_registry=registry, actor_id="owner",
    )
    assert result["read-1"] == {"record_id": "42"}
    assert calls == ["42"]


@pytest.mark.parametrize("source_uri", [
    "https://example.test:abc/doc",
    "https://example.test:65536/doc",
    "https://example.test:0/doc",
    "https://example.test:/doc",
    "https://@example.test/doc",
    "https://example.test/doc with space",
    "https://example.test/doc?",
    "https://example.test/doc#",
])
def test_exact_citations_reject_malformed_source_urls(source_uri: str) -> None:
    manager = CitationManager()
    with pytest.raises(ValueError):
        manager.create(
            document_id="doc", chunk_id="chunk", source_uri=source_uri,
            source_text="A trustworthy source.", start_offset=0, end_offset=12,
        )


def test_exact_citations_reject_changed_source_or_wrong_offsets(tmp_path):
    manager = CitationManager()
    source = "A trustworthy source says the answer is 42."
    start = source.index("the answer")
    citation = manager.create(document_id="doc", chunk_id="chunk", source_uri="https://example.test/doc",
        source_text=source, start_offset=start, end_offset=start + len("the answer is 42"), page_number=3,
        section="Results")
    assert citation.text_snippet == "the answer is 42"
    assert manager.validate(citation, source_text=source)
    assert not manager.validate(citation, source_text=source + " altered")
    with pytest.raises(ValueError):
        manager.create(document_id="doc", chunk_id="chunk", source_uri="https://example.test/doc",
            source_text=source, start_offset=2, end_offset=1)


def test_evidence_ledger_stores_scoped_provenance_and_exact_quote(tmp_path):
    path = tmp_path / "evidence.sqlite3"
    ledger = EvidenceLedger(path)
    ledger.initialize()
    text = "Gateway requests return a trace ID."
    start = text.index("return a trace ID")
    evidence_id = ledger.add_quote(scope="project", scope_id="alpha", source_id="doc-1",
        source_uri="https://example.test/gateway", source_text=text, chunk_id="chunk-1",
        start_offset=start, end_offset=len(text), page_number=5, claim_text="The gateway returns trace IDs.")
    other_evidence_id = ledger.add_quote(scope="project", scope_id="other", source_id="doc-1",
        source_uri="https://example.test/other-gateway", source_text=text, chunk_id="chunk-1",
        start_offset=start, end_offset=len(text), page_number=6, claim_text="Other project trace IDs.")
    alpha_records = ledger.list_evidence(scope="project", scope_id="alpha")
    other_records = ledger.list_evidence(scope="project", scope_id="other")
    assert len(alpha_records) == len(other_records) == 1
    assert alpha_records[0]["evidence_id"] == evidence_id
    assert alpha_records[0]["quote_text"] == "return a trace ID."
    assert alpha_records[0]["page_number"] == 5
    assert other_records[0]["evidence_id"] == other_evidence_id
    assert other_records[0]["source_uri"] == "https://example.test/other-gateway"
    assert other_records[0]["page_number"] == 6
    assert path.stat().st_mode & 0o077 == 0
    with pytest.raises(EvidenceLedgerError):
        ledger.add_quote(scope="global", scope_id="wrong", source_id="doc-2",
            source_uri="https://example.test/source", source_text=text, chunk_id="c",
            start_offset=0, end_offset=3)


def test_evidence_ledger_records_scoped_claims_and_contradictions_idempotently(tmp_path):
    ledger = EvidenceLedger(tmp_path / "evidence.sqlite3")
    ledger.initialize()
    source_text = "Source A says the service launched in 2025."
    start = source_text.index("launched in 2025")
    source_a = ledger.add_quote(scope="conversation", scope_id="chat-1", source_id="s1",
        source_uri="https://example.test/a", source_text=source_text, chunk_id="S1",
        start_offset=start, end_offset=len(source_text), claim_text="Source A launch date.")
    source_text_b = "Source B says the service launched in 2026."
    start_b = source_text_b.index("launched in 2026")
    source_b = ledger.add_quote(scope="conversation", scope_id="chat-1", source_id="s2",
        source_uri="https://example.test/b", source_text=source_text_b, chunk_id="S2",
        start_offset=start_b, end_offset=len(source_text_b), claim_text="Source B launch date.")
    source_text_c = "Source C is unrelated context."
    source_c = ledger.add_quote(scope="conversation", scope_id="chat-1", source_id="s3",
        source_uri="https://example.test/c", source_text=source_text_c, chunk_id="S3",
        start_offset=0, end_offset=len(source_text_c))

    common = {"scope": "conversation", "scope_id": "chat-1", "confidence": 0.9,
              "reviewer_mode": "same-model", "reviewer_model": "test-model",
              "run_id": "trace-1", "metadata": {"trace_id": "trace-1"}}
    claim_a_text = "Source A reports launch in 2025."
    claim_b_text = "Source B reports launch in 2026."
    claim_a = ledger.add_claim_assessment(**common, claim_id="C1",
        claim_text=claim_a_text, assessment="supported",
        evidence_ids=[source_a], relations={source_a: "supports"}, rationale="Exact source quote supports the claim.")
    assert ledger.add_claim_assessment(**common, claim_id="C1",
        claim_text=claim_a_text, assessment="supported",
        evidence_ids=[source_a], relations={source_a: "supports"}, rationale="Exact source quote supports the claim.") == claim_a
    with pytest.raises(EvidenceLedgerError):
        ledger.add_claim_assessment(**common, claim_id="C1", claim_text="Changed claim text.",
            assessment="supported", evidence_ids=[source_a], relations={source_a: "supports"},
            rationale="Changed payload.")
    claim_b = ledger.add_claim_assessment(**common, claim_id="C2",
        claim_text=claim_b_text, assessment="supported",
        evidence_ids=[source_b], relations={source_b: "supports"}, rationale="Exact source quote supports the claim.")
    contradiction_args = {"scope": "conversation", "scope_id": "chat-1", "confidence": 0.9,
        "reviewer_mode": "same-model", "reviewer_model": "test-model", "run_id": "trace-1"}
    contradiction = ledger.add_contradiction_record(**contradiction_args, contradiction_id="X1",
        claims=[{"claim_id": "C1", "text": claim_a_text}, {"claim_id": "C2", "text": claim_b_text}],
        evidence_ids=[source_a, source_b], kind="temporal",
        explanation="The sources report different launch years.", status="open")
    assert ledger.add_contradiction_record(**contradiction_args, contradiction_id="X1",
        claims=[{"claim_id": "C1", "text": claim_a_text}, {"claim_id": "C2", "text": claim_b_text}],
        evidence_ids=[source_a, source_b], kind="temporal",
        explanation="The sources report different launch years.", status="open") == contradiction
    with pytest.raises(EvidenceLedgerError):
        ledger.add_contradiction_record(**contradiction_args, contradiction_id="X2",
            claims=[{"claim_id": "C1", "text": "Forged claim text."}, {"claim_id": "C2", "text": claim_b_text}],
            evidence_ids=[source_a, source_b], kind="temporal", explanation="Mismatch.", status="open")
    with pytest.raises(EvidenceLedgerError):
        ledger.add_contradiction_record(**contradiction_args, contradiction_id="X3",
            claims=[{"claim_id": "C1", "text": claim_a_text}, {"claim_id": "C2", "text": claim_b_text}],
            evidence_ids=[source_a, source_c], kind="temporal", explanation="Unlinked source.", status="open")

    records = ledger.list_evidence(scope="conversation", scope_id="chat-1")
    by_id = {item["evidence_id"]: item for item in records}
    assert by_id[claim_a]["evidence_kind"] == "claim"
    assert by_id[claim_a]["metadata"]["assessment"] == "supported"
    assert by_id[claim_a]["metadata"]["reviewer_mode"] == "same-model"
    assert by_id[contradiction]["evidence_kind"] == "contradiction"
    assert by_id[contradiction]["metadata"]["claim_ids"] == ["C1", "C2"]
    assert by_id[claim_b]["metadata"]["run_id"] == "trace-1"
    with pytest.raises(EvidenceLedgerConflictError):
        ledger.delete_evidence(evidence_id=source_a, scope="conversation", scope_id="chat-1")
    with pytest.raises(EvidenceLedgerConflictError):
        ledger.delete_evidence(evidence_id=claim_a, scope="conversation", scope_id="chat-1")
    assert ledger.delete_evidence(evidence_id=contradiction, scope="conversation", scope_id="chat-1")
    assert ledger.delete_evidence(evidence_id=claim_a, scope="conversation", scope_id="chat-1")
    assert ledger.delete_evidence(evidence_id=source_a, scope="conversation", scope_id="chat-1")


def test_evidence_ledger_rejects_cross_scope_or_unverified_claim_links(tmp_path):
    ledger = EvidenceLedger(tmp_path / "evidence.sqlite3")
    ledger.initialize()
    source_text = "Exact evidence sentence."
    source_id = ledger.add_quote(scope="conversation", scope_id="chat-a", source_id="s1",
        source_uri="https://example.test/source", source_text=source_text, chunk_id="S1",
        start_offset=0, end_offset=len(source_text))
    with pytest.raises(EvidenceLedgerError):
        ledger.add_claim_assessment(scope="conversation", scope_id="chat-b", claim_id="C1",
            claim_text="A claim.", assessment="supported", confidence=0.8,
            evidence_ids=[source_id], relations={source_id: "supports"}, rationale="Reason.",
            reviewer_mode="same-model", run_id="trace-b")
    with pytest.raises(EvidenceLedgerError):
        ledger.add_claim_assessment(scope="conversation", scope_id="chat-a", claim_id="C1",
            claim_text="A claim.", assessment="supported", confidence=0.8,
            evidence_ids=[source_id], relations={source_id: "context"}, rationale="Reason.",
            reviewer_mode="independent", run_id="trace-a")
    with pytest.raises(EvidenceLedgerError):
        ledger.add_claim_assessment(scope="conversation", scope_id="chat-a", claim_id="C1",
            claim_text="A claim.", assessment="supported", confidence=0.8,
            evidence_ids=[source_id], relations={source_id: "context"}, rationale="Reason.",
            reviewer_mode="same-model", run_id="trace-a")
    with pytest.raises(EvidenceLedgerError):
        ledger.add_claim_assessment(scope="conversation", scope_id="chat-a", claim_id="C2",
            claim_text="A claim.", assessment="supported", confidence=10 ** 1000,
            evidence_ids=[source_id], relations={source_id: "supports"}, rationale="Reason.",
            reviewer_mode="same-model", run_id="trace-a")



@pytest.mark.asyncio
async def test_cpocket_rollback_runs_cleanups_once_in_reverse_order():
    cpocket = TransactionalCPocket()
    lease = await cpocket.acquire_lease("unit-test", ttl_ms=2000)
    cleaned = []
    lease.add_cleanup(lambda: cleaned.append("first"))
    lease.add_cleanup(lambda: cleaned.append("second"))
    assert await cpocket.rollback(lease.branch_id, "barge_in")
    assert cleaned == ["second", "first"]
    assert not await cpocket.rollback(lease.branch_id, "retry")
    assert lease.closed and not lease.committed
    with pytest.raises(RuntimeError):
        lease.add_cleanup(lambda: None)


@pytest.mark.asyncio
async def test_cpocket_commit_cancels_ttl_and_ttl_expiry_rolls_back():
    cpocket = TransactionalCPocket()
    committed = await cpocket.acquire_lease("committed", ttl_ms=100)
    cleanup = []
    committed.add_cleanup(lambda: cleanup.append(True))
    assert await cpocket.commit(committed.branch_id)
    await asyncio.sleep(0.14)
    assert cleanup == [] and committed.committed

    expiring = await cpocket.acquire_lease("expiring", ttl_ms=60)
    expiring.add_cleanup(lambda: cleanup.append("expired"))
    await asyncio.sleep(0.12)
    assert cleanup == ["expired"] and expiring.state == "rolled_back"


class _FakeRouter:
    async def classify_readonly(self, transcript):
        return ReadOnlyIntent("answer_read_only")

class _FakeResponder:
    async def speculate_readonly(self, intent):
        return SpeculativeResponse("The answer is 42.")

class _FakeTTS:
    def __init__(self):
        self.discarded = []
        self.played = []
        self.continued = []
    async def synthesize_prefix(self, text, *, max_duration_ms, destination):
        assert destination == "buffer_only" and 0 <= max_duration_ms <= 500
        return {"prefix_for": text}
    async def discard_buffer(self, buffer):
        self.discarded.append(buffer)
    async def play_buffered_prefix(self, buffer):
        self.played.append(buffer)
    async def continue_streaming(self, text):
        self.continued.append(text)


@pytest.mark.asyncio
async def test_speculative_voice_never_plays_before_final_transcript_and_rolls_back_mismatch():
    cpocket = TransactionalCPocket()
    tts = _FakeTTS()
    transaction = SpeculativeVoiceTransaction(_FakeRouter(), _FakeResponder(), tts, cpocket)
    branch = await transaction.on_asr_stable_partial("tell me the answer")
    assert not tts.played
    accepted = await transaction.on_endpoint_confirmed("tell me the answer now", branch)
    assert accepted and branch.committed
    assert len(tts.played) == 1 and tts.continued == ["The answer is 42."]

    mismatch = await transaction.on_asr_stable_partial("delete project")
    rejected = await transaction.on_endpoint_confirmed("delete another project", mismatch)
    assert not rejected and mismatch.rolled_back
    assert mismatch.tts_prefix_buffer in tts.discarded
    assert len(tts.played) == 1


def test_voice_tier_endpoint_bargein_and_native_event_contracts():
    router = VoiceTierRouter()
    assert router.route("СТОП!", 0.99).tier == "tier0"
    assert router.route("delete all files", 0.999).tier == "tier1"
    assert router.route("stop", 0.5).tier == "tier1"

    config = EndpointConfig()
    signal = EndpointSignal(100, 500, 0.1, "stop", 0.97, True, True)
    assert endpoint_confirmed(signal, config)
    assert not endpoint_confirmed(EndpointSignal(100, 200, 0.1, "", 0.99, True, True), config)
    assert not endpoint_confirmed(EndpointSignal(400, 200, 0.1, "hello", 0.99, True, True), config)
    # A stale timestamp cannot override a currently speech-like VAD frame.
    assert not endpoint_confirmed(EndpointSignal(100, 1600, 0.99, "still speaking", 0.99, True, True), config)

    assert should_interrupt(BargeInSignal(0.95, 0.1, 0.9, True))
    assert not should_interrupt(BargeInSignal(0.96, 0.99, 0.2, True))
    event = VoiceEvent.create(VoiceEventType.ASR_PARTIAL, time.monotonic_ns(), {
        "text": "hello", "confidence": 0.98, "pcm_bytes": b"raw audio"
    })
    assert event.payload == {"text": "hello", "confidence": 0.98}


def test_trace_event_schema_is_metadata_only_and_rejects_arbitrary_content():
    import json
    from jsonschema import Draft202012Validator

    schema_path = Path(__file__).parents[2] / "observability" / "events.schema.json"
    schema = json.loads(schema_path.read_text(encoding="utf-8"))
    validator = Draft202012Validator(schema)
    event = {
        "trace_id": "0123456789abcdef0123456789abcdef",
        "event": "request_finished",
        "component": "gateway",
        "timestamp_ns": time.time_ns(),
        "attributes": {"http_status": 200, "duration_ms": 18.5, "outcome": "ok"}
    }
    assert validator.is_valid(event)
    unsafe = {**event, "attributes": {"prompt": "this must never be recorded"}}
    assert not validator.is_valid(unsafe)
    unsafe_top_level = {**event, "transcript": "private transcript"}
    assert not validator.is_valid(unsafe_top_level)


def test_otel_is_disabled_by_default_and_remote_endpoint_requires_explicit_https_opt_in(monkeypatch):
    from observability.otel_config import (
        OTelConfigurationError, initialize_otel_from_env, validate_endpoint,
    )

    monkeypatch.delenv("ALANDI_OTEL_ENABLED", raising=False)
    monkeypatch.delenv("ALANDI_OTEL_ALLOW_REMOTE", raising=False)
    assert initialize_otel_from_env().reason == "disabled_by_default"
    assert validate_endpoint("http://127.0.0.1:4318/v1/traces") == "http://127.0.0.1:4318/v1/traces"
    with pytest.raises(OTelConfigurationError):
        validate_endpoint("http://collector.example.test/v1/traces")
    with pytest.raises(OTelConfigurationError):
        validate_endpoint("https://user:password@collector.example.test/v1/traces", allow_remote=True)
    with pytest.raises(OTelConfigurationError):
        validate_endpoint("https://collector.example.test/v1/traces", allow_remote=False)
    assert validate_endpoint("https://collector.example.test/v1/traces", allow_remote=True).startswith("https://")


def test_license_manifest_checker_fails_closed_for_ship_true_without_hash(tmp_path, monkeypatch):
    import importlib.util
    import yaml

    script_path = Path(__file__).parents[2] / "scripts" / "check_license_manifest.py"
    spec = importlib.util.spec_from_file_location("alandi_license_check", script_path)
    module = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    spec.loader.exec_module(module)
    payload = {
        "schema_version": 1,
        "artifacts": [{
            "id": "unsafe-model", "kind": "tts_voice_weights", "upstream": "https://example.test/model",
            "source_version": "v1", "license_spdx": "MIT", "commercial_use": "allowed",
            "sha256": None, "ship": True, "status": "approved"
        }]
    }
    manifest = tmp_path / "provenance_manifest.yaml"
    manifest.write_text(yaml.safe_dump(payload), encoding="utf-8")
    monkeypatch.setattr(module, "MANIFEST", manifest)
    assert module.main() == 1


@pytest.mark.asyncio
async def test_cpocket_cleanup_completes_when_rollback_caller_is_cancelled():
    cpocket = TransactionalCPocket()
    lease = await cpocket.acquire_lease("cancelled-cleanup", ttl_ms=2000)
    started = asyncio.Event()
    finished = asyncio.Event()

    async def cleanup():
        started.set()
        await asyncio.sleep(0.05)
        finished.set()

    lease.add_cleanup(cleanup)
    task = asyncio.create_task(cpocket.rollback(lease.branch_id, "caller_cancelled"))
    await started.wait()
    task.cancel()
    with pytest.raises(asyncio.CancelledError):
        await task
    assert finished.is_set()
    assert lease.state == "rolled_back"
    assert lease.branch_id not in cpocket.leases


@pytest.mark.asyncio
async def test_cpocket_cleanup_continues_after_runtime_and_cancelled_errors():
    cpocket = TransactionalCPocket()
    lease = await cpocket.acquire_lease("cleanup-errors", ttl_ms=2000)
    called = []

    def first():
        called.append("first")

    def runtime_failure():
        called.append("runtime_failure")
        raise RuntimeError("do not retain this message")

    async def cancelled_cleanup():
        called.append("cancelled_cleanup")
        raise asyncio.CancelledError()

    def last():
        called.append("last")

    lease.add_cleanup(first)
    lease.add_cleanup(runtime_failure)
    lease.add_cleanup(cancelled_cleanup)
    lease.add_cleanup(last)
    assert await cpocket.rollback(lease.branch_id, "cleanup_test")
    assert called == ["last", "cancelled_cleanup", "runtime_failure", "first"]
    assert lease.cleanup_errors == ["CancelledError", "RuntimeError"]
    assert "do not retain this message" not in repr(lease.cleanup_errors)
    assert lease.state == "rolled_back"


@pytest.mark.asyncio
async def test_cpocket_concurrent_rollback_is_idempotent_and_runs_cleanup_once():
    cpocket = TransactionalCPocket()
    lease = await cpocket.acquire_lease("parallel-rollback", ttl_ms=2000)
    called = []
    lease.add_cleanup(lambda: called.append("once"))
    results = await asyncio.gather(
        cpocket.rollback(lease.branch_id, "barge_in"),
        cpocket.rollback(lease.branch_id, "ttl_expired"),
    )
    assert sorted(results) == [False, True]
    assert called == ["once"]
    assert lease.state == "rolled_back"
    assert lease.branch_id not in cpocket.leases


@pytest.mark.asyncio
async def test_cpocket_cleanup_registration_is_bounded():
    cpocket = TransactionalCPocket()
    lease = await cpocket.acquire_lease("bounded-cleanups", ttl_ms=2000)
    for _ in range(128):
        lease.add_cleanup(lambda: None)
    with pytest.raises(RuntimeError, match="registration limit"):
        lease.add_cleanup(lambda: None)
    assert await cpocket.rollback(lease.branch_id, "bounded_test")

@pytest.mark.asyncio
async def test_speculative_tts_playback_failure_discards_committed_prefix():
    class FailingTTS(_FakeTTS):
        async def play_buffered_prefix(self, buffer):
            raise RuntimeError("speaker unavailable")

    cpocket = TransactionalCPocket()
    tts = FailingTTS()
    transaction = SpeculativeVoiceTransaction(_FakeRouter(), _FakeResponder(), tts, cpocket)
    branch = await transaction.on_asr_stable_partial("tell me the answer")
    with pytest.raises(RuntimeError):
        await transaction.on_endpoint_confirmed("tell me the answer now", branch)
    assert not branch.committed and branch.rolled_back
    assert branch.tts_prefix_buffer in tts.discarded
    assert branch.branch_id not in cpocket.leases
