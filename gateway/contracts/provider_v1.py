"""Versioned provider identity, capability and usage contracts."""

from __future__ import annotations

from datetime import timezone
from enum import StrEnum
from typing import Annotated, Literal

from pydantic import AwareDatetime, Field, field_validator

from .common import ContractModel


ProviderId = Annotated[str, Field(min_length=1, max_length=64, pattern=r"^[a-z0-9][a-z0-9._-]*$")]
ModelId = Annotated[str, Field(min_length=1, max_length=256)]
ApiFamily = Annotated[str, Field(min_length=1, max_length=64, pattern=r"^[a-z0-9][a-z0-9._-]*$")]
EndpointIdentity = Annotated[str, Field(min_length=1, max_length=128, pattern=r"^[A-Za-z0-9][A-Za-z0-9._-]*$")]


class ModelRouteV1(ContractModel):
    """Non-secret identity of one exact provider/model/API-family route."""

    schema_version: Literal["1.0"] = "1.0"
    provider_id: ProviderId
    model_id: ModelId
    api_family: ApiFamily
    endpoint_identity: EndpointIdentity | None = None


class CapabilityStateV1(StrEnum):
    NATIVE = "native"
    COMPATIBLE = "compatible"
    PARTIAL = "partial"
    UNSUPPORTED = "unsupported"
    UNKNOWN = "unknown"


class CapabilityEvidenceV1(StrEnum):
    OFFICIAL_DOCS = "official_docs"
    FIXTURE = "fixture"
    LIVE_PROBE = "live_probe"


class UsageProvenanceV1(StrEnum):
    PROVIDER_REPORTED = "provider_reported"
    GATEWAY_MEASURED = "gateway_measured"
    UNKNOWN = "unknown"


CapabilityFeature = Annotated[str, Field(min_length=1, max_length=64, pattern=r"^[a-z0-9][a-z0-9._-]*$")]
EvidenceSource = Annotated[str, Field(min_length=1, max_length=512)]
EvidenceVersion = Annotated[str, Field(min_length=1, max_length=128)]


class ModelCapabilityV1(ContractModel):
    """Capability belongs to an exact provider/model/API-family tuple."""

    schema_version: Literal["1.0"] = "1.0"
    route: ModelRouteV1
    feature: CapabilityFeature
    state: CapabilityStateV1
    evidence_type: CapabilityEvidenceV1
    evidence_source: EvidenceSource
    evidence_version: EvidenceVersion
    verified_at: AwareDatetime | None = None

    @field_validator("verified_at")
    @classmethod
    def require_utc_timestamp(cls, value: AwareDatetime | None) -> AwareDatetime | None:
        if value is not None and value.utcoffset() != timezone.utc.utcoffset(value):
            raise ValueError("verified_at must be UTC")
        return value


TokenCount = Annotated[int, Field(ge=0, le=2**53 - 1)]
DurationMs = Annotated[float, Field(ge=0, le=86_400_000)]


class UsageReportV1(ContractModel):
    """Nullable usage values with explicit provenance; unknown is not zero."""

    schema_version: Literal["1.0"] = "1.0"
    route: ModelRouteV1
    input_tokens: TokenCount | None = None
    output_tokens: TokenCount | None = None
    cached_tokens: TokenCount | None = None
    reasoning_tokens: TokenCount | None = None
    time_to_first_token_ms: DurationMs | None = None
    total_duration_ms: DurationMs | None = None
    provenance: UsageProvenanceV1
