"""Regression tests for strict, versioned Gateway contract primitives."""

import json

import pytest
from jsonschema import Draft202012Validator
from pydantic import ValidationError

from gateway.contracts import (
    AgentRunCapabilityCatalogV1,
    AgentRunRequestV1,
    CapabilityEvidenceV1,
    DirectChatTurnAcceptedV1,
    DirectChatTurnCancelV1,
    DirectChatTurnCreateV1,
    DirectChatTurnSnapshotV1,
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


@pytest.mark.parametrize(
    "model",
    [
        DirectChatTurnCreateV1,
        DirectChatTurnAcceptedV1,
        DirectChatTurnSnapshotV1,
        DirectChatTurnCancelV1,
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
            {"id": profile_id, "label": profile_id, "status": "configured",
             "tools": [], "filesystem": False, "network": False, "independent_process": False}
            for profile_id in ("general", "coder", "reviewer", "researcher")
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
        AgentRunRequestV1.model_validate({**payload, "scope_kind": "global"})
    with pytest.raises(ValidationError):
        AgentRunRequestV1.model_validate({**payload, "scope_kind": "global", "scope_id": "project-1"})


def test_agent_run_catalog_v1_reports_only_current_bounded_runtime():
    catalog = AgentRunCapabilityCatalogV1.model_validate(_agent_run_catalog())
    assert catalog.worker_concurrency == 1
    assert catalog.tools_enabled is False
    assert catalog.filesystem_enabled is False
    assert catalog.network_enabled is False
    assert {profile.id for profile in catalog.profiles} == {"general", "coder", "reviewer", "researcher"}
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
