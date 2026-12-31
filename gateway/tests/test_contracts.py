"""Regression tests for strict, versioned Gateway contract primitives."""

import json

import pytest
from jsonschema import Draft202012Validator
from pydantic import ValidationError

from gateway.contracts import (
    AgentRunCapabilityCatalogV1,
    AgentRunAcceptedV1,
    AgentRunCancelV1,
    AgentRunEventPageV1,
    AgentRunSnapshotV1,
    AgentRunRequestV1,
    CapabilityEvidenceV1,
    DirectChatTurnAcceptedV1,
    DirectChatTurnCancelV1,
    DirectChatTurnCreateV1,
    DirectChatTurnSnapshotV1,
    DirectChatEventPageV1,
    DirectChatSSEFrameV1,
    CapabilityStateV1,
    DataScopeV1,
    GatewayErrorV1,
    ModelCapabilityV1,
    ModelRouteV1,
    UsageReportV1,
)


ROUTE = {
    "schema_version": "1.0",
    "provider_id": "ollama",
    "model_id": "qwen3.5:4b",
    "api_family": "openai_chat_completions",
    "endpoint_identity": "private-local-inference",
}


def test_data_scope_enum_matches_existing_context_visibility_scopes():
    assert {scope.value for scope in DataScopeV1} == {"chat", "project", "global"}


def test_model_route_rejects_secrets_unknown_fields_and_malformed_identity():
    assert ModelRouteV1.model_validate(ROUTE).model_dump() == ROUTE
    with pytest.raises(ValidationError):
        ModelRouteV1.model_validate({**ROUTE, "api_key": "must-not-enter-contract"})
    with pytest.raises(ValidationError):
        ModelRouteV1.model_validate({**ROUTE, "schema_version": "2.0"})
    with pytest.raises(ValidationError):
        ModelRouteV1.model_validate({**ROUTE, "provider_id": "../secret"})
    with pytest.raises(ValidationError):
        ModelRouteV1.model_validate({**ROUTE, "endpoint_identity": "https://host/path"})
    with pytest.raises(ValidationError):
        ModelRouteV1.model_validate({**ROUTE, "model_id": 42})


def test_capability_is_bound_to_exact_route_and_explicit_evidence():
    capability = ModelCapabilityV1.model_validate_json(json.dumps({
        "route": ROUTE,
        "feature": "vision.input",
        "state": "partial",
        "evidence_type": "fixture",
        "evidence_source": "tests/fixtures/provider-vision.json",
        "evidence_version": "fixture-v1",
        "verified_at": "2026-12-01T12:00:00Z",
    }))
    assert capability.route.model_id == "qwen3.5:4b"
    assert capability.state is CapabilityStateV1.PARTIAL
    assert capability.evidence_type is CapabilityEvidenceV1.FIXTURE
    with pytest.raises(ValidationError):
        ModelCapabilityV1.model_validate_json(json.dumps({
            "route": ROUTE,
            "feature": "vision.input",
            "state": "partial",
            "evidence_type": "fixture",
            "evidence_source": "fixture.json",
            "evidence_version": "v1",
            "verified_at": "2026-12-01T12:00:00+07:00",
        }))


def test_usage_unknown_is_null_not_zero_and_provenance_is_required():
    report = UsageReportV1.model_validate_json(json.dumps({
        "route": ROUTE,
        "input_tokens": None,
        "output_tokens": 0,
        "provenance": "provider_reported",
    }))
    assert report.input_tokens is None
    assert report.output_tokens == 0
    with pytest.raises(ValidationError):
        UsageReportV1.model_validate_json(json.dumps({
            "route": ROUTE, "input_tokens": -1, "provenance": "provider_reported",
        }))
    with pytest.raises(ValidationError):
        UsageReportV1.model_validate_json(json.dumps({"route": ROUTE, "input_tokens": 12}))


def test_gateway_error_is_bounded_and_rejects_untyped_fields():
    error = GatewayErrorV1.model_validate_json(json.dumps({
        "code": "rate_limited",
        "message": "Try again later",
        "retryable": True,
        "provider_status": 429,
        "request_id": "req_123",
    }))
    assert error.code.value == "rate_limited"
    with pytest.raises(ValidationError):
        GatewayErrorV1.model_validate_json(json.dumps({
            "code": "unknown-secret", "message": "x" * 513, "retryable": True,
        }))
    with pytest.raises(ValidationError):
        GatewayErrorV1.model_validate_json(json.dumps({
            "code": "rate_limited", "message": "Wait", "retryable": "true",
        }))



def test_direct_chat_turn_v1_contracts_are_backward_compatible_and_bound_to_turn():
    payload = {
        "chat_id": "chat_123",
        "turn_id": "a" * 32,
        "request": {"model": "qwen3.5:4b", "messages": [{"role": "user", "content": "hello"}]},
    }
    created = DirectChatTurnCreateV1.model_validate_json(json.dumps(payload))
    assert created.schema_version == "1.0"
    assert created.chat_id == payload["chat_id"]
    assert created.request["model"] == "qwen3.5:4b"

    manifest = {
        "version": 1,
        "createdAt": 1_798_560_000_000,
        "chatId": "chat_123",
        "provider": "alandi",
        "model": "qwen3.5:4b",
        "contextWindowTokens": 4096,
        "outputReserveTokens": 1024,
        "estimatedInputTokens": 20,
        "inputBudgetTokens": 3072,
        "usagePercent": 0.7,
        "textCharacters": 25,
        "attachmentCount": 0,
        "historyExcludedMessages": 0,
        "historyExcludedTurns": 0,
        "historyExcludedCharacters": 0,
        "contextBudgetExceededChars": 0,
        "estimateMethod": "characters/1.25; provider tokenizer unavailable",
        "sources": [{
            "id": "chat:chat_123:message:1",
            "kind": "user_message",
            "scope": "chat:chat_123",
            "inclusionReason": "recent_history",
            "digest": "a" * 64,
            "characters": 5,
            "offsetStart": 0,
            "offsetEnd": 5,
            "truncated": False,
        }, {
            "id": "project:project_1:request-context",
            "kind": "project_context",
            "scope": "project:project_1",
            "inclusionReason": "explicit_next_request_project",
            "digest": "c" * 64,
            "characters": 18,
            "offsetStart": 0,
            "offsetEnd": 18,
            "truncated": False,
        }],
    }
    bound = DirectChatTurnCreateV1.model_validate_json(json.dumps({
        **payload, "context_manifest": manifest,
    }))
    assert bound.context_manifest is not None
    assert bound.context_manifest.chatId == payload["chat_id"]
    assert bound.context_manifest.sources[0].digest == "a" * 64

    with pytest.raises(ValidationError):
        DirectChatTurnCreateV1.model_validate({**payload, "context_manifest": {
            **manifest, "chatId": "another_chat",
        }})
    with pytest.raises(ValidationError):
        DirectChatTurnCreateV1.model_validate({**payload, "context_manifest": {
            **manifest, "model": "different-model",
        }})
    with pytest.raises(ValidationError):
        DirectChatTurnCreateV1.model_validate({**payload, "context_manifest": {
            **manifest, "sources": [{**manifest["sources"][0], "digest": "not-a-digest"}],
        }})
    with pytest.raises(ValidationError):
        DirectChatTurnCreateV1.model_validate({**payload, "context_manifest": {
            **manifest, "attachmentCount": 1,
        }})

    with pytest.raises(ValidationError):
        DirectChatTurnCreateV1.model_validate({**payload, "context_manifest": {
            **manifest, "outputReserveTokens": manifest["contextWindowTokens"] + 1,
        }})
    with pytest.raises(ValidationError):
        DirectChatTurnCreateV1.model_validate({**payload, "context_manifest": {
            **manifest, "inputBudgetTokens": manifest["contextWindowTokens"],
        }})

    with pytest.raises(ValidationError):
        DirectChatTurnCreateV1.model_validate({**payload, "schema_version": "2.0"})
    with pytest.raises(ValidationError):
        DirectChatTurnCreateV1.model_validate({**payload, "unexpected": True})
    with pytest.raises(ValidationError):
        DirectChatTurnCreateV1.model_validate({**payload, "chat_id": "chat id with spaces"})
    with pytest.raises(ValidationError):
        DirectChatTurnCreateV1.model_validate({**payload, "turn_id": "not-a-turn-id"})
    with pytest.raises(ValidationError):
        DirectChatTurnCreateV1.model_validate({**payload, "request": []})

    accepted = DirectChatTurnAcceptedV1.model_validate({
        "turn_id": payload["turn_id"], "chat_id": payload["chat_id"],
        "state": "running", "last_event_seq": 2,
        "status_url": f"/v1/chat/turns/{payload['turn_id']}",
        "events_url": f"/v1/chat/turns/{payload['turn_id']}/events",
        "stream_url": f"/v1/chat/turns/{payload['turn_id']}/stream",
    })
    assert accepted.schema_version == "1.0"
    with pytest.raises(ValidationError):
        DirectChatTurnAcceptedV1.model_validate({
            **accepted.model_dump(), "status_url": "/v1/chat/turns/another-turn",
        })

    snapshot = DirectChatTurnSnapshotV1.model_validate({
        "turn_id": payload["turn_id"], "chat_id": payload["chat_id"],
        "state": "succeeded", "last_event_seq": 5, "updated_at": 1_798_560_000.0,
    })
    assert snapshot.schema_version == "1.0"
    assert snapshot.updated_at >= 0

    cancelled = DirectChatTurnCancelV1.model_validate({
        "turn_id": payload["turn_id"], "state": "cancelled",
    })
    assert cancelled.schema_version == "1.0"
    with pytest.raises(ValidationError):
        DirectChatTurnCancelV1.model_validate({"turn_id": payload["turn_id"], "state": "failed"})




def _journal_event(turn_id, event_seq, event_type, metadata, from_state, to_state):
    return {
        "event_id": event_seq,
        "run_id": turn_id,
        "event_seq": event_seq,
        "task_id": None,
        "event_type": event_type,
        "from_state": from_state,
        "to_state": to_state,
        "metadata": metadata,
        "occurred_at": 1_798_560_000.0 + event_seq,
    }


def test_direct_chat_event_page_types_known_events_and_preserves_unknown_legacy_events():
    turn_id = "a" * 32
    page = DirectChatEventPageV1.model_validate({
        "turn_id": turn_id,
        "state": "succeeded",
        "events": [
            _journal_event(turn_id, 1, "run_created", {}, None, "queued"),
            _journal_event(turn_id, 2, "run_started", {}, "queued", "running"),
            _journal_event(turn_id, 3, "assistant_delta",
                           {"output_chars": 5, "output_bytes": 5, "chunk_index": 1},
                           "running", "running"),
            _journal_event(turn_id, 4, "run_verifying",
                           {"model_id": "qwen3.5:4b", "output_chars": 5,
                            "output_bytes": 5, "chunk_index": 1},
                           "running", "verifying"),
            _journal_event(turn_id, 5, "run_succeeded",
                           {"model_id": "qwen3.5:4b", "output_chars": 5,
                            "output_bytes": 5, "chunk_index": 1},
                           "verifying", "succeeded"),
            _journal_event(turn_id, 6, "future_event_v2", {"opaque": {"kept": True}},
                           "succeeded", "succeeded"),
        ],
        "last_event_seq": 6,
        "next_after_event_seq": 6,
    })
    assert page.schema_version == "1.0"
    assert page.events[2].event_type == "assistant_delta"
    assert page.events[2].metadata.output_chars == 5
    assert page.events[-1].event_type == "future_event_v2"
    assert page.events[-1].metadata == {"opaque": {"kept": True}}

    with pytest.raises(ValidationError):
        DirectChatEventPageV1.model_validate({
            **page.model_dump(), "events": [
                page.events[0].model_dump(),
                page.events[0].model_dump(),
            ],
        })
    with pytest.raises(ValidationError):
        DirectChatEventPageV1.model_validate({
            **page.model_dump(), "events": [
                {**page.events[0].model_dump(), "run_id": "b" * 32},
            ],
        })
    with pytest.raises(ValidationError):
        DirectChatEventPageV1.model_validate({
            **page.model_dump(), "events": [
                {**page.events[2].model_dump(),
                 "metadata": {"output_chars": -1, "output_bytes": 5, "chunk_index": 1}},
            ],
        })
    with pytest.raises(ValidationError):
        DirectChatEventPageV1.model_validate({
            **page.model_dump(), "events": [
                {**page.events[2].model_dump(),
                 "metadata": {"output_chars": 5, "output_bytes": 5, "chunk_index": 1,
                              "raw_prompt": "must-not-downgrade-to-legacy"}},
            ],
        })


@pytest.mark.parametrize("payload", [
    {
        "id": "a" * 32,
        "choices": [{"index": 0, "delta": {"content": "hello"}, "finish_reason": None}],
    },
    {
        "id": "a" * 32,
        "choices": [{"index": 0, "delta": {}, "finish_reason": "stop"}],
    },
    {
        "error": {"message": "turn_interrupted", "code": "turn_interrupted",
                  "type": "turn_error", "terminal": True},
    },
    {
        "error": {"message": "turn_stream_wait_timeout",
                  "type": "timeout_error", "terminal": False},
    },
])
def test_direct_chat_sse_v1_accepts_compatible_chunk_and_error_frames(payload):
    assert DirectChatSSEFrameV1.model_validate(payload)


def test_direct_chat_sse_v1_rejects_malformed_or_secret_bearing_frames():
    with pytest.raises(ValidationError):
        DirectChatSSEFrameV1.model_validate({
            "id": "a" * 32,
            "choices": [{"index": 1, "delta": {"content": "hello"}, "finish_reason": None}],
        })
    with pytest.raises(ValidationError):
        DirectChatSSEFrameV1.model_validate({
            "error": {"message": "failure", "type": "turn_error", "terminal": True,
                      "raw_prompt": "must-not-be-serialized"},
        })


@pytest.mark.parametrize(
    "model",
    [
        DirectChatTurnCreateV1,
        DirectChatTurnAcceptedV1,
        DirectChatTurnSnapshotV1,
        DirectChatTurnCancelV1,
        DirectChatEventPageV1,
        DirectChatEventPageV1,
        ModelRouteV1,
        ModelCapabilityV1,
        UsageReportV1,
        GatewayErrorV1,
    ],
)
def test_generated_json_schema_is_2020_12_valid_and_deterministic(model):
    first = model.model_json_schema(mode="validation")
    second = model.model_json_schema(mode="validation")
    assert json.dumps(first, sort_keys=True, separators=(",", ":")) == json.dumps(
        second, sort_keys=True, separators=(",", ":")
    )
    Draft202012Validator.check_schema(first)


def _agent_run_catalog():
    return {
        "schema_version": "1.0",
        "profiles": [
            {"id": profile_id, "label": profile_id, "description": "Bounded role description", "status": "configured",
             "tools": [], "filesystem": False, "network": False, "independent_process": False}
            for profile_id in ("general", "coder", "reviewer", "researcher", "analyst", "test_engineer", "security_auditor", "source_curator")
        ],
        "strategies": [
            {"id": "single", "label": "One specialist", "status": "available", "task_count": 1,
             "execution_mode": "single", "model_concurrency": 1, "parallel_inference": False,
             "tools": [], "filesystem": False, "network": False},
            {"id": "team_review", "label": "Analyst + reviewer + coordinator", "status": "available",
             "task_count": 3, "roles": ["researcher", "reviewer", "general"],
             "execution_mode": "fan_out_fan_in", "context_isolation": "per_task",
             "model_concurrency": 1, "parallel_inference": False, "tools": [],
             "filesystem": False, "network": False},
            {"id": "coder_review", "label": "Coder draft + review (no execution)", "status": "available",
             "task_count": 3, "roles": ["coder", "reviewer", "general"],
             "execution_mode": "sequential_review", "context_isolation": "per_task",
             "model_concurrency": 1, "parallel_inference": False, "tools": [],
             "filesystem": False, "network": False},
        ],
        "models": ["qwen3.5:4b"],
        "worker_concurrency": 1,
        "max_pending_runs": 4,
        "tools_enabled": False,
        "filesystem_enabled": False,
        "network_enabled": False,
    }


def test_agent_run_request_v1_is_strict_and_preserves_legacy_default_version():
    payload = {
        "prompt": "Review the supplied code only.",
        "scope_kind": "conversation",
        "scope_id": "chat_123",
    }
    request = AgentRunRequestV1.model_validate_json(json.dumps(payload))
    assert request.schema_version == "1.0"
    assert request.profile_id == "general"
    assert request.strategy_id == "single"
    assert request.model_dump(mode="json", exclude_none=True)["scope_kind"] == "conversation"

    with pytest.raises(ValidationError):
        AgentRunRequestV1.model_validate({**payload, "schema_version": "2.0"})
    with pytest.raises(ValidationError):
        AgentRunRequestV1.model_validate({**payload, "api_key": "must-not-enter-task-contract"})
    with pytest.raises(ValidationError):
        AgentRunRequestV1.model_validate({**payload, "prompt": "   "})
    with pytest.raises(ValidationError):
        AgentRunRequestV1.model_validate({**payload, "profile_id": "shell"})
    with pytest.raises(ValidationError):
        AgentRunRequestV1.model_validate({**payload, "strategy_id": "parallel"})
    with pytest.raises(ValidationError):
        AgentRunRequestV1.model_validate({**payload, "scope_id": "../outside"})
    with pytest.raises(ValidationError):
        AgentRunRequestV1.model_validate({**payload, "scope_id": "project/child"})
    with pytest.raises(ValidationError):
        AgentRunRequestV1.model_validate({**payload, "scope_kind": "global"})
    with pytest.raises(ValidationError):
        AgentRunRequestV1.model_validate({**payload, "scope_kind": "global", "scope_id": "project-1"})


def test_agent_run_catalog_v1_reports_only_current_bounded_runtime():
    catalog = AgentRunCapabilityCatalogV1.model_validate(_agent_run_catalog())
    assert catalog.worker_concurrency == 1
    assert catalog.tools_enabled is False
    assert catalog.filesystem_enabled is False
    assert catalog.network_enabled is False
    assert {profile.id for profile in catalog.profiles} == {"general", "coder", "reviewer", "researcher", "analyst", "test_engineer", "security_auditor", "source_curator"}
    assert {strategy.id for strategy in catalog.strategies} == {"single", "team_review", "coder_review"}

    unsafe = _agent_run_catalog()
    unsafe["strategies"][0]["tools"] = ["shell"]
    with pytest.raises(ValidationError):
        AgentRunCapabilityCatalogV1.model_validate(unsafe)
    unsafe = _agent_run_catalog()
    unsafe["strategies"][0]["filesystem"] = True
    with pytest.raises(ValidationError):
        AgentRunCapabilityCatalogV1.model_validate(unsafe)
    unsafe = _agent_run_catalog()
    unsafe["strategies"][0]["parallel_inference"] = True
    with pytest.raises(ValidationError):
        AgentRunCapabilityCatalogV1.model_validate(unsafe)
    unsafe = _agent_run_catalog()
    unsafe["models"].append("qwen3.5:4b")
    with pytest.raises(ValidationError):
        AgentRunCapabilityCatalogV1.model_validate(unsafe)
    unsafe = _agent_run_catalog()
    unsafe["strategies"][0]["id"] = "unregistered"
    with pytest.raises(ValidationError):
        AgentRunCapabilityCatalogV1.model_validate(unsafe)


@pytest.mark.parametrize("model", [AgentRunRequestV1, AgentRunCapabilityCatalogV1])
def test_agent_run_contract_json_schemas_are_draft_2020_12_valid_and_deterministic(model):
    first = model.model_json_schema(mode="validation")
    second = model.model_json_schema(mode="validation")
    assert json.dumps(first, sort_keys=True, separators=(",", ":")) == json.dumps(
        second, sort_keys=True, separators=(",", ":")
    )
    Draft202012Validator.check_schema(first)


def test_agent_run_v1_response_contracts_bind_ids_snapshots_and_event_cursors():
    run_id = "a" * 32
    run = {"run_id": run_id, "state": "succeeded"}
    accepted = AgentRunAcceptedV1.model_validate({
        "run": run,
        "status_url": f"/v1/agent-runs/{run_id}",
        "events_url": f"/v1/agent-runs/{run_id}/events",
    })
    assert accepted.schema_version == "1.0"
    with pytest.raises(ValidationError):
        AgentRunAcceptedV1.model_validate({
            "run": run, "status_url": "/v1/agent-runs/another",
            "events_url": f"/v1/agent-runs/{run_id}/events",
        })

    event = {
        "event_id": 1, "run_id": run_id, "event_seq": 1, "task_id": None,
        "event_type": "run_created", "from_state": None, "to_state": "queued",
        "metadata": {}, "occurred_at": 1_798_560_000.0,
    }
    page = AgentRunEventPageV1.model_validate({
        "run_id": run_id, "events": [event], "last_event_seq": 1,
        "next_after_event_seq": 1, "next_after_event_id": 1, "state": "queued",
    })
    assert page.schema_version == "1.0"
    with pytest.raises(ValidationError):
        AgentRunEventPageV1.model_validate({**page.model_dump(), "next_after_event_seq": 0})

    snapshot = AgentRunSnapshotV1.model_validate({
        "run": run, "tasks": [], "events": [event], "last_event_seq": 1,
        "output": None, "output_metadata": None, "output_available": False,
        "output_expired": False, "queue_depth": 0, "active_runs": 0,
        "retention_seconds": 3600,
    })
    assert snapshot.schema_version == "1.0"
    assert AgentRunCancelV1.model_validate({"run": run}).schema_version == "1.0"


def test_openapi_v1_is_deterministic_complete_and_reference_closed(tmp_path):
    from gateway.contracts.openapi_v1 import build_openapi_v1, write_openapi_v1

    document = build_openapi_v1()
    assert document["openapi"] == "3.1.2"
    assert document["paths"]["/v1/chat/turns"]["post"]["requestBody"]["content"]["application/json"]["schema"]["$ref"].endswith("/DirectChatTurnCreateV1")
    assert document["paths"]["/v1/agent-runs"]["post"]["requestBody"]["content"]["application/json"]["schema"]["$ref"].endswith("/AgentRunRequestV1")
    stream = document["paths"]["/v1/chat/turns/{turn_id}/stream"]["get"]["responses"]["200"]
    assert stream["headers"]["X-aLandi-Stream-Contract"]["schema"]["const"] == "1.0"
    assert stream["content"]["text/event-stream"]["schema"]["oneOf"]
    assert document == build_openapi_v1()

    def walk(value):
        if isinstance(value, dict):
            reference = value.get("$ref")
            if isinstance(reference, str) and reference.startswith("#/components/schemas/"):
                name = reference.rsplit("/", 1)[-1]
                assert name in document["components"]["schemas"], name
            for child in value.values():
                walk(child)
        elif isinstance(value, list):
            for child in value:
                walk(child)

    walk(document)
    target = write_openapi_v1(tmp_path / "openapi.v1.json")
    assert json.loads(target.read_text(encoding="utf-8")) == document
