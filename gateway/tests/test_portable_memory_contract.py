"""Portable model-neutral bundle contract and deterministic conflict handling."""
import copy

import pytest

from gateway.memory.portable_contract import (
    PortableContractError,
    merge_bundles,
    merge_records,
    seal_bundle,
    seal_record,
    validate_bundle,
)

STAMP = "2026-11-30T12:00:00Z"


def record(**overrides):
    value = {
        "record_type": "memory",
        "record_id": "mem-001",
        "scope_type": "personal",
        "scope_id": "owner",
        "revision": 1,
        "base_revision": 0,
        "updated_at": STAMP,
        "tombstone": False,
        "payload": {"facts": [{"id": "fact-1", "text": "Use local storage"}]},
    }
    value.update(overrides)
    return value


def bundle(*records):
    return seal_bundle(bundle_id="bundle-001", created_at=STAMP, records=list(records))


def test_model_neutral_bundle_round_trips_and_has_stable_digest():
    source = bundle(record(), record(record_type="project", record_id="project-1", scope_type="project",
                                    scope_id="project-1", payload={"name": "Offline project"}))
    restored = validate_bundle(copy.deepcopy(source))
    assert restored == source
    assert bundle(*source["records"])["bundle_sha256"] == source["bundle_sha256"]
    assert [item["record_type"] for item in restored["records"]] == ["memory", "project"]


def test_bundle_rejects_tampered_payload_and_unknown_schema():
    source = bundle(record())
    tampered = copy.deepcopy(source)
    tampered["records"][0]["payload"]["facts"][0]["text"] = "exfiltrate"
    with pytest.raises(PortableContractError, match="payload digest"):
        validate_bundle(tampered)
    unsupported = copy.deepcopy(source)
    unsupported["schema_version"] = 2
    with pytest.raises(PortableContractError, match="schema version"):
        validate_bundle(unsupported)


def test_bundle_rejects_duplicate_ids_and_oversized_payloads():
    with pytest.raises(PortableContractError, match="duplicate"):
        bundle(record(), record(payload={"facts": []}))
    with pytest.raises(PortableContractError, match="byte limit"):
        seal_record(record(payload={"large": "x" * 128}), max_record_bytes=32)


def test_bundle_rejects_invalid_revision_timestamp_and_tombstone_payload():
    with pytest.raises(PortableContractError, match="record shape"):
        seal_record({**record(), "unexpected": True})
    with pytest.raises(PortableContractError, match="record type"):
        seal_record(record(record_type=[]))
    with pytest.raises(PortableContractError, match="scope type"):
        seal_record(record(scope_type=[]))
    with pytest.raises(PortableContractError, match="revision"):
        seal_record(record(revision=3, base_revision=0))
    with pytest.raises(PortableContractError, match="UTC timestamp"):
        seal_record(record(updated_at="2026-11-30T12:00:00+02:00"))
    with pytest.raises(PortableContractError, match="Tombstone"):
        seal_record(record(tombstone=True))


def test_merge_is_idempotent_and_accepts_only_a_direct_revision_successor():
    first = seal_record(record())
    same = seal_record(record())
    records, conflicts = merge_records([first], [same])
    assert records == [first]
    assert conflicts == []

    next_record = seal_record(record(revision=2, base_revision=1, updated_at="2026-11-30T12:01:00Z",
                                     payload={"facts": [{"id": "fact-1", "text": "Updated"}]}))
    records, conflicts = merge_records([first], [next_record])
    assert records == [next_record]
    assert conflicts == []


def test_merge_reports_divergent_branches_without_overwriting_either_side():
    first = seal_record(record())
    left = seal_record(record(revision=2, base_revision=1, payload={"facts": ["left"]}))
    right = seal_record(record(revision=2, base_revision=1, payload={"facts": ["right"]}))
    records, conflicts = merge_records([left], [right])
    assert records == [left]
    assert conflicts[0]["reason"] == "divergent_same_revision"
    timestamp_branch = seal_record(record(revision=2, base_revision=1, updated_at="2026-11-30T12:01:00Z"))
    other_timestamp = seal_record(record(revision=2, base_revision=1, updated_at="2026-11-30T12:02:00Z"))
    _, timestamp_conflicts = merge_records([timestamp_branch], [other_timestamp])
    assert timestamp_conflicts[0]["reason"] == "divergent_same_revision"


def test_merge_requires_fast_forward_and_never_resurrects_tombstones():
    first = seal_record(record())
    skipped_revision = seal_record(record(revision=3, base_revision=2, payload={"facts": ["gap"]}))
    records, conflicts = merge_records([first], [skipped_revision])
    assert records == [first]
    assert conflicts[0]["reason"] == "non_fast_forward"

    tombstone = seal_record(record(revision=2, base_revision=1, tombstone=True, payload={}))
    stale_records, stale_conflicts = merge_records([tombstone], [first])
    assert stale_records == [tombstone]
    assert stale_conflicts == []

    resurrection = seal_record(record(revision=3, base_revision=2, payload={"facts": ["resurrected"]}))
    records, conflicts = merge_records([tombstone], [resurrection])
    assert records == [tombstone]
    assert conflicts[0]["reason"] == "tombstone_resurrection"


def test_merge_rejects_duplicate_identities_and_unbounded_record_lists():
    item = seal_record(record())
    with pytest.raises(PortableContractError, match="Current record.*duplicate"):
        merge_records([item, item], [])
    with pytest.raises(PortableContractError, match="Incoming record.*duplicate"):
        merge_records([], [item, item])
    with pytest.raises(PortableContractError, match="Incoming record count"):
        merge_records([], [record()] * 10_001)
    with pytest.raises(PortableContractError, match="Current record count"):
        merge_records(None, [])


def test_scope_mismatch_is_a_conflict_and_merge_bundles_returns_a_new_sealed_snapshot():
    first = bundle(record())
    foreign_scope = bundle(record(scope_id="another-owner"))
    merged, conflicts = merge_bundles(first, foreign_scope, bundle_id="merged", created_at=STAMP)
    assert validate_bundle(merged) == merged
    assert conflicts[0]["reason"] == "scope_mismatch"
