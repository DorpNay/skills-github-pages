"""Versioned durable Direct Chat turn request and lifecycle response contracts."""

from __future__ import annotations

from typing import Annotated, Any, Literal

from pydantic import Field, model_validator

from .common import ContractModel


TurnIdentifierV1 = Annotated[
    str,
    Field(min_length=16, max_length=128, pattern=r"^[A-Fa-f0-9-]{16,128}$"),
]
ChatIdentifierV1 = Annotated[
    str,
    Field(min_length=1, max_length=160, pattern=r"^[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}$"),
]
RunStateV1 = Literal[
    "queued",
    "running",
    "waiting_approval",
    "verifying",
    "succeeded",
    "failed",
    "cancelled",
    "budget_exhausted",
    "needs_human",
]


class DirectChatTurnCreateV1(ContractModel):
    """Exact durable-turn envelope; Idempotency-Key remains an HTTP header."""

    schema_version: Literal["1.0"] = "1.0"
    chat_id: ChatIdentifierV1
    turn_id: TurnIdentifierV1
    request: dict[str, Any]

    @model_validator(mode="after")
    def require_chat_request_object(self) -> "DirectChatTurnCreateV1":
        if not self.request:
            raise ValueError("request must be a non-empty OpenAI-compatible object")
        return self


class DirectChatTurnAcceptedV1(ContractModel):
    """Stable accepted-turn response with same-origin relative resource paths."""

    schema_version: Literal["1.0"] = "1.0"
    turn_id: TurnIdentifierV1
    chat_id: ChatIdentifierV1
    state: RunStateV1
    last_event_seq: Annotated[int, Field(ge=0)]
    status_url: Annotated[str, Field(min_length=1, max_length=256)]
    events_url: Annotated[str, Field(min_length=1, max_length=256)]
    stream_url: Annotated[str, Field(min_length=1, max_length=256)]

    @model_validator(mode="after")
    def bind_resource_paths_to_turn(self) -> "DirectChatTurnAcceptedV1":
        root = f"/v1/chat/turns/{self.turn_id}"
        if (
            self.status_url != root
            or self.events_url != f"{root}/events"
            or self.stream_url != f"{root}/stream"
        ):
            raise ValueError("Direct Chat response paths must be bound to the accepted turn")
        return self


class DirectChatTurnSnapshotV1(ContractModel):
    """Current durable-turn snapshot; updated_at is a UTC Unix timestamp in seconds."""

    schema_version: Literal["1.0"] = "1.0"
    turn_id: TurnIdentifierV1
    chat_id: ChatIdentifierV1
    state: RunStateV1
    last_event_seq: Annotated[int, Field(ge=0)]
    updated_at: Annotated[float, Field(ge=0)]


class DirectChatTurnCancelV1(ContractModel):
    """Deterministic cancellation response for an accepted turn."""

    schema_version: Literal["1.0"] = "1.0"
    turn_id: TurnIdentifierV1
    state: Literal["cancelled"]
