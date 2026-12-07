from __future__ import annotations

import asyncio
import hashlib
import json
import threading
from typing import AsyncIterator

import httpx
import pytest
from cryptography.fernet import Fernet
from fastapi.testclient import TestClient

from gateway.agent_runtime.payloads import AgentPayloadError, AgentPayloadVault
from gateway.agent_runtime.store import ActiveScopeConflict, AgentRunStore
from gateway.app import Settings, create_app

API_KEY = "chat-turn-test-key-" + ("a" * 48)
MODEL = "qwen3.5:4b"


class AsyncBytes(httpx.AsyncByteStream):
    def __init__(self, content: bytes):
        self.content = content

    async def __aiter__(self) -> AsyncIterator[bytes]:
        yield self.content

    async def aclose(self) -> None:
        return None


def direct_chat_context_manifest(chat_id: str, model: str) -> dict:
    return {
        "version": 1,
        "createdAt": 1_798_560_000_000,
        "chatId": chat_id,
        "provider": "alandi",
        "model": model,
        "contextWindowTokens": 4096,
        "outputReserveTokens": 1024,
        "estimatedInputTokens": 48,
        "inputBudgetTokens": 3072,
        "usagePercent": 1.6,
        "textCharacters": 60,
        "attachmentCount": 0,
        "historyExcludedMessages": 0,
        "historyExcludedTurns": 0,
        "historyExcludedCharacters": 0,
        "contextBudgetExceededChars": 0,
        "estimateMethod": "characters/1.25; provider tokenizer unavailable",
        "sources": [{
            "id": f"chat:{chat_id}:message:1",
            "kind": "user_message",
            "scope": f"chat:{chat_id}",
            "inclusionReason": "recent_history",
            "digest": "a" * 64,
            "characters": 24,
            "offsetStart": 0,
            "offsetEnd": 24,
            "truncated": False,
        }, {
            "id": "project:project-1:request-context",
            "kind": "project_context",
            "scope": "project:project-1",
            "inclusionReason": "explicit_next_request_project",
            "digest": "c" * 64,
            "characters": 18,
            "offsetStart": 0,
            "offsetEnd": 18,
            "truncated": False,
        }],
    }


def make_settings(path, **overrides):
    values = dict(
        api_key=API_KEY,
        ollama_base_url="http://ollama.test:11434",
        allowed_models=(MODEL,),
        cors_origins=("https://dorpnay.github.io",),
        max_body_bytes=2_000_000,
        upstream_timeout_seconds=30.0,
        max_inflight_requests=1,
        cache_enabled=False,
        chat_turns_enabled=True,
        agent_runs_path=str(path),
        agent_runs_retention_seconds=600,
        agent_runs_max_payload_bytes=16_384,
        agent_runs_max_prompt_chars=8_000,
        agent_runs_max_pending_runs=8,
    )
    values.update(overrides)
    return Settings(**values)


def test_agent_run_journal_supports_chat_turn_identity_single_active_scope_and_cursor(tmp_path):
    path = tmp_path / "shared.sqlite3"
    store = AgentRunStore(path)
    store.initialize()
    first_id = "a" * 32
    metadata = {"origin": "direct_chat", "model_id": MODEL, "request_sha256": hashlib.sha256(b"one").hexdigest()}
    first = store.create_run(
        run_id=first_id, idempotency_key="chat-turn:" + first_id,
        scope_kind="conversation", scope_id="chat-1", goal_ref="chat-turn:" + first_id,
        metadata=metadata, single_active_scope=True, now=10,
    )
    store.transition_run(run_id=first_id, expected_state="queued", new_state="running",
                         event_type="run_started", now=11)
    with pytest.raises(ActiveScopeConflict) as conflict:
        store.create_run(
            run_id="b" * 32, idempotency_key="chat-turn:" + "b" * 32,
            scope_kind="conversation", scope_id="chat-1", goal_ref="chat-turn:" + "b" * 32,
            metadata={**metadata, "request_sha256": hashlib.sha256(b"two").hexdigest()},
            single_active_scope=True, now=12,
        )
    assert conflict.value.run_id == first_id
    store.append_run_event(run_id=first_id, event_type="assistant_delta",
                           metadata={"output_chars": 4, "output_bytes": 4, "chunk_index": 1}, now=13)
    event = store.get_event(run_id=first_id, event_seq=3)
    assert event["metadata"]["output_chars"] == 4
    assert store.list_events(run_id=first_id, after_event_seq=2)[0]["event_seq"] == 3
    replay = store.create_run(
        run_id=first_id, idempotency_key="chat-turn:" + first_id,
        scope_kind="conversation", scope_id="chat-1", goal_ref="chat-turn:" + first_id,
        metadata=metadata, single_active_scope=True, now=14,
    )
    assert replay["run_id"] == first["run_id"]


def test_agent_run_restart_fences_only_direct_chat_turns(tmp_path):
    store = AgentRunStore(tmp_path / "shared.sqlite3")
    store.initialize()
    chat = store.create_run(
        run_id="c" * 32, idempotency_key="chat-turn:" + "c" * 32,
        scope_kind="conversation", scope_id="chat-1", goal_ref="chat-turn:" + "c" * 32,
        metadata={"origin": "direct_chat", "request_sha256": "d" * 64},
    )
    store.transition_run(run_id=chat["run_id"], expected_state="queued", new_state="running",
                         event_type="run_started")
    agent = store.create_run(
        run_id="e" * 32, idempotency_key="agent-run:" + "e" * 32,
        scope_kind="conversation", scope_id="chat-1", goal_ref="agent-task:review",
        metadata={"origin": "agent_run"},
    )
    store.transition_run(run_id=agent["run_id"], expected_state="queued", new_state="running",
                         event_type="run_started")
    assert store.interrupt_active_conversation_runs() == ["c" * 32]
    assert store.get_run("c" * 32)["state"] == "failed"
    assert store.get_run("e" * 32)["state"] == "running"


def test_agent_payload_vault_appends_encrypted_output_atomically(tmp_path):
    path = tmp_path / "payloads.sqlite3"
    vault = AgentPayloadVault(path, encryption_key=Fernet.generate_key().decode(),
                              retention_seconds=600, max_payload_bytes=4096)
    vault.initialize()
    run_id = "f" * 32
    vault.put(run_id=run_id, kind="input", plaintext="PRIVATE_DIRECT_CHAT_PROMPT")
    assert vault.append(run_id=run_id, kind="output", plaintext="PRIVATE_") == 8
    assert vault.append(run_id=run_id, kind="output", plaintext="DIRECT_CHAT_ANSWER") == 26
    assert vault.get(run_id=run_id, kind="output") == "PRIVATE_DIRECT_CHAT_ANSWER"
    with pytest.raises(AgentPayloadError, match="byte limit"):
        vault.append(run_id=run_id, kind="output", plaintext="x" * 5000)
    stored = b"".join(item.read_bytes() for item in tmp_path.iterdir() if item.is_file())
    assert b"PRIVATE_DIRECT_CHAT_PROMPT" not in stored
    assert b"PRIVATE_DIRECT_CHAT_ANSWER" not in stored


def test_durable_direct_chat_endpoint_is_idempotent_replayable_and_encrypted(tmp_path):
    calls = []
    answer = "Durable answer: восстановление работает."

    def handler(request):
        if request.url.path == "/api/tags":
            return httpx.Response(200, json={"models": [{"name": MODEL}]})
        if request.url.path == "/v1/chat/completions":
            calls.append(json.loads(request.content))
            frames = [
                {"id": "chunk-1", "model": MODEL, "choices": [{"index": 0, "delta": {"content": answer[:16]}, "finish_reason": None}]},
                {"id": "chunk-2", "model": MODEL, "choices": [{"index": 0, "delta": {"content": answer[16:]}, "finish_reason": None}]},
            ]
            content = "".join("data: " + json.dumps(frame, ensure_ascii=False) + "\n\n" for frame in frames) + "data: [DONE]\n\n"
            return httpx.Response(200, headers={"content-type": "text/event-stream"},
                                  stream=AsyncBytes(content.encode("utf-8")))
        return httpx.Response(404, json={})

    db_path = tmp_path / "chat-turns.sqlite3"
    config = make_settings(db_path)
    turn_id = "1" * 32
    body = {
        "chat_id": "chat-opaque-1",
        "turn_id": turn_id,
        "request": {"model": MODEL, "messages": [{"role": "user", "content": "PRIVATE_DIRECT_CHAT_PROMPT"}], "stream": True},
        "context_manifest": direct_chat_context_manifest("chat-opaque-1", MODEL),
    }
    headers = {"Authorization": f"Bearer {API_KEY}", "Idempotency-Key": "chat-turn:" + turn_id}
    with TestClient(create_app(config, transport=httpx.MockTransport(handler))) as client:
        unauthorized = client.post("/v1/chat/turns", json=body)
        assert unauthorized.status_code == 401

        started = client.post("/v1/chat/turns", headers=headers, json=body)
        assert started.status_code == 202, started.text
        assert started.json()["schema_version"] == "1.0"
        assert started.json()["turn_id"] == turn_id
        assert started.json()["status_url"] == f"/v1/chat/turns/{turn_id}"
        assert started.json()["events_url"] == f"/v1/chat/turns/{turn_id}/events"
        assert started.json()["stream_url"] == f"/v1/chat/turns/{turn_id}/stream"
        assert started.headers["cache-control"] == "no-store"

        stream = client.get(
            f"/v1/chat/turns/{turn_id}/stream?after_event_seq=0",
            headers={"Authorization": f"Bearer {API_KEY}", "Accept": "text/event-stream", "Origin": "https://dorpnay.github.io"},
        )
        assert stream.status_code == 200
        assert answer in stream.text
        assert "data: [DONE]" in stream.text
        assert stream.headers["cache-control"] == "no-store"
        assert stream.headers["x-alandi-stream-contract"] == "1.0"
        assert "x-alandi-stream-contract" in stream.headers["access-control-expose-headers"].lower()
        stream_frames = [
            json.loads(frame.split("data: ", 1)[1])
            for frame in stream.text.split("\n\n")
            if "data: " in frame and "[DONE]" not in frame
        ]
        delta_frames = [
            frame for frame in stream_frames
            if frame.get("choices", [{}])[0].get("delta", {}).get("content")
        ]
        assert delta_frames[0]["choices"][0]["delta"]["content"]
        assert stream_frames[-1]["choices"][0]["finish_reason"] == "stop"

        replay = client.get(
            f"/v1/chat/turns/{turn_id}/events?after_event_seq=0",
            headers={"Authorization": f"Bearer {API_KEY}"},
        )
        assert replay.status_code == 200
        replay_body = replay.json()
        assert replay_body["schema_version"] == "1.0"
        assert all("metadata_json" not in item for item in replay_body["events"])
        assert replay_body["turn_id"] == turn_id
        event_seqs = [item["event_seq"] for item in replay_body["events"]]
        assert event_seqs == sorted(set(event_seqs))
        assert replay_body["next_after_event_seq"] == event_seqs[-1]
        assert replay_body["last_event_seq"] == event_seqs[-1]
        assert [item["event_type"] for item in replay_body["events"]] == [
            "run_created", "run_started", "assistant_delta",
            "run_verifying", "run_succeeded",
        ]
        assert replay_body["events"][2]["metadata"]["output_chars"] == len(answer)
        assert replay_body["state"] == "succeeded"

        cursor = replay.json()["events"][1]["event_seq"]
        resumed = client.get(
            f"/v1/chat/turns/{turn_id}/stream?after_event_seq={cursor}",
            headers={"Authorization": f"Bearer {API_KEY}", "Accept": "text/event-stream"},
        )
        assert answer in resumed.text

        duplicate = client.post("/v1/chat/turns", headers=headers, json=body)
        assert duplicate.status_code == 202
        assert duplicate.json()["turn_id"] == turn_id
        assert len(calls) == 1
        assert calls[0]["model"] == body["request"]["model"]
        assert calls[0]["messages"] == body["request"]["messages"]
        assert calls[0]["stream"] is True
        assert "context_manifest" not in calls[0]

        changed_context = json.loads(json.dumps(body))
        changed_context["context_manifest"]["sources"][0]["digest"] = "b" * 64
        context_conflict = client.post("/v1/chat/turns", headers=headers, json=changed_context)
        assert context_conflict.status_code == 409
        assert context_conflict.json()["error"]["code"] == "idempotency_conflict"

        changed = json.loads(json.dumps(body))
        changed["request"]["messages"][0]["content"] = "DIFFERENT_PROMPT"
        conflict = client.post("/v1/chat/turns", headers=headers, json=changed)
        assert conflict.status_code == 409
        assert conflict.json()["error"]["code"] == "idempotency_conflict"

    stored = b"".join(item.read_bytes() for item in tmp_path.iterdir() if item.is_file())
    assert b"PRIVATE_DIRECT_CHAT_PROMPT" not in stored
    assert answer.encode("utf-8") not in stored
    assert b"chat-opaque-1:message:1" not in stored
    assert ("a" * 64).encode("ascii") not in stored


def test_durable_direct_chat_rejects_tool_requests_and_can_be_disabled(tmp_path):
    calls = 0

    def handler(request):
        nonlocal calls
        if request.url.path == "/v1/chat/completions":
            calls += 1
        return httpx.Response(404, json={})

    with TestClient(create_app(make_settings(tmp_path / "disabled.sqlite3", chat_turns_enabled=False),
                               transport=httpx.MockTransport(handler))) as client:
        response = client.post("/v1/chat/turns", headers={"Authorization": f"Bearer {API_KEY}"}, json={})
        assert response.status_code == 503

    turn_id = "2" * 32
    body = {
        "chat_id": "chat-tool",
        "turn_id": turn_id,
        "request": {
            "model": MODEL,
            "messages": [{"role": "user", "content": "do a tool"}],
            "tools": [{"type": "function", "function": {"name": "shell", "parameters": {"type": "object"}}}],
        },
    }
    with TestClient(create_app(make_settings(tmp_path / "enabled.sqlite3"),
                               transport=httpx.MockTransport(handler))) as client:
        response = client.post(
            "/v1/chat/turns",
            headers={"Authorization": f"Bearer {API_KEY}", "Idempotency-Key": "chat-turn:" + turn_id},
            json=body,
        )
    assert response.status_code == 400
    assert calls == 0


class SignallingAsyncBytes(AsyncBytes):
    def __init__(self, content: bytes, finished: threading.Event):
        super().__init__(content)
        self.finished = finished

    async def aclose(self) -> None:
        self.finished.set()


class BlockingAsyncBytes(httpx.AsyncByteStream):
    def __init__(self, started: threading.Event, release: threading.Event):
        self.started = started
        self.release = release

    async def __aiter__(self) -> AsyncIterator[bytes]:
        yield b'data: {"choices":[{"index":0,"delta":{"content":"partial"}}]}\n\n'
        self.started.set()
        await asyncio.to_thread(self.release.wait, 5)
        yield b"data: [DONE]\n\n"

    async def aclose(self) -> None:
        return None


def test_durable_direct_chat_delete_cancels_the_running_turn(tmp_path):
    started = threading.Event()
    release = threading.Event()

    def handler(request):
        if request.url.path == "/v1/chat/completions":
            return httpx.Response(
                200, headers={"content-type": "text/event-stream"},
                stream=BlockingAsyncBytes(started, release),
            )
        return httpx.Response(404, json={})

    turn_id = "3" * 32
    body = {
        "chat_id": "chat-cancel",
        "turn_id": turn_id,
        "request": {"model": MODEL, "messages": [{"role": "user", "content": "cancel me"}], "stream": True},
    }
    headers = {"Authorization": f"Bearer {API_KEY}", "Idempotency-Key": "chat-turn:" + turn_id}
    with TestClient(create_app(make_settings(tmp_path / "cancel.sqlite3"),
                               transport=httpx.MockTransport(handler))) as client:
        created = client.post("/v1/chat/turns", headers=headers, json=body)
        assert created.status_code == 202
        assert started.wait(3), "upstream stream did not start"
        cancelled = client.delete(f"/v1/chat/turns/{turn_id}", headers=headers)
        assert cancelled.status_code == 200
        assert cancelled.json() == {
            "schema_version": "1.0", "turn_id": turn_id, "state": "cancelled"
        }
        release.set()
        status = client.get(f"/v1/chat/turns/{turn_id}", headers={"Authorization": f"Bearer {API_KEY}"})
        assert status.status_code == 200
        assert status.json()["schema_version"] == "1.0"
        assert status.json()["turn_id"] == turn_id
        assert status.json()["chat_id"] == "chat-cancel"
        assert status.json()["last_event_seq"] >= 1
        assert status.json()["updated_at"] >= 0
        assert status.json()["state"] == "cancelled"
        replay = client.get(
            f"/v1/chat/turns/{turn_id}/stream?after_event_seq=0",
            headers={"Authorization": f"Bearer {API_KEY}"},
        )
        assert replay.status_code == 200
        assert "turn_cancelled" in replay.text



def test_durable_direct_chat_preserves_partial_output_when_upstream_stream_is_truncated(tmp_path):
    finished = threading.Event()
    partial = "partial answer before disconnect"

    def handler(request):
        if request.url.path == "/api/tags":
            return httpx.Response(200, json={"models": [{"name": MODEL}]})
        if request.url.path == "/v1/chat/completions":
            frame = {"choices": [{"index": 0, "delta": {"content": partial}, "finish_reason": None}]}
            return httpx.Response(
                200, headers={"content-type": "text/event-stream"},
                stream=SignallingAsyncBytes(
                    ("data: " + json.dumps(frame, ensure_ascii=False) + "\n\n").encode("utf-8"),
                    finished,
                ),
            )
        return httpx.Response(404, json={})

    turn_id = "4" * 32
    body = {
        "chat_id": "chat-truncated",
        "turn_id": turn_id,
        "request": {"model": MODEL, "messages": [{"role": "user", "content": "continue safely"}], "stream": True},
    }
    headers = {"Authorization": f"Bearer {API_KEY}", "Idempotency-Key": "chat-turn:" + turn_id}
    with TestClient(create_app(make_settings(tmp_path / "truncated.sqlite3"),
                               transport=httpx.MockTransport(handler))) as client:
        created = client.post("/v1/chat/turns", headers=headers, json=body)
        assert created.status_code == 202
        assert finished.wait(3), "upstream stream did not close"

        status = client.get(f"/v1/chat/turns/{turn_id}",
                            headers={"Authorization": f"Bearer {API_KEY}"})
        assert status.status_code == 200
        assert status.json()["state"] == "failed"

        replay = client.get(
            f"/v1/chat/turns/{turn_id}/stream?after_event_seq=0",
            headers={"Authorization": f"Bearer {API_KEY}", "Accept": "text/event-stream"},
        )
        assert replay.status_code == 200
        assert partial in replay.text
        assert "stream_incomplete" in replay.text
        events = client.get(
            f"/v1/chat/turns/{turn_id}/events?after_event_seq=0",
            headers={"Authorization": f"Bearer {API_KEY}"},
        )
        assert events.status_code == 200
        assert any(
            event["event_type"] == "turn_failed"
            and event["metadata"]["error_code"] == "stream_incomplete"
            for event in events.json()["events"]
        )


def test_durable_direct_chat_classifies_error_in_final_unterminated_sse_frame(tmp_path):
    finished = threading.Event()
    private_error = "PRIVATE_UPSTREAM_DIAGNOSTIC"

    def handler(request):
        if request.url.path == "/api/tags":
            return httpx.Response(200, json={"models": [{"name": MODEL}]})
        if request.url.path == "/v1/chat/completions":
            # No trailing newline: this exercises the parser's final-frame branch.
            frame = {"error": {"message": private_error}}
            return httpx.Response(
                200, headers={"content-type": "text/event-stream"},
                stream=SignallingAsyncBytes(
                    ("data: " + json.dumps(frame) ).encode("utf-8"),
                    finished,
                ),
            )
        return httpx.Response(404, json={})

    turn_id = "5" * 32
    body = {
        "chat_id": "chat-final-error",
        "turn_id": turn_id,
        "request": {"model": MODEL, "messages": [{"role": "user", "content": "test error handling"}], "stream": True},
    }
    headers = {"Authorization": f"Bearer {API_KEY}", "Idempotency-Key": "chat-turn:" + turn_id}
    with TestClient(create_app(make_settings(tmp_path / "final-error.sqlite3"),
                               transport=httpx.MockTransport(handler))) as client:
        created = client.post("/v1/chat/turns", headers=headers, json=body)
        assert created.status_code == 202
        assert finished.wait(3), "upstream stream did not close"

        status = client.get(f"/v1/chat/turns/{turn_id}",
                            headers={"Authorization": f"Bearer {API_KEY}"})
        assert status.status_code == 200
        assert status.json()["state"] == "failed"

        events = client.get(
            f"/v1/chat/turns/{turn_id}/events?after_event_seq=0",
            headers={"Authorization": f"Bearer {API_KEY}"},
        )
        assert events.status_code == 200
        failures = [event for event in events.json()["events"] if event["event_type"] == "turn_failed"]
        assert failures
        assert failures[-1]["metadata"]["error_code"] == "turn_failed"
        assert private_error not in events.text

        # A reconnect after the terminal journal cursor must preserve the typed
        # upstream failure instead of degrading it to a generic interruption.
        terminal_cursor = status.json()["last_event_seq"]
        resumed = client.get(
            f"/v1/chat/turns/{turn_id}/stream?after_event_seq={terminal_cursor}",
            headers={"Authorization": f"Bearer {API_KEY}", "Accept": "text/event-stream"},
        )
        assert resumed.status_code == 200
        resumed_frames = [
            json.loads(frame.split("data: ", 1)[1])
            for frame in resumed.text.split("\\n\\n")
            if "data: " in frame and "[DONE]" not in frame
        ]
        assert resumed_frames[-1]["error"]["code"] == "upstream_rejected"



@pytest.mark.parametrize("status_code", [401, 429, 503])
def test_durable_direct_chat_redacts_upstream_auth_quota_and_unavailable_errors(tmp_path, status_code):
    finished = threading.Event()
    private_error = "PRIVATE_UPSTREAM_HTTP_BODY"

    def handler(request):
        if request.url.path == "/api/tags":
            return httpx.Response(200, json={"models": [{"name": MODEL}]})
        if request.url.path == "/v1/chat/completions":
            return httpx.Response(
                status_code,
                headers={"content-type": "application/json"},
                stream=SignallingAsyncBytes(
                    json.dumps({"error": {"message": private_error}}).encode("utf-8"),
                    finished,
                ),
            )
        return httpx.Response(404, json={})

    turn_id = ("6" if status_code == 401 else "7" if status_code == 429 else "8") * 32
    body = {
        "chat_id": f"chat-upstream-{status_code}",
        "turn_id": turn_id,
        "request": {"model": MODEL, "messages": [{"role": "user", "content": "test upstream status"}], "stream": True},
    }
    headers = {"Authorization": f"Bearer {API_KEY}", "Idempotency-Key": "chat-turn:" + turn_id}
    with TestClient(create_app(make_settings(tmp_path / f"upstream-{status_code}.sqlite3"),
                               transport=httpx.MockTransport(handler))) as client:
        created = client.post("/v1/chat/turns", headers=headers, json=body)
        assert created.status_code == 202
        assert finished.wait(3), "upstream response did not close"

        status = client.get(f"/v1/chat/turns/{turn_id}",
                            headers={"Authorization": f"Bearer {API_KEY}"})
        assert status.status_code == 200
        assert status.json()["state"] == "failed"

        events = client.get(
            f"/v1/chat/turns/{turn_id}/events?after_event_seq=0",
            headers={"Authorization": f"Bearer {API_KEY}"},
        )
        assert events.status_code == 200
        failures = [event for event in events.json()["events"] if event["event_type"] == "turn_failed"]
        assert failures
        assert failures[-1]["metadata"] == {
            "error_code": "upstream_rejected",
            "status_code": status_code,
        }
        assert private_error not in events.text


def test_durable_direct_chat_v1_envelope_rejects_unknown_versions_fields_and_invalid_ids(tmp_path):
    upstream_calls = []

    def handler(request):
        if request.url.path == "/api/tags":
            return httpx.Response(200, json={"models": [{"name": MODEL}]})
        if request.url.path == "/v1/chat/completions":
            upstream_calls.append(request)
        return httpx.Response(404, json={})

    body = {
        "chat_id": "chat-schema",
        "turn_id": "9" * 32,
        "request": {"model": MODEL, "messages": [{"role": "user", "content": "contract test"}]},
    }
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Idempotency-Key": "chat-turn:" + ("9" * 32),
    }
    invalid_bodies = [
        {**body, "schema_version": "2.0"},
        {**body, "unexpected": "not part of the v1 envelope"},
        {**body, "chat_id": "not a valid chat id"},
        {**body, "turn_id": "not-a-hex-turn-id"},
        {**body, "request": []},
        {**body, "request": {}},
    ]
    with TestClient(create_app(make_settings(tmp_path / "contract.sqlite3"),
                               transport=httpx.MockTransport(handler))) as client:
        for invalid in invalid_bodies:
            response = client.post("/v1/chat/turns", headers=headers, json=invalid)
            assert response.status_code == 400
            assert "PRIVATE" not in response.text

    assert upstream_calls == []
