"""Strict shared primitives for versioned Gateway contracts."""

from __future__ import annotations

from enum import StrEnum
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field


class ContractModel(BaseModel):
    """Base for aLandi-owned wire contracts; provider passthrough is separate."""

    model_config = ConfigDict(extra="forbid", strict=True)


class DataScopeV1(StrEnum):
    """Existing context visibility scopes; this enum grants no access by itself."""

    CHAT = "chat"
    PROJECT = "project"
    GLOBAL = "global"


class GatewayErrorCode(StrEnum):
    AUTH_INVALID = "auth_invalid"
    PERMISSION_DENIED = "permission_denied"
    QUOTA_EXCEEDED = "quota_exceeded"
    RATE_LIMITED = "rate_limited"
    MODEL_UNAVAILABLE = "model_unavailable"
    PROVIDER_UNAVAILABLE = "provider_unavailable"
    NETWORK_ERROR = "network_error"
    TIMEOUT = "timeout"
    CONTEXT_TOO_LARGE = "context_too_large"
    UNSUPPORTED_CAPABILITY = "unsupported_capability"
    INVALID_REQUEST = "invalid_request"
    STREAM_INCOMPLETE = "stream_incomplete"
    CANCELLED = "cancelled"
    UPSTREAM_REJECTED = "upstream_rejected"
    INTERNAL_ERROR = "internal_error"


SafeMessage = Annotated[str, Field(min_length=1, max_length=512)]
OpaqueRequestId = Annotated[str, Field(min_length=1, max_length=128)]


class GatewayErrorV1(ContractModel):
    """Safe, stable error envelope; never carries raw input or provider secrets."""

    schema_version: Literal["1.0"] = "1.0"
    code: GatewayErrorCode
    message: SafeMessage
    retryable: bool
    provider_status: int | None = Field(default=None, ge=100, le=599)
    request_id: OpaqueRequestId | None = None
