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


class DirectChatContextSourceV1(ContractModel):
    """Content-free source provenance; digests never grant access to the source."""

    id: Annotated[str, Field(min_length=1, max_length=180, pattern=r"^[A-Za-z0-9][A-Za-z0-9._:/-]{0,179}$")]
    kind: Literal[
        "workflow_prompt", "system_context", "project_instruction", "project_document",
        "attachment_text", "project_context", "source_excerpt", "chat_excerpt", "memory_fact",
        "history_compaction", "user_message", "assistant_message", "tool_result",
        "image_attachment",
    ]
    scope: Annotated[str, Field(
        min_length=1, max_length=180,
        pattern=r"^(?:request|current_task|personal_local_only|shared_opt_in|global|chat:[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}|project:[A-Za-z0-9][A-Za-z0-9._:/-]{0,159})$",
    )]
    inclusionReason: Annotated[str, Field(min_length=1, max_length=120, pattern=r"^[A-Za-z][A-Za-z0-9_]{0,119}$")]
    digest: Annotated[str, Field(min_length=64, max_length=64, pattern=r"^[A-Fa-f0-9]{64}$")]
    characters: Annotated[int, Field(ge=0, le=5_000_000)]
    offsetStart: Annotated[int, Field(ge=0, le=5_000_000)] = 0
    offsetEnd: Annotated[int, Field(ge=0, le=5_000_000)] = 0
    truncated: bool = False
    messageCount: Annotated[int, Field(ge=0, le=100_000)] | None = None
    bytesEstimate: Annotated[int, Field(ge=0, le=50_000_000)] | None = None

    @model_validator(mode="after")
    def require_ordered_offsets(self) -> "DirectChatContextSourceV1":
        if self.offsetEnd < self.offsetStart:
            raise ValueError("context source end offset must not precede its start offset")
        return self


class DirectChatContextManifestV1(ContractModel):
    """Versioned, bounded, content-free manifest for the exact Direct Chat request."""

    version: Literal[1]
    createdAt: Annotated[int, Field(ge=0, le=9_000_000_000_000_000)]
    chatId: ChatIdentifierV1
    provider: Literal["alandi"]
    model: Annotated[str, Field(min_length=1, max_length=160)]
    contextWindowTokens: Annotated[int, Field(ge=1, le=2_000_000)]
    outputReserveTokens: Annotated[int, Field(ge=0, le=2_000_000)]
    estimatedInputTokens: Annotated[int, Field(ge=0, le=2_000_000)]
    inputBudgetTokens: Annotated[int, Field(ge=0, le=2_000_000)]
    usagePercent: Annotated[float, Field(ge=0, le=1_000)]
    textCharacters: Annotated[int, Field(ge=0, le=5_000_000)]
    attachmentCount: Annotated[int, Field(ge=0, le=8)]
    historyExcludedMessages: Annotated[int, Field(ge=0, le=100_000)]
    historyExcludedTurns: Annotated[int, Field(ge=0, le=100_000)]
    historyExcludedCharacters: Annotated[int, Field(ge=0, le=5_000_000)]
    contextBudgetExceededChars: Annotated[int, Field(ge=0, le=5_000_000)]
    estimateMethod: Literal["characters/1.25; provider tokenizer unavailable"]
    sources: list[DirectChatContextSourceV1] = Field(max_length=64)

    @model_validator(mode="after")
    def require_coherent_token_budget(self) -> "DirectChatContextManifestV1":
        if self.outputReserveTokens > self.contextWindowTokens:
            raise ValueError("context output reserve must not exceed the model context window")
        available_input = self.contextWindowTokens - self.outputReserveTokens
        if self.inputBudgetTokens > available_input:
            raise ValueError("context input budget plus output reserve must fit the model context window")
        return self

    @model_validator(mode="after")
    def require_unique_text_only_sources(self) -> "DirectChatContextManifestV1":
        ids = [source.id for source in self.sources]
        if len(ids) != len(set(ids)):
            raise ValueError("context manifest source IDs must be unique")
        if self.attachmentCount != 0 or any(source.kind == "image_attachment" for source in self.sources):
            raise ValueError("durable Direct Chat context manifests are text-only")
        return self


class DirectChatTurnCreateV1(ContractModel):
    """Exact durable-turn envelope; Idempotency-Key remains an HTTP header."""

    schema_version: Literal["1.0"] = "1.0"
    chat_id: ChatIdentifierV1
    turn_id: TurnIdentifierV1
    request: dict[str, Any]
    context_manifest: DirectChatContextManifestV1 | None = None

    @model_validator(mode="after")
    def require_chat_request_object(self) -> "DirectChatTurnCreateV1":
        if not self.request:
            raise ValueError("request must be a non-empty OpenAI-compatible object")
        if self.context_manifest is not None:
            manifest = self.context_manifest
            if manifest.chatId != self.chat_id:
                raise ValueError("context manifest must be bound to the accepted chat")
            if manifest.model != self.request.get("model"):
                raise ValueError("context manifest model must match the request model")
            if any(
                source.scope.startswith("chat:") and source.scope != f"chat:{self.chat_id}"
                for source in manifest.sources
            ):
                raise ValueError("chat-scoped context sources must belong to the accepted chat")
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
