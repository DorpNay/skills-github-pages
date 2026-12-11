"""Deterministic tests for action-bound, one-time human approval tickets."""
from concurrent.futures import ThreadPoolExecutor
import threading

import pytest

from gateway.security.approval_gates import (
    ApprovalError,
    ApprovalRegistry,
    canonical_action_digest,
)


def test_action_digest_is_stable_for_equivalent_json_object_order():
    first = canonical_action_digest(
        "workspace.write", {"path": "src/app.py", "changes": {"b": 2, "a": 1}}, "project:alpha"
    )
    second = canonical_action_digest(
        "workspace.write", {"changes": {"a": 1, "b": 2}, "path": "src/app.py"}, "project:alpha"
    )
    assert first == second


@pytest.mark.parametrize("arguments", [{"value": float("nan")}, {"value": object()}, {"x": "a" * 65_000}])
def test_action_digest_rejects_non_json_or_oversized_arguments(arguments):
    with pytest.raises(ApprovalError):
        canonical_action_digest("workspace.write", arguments, "project:alpha")


def test_action_digest_rejects_wide_containers_before_expanding_the_validation_stack():
    with pytest.raises(ApprovalError, match="structural limits"):
        canonical_action_digest("workspace.write", {"items": [None] * 10_001}, "project:alpha")


def test_action_digest_rejects_wide_objects_and_oversized_keys_or_values():
    wide_object = {f"key-{index}": None for index in range(10_001)}
    with pytest.raises(ApprovalError, match="structural limits"):
        canonical_action_digest("workspace.write", wide_object, "project:alpha")
    with pytest.raises(ApprovalError, match="64 KiB"):
        canonical_action_digest("workspace.write", {"x" * 64_001: None}, "project:alpha")
    with pytest.raises(ApprovalError, match="64 KiB"):
        canonical_action_digest("workspace.write", {"value": "x" * 64_001}, "project:alpha")


def test_action_digest_rejects_deep_or_cyclic_json_before_encoding():
    nested = {}
    cursor = nested
    for _ in range(40):
        cursor["child"] = {}
        cursor = cursor["child"]
    with pytest.raises(ApprovalError, match="structural limits"):
        canonical_action_digest("workspace.write", nested, "project:alpha")

    cyclic = []
    cyclic.append(cyclic)
    with pytest.raises(ApprovalError, match="cycles"):
        canonical_action_digest("workspace.write", {"items": cyclic}, "project:alpha")


@pytest.mark.parametrize("arguments", [{1: "non-string key"}, {"items": (1, 2)}])
def test_action_digest_rejects_non_json_container_shapes(arguments):
    with pytest.raises(ApprovalError):
        canonical_action_digest("workspace.write", arguments, "project:alpha")


def test_action_digest_rejects_invalid_unicode_without_leaking_encoding_errors():
    with pytest.raises(ApprovalError, match="valid Unicode"):
        canonical_action_digest("workspace.write", {"value": "\ud800"}, "project:alpha")


@pytest.mark.parametrize(
    ("action", "arguments", "scope"),
    [
        ("workspace.delete", {"path": "src/app.py"}, "project:alpha"),
        ("workspace.write", {"path": "src/other.py"}, "project:alpha"),
        ("workspace.write", {"path": "src/app.py"}, "project:beta"),
    ],
)
def test_ticket_is_bound_to_exact_action_arguments_and_scope(action, arguments, scope):
    registry = ApprovalRegistry()
    token = registry.issue_after_human_confirmation(
        action="workspace.write", arguments={"path": "src/app.py"}, scope="project:alpha",
        actor_id="owner-1",
    )
    assert not registry.consume(token, action=action, arguments=arguments, scope=scope, actor_id="owner-1")
    assert not registry.consume(
        token, action="workspace.write", arguments={"path": "src/app.py"},
        scope="project:alpha", actor_id="owner-1",
    )


def test_ticket_is_bound_to_authenticated_actor_and_consumed_once():
    registry = ApprovalRegistry()
    token = registry.issue_after_human_confirmation(
        action="workspace.write", arguments={"path": "src/app.py"}, scope="project:alpha",
        actor_id="owner-1",
    )
    assert not registry.consume(
        token, action="workspace.write", arguments={"path": "src/app.py"},
        scope="project:alpha", actor_id="other-user",
    )
    token = registry.issue_after_human_confirmation(
        action="workspace.write", arguments={"path": "src/app.py"}, scope="project:alpha",
        actor_id="owner-1",
    )
    assert registry.consume(
        token, action="workspace.write", arguments={"path": "src/app.py"},
        scope="project:alpha", actor_id="owner-1",
    )
    assert not registry.consume(
        token, action="workspace.write", arguments={"path": "src/app.py"},
        scope="project:alpha", actor_id="owner-1",
    )


def test_expired_tickets_are_rejected_and_pruned(monkeypatch):
    clock = {"now": 100.0}
    monkeypatch.setattr("gateway.security.approval_gates.time.monotonic", lambda: clock["now"])
    registry = ApprovalRegistry(max_ttl_seconds=30, max_entries=1)
    first = registry.issue_after_human_confirmation(
        action="workspace.write", arguments={"path": "a"}, scope="project:alpha",
        actor_id="owner-1", ttl_seconds=10,
    )
    clock["now"] += 11
    second = registry.issue_after_human_confirmation(
        action="workspace.write", arguments={"path": "b"}, scope="project:alpha",
        actor_id="owner-1", ttl_seconds=10,
    )
    assert not registry.consume(
        first, action="workspace.write", arguments={"path": "a"},
        scope="project:alpha", actor_id="owner-1",
    )
    assert registry.consume(
        second, action="workspace.write", arguments={"path": "b"},
        scope="project:alpha", actor_id="owner-1",
    )


def test_registry_rejects_invalid_ttl_and_enforces_capacity():
    registry = ApprovalRegistry(max_entries=1)
    with pytest.raises(ApprovalError, match="TTL"):
        registry.issue_after_human_confirmation(
            action="workspace.write", arguments={}, scope="project:alpha",
            actor_id="owner-1", ttl_seconds=True,
        )
    registry.issue_after_human_confirmation(
        action="workspace.write", arguments={}, scope="project:alpha", actor_id="owner-1",
    )
    with pytest.raises(ApprovalError, match="full"):
        registry.issue_after_human_confirmation(
            action="workspace.write", arguments={"path": "b"}, scope="project:alpha",
            actor_id="owner-1",
        )


def test_concurrent_consumption_allows_exactly_one_winner():
    registry = ApprovalRegistry()
    token = registry.issue_after_human_confirmation(
        action="workspace.write", arguments={"path": "src/app.py"}, scope="project:alpha",
        actor_id="owner-1",
    )
    barrier = threading.Barrier(8)

    def consume():
        barrier.wait()
        return registry.consume(
            token, action="workspace.write", arguments={"path": "src/app.py"},
            scope="project:alpha", actor_id="owner-1",
        )

    with ThreadPoolExecutor(max_workers=8) as executor:
        results = list(executor.map(lambda _index: consume(), range(8)))
    assert results.count(True) == 1
    assert results.count(False) == 7


def test_malformed_ticket_and_missing_actor_fail_closed():
    registry = ApprovalRegistry()
    assert not registry.consume(
        "not-a-valid-ticket", action="workspace.write", arguments={},
        scope="project:alpha", actor_id="owner-1",
    )
    token = registry.issue_after_human_confirmation(
        action="workspace.write", arguments={}, scope="project:alpha", actor_id="owner-1",
    )
    assert not registry.consume(
        token, action="workspace.write", arguments={}, scope="project:alpha", actor_id=None,
    )
