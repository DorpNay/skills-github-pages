"""Regression tests for strict, versioned Gateway contract primitives."""

import json

import pytest
from jsonschema import Draft202012Validator
from pydantic import ValidationError

from gateway.contracts import (
    CapabilityEvidenceV1,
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

@pytest.mark.parametrize("model", [ModelRouteV1, ModelCapabilityV1, UsageReportV1, GatewayErrorV1])
def test_generated_json_schema_is_2020_12_valid_and_deterministic(model):
    first = model.model_json_schema(mode="validation")
    second = model.model_json_schema(mode="validation")
    assert json.dumps(first, sort_keys=True, separators=(",", ":")) == json.dumps(
        second, sort_keys=True, separators=(",", ":")
    )
    Draft202012Validator.check_schema(first)
