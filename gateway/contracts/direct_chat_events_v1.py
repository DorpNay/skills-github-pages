"""Versioned durable Direct Chat journal page and public SSE frame contracts.

The journal is append-only and may contain event kinds written by older or newer
Gateway builds. Known v1 events are strongly typed; unknown historical event kinds
remain readable through an explicit compatibility variant.
"""

from __future__ import annotations

from typing import Annotated, Literal, Union

from pydantic import Field, field_validator, model_validator

from .common import ContractModel
from .direct_chat_v1 import RunStateV1, TurnIdentifierV1


EventIdV1 = Annotated[int, Field(ge=1)]
EventSequenceV1 = Annotated[int, Field(ge=1)]
EventTimestampV1 = Annotated[float, Field(ge=0)]
EventCodeV1 = Annotated[str, Field(min_length=1, max_length=128)]


class EmptyJournalMetadataV1(ContractModel):
    """Known lifecycle events whose current writer emits no metadata."""


class AssistantDeltaMetadataV1(ContractModel):
    output_chars: Annotated[int, Field(ge=1)]
    output_bytes: Annotated[int, Field(ge=1)]
    chunk_index: Annotated[int, Field(ge=1)]


class CompletionJournalMetadataV1(ContractModel):
    model_id: Annotated[str, Field(min_length=1, max_length=128)]
    output_chars: Annotated[int, Field(ge=1)]
    output_bytes: Annotated[int, Field(ge=1)]
    chunk_index: Annotated[int, Field(ge=1)]


class FailureJournalMetadataV1(ContractModel):
    error_code: EventCodeV1
    status_code: int | None = Field(default=None, ge=100, le=599)


class JournalEventBaseV1(ContractModel):
    event_id: EventIdV1
    run_id: TurnIdentifierV1
    event_seq: EventSequenceV1
    task_id: str | None
    from_state: RunStateV1 | None
    to_state: RunStateV1 | None
    occurred_at: EventTimestampV1


class RunCreatedJournalEventV1(JournalEventBaseV1):
    event_type: Literal["run_created"]
    metadata: EmptyJournalMetadataV1


class RunStartedJournalEventV1(JournalEventBaseV1):
    event_type: Literal["run_started"]
    metadata: EmptyJournalMetadataV1


class AssistantDeltaJournalEventV1(JournalEventBaseV1):
    event_type: Literal["assistant_delta"]
    metadata: AssistantDeltaMetadataV1


class RunVerifyingJournalEventV1(JournalEventBaseV1):
    event_type: Literal["run_verifying"]
    metadata: CompletionJournalMetadataV1


class RunSucceededJournalEventV1(JournalEventBaseV1):
    event_type: Literal["run_succeeded"]
    metadata: CompletionJournalMetadataV1


class TurnFailedJournalEventV1(JournalEventBaseV1):
    event_type: Literal["turn_failed"]
    metadata: FailureJournalMetadataV1


class TurnInterruptedJournalEventV1(JournalEventBaseV1):
    event_type: Literal["turn_interrupted"]
    metadata: FailureJournalMetadataV1


class RunCancelledJournalEventV1(JournalEventBaseV1):
    event_type: Literal["run_cancelled"]
    metadata: EmptyJournalMetadataV1


class LegacyUnknownJournalEventV1(JournalEventBaseV1):
    """Opaque read-only compatibility for event kinds unknown to this Gateway build."""

    event_type: Annotated[str, Field(min_length=1, max_length=64, pattern=r"^[A-Za-z0-9][A-Za-z0-9._:-]{0,63}$")]
    metadata: dict[str, object]


KNOWN_DIRECT_CHAT_JOURNAL_EVENT_MODELS_V1 = {
    "run_created": RunCreatedJournalEventV1,
    "run_started": RunStartedJournalEventV1,
    "assistant_delta": AssistantDeltaJournalEventV1,
    "run_verifying": RunVerifyingJournalEventV1,
    "run_succeeded": RunSucceededJournalEventV1,
    "turn_failed": TurnFailedJournalEventV1,
    "turn_interrupted": TurnInterruptedJournalEventV1,
    "run_cancelled": RunCancelledJournalEventV1,
}


DirectChatJournalEventV1 = Union[
    RunCreatedJournalEventV1,
    RunStartedJournalEventV1,
    AssistantDeltaJournalEventV1,
    RunVerifyingJournalEventV1,
    RunSucceededJournalEventV1,
    TurnFailedJournalEventV1,
    TurnInterruptedJournalEventV1,
    RunCancelledJournalEventV1,
    LegacyUnknownJournalEventV1,
]


class DirectChatEventPageV1(ContractModel):
    """Bounded page of append-only journal records for one durable turn."""

    schema_version: Literal["1.0"] = "1.0"
    turn_id: TurnIdentifierV1
    state: RunStateV1
    events: Annotated[list[DirectChatJournalEventV1], Field(max_length=500)]
    last_event_seq: Annotated[int, Field(ge=0)]
    next_after_event_seq: Annotated[int, Field(ge=0)]

    @field_validator("events", mode="before")
    @classmethod
    def validate_known_event_shapes(cls, value):
        if not isinstance(value, list):
            return value
        for item in value:
            if isinstance(item, dict):
                model = KNOWN_DIRECT_CHAT_JOURNAL_EVENT_MODELS_V1.get(item.get("event_type"))
                if model is not None:
                    model.model_validate(item)
        return value

    @model_validator(mode="after")
    def bind_events_to_turn_and_cursor(self) -> "DirectChatEventPageV1":
        previous = 0
        for event in self.events:
            if event.run_id != self.turn_id:
                raise ValueError("journal event belongs to another turn")
            if event.event_seq <= previous:
                raise ValueError("journal event sequences must be strictly increasing")
            if event.event_seq > self.last_event_seq:
                raise ValueError("journal event sequence exceeds the turn snapshot")
            previous = event.event_seq
        if self.events and self.next_after_event_seq != self.events[-1].event_seq:
            raise ValueError("next event cursor must equal the final event sequence")
        return self


class DirectChatSSEDeltaV1(ContractModel):
    content: Annotated[str, Field(min_length=1)] | None = None


class DirectChatSSEChoiceV1(ContractModel):
    index: Literal[0]
    delta: DirectChatSSEDeltaV1
    finish_reason: Literal["stop"] | None


class DirectChatSSEChunkV1(ContractModel):
    """OpenAI-compatible chunk data carried inside a versioned Direct Chat SSE stream."""

    id: TurnIdentifierV1
    model: str | None = None
    choices: Annotated[list[DirectChatSSEChoiceV1], Field(min_length=1, max_length=1)]


class DirectChatSSEErrorV1(ContractModel):
    message: Annotated[str, Field(min_length=1, max_length=256)]
    code: EventCodeV1 | None = None
    type: Annotated[str, Field(min_length=1, max_length=64)]
    terminal: bool


class DirectChatSSEErrorFrameV1(ContractModel):
    error: DirectChatSSEErrorV1


class DirectChatSSEFrameV1(ContractModel):
    """Exactly one public OpenAI-compatible chunk or bounded stream error."""

    id: TurnIdentifierV1 | None = None
    model: str | None = None
    choices: Annotated[list[DirectChatSSEChoiceV1], Field(min_length=1, max_length=1)] | None = None
    error: DirectChatSSEErrorV1 | None = None

    @model_validator(mode="after")
    def require_one_frame_variant(self) -> "DirectChatSSEFrameV1":
        is_error = self.error is not None
        is_chunk = self.id is not None and self.choices is not None
        if is_error == is_chunk:
            raise ValueError("SSE frame must contain exactly one chunk or error variant")
        if is_error and (self.model is not None or self.choices is not None or self.id is not None):
            raise ValueError("SSE error frame cannot include chunk fields")
        return self
