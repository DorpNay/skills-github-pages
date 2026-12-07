"""Versioned model-neutral record envelope for local aLandi data exchange.

This is a serialization/merge contract, not a sync transport or encryption layer.
Payloads are opaque JSON owned by their record type; model/provider identity is never
required to identify, version, or merge a record.
"""
from __future__ import annotations

import hashlib
import hmac
import json
import re
from datetime import datetime
from typing import Any

SCHEMA_VERSION = 1
RECORD_TYPES = frozenset({"conversation", "project", "memory", "source", "artifact"})
SCOPE_TYPES = frozenset({"personal", "project", "conversation", "device", "workspace"})
_ID = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$")
_SHA256 = re.compile(r"^[a-f0-9]{64}$")
_RECORD_KEYS = frozenset({
    "record_type", "record_id", "scope_type", "scope_id", "revision",
    "base_revision", "updated_at", "tombstone", "payload", "payload_sha256",
})
_BUNDLE_KEYS = frozenset({"schema_version", "bundle_id", "created_at", "records", "bundle_sha256"})
DEFAULT_MAX_RECORD_BYTES = 2 * 1024 * 1024
DEFAULT_MAX_BUNDLE_BYTES = 32 * 1024 * 1024
DEFAULT_MAX_RECORDS = 10_000


class PortableContractError(ValueError):
    """Invalid, unsupported, or unsafe portable data."""


def canonical_json(value: Any) -> str:
    try:
        return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False)
    except (TypeError, ValueError) as exc:
        raise PortableContractError("Value is not canonical JSON data") from exc


def _sha256(value: Any) -> str:
    return hashlib.sha256(canonical_json(value).encode("utf-8")).hexdigest()


def _check_id(value: object, field: str) -> str:
    if not isinstance(value, str) or not _ID.fullmatch(value):
        raise PortableContractError(f"Invalid {field}")
    return value


def _check_timestamp(value: object, field: str) -> str:
    if not isinstance(value, str) or not value.endswith("Z"):
        raise PortableContractError(f"{field} must be an ISO-8601 UTC timestamp ending in Z")
    try:
        parsed = datetime.fromisoformat(value[:-1] + "+00:00")
    except ValueError as exc:
        raise PortableContractError(f"Invalid {field}") from exc
    if parsed.utcoffset() is None or parsed.utcoffset().total_seconds() != 0:
        raise PortableContractError(f"{field} must be UTC")
    return value


def seal_record(record: dict[str, Any], *, max_record_bytes: int = DEFAULT_MAX_RECORD_BYTES) -> dict[str, Any]:
    """Validate and attach a payload digest to one stable, revisioned record."""
    if not isinstance(record, dict) or set(record) - _RECORD_KEYS:
        raise PortableContractError("Invalid portable record shape")
    required = _RECORD_KEYS - {"payload_sha256"}
    if not required.issubset(record):
        raise PortableContractError("Portable record is missing required fields")
    record_type = record["record_type"]
    if not isinstance(record_type, str) or record_type not in RECORD_TYPES:
        raise PortableContractError("Unsupported portable record type")
    record_id = _check_id(record["record_id"], "record_id")
    scope_type = record["scope_type"]
    if not isinstance(scope_type, str) or scope_type not in SCOPE_TYPES:
        raise PortableContractError("Unsupported scope type")
    scope_id = _check_id(record["scope_id"], "scope_id")
    revision, base_revision = record["revision"], record["base_revision"]
    if (type(revision) is not int or type(base_revision) is not int
            or revision < 1 or base_revision < 0 or revision != base_revision + 1):
        raise PortableContractError("Record revision must advance exactly one base revision")
    updated_at = _check_timestamp(record["updated_at"], "updated_at")
    tombstone = record["tombstone"]
    payload = record["payload"]
    if type(tombstone) is not bool or not isinstance(payload, dict):
        raise PortableContractError("Record tombstone and payload have invalid types")
    if tombstone and payload:
        raise PortableContractError("Tombstone payload must be empty")
    payload_bytes = canonical_json(payload).encode("utf-8")
    if len(payload_bytes) > max_record_bytes:
        raise PortableContractError("Record payload exceeds configured byte limit")
    digest = hashlib.sha256(payload_bytes).hexdigest()
    supplied = record.get("payload_sha256")
    if supplied is not None and (not isinstance(supplied, str) or not hmac.compare_digest(supplied, digest)):
        raise PortableContractError("Portable record payload digest mismatch")
    return {
        "record_type": record_type,
        "record_id": record_id,
        "scope_type": scope_type,
        "scope_id": scope_id,
        "revision": revision,
        "base_revision": base_revision,
        "updated_at": updated_at,
        "tombstone": tombstone,
        "payload": json.loads(canonical_json(payload)),
        "payload_sha256": digest,
    }


def _bundle_body(bundle: dict[str, Any]) -> dict[str, Any]:
    return {key: bundle[key] for key in ("schema_version", "bundle_id", "created_at", "records")}


def seal_bundle(
    *, bundle_id: str, created_at: str, records: list[dict[str, Any]],
    max_record_bytes: int = DEFAULT_MAX_RECORD_BYTES,
    max_bundle_bytes: int = DEFAULT_MAX_BUNDLE_BYTES,
    max_records: int = DEFAULT_MAX_RECORDS,
) -> dict[str, Any]:
    """Create a canonical bundle with sorted records and a tamper-evident digest."""
    _check_id(bundle_id, "bundle_id")
    _check_timestamp(created_at, "created_at")
    if not isinstance(records, list) or len(records) > max_records:
        raise PortableContractError("Bundle record count exceeds configured limit")
    sealed = [seal_record(record, max_record_bytes=max_record_bytes) for record in records]
    sealed.sort(key=lambda item: (item["record_type"], item["record_id"]))
    identities = [(item["record_type"], item["record_id"]) for item in sealed]
    if len(identities) != len(set(identities)):
        raise PortableContractError("Bundle contains duplicate record identities")
    body = {"schema_version": SCHEMA_VERSION, "bundle_id": bundle_id, "created_at": created_at, "records": sealed}
    digest = _sha256(body)
    bundle = {**body, "bundle_sha256": digest}
    if len(canonical_json(bundle).encode("utf-8")) > max_bundle_bytes:
        raise PortableContractError("Bundle exceeds configured byte limit")
    return bundle


def validate_bundle(
    bundle: object, *, max_record_bytes: int = DEFAULT_MAX_RECORD_BYTES,
    max_bundle_bytes: int = DEFAULT_MAX_BUNDLE_BYTES, max_records: int = DEFAULT_MAX_RECORDS,
) -> dict[str, Any]:
    """Validate a sealed bundle without silently migrating or dropping unknown fields."""
    if not isinstance(bundle, dict) or set(bundle) != _BUNDLE_KEYS:
        raise PortableContractError("Invalid portable bundle shape")
    if type(bundle["schema_version"]) is not int or bundle["schema_version"] != SCHEMA_VERSION:
        raise PortableContractError("Unsupported portable bundle schema version")
    _check_id(bundle["bundle_id"], "bundle_id")
    _check_timestamp(bundle["created_at"], "created_at")
    records = bundle["records"]
    if not isinstance(records, list) or len(records) > max_records:
        raise PortableContractError("Bundle record count exceeds configured limit")
    sealed = [seal_record(record, max_record_bytes=max_record_bytes) for record in records]
    identities = [(item["record_type"], item["record_id"]) for item in sealed]
    if identities != sorted(identities) or len(identities) != len(set(identities)):
        raise PortableContractError("Bundle records must be unique and canonically sorted")
    body = {"schema_version": SCHEMA_VERSION, "bundle_id": bundle["bundle_id"],
            "created_at": bundle["created_at"], "records": sealed}
    expected = _sha256(body)
    supplied = bundle["bundle_sha256"]
    if not isinstance(supplied, str) or not _SHA256.fullmatch(supplied) or not hmac.compare_digest(supplied, expected):
        raise PortableContractError("Portable bundle digest mismatch")
    result = {**body, "bundle_sha256": expected}
    if len(canonical_json(result).encode("utf-8")) > max_bundle_bytes:
        raise PortableContractError("Bundle exceeds configured byte limit")
    return result


def merge_records(
    current_records: list[dict[str, Any]], incoming_records: list[dict[str, Any]],
) -> tuple[list[dict[str, Any]], list[dict[str, str]]]:
    """Merge records by stable identity; divergent branches are reported, never guessed.

    A higher revision is accepted only when its base_revision equals the current revision.
    Equal identical revisions are idempotent; stale revisions are ignored. Tombstones are
    permanent for an identity and cannot be resurrected by a later live record.
    """
    def seal_unique(records: list[dict[str, Any]], field: str) -> dict[tuple[str, str], dict[str, Any]]:
        if not isinstance(records, list) or len(records) > DEFAULT_MAX_RECORDS:
            raise PortableContractError(f"{field} count exceeds configured limit")
        sealed: dict[tuple[str, str], dict[str, Any]] = {}
        for raw in records:
            item = seal_record(raw)
            key = (item["record_type"], item["record_id"])
            if key in sealed:
                raise PortableContractError(f"{field} contains duplicate record identities")
            sealed[key] = item
        return sealed

    current = seal_unique(current_records, "Current record")
    incoming_records_by_id = seal_unique(incoming_records, "Incoming record")
    conflicts: list[dict[str, str]] = []
    for key, incoming in incoming_records_by_id.items():
        existing = current.get(key)
        if existing is None:
            current[key] = incoming
            continue
        reason = ""
        if (existing["scope_type"], existing["scope_id"]) != (incoming["scope_type"], incoming["scope_id"]):
            reason = "scope_mismatch"
        elif existing["revision"] == incoming["revision"]:
            if (existing["payload_sha256"], existing["tombstone"], existing["updated_at"]) != (incoming["payload_sha256"], incoming["tombstone"], incoming["updated_at"]):
                reason = "divergent_same_revision"
        elif incoming["revision"] < existing["revision"]:
            continue
        elif existing["tombstone"] and not incoming["tombstone"]:
            reason = "tombstone_resurrection"
        elif incoming["base_revision"] != existing["revision"]:
            reason = "non_fast_forward"
        else:
            current[key] = incoming
        if reason:
            conflicts.append({
                "record_type": key[0], "record_id": key[1], "reason": reason,
                "current_sha256": existing["payload_sha256"],
                "incoming_sha256": incoming["payload_sha256"],
            })
    records = sorted(current.values(), key=lambda item: (item["record_type"], item["record_id"]))
    conflicts.sort(key=lambda item: (item["record_type"], item["record_id"], item["reason"]))
    return records, conflicts


def merge_bundles(
    current_bundle: object, incoming_bundle: object, *, bundle_id: str, created_at: str,
) -> tuple[dict[str, Any], list[dict[str, str]]]:
    """Validate both inputs and return a new sealed merged snapshot plus explicit conflicts."""
    current = validate_bundle(current_bundle)
    incoming = validate_bundle(incoming_bundle)
    records, conflicts = merge_records(current["records"], incoming["records"])
    return seal_bundle(bundle_id=bundle_id, created_at=created_at, records=records), conflicts
