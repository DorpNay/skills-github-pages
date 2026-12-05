import assert from "node:assert/strict";
import test from "node:test";
import { createGatewayClient, GatewayHttpError } from "../assets/js/gateway-client-v1.js";

const TURN_ID = "0123456789abcdef0123456789abcdef";

test("Direct Chat creation sends the stable idempotency header and bearer auth", async () => {
  let captured;
  const client = createGatewayClient({
    apiKey: "local-test-key",
    baseUrl: "https://gateway.example.test/v1",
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

  assert.equal(captured.url, "https://gateway.example.test/v1/chat/turns");
  assert.equal(captured.init.method, "POST");
  assert.equal(captured.init.headers.Authorization, "Bearer local-test-key");
  assert.equal(captured.init.headers["Idempotency-Key"], "turn-" + TURN_ID);
  assert.equal(JSON.parse(captured.init.body).turn_id, TURN_ID);
});

test("stream parser handles split UTF-8/SSE frames, heartbeats and [DONE]", async () => {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(
    'id: 1\r\ndata: {"id":"' + TURN_ID + '","choices":[{"index":0,"delta":{"content":"Привет"},"finish_reason":null}]}\r\n\r\n: heartbeat\r\n\r\nid: 2\ndata: [DONE]\n\n'
  );
  const splitAt = bytes.indexOf(0xd0) + 1;
  assert.ok(splitAt > 0, "test payload must contain a multi-byte UTF-8 character");
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(bytes.slice(0, splitAt));
      controller.enqueue(bytes.slice(splitAt));
      controller.close();
    }
  });
  const client = createGatewayClient({
    apiKey: "local-test-key",
    baseUrl: "https://gateway.example.test/v1",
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
  assert.equal(events[0].data.choices[0].delta.content, "Привет");
  assert.deepEqual(done, [{ lastEventId: "2" }]);
  assert.deepEqual(result, { completed: true, lastEventId: "2" });
});


test("an unterminated final SSE frame is delivered without claiming stream completion", async () => {
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(
        'id: 3\ndata: {"id":"' + TURN_ID + '","choices":[{"index":0,"delta":{"content":"tail"},"finish_reason":null}]}'
      ));
      controller.close();
    }
  });
  const client = createGatewayClient({
    apiKey: "local-test-key",
    baseUrl: "https://gateway.example.test/v1",
    fetchImpl: async () => new Response(body, {
      status: 200, headers: { "Content-Type": "text/event-stream" }
    })
  });
  const events = [];
  const result = await client.streamChatTurn(TURN_ID, { onEvent: (event) => events.push(event) });
  assert.equal(events.length, 1);
  assert.equal(events[0].data.choices[0].delta.content, "tail");
  assert.deepEqual(result, { completed: false, lastEventId: "3" });
});

test("HTTP errors are typed without exposing raw response payloads", async () => {
  const client = createGatewayClient({
    apiKey: "local-test-key",
    baseUrl: "https://gateway.example.test/v1",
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
  assert.throws(() => createGatewayClient({ apiKey: "key", baseUrl: "https://evil.test/not-v1", fetchImpl }), TypeError);
  assert.throws(() => createGatewayClient({ apiKey: "key", baseUrl: "http://192.0.2.1/v1", fetchImpl }), TypeError);
  const client = createGatewayClient({ apiKey: "key", baseUrl: "https://gateway.example.test/v1", fetchImpl });
  assert.throws(() => client.getChatTurn("../outside"), TypeError);
  assert.throws(() => client.createChatTurn({}, {}), TypeError);
  assert.equal(calls, 0);
});
