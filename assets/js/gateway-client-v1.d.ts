export type GatewayRunState =
  | "queued" | "running" | "waiting_approval" | "verifying"
  | "succeeded" | "failed" | "cancelled" | "budget_exhausted" | "needs_human";

export interface DirectChatTurnCreateV1 {
  schema_version?: "1.0";
  chat_id: string;
  turn_id: string;
  request: Record<string, unknown>;
}

export interface DirectChatTurnAcceptedV1 {
  schema_version: "1.0";
  turn_id: string;
  chat_id: string;
  state: GatewayRunState;
  last_event_seq: number;
  status_url: string;
  events_url: string;
  stream_url: string;
}

export interface DirectChatTurnSnapshotV1 {
  schema_version: "1.0";
  turn_id: string;
  chat_id: string;
  state: GatewayRunState;
  last_event_seq: number;
  updated_at: number;
}

export interface DirectChatTurnCancelV1 {
  schema_version: "1.0";
  turn_id: string;
  state: "cancelled";
}

export interface DirectChatSSEChunkV1 {
  id: string;
  model?: string | null;
  choices: Array<{
    index: 0;
    delta: { content?: string | null };
    finish_reason: "stop" | null;
  }>;
}

export interface DirectChatSSEErrorFrameV1 {
  error: {
    message: string;
    code?: string | null;
    type: string;
    terminal: boolean;
  };
}

export interface DirectChatEventPageV1 {
  schema_version: "1.0";
  turn_id: string;
  state: GatewayRunState;
  events: Array<{
    event_id: number;
    run_id: string;
    event_seq: number;
    task_id: string | null;
    event_type: string;
    from_state: GatewayRunState | null;
    to_state: GatewayRunState | null;
    metadata: Record<string, unknown>;
    occurred_at: number;
  }>;
  last_event_seq: number;
  next_after_event_seq: number;
}

export interface GatewayHttpErrorOptions {
  status?: number;
  code?: string;
  requestId?: string | null;
  retryable?: boolean;
}

export class GatewayHttpError extends Error {
  constructor(message: string, options?: GatewayHttpErrorOptions);
  readonly status: number;
  readonly code: string;
  readonly requestId: string | null;
  readonly retryable: boolean;
}

export interface GatewaySSEEvent<T = unknown> {
  id: string;
  event: string;
  data: T;
  done: false;
}

export interface GatewayStreamOptions {
  afterEventSeq?: number;
  signal?: AbortSignal;
  onEvent?: (event: GatewaySSEEvent<DirectChatSSEChunkV1 | DirectChatSSEErrorFrameV1>) => void;
  onDone?: (result: { lastEventId: string }) => void;
}

export interface GatewayClient {
  createChatTurn(
    payload: DirectChatTurnCreateV1,
    options: { idempotencyKey: string; signal?: AbortSignal }
  ): Promise<DirectChatTurnAcceptedV1>;
  getChatTurn(turnId: string, options?: { signal?: AbortSignal }): Promise<DirectChatTurnSnapshotV1>;
  cancelChatTurn(turnId: string, options?: { signal?: AbortSignal }): Promise<DirectChatTurnCancelV1>;
  listChatEvents(
    turnId: string,
    options?: { afterEventSeq?: number; limit?: number; signal?: AbortSignal }
  ): Promise<DirectChatEventPageV1>;
  streamChatTurn(turnId: string, options?: GatewayStreamOptions): Promise<{
    completed: boolean;
    lastEventId: string;
  }>;
}

export function createGatewayClient(options: {
  apiKey: string;
  basePath?: string;
  fetchImpl?: typeof fetch;
}): GatewayClient;
