"""Versioned request and truthful capability contracts for the existing AgentRun runtime."""

from __future__ import annotations

from enum import StrEnum
from typing import Annotated, Any, Literal

from pydantic import Field, model_validator

from .common import ContractModel
from .direct_chat_v1 import RunStateV1


class AgentRunScopeKindV1(StrEnum):
    CONVERSATION = "conversation"
    PROJECT = "project"
    GLOBAL = "global"


AgentRunProfileIdV1 = Literal["general", "coder", "reviewer", "researcher", "analyst", "test_engineer", "security_auditor", "source_curator"]
AgentRunStrategyIdV1 = Literal["single", "team_review", "coder_review"]
AgentRunModelId = Annotated[str, Field(min_length=1, max_length=180)]
AgentRunIdentifier = Annotated[
    str,
    Field(min_length=1, max_length=160, pattern=r"^[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}$"),
]
AgentRunIdempotencyKey = Annotated[
    str,
    Field(min_length=1, max_length=200, pattern=r"^[A-Za-z0-9][A-Za-z0-9._:/-]{0,199}$"),
]
AgentRunPrompt = Annotated[str, Field(min_length=1, max_length=40_000)]
NoTools = Annotated[list[str], Field(max_length=0)]


class AgentRunRequestV1(ContractModel):
    """The bounded existing AgentRun admission request; it grants no execution powers."""

    schema_version: Literal["1.0"] = "1.0"
    prompt: AgentRunPrompt
    scope_kind: AgentRunScopeKindV1
    scope_id: AgentRunIdentifier
    profile_id: AgentRunProfileIdV1 = "general"
    model_id: AgentRunModelId | None = None
    strategy_id: AgentRunStrategyIdV1 = "single"
    context_packet: dict[str, Any] | None = None
    idempotency_key: AgentRunIdempotencyKey | None = None

    @model_validator(mode="after")
    def bind_global_scope_identity(self) -> "AgentRunRequestV1":
        is_global = self.scope_kind is AgentRunScopeKindV1.GLOBAL
        if is_global != (self.scope_id == "global"):
            raise ValueError("global scope must use scope_id='global'")
        if self.prompt.strip() == "":
            raise ValueError("prompt must contain non-whitespace text")
        return self


class AgentRunProfileV1(ContractModel):
    """One configured prompt profile; profile names do not create permissions."""

    id: AgentRunProfileIdV1
    label: Annotated[str, Field(min_length=1, max_length=80)]
    description: Annotated[str, Field(min_length=1, max_length=180)]
    status: Literal["configured"]
    tools: NoTools = Field(default_factory=list)
    filesystem: Literal[False]
    network: Literal[False]
    independent_process: Literal[False]


class AgentRunStrategyV1(ContractModel):
    """One truthful task topology executed by the single current worker."""

    id: AgentRunStrategyIdV1
    label: Annotated[str, Field(min_length=1, max_length=120)]
    status: Literal["available"]
    task_count: Annotated[int, Field(ge=1, le=3)]
    roles: list[AgentRunProfileIdV1] | None = Field(default=None, min_length=1, max_length=3)
    execution_mode: Literal["single", "fan_out_fan_in", "sequential_review"]
    context_isolation: Literal["per_task"] | None = None
    model_concurrency: Literal[1]
    parallel_inference: Literal[False]
    tools: NoTools = Field(default_factory=list)
    filesystem: Literal[False]
    network: Literal[False]

    @model_validator(mode="after")
    def enforce_known_serial_topology(self) -> "AgentRunStrategyV1":
        expected = {
            "single": (1, "single", None, None),
            "team_review": (3, "fan_out_fan_in", ["researcher", "reviewer", "general"], "per_task"),
            "coder_review": (3, "sequential_review", ["coder", "reviewer", "general"], "per_task"),
        }[self.id]
        actual = (self.task_count, self.execution_mode, self.roles, self.context_isolation)
        if actual != expected:
            raise ValueError("strategy does not match the registered AgentRun topology")
        return self


class AgentRunCapabilityCatalogV1(ContractModel):
    """Runtime-backed catalogue; no catalog entry can grant a tool or host capability."""

    schema_version: Literal["1.0"] = "1.0"
    profiles: list[AgentRunProfileV1] = Field(min_length=1, max_length=8)
    strategies: list[AgentRunStrategyV1] = Field(min_length=1, max_length=3)
    models: list[AgentRunModelId] = Field(default_factory=list, max_length=128)
    worker_concurrency: Literal[1]
    max_pending_runs: Annotated[int, Field(ge=1, le=256)]
    tools_enabled: Literal[False]
    filesystem_enabled: Literal[False]
    network_enabled: Literal[False]

    @model_validator(mode="after")
    def enforce_fixed_catalogue_and_unique_models(self) -> "AgentRunCapabilityCatalogV1":
        expected_profiles = {"general", "coder", "reviewer", "researcher", "analyst", "test_engineer", "security_auditor", "source_curator"}
        expected_strategies = {"single", "team_review", "coder_review"}
        profile_ids = [profile.id for profile in self.profiles]
        strategy_ids = [strategy.id for strategy in self.strategies]
        if set(profile_ids) != expected_profiles or len(profile_ids) != len(expected_profiles):
            raise ValueError("AgentRun profile catalogue must match the fixed profile allowlist")
        if set(strategy_ids) != expected_strategies or len(strategy_ids) != len(expected_strategies):
            raise ValueError("AgentRun strategy catalogue must match the fixed strategy allowlist")
        if len(set(self.models)) != len(self.models):
            raise ValueError("AgentRun model catalogue must not contain duplicates")
        return self


class AgentRunAcceptedV1(ContractModel):
    """Stable admission envelope for the existing durable AgentRun worker."""

    schema_version: Literal["1.0"] = "1.0"
    run: dict[str, Any]
    status_url: Annotated[str, Field(min_length=1, max_length=256)]
    events_url: Annotated[str, Field(min_length=1, max_length=256)]

    @model_validator(mode="after")
    def bind_resource_paths_to_run(self) -> "AgentRunAcceptedV1":
        run_id = self.run.get("run_id")
        if not isinstance(run_id, str):
            raise ValueError("accepted AgentRun must include its run_id")
        if self.status_url != f"/v1/agent-runs/{run_id}" or self.events_url != f"/v1/agent-runs/{run_id}/events":
            raise ValueError("AgentRun response paths must be bound to the accepted run")
        return self


class AgentRunJournalEventV1(ContractModel):
    """Bounded, payload-free event row from the durable AgentRun journal."""

    event_id: Annotated[int, Field(ge=1)]
    run_id: AgentRunIdentifier
    event_seq: Annotated[int, Field(ge=1)]
    task_id: str | None
    event_type: Annotated[str, Field(min_length=1, max_length=64)]
    from_state: Annotated[str, Field(min_length=1, max_length=32)] | None
    to_state: Annotated[str, Field(min_length=1, max_length=32)] | None
    metadata: dict[str, Any]
    occurred_at: Annotated[float, Field(ge=0)]


class AgentRunEventPageV1(ContractModel):
    """Versioned event page supporting both legacy event-ID and monotonic sequence cursors."""

    schema_version: Literal["1.0"] = "1.0"
    run_id: AgentRunIdentifier
    events: Annotated[list[AgentRunJournalEventV1], Field(max_length=500)]
    last_event_seq: Annotated[int, Field(ge=0)]
    next_after_event_seq: Annotated[int, Field(ge=0)]
    next_after_event_id: Annotated[int, Field(ge=0)]
    state: RunStateV1

    @model_validator(mode="after")
    def bind_events_and_cursors(self) -> "AgentRunEventPageV1":
        previous = 0
        for event in self.events:
            if event.run_id != self.run_id:
                raise ValueError("AgentRun event belongs to another run")
            if event.event_seq <= previous or event.event_seq > self.last_event_seq:
                raise ValueError("AgentRun event sequence is outside the page snapshot")
            previous = event.event_seq
        if self.events and (
            self.next_after_event_seq != self.events[-1].event_seq
            or self.next_after_event_id != self.events[-1].event_id
        ):
            raise ValueError("AgentRun event cursors must identify the final returned event")
        return self


class AgentRunSnapshotV1(ContractModel):
    """Versioned durable worker snapshot; opaque run/task records retain their established shape."""

    schema_version: Literal["1.0"] = "1.0"
    run: dict[str, Any]
    tasks: list[dict[str, Any]]
    events: list[AgentRunJournalEventV1]
    last_event_seq: Annotated[int, Field(ge=0)]
    output: str | None
    output_metadata: dict[str, Any] | None
    output_available: bool
    output_expired: bool
    queue_depth: Annotated[int, Field(ge=0)]
    active_runs: Annotated[int, Field(ge=0)]
    retention_seconds: Annotated[int, Field(ge=0)]

    @model_validator(mode="after")
    def bind_snapshot_events_to_run(self) -> "AgentRunSnapshotV1":
        run_id = self.run.get("run_id")
        if not isinstance(run_id, str):
            raise ValueError("AgentRun snapshot must include its run_id")
        previous = 0
        for event in self.events:
            if event.run_id != run_id or event.event_seq <= previous or event.event_seq > self.last_event_seq:
                raise ValueError("AgentRun snapshot event is outside its run sequence")
            previous = event.event_seq
        return self


class AgentRunCancelV1(ContractModel):
    """Versioned cancellation response for the existing AgentRun worker."""

    schema_version: Literal["1.0"] = "1.0"
    run: dict[str, Any]

    @model_validator(mode="after")
    def require_run_identity(self) -> "AgentRunCancelV1":
        if not isinstance(self.run.get("run_id"), str):
            raise ValueError("AgentRun cancellation response must include its run_id")
        return self
