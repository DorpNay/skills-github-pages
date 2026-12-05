import assert from "node:assert/strict";
import test from "node:test";
import { createGatewayClient, GatewayHttpError } from "../assets/js/gateway-client-v1.js";

const TURN_ID = "0123456789abcdef0123456789abcdef";

test("Direct Chat creation sends the stable idempotency header and bearer auth", async () => {
  let captured;
  const client = createGatewayClient({
    apiKey: "local-test-key",
    basePath: "/gateway",
    fetchImpl: async (url, init) => {
      captured = { url, init };
      return new Response(JSON.stringify({ turn_id: TURN_ID }), {
        status: 202, headers: { "Content-Type": "application/json" }
      });
    }
  });
  await client.createChatTurn({
    chat_id: "chat_1", turn_id: TURN_ID,
    request: { model: "local", messages: [{ role: "user", content: "hello" }] }
  }, { idempotencyKey: "turn-" + TURN_ID });

  assert.equal(captured.url, "/gateway/v1/chat/turns");
  assert.equal(captured.init.method, "POST");
  assert.equal(captured.init.headers.Authorization, "Bearer local-test-key");
  assert.equal(captured.init.headers["Idempotency-Key"], "turn-" + TURN_ID);
  assert.equal(JSON.parse(captured.init.body).turn_id, TURN_ID);
});

test("stream parser handles split UTF-8/SSE frames, heartbeats and [DONE]", async () => {
  const frames = [
    'id: 1\r\ndata: {"id":"' + TURN_ID + '","choices":[{"index":0,',
    '"delta":{"content":"hello"},"finish_reason":null}]}\r\n\r\n: heartbeat\r\n\r\n',
    'id: 2\ndata: [DONE]\n\n'
  ];
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    start(controller) {
      for (const frame of frames) controller.enqueue(encoder.encode(frame));
      controller.close();
    }
  });
  const client = createGatewayClient({
    apiKey: "local-test-key",
    fetchImpl: async () => new Response(body, {
      status: 200, headers: { "Content-Type": "text/event-stream" }
    })
  });
  const events = [];
  const done = [];
  const result = await client.streamChatTurn(TURN_ID, {
    onEvent: (event) => events.push(event),
    onDone: (event) => done.push(event)
  });

  assert.equal(events.length, 1);
  assert.equal(events[0].id, "1");
  assert.equal(events[0].data.choices[0].delta.content, "hello");
  assert.deepEqual(done, [{ lastEventId: "2" }]);
  assert.deepEqual(result, { completed: true, lastEventId: "2" });
});

test("HTTP errors are typed without exposing raw response payloads", async () => {
  const client = createGatewayClient({
    apiKey: "local-test-key",
    fetchImpl: async () => new Response(JSON.stringify({
      error: { code: "provider_unavailable", message: "private diagnostic", retryable: true }
    }), { status: 503 })
  });
  await assert.rejects(
    client.getChatTurn(TURN_ID),
    (error) => error instanceof GatewayHttpError &&
      error.status === 503 && error.code === "provider_unavailable" &&
      error.retryable === true && !error.message.includes("private diagnostic")
  );
});

test("invalid identifiers, unsafe base paths and missing idempotency fail before fetch", async () => {
  let calls = 0;
  const fetchImpl = async () => { calls += 1; return new Response("{}"); };
  assert.throws(() => createGatewayClient({ apiKey: "key", basePath: "//evil", fetchImpl }), TypeError);
  const client = createGatewayClient({ apiKey: "key", fetchImpl });
  assert.throws(() => client.getChatTurn("../outside"), TypeError);
  assert.throws(() => client.createChatTurn({}, {}), TypeError);
  assert.equal(calls, 0);
});
