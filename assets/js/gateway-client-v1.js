/**
 * Configured-Gateway transport for the versioned aLandi Direct Chat Gateway API.
 * The module is deliberately framework-free and does not persist credentials.
 */

export class GatewayHttpError extends Error {
  constructor(message, { status = 0, code = "gateway_error", requestId = null, retryable = false } = {}) {
    super(message);
    this.name = "GatewayHttpError";
    this.status = status;
    this.code = code;
    this.requestId = requestId;
    this.retryable = retryable;
  }
}

function normalizeBaseUrl(value) {
  if (typeof value !== "string" || !value.trim()) {
    throw new TypeError("A configured Gateway API base URL is required");
  }
  let url;
  try { url = new URL(value); }
  catch { throw new TypeError("baseUrl must be an absolute HTTP(S) URL"); }
  const hostname = url.hostname.toLowerCase();
  const loopback = hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]" || hostname === "::1";
  if (url.protocol !== "https:" && !(url.protocol === "http:" && loopback)) {
    throw new TypeError("Gateway baseUrl must use HTTPS (HTTP is allowed only for loopback)");
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new TypeError("Gateway baseUrl must not contain credentials, query or fragment");
  }
  const path = url.pathname.replace(/\/+$/, "");
  if (!path.endsWith("/v1")) {
    throw new TypeError("Gateway baseUrl must end in /v1");
  }
  return url.origin + path;
}

function assertTurnId(turnId) {
  if (typeof turnId !== "string" || !/^[A-Fa-f0-9-]{16,128}$/.test(turnId)) {
    throw new TypeError("turnId must match the Gateway v1 identifier contract");
  }
  return encodeURIComponent(turnId);
}

function assertCursor(value, name) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new TypeError(name + " must be a non-negative safe integer");
  }
}

function parseErrorBody(body, status) {
  const error = body && typeof body === "object" && body.error && typeof body.error === "object"
    ? body.error : body;
  const code = typeof error?.code === "string" && /^[a-z0-9_.-]{1,128}$/i.test(error.code)
    ? error.code : "gateway_error";
  const requestId = typeof error?.request_id === "string" && error.request_id.length <= 128
    ? error.request_id : null;
  const retryable = error?.retryable === true || status === 429 || status >= 500;
  return new GatewayHttpError(
    "Gateway request failed (" + status + ", " + code + ")",
    { status, code, requestId, retryable }
  );
}

async function readError(response) {
  let body = null;
  try { body = await response.json(); } catch { /* response may be empty or non-JSON */ }
  return parseErrorBody(body, response.status);
}

function parseSseBlock(block, lastEventId) {
  const event = { id: lastEventId, event: "message", data: [] };
  for (const line of block.split(/\r?\n/)) {
    if (!line || line.startsWith(":")) continue;
    const colon = line.indexOf(":");
    const field = colon < 0 ? line : line.slice(0, colon);
    let value = colon < 0 ? "" : line.slice(colon + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    if (field === "data") event.data.push(value);
    else if (field === "event") event.event = value || "message";
    else if (field === "id" && !value.includes("\0")) event.id = value;
  }
  if (!event.data.length) return null;
  const raw = event.data.join("\n");
  if (raw.length > 1_048_576) {
    throw new GatewayHttpError("Gateway SSE event exceeded the 1 MiB safety limit", {
      code: "stream_event_too_large"
    });
  }
  if (raw === "[DONE]") return { ...event, data: null, done: true };
  let data = raw;
  try { data = JSON.parse(raw); } catch { /* preserve non-JSON SSE payloads */ }
  return { ...event, data, done: false };
}

export function createGatewayClient({ apiKey, baseUrl, fetchImpl = globalThis.fetch } = {}) {
  if (typeof apiKey !== "string" || !apiKey.trim() || /\s/.test(apiKey)) {
    throw new TypeError("A non-empty Gateway bearer key is required");
  }
  if (typeof fetchImpl !== "function") throw new TypeError("fetchImpl must be a function");
  const prefix = normalizeBaseUrl(baseUrl);

  async function request(path, { method = "GET", body, headers = {}, signal } = {}) {
    const response = await fetchImpl(prefix + path, {
      method,
      redirect: "error",
      signal,
      headers: {
        Accept: "application/json",
        Authorization: "Bearer " + apiKey,
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...headers
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
    if (!response.ok) throw await readError(response);
    if (response.status === 204) return null;
    try { return await response.json(); }
    catch {
      throw new GatewayHttpError("Gateway returned an invalid JSON response", {
        status: response.status, code: "invalid_gateway_response"
      });
    }
  }

  return Object.freeze({
    createChatTurn(payload, { idempotencyKey, signal } = {}) {
      if (typeof idempotencyKey !== "string" || !idempotencyKey.trim() || idempotencyKey.length > 200) {
        throw new TypeError("A stable Idempotency-Key (1–200 characters) is required");
      }
      return request("/v1/chat/turns", {
        method: "POST", body: payload, signal,
        headers: { "Idempotency-Key": idempotencyKey }
      });
    },

    getChatTurn(turnId, options = {}) {
      return request("/v1/chat/turns/" + assertTurnId(turnId), options);
    },

    cancelChatTurn(turnId, options = {}) {
      return request("/v1/chat/turns/" + assertTurnId(turnId), { ...options, method: "DELETE" });
    },

    listChatEvents(turnId, { afterEventSeq = 0, limit = 100, ...options } = {}) {
      assertTurnId(turnId);
      assertCursor(afterEventSeq, "afterEventSeq");
      if (!Number.isSafeInteger(limit) || limit < 1 || limit > 500) {
        throw new TypeError("limit must be an integer from 1 to 500");
      }
      const query = new URLSearchParams({
        after_event_seq: String(afterEventSeq),
        limit: String(limit)
      });
      return request("/v1/chat/turns/" + encodeURIComponent(turnId) + "/events?" + query, options);
    },

    async streamChatTurn(turnId, {
      afterEventSeq = 0, signal, onEvent = () => {}, onDone = () => {}
    } = {}) {
      const encodedTurnId = assertTurnId(turnId);
      assertCursor(afterEventSeq, "afterEventSeq");
      if (typeof onEvent !== "function" || typeof onDone !== "function") {
        throw new TypeError("onEvent and onDone must be functions");
      }
      const query = new URLSearchParams({ after_event_seq: String(afterEventSeq) });
      const response = await fetchImpl(
        prefix + "/v1/chat/turns/" + encodedTurnId + "/stream?" + query,
        {
          method: "GET",
          redirect: "error",
          signal,
          headers: {
            Accept: "text/event-stream",
            Authorization: "Bearer " + apiKey
          }
        }
      );
      if (!response.ok) throw await readError(response);
      if (!response.body || typeof response.body.getReader !== "function") {
        throw new GatewayHttpError("Streaming response body is unavailable", {
          status: response.status, code: "stream_unavailable"
        });
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let lastEventId = "";
      let completed = false;

      const dispatch = (block) => {
        const parsed = parseSseBlock(block, lastEventId);
        if (!parsed) return false;
        if (parsed.id) lastEventId = parsed.id;
        if (parsed.done) {
          completed = true;
          onDone({ lastEventId });
          return true;
        }
        onEvent(parsed);
        return false;
      };

      try {
        while (!completed) {
          const { value, done } = await reader.read();
          buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
          let boundary;
          while ((boundary = buffer.search(/\r?\n\r?\n/)) !== -1) {
            const block = buffer.slice(0, boundary);
            const separator = buffer.slice(boundary).match(/^\r?\n\r?\n/)[0];
            buffer = buffer.slice(boundary + separator.length);
            if (dispatch(block)) break;
          }
          if (buffer.length > 1_048_576) {
            throw new GatewayHttpError("Gateway SSE frame exceeded the 1 MiB safety limit", {
              code: "stream_frame_too_large"
            });
          }
          if (done) {
            if (buffer.trim()) dispatch(buffer);
            break;
          }
        }
      } finally {
        if (!completed) {
          try { await reader.cancel(); } catch { /* preserve the original stream outcome */ }
        }
        reader.releaseLock();
      }
      return { completed, lastEventId };
    }
  });
}
