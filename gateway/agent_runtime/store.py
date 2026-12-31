"""Durable, offline-first AgentRun/task lifecycle store.

This module persists orchestration state only. It does not call models, execute tools,
grant capabilities, or provide a sandbox. Event details must contain bounded metadata,
never prompts, secrets, transcripts, or raw tool arguments/results.

Operational contract: one host/process family using a local filesystem SQLite database
in WAL journal mode with FULL synchronous durability. The per-run event journal is
append-only and its event_seq must advance contiguously. The store applies bounded busy
waits, foreign-key enforcement and secure_delete, but does not provide multi-host
coordination, backup/restore orchestration, retention/compaction, or exactly-once external
side effects. Use SQLite's online backup API for backups; never copy only the main database
file while a transaction is active. Lock, I/O and disk errors are allowed to propagate to
the caller. Lease expiry uses the host wall clock.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import secrets
import sqlite3
import time
import uuid
from contextlib import closing
from dataclasses import dataclass
from pathlib import Path
from typing import Any


class AgentRunError(ValueError):
    """Base error for invalid or unavailable AgentRun lifecycle operations."""


class IdempotencyConflict(AgentRunError):
    """An idempotency key was reused for a different request."""


class ActiveScopeConflict(AgentRunError):
    """A scope already has an active direct-chat turn."""

    def __init__(self, run_id: str):
        self.run_id = run_id
        super().__init__("an active direct-chat turn already exists for this conversation")


class InvalidTransition(AgentRunError):
    """The requested lifecycle transition is not allowed."""


class LeaseError(AgentRunError):
    """A task claim is invalid, expired, or no longer owned by the caller."""


RUN_STATES = frozenset({
    "queued", "running", "waiting_approval", "verifying", "succeeded",
    "failed", "cancelled", "budget_exhausted", "needs_human",
})
TERMINAL_RUN_STATES = frozenset({"succeeded", "failed", "cancelled", "budget_exhausted"})
TASK_STATES = frozenset({"queued", "leased", "succeeded", "failed", "cancelled"})

RUN_TRANSITIONS = {
    "queued": {"running", "waiting_approval", "cancelled", "failed", "budget_exhausted"},
    "running": {"waiting_approval", "verifying", "failed", "cancelled", "budget_exhausted", "needs_human"},
    "waiting_approval": {"running", "cancelled", "failed", "needs_human"},
    "verifying": {"succeeded", "failed", "needs_human", "cancelled"},
    "needs_human": {"running", "failed", "cancelled"},
    "succeeded": set(), "failed": set(), "cancelled": set(), "budget_exhausted": set(),
}


def _canonical_json(value: Any, *, max_bytes: int, field: str) -> str:
    try:
        encoded = json.dumps(value, ensure_ascii=False, sort_keys=True,
                             separators=(",", ":"), allow_nan=False)
    except (TypeError, ValueError) as exc:
        raise AgentRunError(f"{field} must be finite JSON-compatible data") from exc
    if len(encoded.encode("utf-8")) > max_bytes:
        raise AgentRunError(f"{field} exceeds the configured size limit")
    return encoded


_IDENTIFIER_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:/-]{0,255}$")

_METADATA_ID_FIELDS = frozenset({
    "origin", "worker_id", "task_key", "error_code", "model_id", "provider_id",
    "skill_id", "skill_version", "stage", "reason_code", "validator_id", "queue_id",
    "request_sha256", "context_manifest_sha256",
})
_METADATA_INT_FIELDS = frozenset({
    "attempt", "priority", "source_count", "artifact_count", "claim_count",
    "citation_count", "token_count", "duration_ms", "schema_version",
    "output_chars", "output_bytes", "chunk_index", "status_code",
    "context_source_count", "context_estimated_input_tokens", "context_history_excluded_messages",
})
_METADATA_BOOL_FIELDS = frozenset({"retryable", "passed", "valid"})
_METADATA_REF_LIST_FIELDS = frozenset({
    "source_refs", "artifact_refs", "task_refs", "skill_refs", "evidence_refs",
})

_TASK_PAYLOAD_ID_FIELDS = frozenset({
    "source_ref", "artifact_ref", "task_ref", "skill_ref", "tool_ref",
    "output_schema_ref", "goal_ref", "provider_id", "model_id",
    "worker_profile_id", "capability_profile_id", "operation", "task_type",
    "stage", "locale", "scope_kind", "scope_id", "idempotency_ref",
})
_TASK_PAYLOAD_INT_FIELDS = frozenset({
    "priority", "token_budget", "tool_budget", "output_budget_bytes",
    "max_output_tokens", "deadline_unix_ms", "schema_version", "task_index",
    "retry_budget",
})
_TASK_PAYLOAD_BOOL_FIELDS = frozenset({"require_approval", "deterministic"})
_TASK_PAYLOAD_REF_LIST_FIELDS = frozenset({
    "source_refs", "artifact_refs", "task_refs", "skill_refs", "tool_refs",
    "evidence_refs", "provider_refs", "model_refs",
})

_TASK_RESULT_ID_FIELDS = frozenset({"result_ref", "validator_id", "worker_id", "stage", "error_code"})
_TASK_RESULT_INT_FIELDS = frozenset({
    "claim_count", "source_count", "citation_count", "token_count", "duration_ms",
    "output_bytes", "schema_version",
})
_TASK_RESULT_BOOL_FIELDS = frozenset({"valid", "passed", "retryable"})
_TASK_RESULT_FLOAT_FIELDS = frozenset({"score", "confidence", "precision", "recall"})
_TASK_RESULT_ENUM_FIELDS = {"status": frozenset({"succeeded", "failed", "partial", "needs_review", "validated", "rejected"})}
_TASK_RESULT_REF_LIST_FIELDS = frozenset({
    "evidence_refs", "source_refs", "artifact_refs", "citation_refs", "output_refs",
})


def _bounded_identifier(value: object, *, field: str, max_chars: int = 256) -> str:
    text = _bounded_text(value, field=field, max_chars=max_chars)
    if not _IDENTIFIER_RE.fullmatch(text):
        raise AgentRunError(f"{field} must be an opaque identifier/reference, not free text")
    return text


def _validate_reference_list(value: object, *, field: str) -> list[str]:
    if not isinstance(value, list) or len(value) > 100:
        raise AgentRunError(f"{field} must be a bounded reference list")
    return [_bounded_identifier(item, field=field, max_chars=256) for item in value]


def _safe_metadata_json(value: object, *, max_bytes: int, field: str) -> str:
    """Persist only explicitly typed metadata keys; arbitrary free-text fields are rejected."""
    if value is None:
        value = {}
    if not isinstance(value, dict):
        raise AgentRunError(f"{field} must be an object")
    for key, item in value.items():
        if key in _METADATA_ID_FIELDS:
            _bounded_identifier(item, field=f"{field}.{key}")
        elif key in _METADATA_INT_FIELDS:
            if isinstance(item, bool) or not isinstance(item, int) or not 0 <= item <= 10_000_000:
                raise AgentRunError(f"{field}.{key} must be a bounded non-negative integer")
        elif key in _METADATA_BOOL_FIELDS:
            if not isinstance(item, bool):
                raise AgentRunError(f"{field}.{key} must be boolean")
        elif key in _METADATA_REF_LIST_FIELDS:
            _validate_reference_list(item, field=f"{field}.{key}")
        else:
            raise AgentRunError(f"{field} contains an unapproved metadata field: {key!r}")
    return _canonical_json(value, max_bytes=max_bytes, field=field)


def _safe_task_json(value: object, *, max_bytes: int, field: str) -> str:
    """Persist only typed task/result metadata and bounded opaque references."""
    if not isinstance(value, dict):
        raise AgentRunError(f"{field} must be an object")
    if field == "task payload":
        id_fields = _TASK_PAYLOAD_ID_FIELDS
        int_fields = _TASK_PAYLOAD_INT_FIELDS
        bool_fields = _TASK_PAYLOAD_BOOL_FIELDS
        float_fields: frozenset[str] = frozenset()
        enum_fields: dict[str, frozenset[str]] = {}
        ref_list_fields = _TASK_PAYLOAD_REF_LIST_FIELDS
    elif field == "task result":
        id_fields = _TASK_RESULT_ID_FIELDS
        int_fields = _TASK_RESULT_INT_FIELDS
        bool_fields = _TASK_RESULT_BOOL_FIELDS
        float_fields = _TASK_RESULT_FLOAT_FIELDS
        enum_fields = _TASK_RESULT_ENUM_FIELDS
        ref_list_fields = _TASK_RESULT_REF_LIST_FIELDS
    else:
        raise AgentRunError(f"{field} has no registered schema")
    for key, item in value.items():
        if key in id_fields:
            _bounded_identifier(item, field=f"{field}.{key}")
        elif key in int_fields:
            if isinstance(item, bool) or not isinstance(item, int) or not 0 <= item <= 10_000_000:
                raise AgentRunError(f"{field}.{key} must be a bounded non-negative integer")
        elif key in bool_fields:
            if not isinstance(item, bool):
                raise AgentRunError(f"{field}.{key} must be boolean")
        elif key in float_fields:
            if isinstance(item, bool) or not isinstance(item, (int, float)) or not 0 <= float(item) <= 1:
                raise AgentRunError(f"{field}.{key} must be a number between 0 and 1")
        elif key in enum_fields:
            if not isinstance(item, str) or item not in enum_fields[key]:
                raise AgentRunError(f"{field}.{key} contains an unsupported value")
        elif key in ref_list_fields:
            _validate_reference_list(item, field=f"{field}.{key}")
        else:
            raise AgentRunError(f"{field} contains an unapproved field: {key!r}")
    return _canonical_json(value, max_bytes=max_bytes, field=field)


def _bounded_text(value: object, *, field: str, max_chars: int, allow_empty: bool = False) -> str:
    if not isinstance(value, str) or len(value) > max_chars or (not allow_empty and not value.strip()):
        raise AgentRunError(f"{field} must be bounded non-empty text")
    if any(ord(char) < 32 and char not in "\n\t\r" for char in value):
        raise AgentRunError(f"{field} contains control characters")
    return value


@dataclass(frozen=True)
class TaskClaim:
    task_id: str
    run_id: str
    task_key: str
    worker_id: str
    lease_token: str
    lease_expires_at: float
    attempt: int
    payload: dict[str, Any]


class AgentRunStore:
    """SQLite durable lifecycle journal with atomic task claims and lease fencing."""

    def __init__(self, path: str | Path, *, busy_timeout_ms: int = 5000,
                 max_tasks_per_run: int = 200, max_events_per_run: int = 5000):
        self.path = str(path)
        if self.path == ":memory:":
            raise AgentRunError("AgentRunStore requires file-backed SQLite for durable state")
        if isinstance(busy_timeout_ms, bool) or not isinstance(busy_timeout_ms, int) or not 100 <= busy_timeout_ms <= 30_000:
            raise AgentRunError("busy_timeout_ms must be between 100 and 30000")

        if (isinstance(max_tasks_per_run, bool) or not isinstance(max_tasks_per_run, int)
                or not 1 <= max_tasks_per_run <= 4_000):
            raise AgentRunError("max_tasks_per_run must be between 1 and 4000")
        if (isinstance(max_events_per_run, bool) or not isinstance(max_events_per_run, int)
                or not 21 * max_tasks_per_run + 3 <= max_events_per_run <= 100_000):
            raise AgentRunError("max_events_per_run must be at least 21 * max_tasks_per_run + 3 and at most 100000")

        self.busy_timeout_ms = busy_timeout_ms
        self.max_tasks_per_run = max_tasks_per_run
        self.max_events_per_run = max_events_per_run

    def _connect(self) -> sqlite3.Connection:
        db = sqlite3.connect(self.path, timeout=self.busy_timeout_ms / 1000)
        db.row_factory = sqlite3.Row
        # sqlite3.connect(timeout=...) above already configures busy_timeout.
        db.execute("PRAGMA foreign_keys=ON")
        db.execute("PRAGMA secure_delete=ON")
        db.execute("PRAGMA synchronous=FULL")
        return db

    def initialize(self) -> None:
        if self.path != ":memory:":
            Path(self.path).parent.mkdir(parents=True, exist_ok=True)
        with closing(self._connect()) as db:
            # WAL allows readers to inspect durable run/event state while a worker commits.
            # Keep SQLite's default FULL synchronous durability; do not weaken crash guarantees.
            journal_mode = db.execute("PRAGMA journal_mode=WAL").fetchone()
            if journal_mode is None or str(journal_mode[0]).lower() != "wal":
                raise AgentRunError("AgentRun requires SQLite WAL journal mode")
            db.execute("PRAGMA synchronous=FULL")
            existing = db.execute(
                "SELECT 1 FROM sqlite_master WHERE type='table' AND name='agent_runs'"
            ).fetchone()
            if existing is not None:
                existing_columns = {row["name"] for row in db.execute("PRAGMA table_info(agent_runs)").fetchall()}
                if "goal" in existing_columns or "goal_ref" not in existing_columns:
                    raise AgentRunError(
                        "legacy AgentRun schema stores raw goal text; create a new isolated store after preserving any required records"
                    )
            db.executescript("""
                CREATE TABLE IF NOT EXISTS agent_runs (
                    run_id TEXT PRIMARY KEY,
                    idempotency_key TEXT NOT NULL UNIQUE,
                    request_sha256 TEXT NOT NULL,
                    scope_kind TEXT NOT NULL CHECK(scope_kind IN ('conversation','project','global')),
                    scope_id TEXT NOT NULL,
                    goal_ref TEXT NOT NULL,
                    metadata_json TEXT NOT NULL,
                    state TEXT NOT NULL CHECK(state IN
                      ('queued','running','waiting_approval','verifying','succeeded','failed',
                       'cancelled','budget_exhausted','needs_human')),
                    revision INTEGER NOT NULL DEFAULT 0 CHECK(revision >= 0),
                    created_at REAL NOT NULL,
                    updated_at REAL NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_agent_runs_state_created
                    ON agent_runs(state, created_at);
                CREATE TABLE IF NOT EXISTS agent_tasks (
                    task_id TEXT PRIMARY KEY,
                    run_id TEXT NOT NULL REFERENCES agent_runs(run_id) ON DELETE CASCADE,
                    task_key TEXT NOT NULL,
                    idempotency_key TEXT NOT NULL,
                    payload_sha256 TEXT NOT NULL,
                    payload_json TEXT NOT NULL,
                    state TEXT NOT NULL CHECK(state IN ('queued','leased','succeeded','failed','cancelled')),
                    worker_id TEXT,
                    lease_token_sha256 TEXT,
                    lease_expires_at REAL,
                    attempt INTEGER NOT NULL DEFAULT 0 CHECK(attempt >= 0),
                    max_attempts INTEGER NOT NULL CHECK(max_attempts BETWEEN 1 AND 10),
                    result_json TEXT,
                    error_code TEXT,
                    created_at REAL NOT NULL,
                    updated_at REAL NOT NULL,
                    UNIQUE(run_id, task_key),
                    UNIQUE(run_id, idempotency_key)
                );
                CREATE INDEX IF NOT EXISTS idx_agent_tasks_claim
                    ON agent_tasks(run_id, state, created_at);
                CREATE TABLE IF NOT EXISTS agent_task_dependencies (
                    task_id TEXT NOT NULL REFERENCES agent_tasks(task_id) ON DELETE CASCADE,
                    depends_on_task_id TEXT NOT NULL REFERENCES agent_tasks(task_id) ON DELETE CASCADE,
                    dependency_order INTEGER NOT NULL CHECK(dependency_order BETWEEN 0 AND 7),
                    PRIMARY KEY(task_id, dependency_order),
                    UNIQUE(task_id, depends_on_task_id),
                    CHECK(task_id <> depends_on_task_id)
                );
                CREATE INDEX IF NOT EXISTS idx_agent_task_dependencies_predecessor
                    ON agent_task_dependencies(depends_on_task_id, task_id);
                CREATE TRIGGER IF NOT EXISTS trg_agent_task_dependency_same_run
                BEFORE INSERT ON agent_task_dependencies
                BEGIN
                    SELECT CASE WHEN
                        (SELECT run_id FROM agent_tasks WHERE task_id=NEW.task_id) IS NULL
                        OR (SELECT run_id FROM agent_tasks WHERE task_id=NEW.task_id)
                           != (SELECT run_id FROM agent_tasks WHERE task_id=NEW.depends_on_task_id)
                    THEN RAISE(ABORT, 'dependency must be in same run') END;
                END;
                CREATE TABLE IF NOT EXISTS agent_run_events (
                    event_id INTEGER PRIMARY KEY AUTOINCREMENT,
                    event_seq INTEGER NOT NULL CHECK(event_seq > 0),
                    run_id TEXT NOT NULL REFERENCES agent_runs(run_id) ON DELETE CASCADE,
                    task_id TEXT REFERENCES agent_tasks(task_id) ON DELETE CASCADE,
                    event_type TEXT NOT NULL,
                    from_state TEXT,
                    to_state TEXT,
                    metadata_json TEXT NOT NULL,
                    occurred_at REAL NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_agent_events_run
                    ON agent_run_events(run_id, event_id);
            """)
            event_columns = {row["name"] for row in db.execute("PRAGMA table_info(agent_run_events)").fetchall()}
            if "event_seq" not in event_columns:
                db.execute("ALTER TABLE agent_run_events ADD COLUMN event_seq INTEGER")
            legacy_events = db.execute("SELECT event_id,run_id,event_seq FROM agent_run_events ORDER BY run_id,event_id").fetchall()
            next_sequences: dict[str, int] = {}
            for event in legacy_events:
                current = next_sequences.get(event["run_id"], 0)
                sequence = int(event["event_seq"]) if event["event_seq"] is not None else current + 1
                if sequence <= current:
                    raise AgentRunError("legacy AgentRun event sequence is not monotonic")
                next_sequences[event["run_id"]] = sequence
                if event["event_seq"] is None:
                    db.execute("UPDATE agent_run_events SET event_seq=? WHERE event_id=?", (sequence, event["event_id"]))
            db.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_agent_events_run_seq ON agent_run_events(run_id,event_seq)")
            # Enforce the append-only journal invariant at the database boundary, not only
            # through the AgentRunStore methods. The sequence trigger runs after legacy
            # event_seq backfill above, so initialization can still migrate old rows.
            db.execute("""
                CREATE TRIGGER IF NOT EXISTS trg_agent_run_events_append_only_update
                BEFORE UPDATE ON agent_run_events
                BEGIN
                    SELECT RAISE(ABORT, 'AgentRun event journal is append-only');
                END
            """)
            db.execute("""
                CREATE TRIGGER IF NOT EXISTS trg_agent_run_events_append_only_delete
                BEFORE DELETE ON agent_run_events
                BEGIN
                    SELECT RAISE(ABORT, 'AgentRun event journal is append-only');
                END
            """)
            db.execute("""
                CREATE TRIGGER IF NOT EXISTS trg_agent_run_events_monotonic_insert
                BEFORE INSERT ON agent_run_events
                WHEN NEW.event_seq != COALESCE(
                    (SELECT MAX(event_seq) + 1 FROM agent_run_events WHERE run_id=NEW.run_id), 1
                )
                BEGIN
                    SELECT RAISE(ABORT, 'AgentRun event_seq must be the next monotonic value');
                END
            """)
            columns = {row["name"] for row in db.execute("PRAGMA table_info(agent_runs)").fetchall()}
            if "goal_ref" not in columns or "goal" in columns:
                raise AgentRunError(
                    "legacy AgentRun schema stores raw goal text; create a new isolated store after preserving any required records"
                )
            db.commit()
        if self.path != ":memory:":
            os.chmod(self.path, 0o600)

    @staticmethod
    def _scope(scope_kind: object, scope_id: object) -> tuple[str, str]:
        if not isinstance(scope_kind, str) or scope_kind not in {"conversation", "project", "global"}:
            raise AgentRunError("invalid scope_kind")
        scope_id = _bounded_identifier(scope_id, field="scope_id", max_chars=160)
        if (scope_kind == "global") != (scope_id == "global"):
            raise AgentRunError("global scope must use scope_id='global'")
        return str(scope_kind), scope_id

    def _event(self, db: sqlite3.Connection, *, run_id: str, task_id: str | None,
               event_type: str, from_state: str | None, to_state: str | None,
               metadata: dict[str, Any] | None, now: float,
               terminal_fence: bool = False) -> None:
        event_type = _bounded_identifier(event_type, field="event_type", max_chars=64)
        meta = _safe_metadata_json(metadata, max_bytes=4096, field="event metadata")
        count = db.execute(
            "SELECT COUNT(*) FROM agent_run_events WHERE run_id=?", (run_id,)
        ).fetchone()[0]
        event_seq = int(db.execute("SELECT COALESCE(MAX(event_seq),0)+1 FROM agent_run_events WHERE run_id=?", (run_id,)).fetchone()[0])
        normal_event_limit = self.max_events_per_run - self.max_tasks_per_run - 1
        event_limit = self.max_events_per_run if terminal_fence else normal_event_limit
        if count >= event_limit:
            raise AgentRunError("AgentRun event limit reached; terminal-fence capacity is reserved")
        db.execute("""INSERT INTO agent_run_events
            (run_id, event_seq, task_id, event_type, from_state, to_state, metadata_json, occurred_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (run_id, event_seq, task_id, event_type, from_state, to_state, meta, now))

    def create_run(self, *, idempotency_key: str, scope_kind: str, scope_id: str,
                   goal_ref: str, metadata: dict[str, Any] | None = None,
                   run_id: str | None = None, single_active_scope: bool = False,
                   now: float | None = None) -> dict[str, Any]:
        idem = _bounded_identifier(idempotency_key, field="idempotency_key", max_chars=200)
        kind, sid = self._scope(scope_kind, scope_id)
        checked_goal_ref = _bounded_identifier(goal_ref, field="goal_ref", max_chars=256)
        meta = {} if metadata is None else metadata
        meta_json = _safe_metadata_json(meta, max_bytes=16_384, field="run metadata")
        if not isinstance(single_active_scope, bool):
            raise AgentRunError("single_active_scope must be boolean")
        selected_run_id = uuid.uuid4().hex if run_id is None else _bounded_identifier(
            run_id, field="run_id", max_chars=128
        )
        if not re.fullmatch(r"[A-Fa-f0-9-]{16,128}", selected_run_id):
            raise AgentRunError("run_id must contain only hexadecimal characters and hyphens")
        request_identity = {
            "scope_kind": kind, "scope_id": sid, "goal_ref": checked_goal_ref, "metadata": meta
        }
        if run_id is not None:
            request_identity["run_id"] = selected_run_id
        request_json = _canonical_json(
            request_identity, max_bytes=24_576, field="run request")
        request_hash = hashlib.sha256(request_json.encode("utf-8")).hexdigest()
        timestamp = time.time() if now is None else float(now)
        with closing(self._connect()) as db:
            db.execute("BEGIN IMMEDIATE")
            prior = db.execute("SELECT * FROM agent_runs WHERE idempotency_key=?", (idem,)).fetchone()
            if prior is not None:
                if prior["request_sha256"] != request_hash:
                    db.rollback()
                    raise IdempotencyConflict("idempotency key already belongs to a different run request")
                db.commit()
                return self._run_dict(prior)
            duplicate_id = db.execute(
                "SELECT idempotency_key FROM agent_runs WHERE run_id=?", (selected_run_id,)
            ).fetchone()
            if duplicate_id is not None:
                db.rollback()
                raise IdempotencyConflict("run_id already belongs to a different request")
            if single_active_scope and kind == "conversation":
                active_rows = db.execute(
                    """SELECT run_id,metadata_json FROM agent_runs
                       WHERE scope_kind='conversation' AND scope_id=?
                         AND state IN ('queued','running') ORDER BY created_at LIMIT 20""",
                    (sid,),
                ).fetchall()
                for active_row in active_rows:
                    active_metadata = json.loads(active_row["metadata_json"])
                    if active_metadata.get("origin") == "direct_chat":
                        db.rollback()
                        raise ActiveScopeConflict(str(active_row["run_id"]))
            db.execute("""INSERT INTO agent_runs
                (run_id,idempotency_key,request_sha256,scope_kind,scope_id,goal_ref,metadata_json,
                 state,revision,created_at,updated_at)
                VALUES (?,?,?,?,?,?,?,'queued',0,?,?)""",
                (selected_run_id, idem, request_hash, kind, sid, checked_goal_ref, meta_json, timestamp, timestamp))
            self._event(db, run_id=selected_run_id, task_id=None, event_type="run_created",
                        from_state=None, to_state="queued", metadata={}, now=timestamp)
            db.commit()
        return self.get_run(selected_run_id)

    @staticmethod
    def _run_dict(row: sqlite3.Row) -> dict[str, Any]:
        item = dict(row)
        item["metadata"] = json.loads(item.pop("metadata_json"))
        item.pop("request_sha256", None)
        return item

    def append_run_event(self, *, run_id: str, event_type: str,
                         metadata: dict[str, Any] | None = None,
                         expected_state: str = "running",
                         now: float | None = None) -> dict[str, Any]:
        """Append a bounded event without changing lifecycle state (used by streamed chat turns)."""
        _bounded_text(run_id, field="run_id", max_chars=128)
        if not isinstance(expected_state, str) or expected_state not in RUN_STATES:
            raise InvalidTransition("unknown expected run state")
        timestamp = time.time() if now is None else float(now)
        with closing(self._connect()) as db:
            db.execute("BEGIN IMMEDIATE")
            row = db.execute(
                "SELECT state,revision FROM agent_runs WHERE run_id=?", (run_id,)
            ).fetchone()
            if row is None:
                db.rollback()
                raise AgentRunError("run not found")
            if row["state"] != expected_state:
                db.rollback()
                raise InvalidTransition("run state changed; event append is no longer allowed")
            self._event(
                db, run_id=run_id, task_id=None, event_type=event_type,
                from_state=expected_state, to_state=expected_state,
                metadata=metadata, now=timestamp,
            )
            updated = db.execute(
                """UPDATE agent_runs SET revision=revision+1,updated_at=?
                   WHERE run_id=? AND state=? AND revision=?""",
                (timestamp, run_id, expected_state, row["revision"]),
            )
            if updated.rowcount != 1:
                db.rollback()
                raise InvalidTransition("run state changed concurrently")
            db.commit()
        return self.get_run(run_id)

    def get_event(self, *, run_id: str, event_seq: int) -> dict[str, Any]:
        _bounded_text(run_id, field="run_id", max_chars=128)
        if isinstance(event_seq, bool) or not isinstance(event_seq, int) or event_seq < 1:
            raise AgentRunError("event_seq must be a positive integer")
        with closing(self._connect()) as db:
            row = db.execute(
                "SELECT * FROM agent_run_events WHERE run_id=? AND event_seq=?",
                (run_id, event_seq),
            ).fetchone()
        if row is None:
            raise AgentRunError("event not found")
        return {**dict(row), "metadata": json.loads(row["metadata_json"])}

    def interrupt_active_conversation_runs(self) -> list[str]:
        """Fence orphaned Direct Chat runs after a process restart; never silently replay them."""
        with closing(self._connect()) as db:
            rows = db.execute(
                """SELECT run_id,state,metadata_json FROM agent_runs
                   WHERE scope_kind='conversation' AND state IN ('queued','running')
                   ORDER BY created_at"""
            ).fetchall()
        interrupted: list[str] = []
        for row in rows:
            try:
                metadata = json.loads(row["metadata_json"])
            except (TypeError, json.JSONDecodeError):
                continue
            if metadata.get("origin") != "direct_chat":
                continue
            self.transition_run(
                run_id=row["run_id"], expected_state=row["state"], new_state="failed",
                event_type="turn_interrupted", metadata={"error_code": "gateway_restarted"},
            )
            interrupted.append(str(row["run_id"]))
        return interrupted

    def list_runnable_runs(self, *, limit: int = 50) -> list[dict[str, Any]]:
        """Return bounded runs with non-terminal tasks for the local worker poller."""
        if isinstance(limit, bool) or not isinstance(limit, int) or not 1 <= limit <= 100:
            raise AgentRunError("limit must be between 1 and 100")
        with closing(self._connect()) as db:
            rows = db.execute(
                """SELECT r.* FROM agent_runs r
                   WHERE r.state IN ('queued','running')
                     AND EXISTS (
                       SELECT 1 FROM agent_tasks t
                       WHERE t.run_id=r.run_id
                         AND t.state IN ('queued','leased','succeeded','failed')
                     )
                   ORDER BY r.created_at,r.run_id LIMIT ?""",
                (limit,),
            ).fetchall()
        return [self._run_dict(row) for row in rows]

    def get_run(self, run_id: str) -> dict[str, Any]:
        _bounded_text(run_id, field="run_id", max_chars=128)
        with closing(self._connect()) as db:
            row = db.execute("""SELECT r.*,
                COALESCE((SELECT MAX(e.event_seq) FROM agent_run_events e WHERE e.run_id=r.run_id),0) AS last_event_seq
                FROM agent_runs r WHERE r.run_id=?""", (run_id,)).fetchone()
        if row is None:
            raise AgentRunError("run not found")
        return self._run_dict(row)

    def transition_run(self, *, run_id: str, expected_state: str, new_state: str,
                       event_type: str, metadata: dict[str, Any] | None = None,
                       now: float | None = None) -> dict[str, Any]:
        _bounded_text(run_id, field="run_id", max_chars=128)
        if (not isinstance(expected_state, str) or not isinstance(new_state, str)
                or expected_state not in RUN_STATES or new_state not in RUN_STATES):
            raise InvalidTransition("unknown run state")
        if new_state not in RUN_TRANSITIONS[expected_state]:
            raise InvalidTransition("run state transition is not allowed")
        timestamp = time.time() if now is None else float(now)
        with closing(self._connect()) as db:
            db.execute("BEGIN IMMEDIATE")
            row = db.execute("SELECT state,revision FROM agent_runs WHERE run_id=?", (run_id,)).fetchone()
            if row is None:
                db.rollback()
                raise AgentRunError("run not found")
            if row["state"] != expected_state:
                db.rollback()
                raise InvalidTransition("run state changed; expected state does not match")
            revision = int(row["revision"])
            active_tasks = db.execute(
                "SELECT task_id,state FROM agent_tasks WHERE run_id=? AND state IN ('queued','leased')",
                (run_id,),
            ).fetchall()
            if new_state not in {"running"} and new_state not in TERMINAL_RUN_STATES and active_tasks:
                db.rollback()
                raise InvalidTransition("pause/verification transitions require an empty active task queue")
            updated = db.execute("""UPDATE agent_runs
                SET state=?,revision=revision+1,updated_at=?
                WHERE run_id=? AND state=? AND revision=?""",
                (new_state, timestamp, run_id, expected_state, revision))
            if updated.rowcount != 1:
                db.rollback()
                raise InvalidTransition("run state changed concurrently")
            if new_state in TERMINAL_RUN_STATES and new_state != "succeeded":
                self._fence_open_tasks(db, run_id=run_id, timestamp=timestamp, error_code="run_terminal")
            self._event(db, run_id=run_id, task_id=None, event_type=event_type,
                        from_state=expected_state, to_state=new_state, metadata=metadata, now=timestamp,
                        terminal_fence=new_state in TERMINAL_RUN_STATES)
            db.commit()
        return self.get_run(run_id)

    def enqueue_task(self, *, run_id: str, task_key: str, idempotency_key: str,
                     payload: dict[str, Any], max_attempts: int = 3,
                     depends_on: list[str] | tuple[str, ...] | None = None,
                     now: float | None = None) -> dict[str, Any]:
        _bounded_text(run_id, field="run_id", max_chars=128)
        key = _bounded_identifier(task_key, field="task_key", max_chars=128)
        idem = _bounded_identifier(idempotency_key, field="task idempotency_key", max_chars=200)
        if not isinstance(payload, dict):
            raise AgentRunError("task payload must be an object")
        payload_json = _safe_task_json(payload, max_bytes=32_000, field="task payload")
        payload_hash = hashlib.sha256(payload_json.encode("utf-8")).hexdigest()
        if isinstance(max_attempts, bool) or not isinstance(max_attempts, int) or not 1 <= max_attempts <= 10:
            raise AgentRunError("max_attempts must be between 1 and 10")
        if depends_on is None:
            dependency_ids: list[str] = []
        elif isinstance(depends_on, (list, tuple)):
            dependency_ids = [_bounded_identifier(item, field="dependency task_id", max_chars=128) for item in depends_on]
        else:
            raise AgentRunError("depends_on must be a list of existing task IDs")
        if len(dependency_ids) > 8:
            raise AgentRunError("a task may have at most 8 dependencies")
        if len(set(dependency_ids)) != len(dependency_ids):
            raise AgentRunError("task dependencies must be unique")
        timestamp = time.time() if now is None else float(now)
        task_id = uuid.uuid4().hex
        with closing(self._connect()) as db:
            db.execute("BEGIN IMMEDIATE")
            run = db.execute("SELECT state FROM agent_runs WHERE run_id=?", (run_id,)).fetchone()
            if run is None:
                db.rollback()
                raise AgentRunError("run not found")
            if run["state"] not in {"queued", "running"}:
                db.rollback()
                raise InvalidTransition("tasks can only be added to queued or running runs")
            prior = db.execute("""SELECT * FROM agent_tasks WHERE run_id=?
                AND (task_key=? OR idempotency_key=?)""", (run_id, key, idem)).fetchone()
            if prior is not None:
                prior_dependencies = [row["depends_on_task_id"] for row in db.execute(
                    "SELECT depends_on_task_id FROM agent_task_dependencies WHERE task_id=? ORDER BY dependency_order",
                    (prior["task_id"],),
                ).fetchall()]
                if (prior["task_key"] != key or prior["idempotency_key"] != idem
                        or prior["payload_sha256"] != payload_hash or prior_dependencies != dependency_ids):
                    db.rollback()
                    raise IdempotencyConflict("task key/idempotency key belongs to a different task or dependency set")
                db.commit()
                return self._task_dict(prior) | {"depends_on": prior_dependencies}
            if task_id in dependency_ids:
                db.rollback()
                raise AgentRunError("a task cannot depend on itself")
            if dependency_ids:
                placeholders = ",".join("?" for _ in dependency_ids)
                query = f"SELECT task_id,run_id,state FROM agent_tasks WHERE task_id IN ({placeholders})"  # nosec B608  # nosemgrep: python.sqlalchemy.security.sqlalchemy-execute-raw-query.sqlalchemy-execute-raw-query
                rows = db.execute(query,
                                  tuple(dependency_ids)).fetchall()
                if len(rows) != len(dependency_ids):
                    db.rollback()
                    raise AgentRunError("task dependency was not found")
                if any(row["run_id"] != run_id for row in rows):
                    db.rollback()
                    raise AgentRunError("task dependencies must belong to the same run")
                if any(row["state"] in {"failed", "cancelled"} for row in rows):
                    db.rollback()
                    raise AgentRunError("task dependency is already failed or cancelled")
            task_count = db.execute("SELECT COUNT(*) FROM agent_tasks WHERE run_id=?", (run_id,)).fetchone()[0]
            if task_count >= self.max_tasks_per_run:
                db.rollback()
                raise AgentRunError("AgentRun task limit reached")
            # Dependencies may reference only already-persisted tasks; insertion order prevents cycles.
            db.execute("""INSERT INTO agent_tasks
                (task_id,run_id,task_key,idempotency_key,payload_sha256,payload_json,state,
                 attempt,max_attempts,created_at,updated_at)
                VALUES (?,?,?,?,?,?,'queued',0,?,?,?)""",
                (task_id, run_id, key, idem, payload_hash, payload_json, max_attempts, timestamp, timestamp))
            for order, dependency_id in enumerate(dependency_ids):
                db.execute("INSERT INTO agent_task_dependencies(task_id,depends_on_task_id,dependency_order) VALUES (?,?,?)",
                           (task_id, dependency_id, order))
            self._event(db, run_id=run_id, task_id=task_id, event_type="task_enqueued",
                        from_state=None, to_state="queued", metadata={"task_key": key}, now=timestamp)
            db.commit()
        return self.get_task(task_id)

    @staticmethod
    def _task_dict(row: sqlite3.Row) -> dict[str, Any]:
        item = dict(row)
        item["payload"] = json.loads(item.pop("payload_json"))
        item["result"] = json.loads(item.pop("result_json")) if item.get("result_json") is not None else None
        item.pop("payload_sha256", None)
        item.pop("lease_token_sha256", None)
        return item

    def list_task_dependencies(self, *, task_id: str) -> list[str]:
        _bounded_text(task_id, field="task_id", max_chars=128)
        with closing(self._connect()) as db:
            rows = db.execute("SELECT depends_on_task_id FROM agent_task_dependencies WHERE task_id=? ORDER BY dependency_order",
                              (task_id,)).fetchall()
        return [row["depends_on_task_id"] for row in rows]

    def list_tasks(self, *, run_id: str) -> list[dict[str, Any]]:
        """Return a run's bounded task records in stable creation order."""
        _bounded_text(run_id, field="run_id", max_chars=128)
        self.get_run(run_id)
        with closing(self._connect()) as db:
            rows = db.execute("SELECT * FROM agent_tasks WHERE run_id=? ORDER BY created_at,task_key,task_id",
                              (run_id,)).fetchall()
        items = [self._task_dict(row) for row in rows]
        for item in items:
            item["depends_on"] = self.list_task_dependencies(task_id=item["task_id"])
        return items

    def get_task(self, task_id: str) -> dict[str, Any]:
        _bounded_text(task_id, field="task_id", max_chars=128)
        with closing(self._connect()) as db:
            row = db.execute("SELECT * FROM agent_tasks WHERE task_id=?", (task_id,)).fetchone()
        if row is None:
            raise AgentRunError("task not found")
        item = self._task_dict(row)
        item["depends_on"] = self.list_task_dependencies(task_id=task_id)
        return item

    def claim_task(self, *, run_id: str, worker_id: str, lease_seconds: int = 30,
                   now: float | None = None) -> TaskClaim | None:
        _bounded_text(run_id, field="run_id", max_chars=128)
        worker = _bounded_identifier(worker_id, field="worker_id", max_chars=128)
        if isinstance(lease_seconds, bool) or not isinstance(lease_seconds, int) or not 1 <= lease_seconds <= 3600:
            raise AgentRunError("lease_seconds must be between 1 and 3600")
        timestamp = time.time() if now is None else float(now)
        expires = timestamp + lease_seconds
        with closing(self._connect()) as db:
            db.execute("BEGIN IMMEDIATE")
            run = db.execute("SELECT state FROM agent_runs WHERE run_id=?", (run_id,)).fetchone()
            if run is None:
                db.rollback()
                raise AgentRunError("run not found")
            if run["state"] != "running":
                db.rollback()
                raise InvalidTransition("tasks can only be claimed by running AgentRuns")
            expired = db.execute("SELECT task_id,attempt,max_attempts FROM agent_tasks WHERE run_id=? AND state='leased' AND lease_expires_at<=?",
                                 (run_id, timestamp)).fetchall()
            for row in expired:
                next_state = "queued" if row["attempt"] < row["max_attempts"] else "failed"
                db.execute("""UPDATE agent_tasks SET state=?,worker_id=NULL,lease_token_sha256=NULL,
                    lease_expires_at=NULL,error_code='lease_expired',updated_at=? WHERE task_id=? AND state='leased'""",
                    (next_state, timestamp, row["task_id"]))
                self._event(db, run_id=run_id, task_id=row["task_id"], event_type="task_lease_expired",
                            from_state="leased", to_state=next_state, metadata={}, now=timestamp)
            failed = db.execute("SELECT 1 FROM agent_tasks WHERE run_id=? AND state='failed' LIMIT 1",
                                (run_id,)).fetchone()
            if failed is not None:
                db.commit()
                return None
            task = db.execute("""SELECT t.* FROM agent_tasks t
                WHERE t.run_id=? AND t.state='queued' AND t.attempt < t.max_attempts
                  AND NOT EXISTS (
                    SELECT 1 FROM agent_task_dependencies d
                    JOIN agent_tasks dependency ON dependency.task_id=d.depends_on_task_id
                    WHERE d.task_id=t.task_id AND dependency.state!='succeeded'
                  )
                ORDER BY t.created_at,t.task_key,t.task_id LIMIT 1""", (run_id,)).fetchone()
            if task is None:
                db.commit()
                return None
            token = secrets.token_urlsafe(32)
            token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
            attempt = int(task["attempt"]) + 1
            db.execute("""UPDATE agent_tasks SET state='leased',worker_id=?,lease_token_sha256=?,
                lease_expires_at=?,attempt=?,updated_at=? WHERE task_id=? AND state='queued'""",
                (worker, token_hash, expires, attempt, timestamp, task["task_id"]))
            self._event(db, run_id=run_id, task_id=task["task_id"], event_type="task_claimed",
                        from_state="queued", to_state="leased", metadata={"worker_id": worker, "attempt": attempt},
                        now=timestamp)
            db.commit()
            return TaskClaim(task_id=task["task_id"], run_id=run_id, task_key=task["task_key"],
                worker_id=worker, lease_token=token, lease_expires_at=expires, attempt=attempt,
                payload=json.loads(task["payload_json"]))

    def _owned_lease(self, db: sqlite3.Connection, claim: TaskClaim, timestamp: float) -> sqlite3.Row:
        token_hash = hashlib.sha256(claim.lease_token.encode("utf-8")).hexdigest()
        row = db.execute("""SELECT t.*, r.state AS run_state
            FROM agent_tasks AS t JOIN agent_runs AS r ON r.run_id=t.run_id
            WHERE t.task_id=?""", (claim.task_id,)).fetchone()
        if (row is None or row["run_id"] != claim.run_id or row["state"] != "leased"
                or row["worker_id"] != claim.worker_id or row["lease_token_sha256"] != token_hash
                or row["lease_expires_at"] is None or float(row["lease_expires_at"]) <= timestamp
                or row["run_state"] != "running"):
            raise LeaseError("task lease is expired, no longer owned, or its parent run is not running")
        return row

    def complete_task(self, *, claim: TaskClaim, result: dict[str, Any],
                      now: float | None = None) -> dict[str, Any]:
        if not isinstance(result, dict):
            raise AgentRunError("task result must be an object")
        result_json = _safe_task_json(result, max_bytes=32_000, field="task result")
        timestamp = time.time() if now is None else float(now)
        with closing(self._connect()) as db:
            db.execute("BEGIN IMMEDIATE")
            row = self._owned_lease(db, claim, timestamp)
            db.execute("""UPDATE agent_tasks SET state='succeeded',result_json=?,worker_id=NULL,
                lease_token_sha256=NULL,lease_expires_at=NULL,error_code=NULL,updated_at=?
                WHERE task_id=? AND state='leased'""", (result_json, timestamp, claim.task_id))
            self._event(db, run_id=claim.run_id, task_id=claim.task_id, event_type="task_completed",
                        from_state="leased", to_state="succeeded", metadata={"attempt": row["attempt"]},
                        now=timestamp)
            db.commit()
        return self.get_task(claim.task_id)

    def fail_task(self, *, claim: TaskClaim, error_code: str, retryable: bool = False,
                  now: float | None = None) -> dict[str, Any]:
        code = _bounded_identifier(error_code, field="error_code", max_chars=96)
        if not isinstance(retryable, bool):
            raise AgentRunError("retryable must be boolean")
        timestamp = time.time() if now is None else float(now)
        with closing(self._connect()) as db:
            db.execute("BEGIN IMMEDIATE")
            row = self._owned_lease(db, claim, timestamp)
            next_state = "queued" if retryable and int(row["attempt"]) < int(row["max_attempts"]) else "failed"
            db.execute("""UPDATE agent_tasks SET state=?,worker_id=NULL,lease_token_sha256=NULL,
                lease_expires_at=NULL,error_code=?,updated_at=? WHERE task_id=? AND state='leased'""",
                (next_state, code, timestamp, claim.task_id))
            self._event(db, run_id=claim.run_id, task_id=claim.task_id, event_type="task_failed",
                        from_state="leased", to_state=next_state,
                        metadata={"error_code": code, "retryable": retryable, "attempt": row["attempt"]},
                        now=timestamp)
            db.commit()
        return self.get_task(claim.task_id)

    def _fence_open_tasks(self, db: sqlite3.Connection, *, run_id: str,
                          timestamp: float, error_code: str) -> None:
        tasks = db.execute("""SELECT task_id,state FROM agent_tasks WHERE run_id=?
            AND state IN ('queued','leased')""", (run_id,)).fetchall()
        for task in tasks:
            db.execute("""UPDATE agent_tasks SET state='cancelled',worker_id=NULL,
                lease_token_sha256=NULL,lease_expires_at=NULL,error_code=?,updated_at=?
                WHERE task_id=? AND state IN ('queued','leased')""",
                (error_code, timestamp, task["task_id"]))
            self._event(db, run_id=run_id, task_id=task["task_id"], event_type="task_cancelled",
                        from_state=task["state"], to_state="cancelled",
                        metadata={"error_code": error_code}, now=timestamp, terminal_fence=True)

    def cancel_run(self, *, run_id: str, now: float | None = None) -> dict[str, Any]:
        _bounded_text(run_id, field="run_id", max_chars=128)
        timestamp = time.time() if now is None else float(now)
        with closing(self._connect()) as db:
            db.execute("BEGIN IMMEDIATE")
            run = db.execute("SELECT state,revision FROM agent_runs WHERE run_id=?", (run_id,)).fetchone()
            if run is None:
                db.rollback()
                raise AgentRunError("run not found")
            current = run["state"]
            if current == "cancelled":
                db.commit()
                return self.get_run(run_id)
            if "cancelled" not in RUN_TRANSITIONS[current]:
                db.rollback()
                raise InvalidTransition("run cannot be cancelled from its current state")
            db.execute("""UPDATE agent_runs SET state='cancelled',revision=revision+1,updated_at=?
                WHERE run_id=? AND state=? AND revision=?""",
                (timestamp, run_id, current, run["revision"]))
            self._fence_open_tasks(db, run_id=run_id, timestamp=timestamp, error_code="run_cancelled")
            self._event(db, run_id=run_id, task_id=None, event_type="run_cancelled",
                        from_state=current, to_state="cancelled", metadata={}, now=timestamp,
                        terminal_fence=True)
            db.commit()
        return self.get_run(run_id)

    def list_events(self, *, run_id: str, after_event_id: int | None = None,
                    after_event_seq: int | None = None, limit: int = 100) -> list[dict[str, Any]]:
        if after_event_id is not None and (
            isinstance(after_event_id, bool) or not isinstance(after_event_id, int) or after_event_id < 0
        ):
            raise AgentRunError("after_event_id must be a non-negative integer")
        if after_event_seq is not None and (
            isinstance(after_event_seq, bool) or not isinstance(after_event_seq, int) or after_event_seq < 0
        ):
            raise AgentRunError("after_event_seq must be a non-negative integer")
        if after_event_id is not None and after_event_seq is not None:
            raise AgentRunError("Use only one AgentRun event cursor at a time")
        if isinstance(limit, bool) or not isinstance(limit, int) or not 1 <= limit <= 500:
            raise AgentRunError("limit must be between 1 and 500")
        self.get_run(run_id)
        with closing(self._connect()) as db:
            if after_event_seq is not None:
                rows = db.execute("""SELECT * FROM agent_run_events WHERE run_id=? AND event_seq>?
                    ORDER BY event_seq LIMIT ?""", (run_id, after_event_seq, limit)).fetchall()
            else:
                cursor = after_event_id if after_event_id is not None else 0
                rows = db.execute("""SELECT * FROM agent_run_events WHERE run_id=? AND event_id>?
                    ORDER BY event_id LIMIT ?""", (run_id, cursor, limit)).fetchall()
        return [{**dict(row), "metadata": json.loads(row["metadata_json"])} for row in rows]
