"""Bounded one-time approvals bound to a canonical action, arguments and scope.

This is a policy primitive, not a public endpoint or an execution sandbox. Only an authenticated
human-confirmation handler may issue tickets; model output must never call issue() or mint consent.
"""
from __future__ import annotations

import hashlib
import json
import math
import secrets
import threading
import time
from dataclasses import dataclass


class ApprovalError(ValueError):
    pass


def _validate_bounded_json(value: object) -> None:
    """Reject non-JSON, cyclic or structurally excessive approval arguments before encoding."""
    stack: list[tuple[object, int, bool]] = [(value, 0, False)]
    active_containers: set[int] = set()
    visited = 0
    string_bytes = 0
    while stack:
        current, depth, leaving = stack.pop()
        if leaving:
            active_containers.remove(id(current))
            continue
        visited += 1
        if visited > 10_000 or depth > 32:
            raise ApprovalError("approval arguments exceed structural limits")
        if isinstance(current, dict):
            if len(current) > 10_000 - visited:
                raise ApprovalError("approval arguments exceed structural limits")
            identity = id(current)
            if identity in active_containers:
                raise ApprovalError("approval arguments must not contain cycles")
            active_containers.add(identity)
            stack.append((current, depth, True))
            for key, child in current.items():
                if not isinstance(key, str):
                    raise ApprovalError("approval argument object keys must be strings")
                if len(key) > 64_000:
                    raise ApprovalError("approval payload exceeds 64 KiB")
                try:
                    string_bytes += len(key.encode("utf-8"))
                except UnicodeError as exc:
                    raise ApprovalError("approval argument keys must be valid Unicode") from exc
                stack.append((child, depth + 1, False))
        elif isinstance(current, list):
            if len(current) > 10_000 - visited:
                raise ApprovalError("approval arguments exceed structural limits")
            identity = id(current)
            if identity in active_containers:
                raise ApprovalError("approval arguments must not contain cycles")
            active_containers.add(identity)
            stack.append((current, depth, True))
            stack.extend((child, depth + 1, False) for child in current)
        elif isinstance(current, str):
            if len(current) > 64_000:
                raise ApprovalError("approval payload exceeds 64 KiB")
            try:
                string_bytes += len(current.encode("utf-8"))
            except UnicodeError as exc:
                raise ApprovalError("approval argument strings must be valid Unicode") from exc
        elif current is None or isinstance(current, bool):
            continue
        elif isinstance(current, int):
            if current.bit_length() > 65_536:
                raise ApprovalError("approval argument integer exceeds structural limits")
        elif isinstance(current, float):
            if not math.isfinite(current):
                raise ApprovalError("approval arguments must contain finite numbers")
        else:
            raise ApprovalError("approval arguments must be JSON-compatible data")
        if string_bytes > 64_000:
            raise ApprovalError("approval payload exceeds 64 KiB")


def canonical_action_digest(action: str, arguments: dict, scope: str) -> str:
    if not isinstance(action, str) or not action or len(action) > 128:
        raise ApprovalError("invalid action")
    if not isinstance(scope, str) or not scope or len(scope) > 160:
        raise ApprovalError("invalid scope")
    if not isinstance(arguments, dict):
        raise ApprovalError("action arguments must be a JSON object")
    _validate_bounded_json(arguments)
    try:
        body = json.dumps({"action": action, "arguments": arguments, "scope": scope},
                          ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False)
        encoded = body.encode("utf-8")
    except (TypeError, ValueError, RecursionError, UnicodeError) as exc:
        raise ApprovalError("action arguments must be bounded JSON data") from exc
    if len(encoded) > 64_000:
        raise ApprovalError("approval payload exceeds 64 KiB")
    return hashlib.sha256(encoded).hexdigest()


@dataclass(frozen=True)
class _Approval:
    digest: str
    actor_id: str
    expires_at: float


class ApprovalRegistry:
    def __init__(self, *, max_ttl_seconds: int = 300, max_entries: int = 1024):
        if not 10 <= max_ttl_seconds <= 900 or not 1 <= max_entries <= 100_000:
            raise ValueError("invalid approval registry limits")
        self.max_ttl_seconds = max_ttl_seconds
        self.max_entries = max_entries
        self._records: dict[str, _Approval] = {}
        self._lock = threading.Lock()

    def issue_after_human_confirmation(self, *, action: str, arguments: dict, scope: str,
                                       actor_id: str, ttl_seconds: int = 120) -> str:
        """Call only after an authenticated user explicitly approved the exact action."""
        if not isinstance(actor_id, str) or not actor_id or len(actor_id) > 160:
            raise ApprovalError("authenticated human actor_id is required")
        if isinstance(ttl_seconds, bool) or not isinstance(ttl_seconds, int) or not 10 <= ttl_seconds <= self.max_ttl_seconds:
            raise ApprovalError("approval TTL is outside policy")
        digest = canonical_action_digest(action, arguments, scope)
        now = time.monotonic()
        token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(token.encode("ascii")).hexdigest()
        with self._lock:
            self._records = {key: value for key, value in self._records.items() if value.expires_at > now}
            if len(self._records) >= self.max_entries:
                raise ApprovalError("approval registry is full")
            self._records[token_hash] = _Approval(digest, actor_id, now + ttl_seconds)
        return token

    def consume(self, token: str, *, action: str, arguments: dict, scope: str,
                actor_id: str | None = None) -> bool:
        """Atomically consume matching ticket; any mismatch invalidates this attempt."""
        if (not isinstance(token, str) or not 32 <= len(token) <= 256
                or not token.isascii() or not all(char.isalnum() or char in "-_" for char in token)):
            return False
        token_hash = hashlib.sha256(token.encode("ascii")).hexdigest()
        try:
            expected = canonical_action_digest(action, arguments, scope)
        except ApprovalError:
            return False
        now = time.monotonic()
        with self._lock:
            record = self._records.pop(token_hash, None)
        if record is None or record.expires_at <= now or record.digest != expected:
            return False
        # An approval ticket is bound to the authenticated human who issued it.
        # Missing identity must fail closed exactly like an identity mismatch.
        if not isinstance(actor_id, str) or not actor_id or len(actor_id) > 160:
            return False
        return secrets.compare_digest(actor_id.encode('utf-8'), record.actor_id.encode('utf-8'))
