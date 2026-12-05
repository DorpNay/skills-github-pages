"""Canonical OpenAPI 3.1 export for the versioned aLandi Gateway contracts."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Type

from pydantic import BaseModel

from .agent_runtime_v1 import (
    AgentRunAcceptedV1, AgentRunCapabilityCatalogV1, AgentRunCancelV1,
    AgentRunEventPageV1, AgentRunRequestV1, AgentRunSnapshotV1,
)
from .direct_chat_events_v1 import DirectChatEventPageV1, DirectChatSSEChunkV1, DirectChatSSEErrorFrameV1
from .direct_chat_v1 import (
    DirectChatTurnAcceptedV1, DirectChatTurnCancelV1, DirectChatTurnCreateV1, DirectChatTurnSnapshotV1,
)


def _register_model(model: Type[BaseModel], schemas: dict[str, object]) -> None:
    schema = model.model_json_schema(ref_template="#/components/schemas/{model}")
    definitions = schema.pop("$defs", {})
    for name, definition in definitions.items():
        existing = schemas.get(name)
        if existing is not None and existing != definition:
            raise ValueError(f"Conflicting OpenAPI component schema: {name}")
        schemas[name] = definition
    existing = schemas.get(model.__name__)
    if existing is not None and existing != schema:
        raise ValueError(f"Conflicting OpenAPI component schema: {model.__name__}")
    schemas[model.__name__] = schema


def _ref(name: str) -> dict[str, str]:
    return {"$ref": f"#/components/schemas/{name}"}


def _json_response(model: str, description: str) -> dict[str, object]:
    return {"description": description, "content": {"application/json": {"schema": _ref(model)}}}


def _errors(*items: tuple[str, str]) -> dict[str, object]:
    return {status: {"description": description} for status, description in items}


def _path_parameter(name: str, pattern: str, max_length: int = 160) -> dict[str, object]:
    return {
        "name": name, "in": "path", "required": True,
        "schema": {"type": "string", "minLength": 16, "maxLength": max_length, "pattern": pattern},
    }


def _cursor(name: str) -> dict[str, object]:
    return {"name": name, "in": "query", "required": False,
            "schema": {"type": "integer", "minimum": 0}}


def build_openapi_v1() -> dict[str, object]:
    """Return a deterministic route-accurate OpenAPI document; interactive docs stay disabled."""

    models: tuple[Type[BaseModel], ...] = (
        AgentRunRequestV1, AgentRunCapabilityCatalogV1, AgentRunAcceptedV1,
        AgentRunSnapshotV1, AgentRunEventPageV1, AgentRunCancelV1,
        DirectChatTurnCreateV1, DirectChatTurnAcceptedV1, DirectChatTurnSnapshotV1,
        DirectChatTurnCancelV1, DirectChatEventPageV1, DirectChatSSEChunkV1,
        DirectChatSSEErrorFrameV1,
    )
    schemas: dict[str, object] = {}
    for model in models:
        _register_model(model, schemas)

    auth = [{"BearerAuth": []}]
    auth_errors = _errors(("401", "Missing or invalid Gateway bearer token."))
    unavailable = _errors(("503", "The relevant runtime or local dependency is unavailable."))
    turn_id = _path_parameter("turn_id", r"^[A-Fa-f0-9-]{16,128}$", max_length=128)
    run_id = _path_parameter("run_id", r"^[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}$")
    limit = {"name": "limit", "in": "query", "required": False,
             "schema": {"type": "integer", "minimum": 1, "maximum": 500, "default": 100}}
    idem_required = {
        "name": "Idempotency-Key", "in": "header", "required": True,
        "schema": {"type": "string", "minLength": 1, "maxLength": 200},
        "description": "Stable admission key; reuse with a different request returns 409.",
    }
    idem_optional = {**idem_required, "required": False}

    paths = {
        "/v1/contracts/openapi.json": {"get": {
            "operationId": "getGatewayOpenApiV1", "summary": "Get canonical Gateway API contract",
            "security": auth,
            "responses": {"200": {"description": "OpenAPI 3.1 contract document.",
                                  "content": {"application/json": {"schema": {"type": "object"}}}},
                          **auth_errors},
        }},
        "/v1/chat/turns": {"post": {
            "operationId": "createDirectChatTurnV1", "summary": "Admit one durable Direct Chat turn",
            "security": auth, "parameters": [idem_required],
            "requestBody": {"required": True, "content": {"application/json": {"schema": _ref("DirectChatTurnCreateV1")}}},
            "responses": {
                "202": _json_response("DirectChatTurnAcceptedV1", "Durable turn accepted."),
                **_errors(("400", "Invalid request envelope."), ("409", "Idempotency or active-turn conflict."),
                          ("413", "Request exceeds configured body bound."), ("429", "Admission is busy.")),
                **auth_errors, **unavailable,
            },
        }},
        "/v1/chat/turns/{turn_id}": {
            "parameters": [turn_id],
            "get": {
                "operationId": "getDirectChatTurnV1", "summary": "Read durable turn state", "security": auth,
                "responses": {"200": _json_response("DirectChatTurnSnapshotV1", "Current durable turn snapshot."),
                              **_errors(("404", "Turn was not found.")), **auth_errors, **unavailable},
            },
            "delete": {
                "operationId": "cancelDirectChatTurnV1", "summary": "Cancel a durable turn", "security": auth,
                "responses": {"200": _json_response("DirectChatTurnCancelV1", "Cancellation state."),
                              **_errors(("404", "Turn was not found."), ("409", "Turn cannot be cancelled.")),
                              **auth_errors, **unavailable},
            },
        },
        "/v1/chat/turns/{turn_id}/events": {"parameters": [turn_id], "get": {
            "operationId": "listDirectChatTurnEventsV1", "summary": "Replay a bounded durable event page",
            "security": auth, "parameters": [_cursor("after_event_seq"), limit],
            "responses": {"200": _json_response("DirectChatEventPageV1", "Versioned event page and next cursor."),
                          **_errors(("400", "Invalid event cursor."), ("404", "Turn was not found.")),
                          **auth_errors, **unavailable},
        }},
        "/v1/chat/turns/{turn_id}/stream": {"parameters": [turn_id], "get": {
            "operationId": "streamDirectChatTurnV1", "summary": "Stream replayable OpenAI-compatible SSE frames",
            "description": "SSE data frames are one-choice OpenAI-compatible chunks or bounded error frames. The stream ends with data: [DONE]; heartbeat comments carry no data payload. Numeric SSE IDs are durable event-sequence cursors.",
            "security": auth, "parameters": [_cursor("after_event_seq")],
            "responses": {
                "200": {
                    "description": "Versioned Direct Chat SSE stream.",
                    "headers": {"X-aLandi-Stream-Contract": {
                        "description": "SSE contract version.", "schema": {"type": "string", "const": "1.0"},
                    }},
                    "content": {"text/event-stream": {"schema": {"oneOf": [
                        _ref("DirectChatSSEChunkV1"), _ref("DirectChatSSEErrorFrameV1"),
                    ]}}},
                },
                **_errors(("400", "Invalid event cursor."), ("404", "Turn was not found.")),
                **auth_errors, **unavailable,
            },
        }},
        "/v1/agent-runs/profiles": {"get": {
            "operationId": "getAgentRunCapabilityCatalogV1",
            "summary": "Read configured profiles, strategies and installed model allowlist",
            "security": auth,
            "responses": {"200": _json_response("AgentRunCapabilityCatalogV1", "Truthful runtime capability catalogue."),
                          **auth_errors, **unavailable},
        }},
        "/v1/agent-runs": {"post": {
            "operationId": "createAgentRunV1", "summary": "Admit one bounded durable AgentRun",
            "security": auth, "parameters": [idem_optional],
            "requestBody": {"required": True, "content": {"application/json": {"schema": _ref("AgentRunRequestV1")}}},
            "responses": {
                "202": _json_response("AgentRunAcceptedV1", "Durable AgentRun accepted."),
                **_errors(("400", "Invalid AgentRun request."), ("409", "Idempotency conflict."),
                          ("429", "Worker is busy.")), **auth_errors, **unavailable,
            },
        }},
        "/v1/agent-runs/{run_id}": {
            "parameters": [run_id],
            "get": {
                "operationId": "getAgentRunSnapshotV1", "summary": "Read durable AgentRun snapshot",
                "security": auth,
                "responses": {"200": _json_response("AgentRunSnapshotV1", "Durable worker snapshot."),
                              **_errors(("404", "Run was not found.")), **auth_errors, **unavailable},
            },
            "delete": {
                "operationId": "cancelAgentRunV1", "summary": "Cancel an AgentRun", "security": auth,
                "responses": {"200": _json_response("AgentRunCancelV1", "Current run state after cancellation."),
                              **_errors(("404", "Run was not found.")), **auth_errors, **unavailable},
            },
        },
        "/v1/agent-runs/{run_id}/events": {"parameters": [run_id], "get": {
            "operationId": "listAgentRunEventsV1", "summary": "Read a bounded AgentRun event page",
            "description": "Use at most one of after_event_id and after_event_seq. Prefer the sequence cursor; event-ID cursor remains for compatibility.",
            "security": auth,
            "parameters": [_cursor("after_event_id"), _cursor("after_event_seq"), limit],
            "responses": {"200": _json_response("AgentRunEventPageV1", "Versioned durable AgentRun event page."),
                          **_errors(("400", "Ambiguous or invalid event cursor."), ("404", "Run was not found.")),
                          **auth_errors, **unavailable},
        }},
    }
    return {
        "openapi": "3.1.2",
        "info": {
            "title": "aLandi Gateway API", "version": "1.0.0",
            "description": "Versioned authenticated contracts for durable Direct Chat and bounded AgentRun. Agent profiles describe prompt behavior and do not grant tools, filesystem, network or independent process capabilities.",
        },
        "servers": [{"url": "/"}],
        "tags": [
            {"name": "Direct Chat", "description": "Durable, idempotent turns and replayable streams."},
            {"name": "AgentRun", "description": "Bounded durable task execution with explicit capability limits."},
            {"name": "Contracts", "description": "Machine-readable versioned API contracts."},
        ],
        "paths": paths,
        "components": {
            "securitySchemes": {"BearerAuth": {"type": "http", "scheme": "bearer"}},
            "schemas": dict(sorted(schemas.items())),
        },
        "security": auth,
    }


def write_openapi_v1(destination: Path | None = None) -> Path:
    target = destination or Path(__file__).with_name("openapi.v1.json")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(build_openapi_v1(), ensure_ascii=False, indent=2, sort_keys=True) + "\n",
                      encoding="utf-8")
    return target


if __name__ == "__main__":
    print(f"OPENAPI_V1_READY={write_openapi_v1()}")
