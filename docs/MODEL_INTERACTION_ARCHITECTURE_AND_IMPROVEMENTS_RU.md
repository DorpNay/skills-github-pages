# aLandi — Model Interaction Runtime (MIR): аудит и реестр улучшений

**Срез:** 2026-12-04 · **Live main SHA:** 3930595d33a132c494084e281d1caff03418fd74  
**Статус:** исследование/спецификация; не утверждает, что все модели проверены live.

## 0. Название и границы

Рекомендуемый термин — **Model Interaction Runtime (MIR)**: runtime взаимодействия пользователя, чата, контекста, моделей, провайдеров, инструментов и долговременных запусков. Он точнее «чат/модель», потому что включает routing, inference, streaming/events, memory, approvals, recovery, observability и evaluation.

Документ — техническая карта и improvement register. Единственный P0–P8 acceptance registry остаётся docs/ALANDI_MASTER_PLAN_RU.md. Сохраняем текущую архитектуру: static UI → aServi/FastAPI Gateway → private Ollama и отдельные direct provider adapters. Direct Chat — default; AgentRun — bounded durable task; tools не дают модели полномочий. Никаких изменений хостинга, Pages, DNS/Tunnel, secrets, billing, deployment или передачи приватных данных этим исследованием не выполнялось.

## 1. Краткая оценка текущего состояния

| Слой | FACT на исследованном SHA | Оценка |
|---|---|---|
| Direct Chat | Реализованы streaming, durable turns, idempotency, replay/cancel, single-active-turn guard, Web Locks и recovery slices | Сильная база; P2 overall OPEN |
| Gateway | FastAPI, Ollama, chat completions, durable chat turns, health/readiness, capabilities/models | Архитектурно уместно; live owner host/model не VERIFIED |
| Providers | Gemini, Groq, xAI, Pollinations, Cloudflare Workers AI, OpenRouter, NVIDIA NIM, Hugging Face, Kilo, custom OpenAI-compatible + aServi | В основном OpenAI-compatible adapters; live provider matrix OPEN |
| Routing | Ручной выбор, catalog/cache, attempt provenance | Критический gap: сохранённый cross-provider checkbox не заменяет согласие перед конкретной передачей |
| Context | Client manifest, partial context packet, AgentRun budget | Не доказан единый точный provider-aware packet во всех Direct Chat путях |
| AgentRun/tools | SQLite lifecycle primitives, bounded worker, JSON Schema validator, DAG/approval primitives | Не полноценная multi-agent платформа; arbitrary-code sandbox не принят |
| Local models | Ollama runtime/model artifacts pinned/acquired; primary checkpoint owner-supplied | ARTIFACTS VERIFIED ≠ installed ≠ live inference |
| Voice/multimodal | Local ASR/TTS endpoints/UI slices; flags conditional; mocks | Качество/устройства не VERIFIED |
| Telemetry/evals | Provider provenance, CI, EVALS/evidence | Нужны единые GenAI traces/metrics и eval matrix |

## 2. Фактическая карта

### 2.1 Providers и ключи

Матрица из docs/ALANDI_SYSTEMS_MAP_RU.md и PROVIDER_SETUP.md:

| Provider | API |
|---|---|
| Gemini | generativelanguage.googleapis.com/v1beta/openai |
| Groq | api.groq.com/openai/v1 |
| xAI | api.x.ai/v1 |
| Pollinations | gen.pollinations.ai/v1 |
| Cloudflare Workers AI | account-scoped OpenAI-compatible |
| OpenRouter | openrouter.ai/api/v1 |
| NVIDIA NIM | integrate.api.nvidia.com/v1 |
| Hugging Face | router.huggingface.co/v1 |
| Kilo | api.kilo.ai/api/gateway |
| Custom | user-supplied OpenAI-compatible base URL |
| aServi | owner-controlled private Gateway URL; separate first-party route |

FACT: текущий browser registry в основном использует OpenAI-compatible contract. Отдельный native Anthropic Messages adapter в исследованной матрице не обнаружен. Catalog ограничен 250 models/provider, cache 6h; catalog membership не подтверждает account entitlement, quota, price, capability или inference reachability. Обычные BYOK keys хранятся в browser localStorage; документация прямо признаёт, что любой script страницы потенциально может их прочитать. Это prototype boundary, не multi-user vault.

### 2.2 Gateway и Direct Chat

Подтверждены routes:
- GET /livez, /readyz, /healthz;
- GET /v1/capabilities, /v1/models;
- POST /v1/chat/completions;
- POST /v1/chat/turns;
- GET /v1/chat/turns/{turn_id};
- GET /v1/chat/turns/{turn_id}/events?after_event_seq=N;
- GET /v1/chat/turns/{turn_id}/stream?after_event_seq=N;
- DELETE /v1/chat/turns/{turn_id};
- conditional local POST /v1/audio/transcriptions and /v1/audio/speech.

Durable Direct turns use stable chat_id/turn_id, Idempotency-Key, one active turn per chat and existing agent_run_events with monotonic event_seq. Same key + same request replays the same turn; changed request conflicts. Events are content-free; prompt/output payload is stored separately with encryption. Browser recovery resumes by cursor, preserves partial output, avoids reposting prompt and serializes same-chat sends/recovery with Web Locks.

This does not close all P2: NOW.md leaves divergent sibling-history conflicts, complete context packet, composer lifecycle, exact-head browser/device and live owner Gateway/model acceptance open.

### 2.3 AgentRun, tools, context and voice

Direct Chat is a continuous conversation. AgentRun is a bounded task lifecycle. A role/profile does not grant tool permissions; sequential stages on one model are not independent agents. The AgentRun store is not proof of a complete multi-agent runtime.

P2.15 context work is partial: metadata/digests and bounded AgentRun packet exist; precise model tokenizers, multimodal accounting, full Source Vault lineage and stale-source invalidation remain open.

Tool primitives include schema validation, DAG and approval contracts. The validator does not execute tools. MCP is not an approval system or sandbox. Arbitrary shell/code remains unavailable until real isolation and escape tests.

Voice chain is browser capture → local ASR → selected chat route → local TTS. Mocks do not prove real model quality, microphone/device behavior, AEC/full-duplex or Thai voice. VAD ≠ AEC; half-duplex ≠ full-duplex.

## 3. Improvement register

Priorities below order risk closure; they do not replace P0–P8. Every item requires regression tests and exact-SHA evidence.

### MIR-01 — Consent-before-transfer for cross-provider routing
**P0 / SECURITY · SPECIFIED; implementation gap.**

PROVIDER_SETUP.md owner update 2026-11-28 explicitly says the saved broad checkbox currently appends alternate providers to candidates; a toast after success is too late. Required:
1. Retry exact selected provider+model only, with bounded transient retry; honor Retry-After; no blind 401/403 retries; quota-aware 429.
2. Same-provider model fallback only for explicit model-specific unavailable; show new model ID/reason.
3. Cross-provider transfer requires focused Yes/No before any alternate POST: recipient, reason, data classes, privacy and cost class.
4. No preserves draft/route and returns typed provider_unavailable.
5. Consent is one-request, bound to request digest + destination + data scope. Private memory/files/voice remain first-party-only.
6. Persistent checkbox is not consent.

Implementation sketch:
```ts
type RouteDecision =
 | {kind:"selected"; providerId:string; modelId:string}
 | {kind:"retry"; providerId:string; modelId:string; attempt:number}
 | {kind:"ask_external"; from:Route; to:Route; reason:string; dataClasses:DataClass[]}
 | {kind:"unavailable"; code:string; retryable:boolean};
// No alternate request is sent until exact consent is validated.
```
Acceptance: endpoint interception proves zero alternate POSTs before Yes; No preserves draft/route; Yes grants only exact request/destination/scope; private-scope isolation; bounded retries/cancel; redacted telemetry.

### MIR-02 — Canonical versioned API/event contract
**P0 / CONTRACT · PROPOSAL.**

Pydantic v2 is the server source-of-truth → OpenAPI 3.1/JSON Schema → generated TypeScript SDK. Do not hand-maintain duplicate Python/TS payloads. Contract includes schema_version, stable IDs, route/API family, context packet, capabilities, idempotency, typed errors, migrations and privacy labels. Strict bounds and explicit unknown-field policy.

```python
class ModelRoute(BaseModel):
    provider_id: str
    model_id: str
    api_family: Literal["openai_chat","openai_responses",
                        "anthropic_messages","gemini_native","ollama_native"]

class ChatTurnRequest(BaseModel):
    schema_version: Literal[1]
    chat_id: UUID
    turn_id: UUID
    route: ModelRoute
    messages: list[ChatMessage]
    context: ContextPacket
    capabilities: set[str]
    idempotency_key: str
```
Typed event union: turn.started, message.delta, tool.call.proposed/approved, tool.result, usage.reported, turn.completed/cancelled/failed/interrupted. Monotonic sequence/replay; no prompt, file, secret, token or hidden reasoning in event metadata.

### MIR-03 — Native adapters and exact capability matrix
**P1 / INTEROPERABILITY · PROPOSAL.**

Keep OpenAIChatAdapter for the proven compatible subset. Add native adapters only where a concrete feature requires it: OpenAI Responses, Anthropic Messages, Gemini native, Ollama native; retain generic OpenAICompatibleAdapter. Capability belongs to exact provider+model+API family, not provider alone: text, stream, JSON schema, tools, parallel tools, vision, audio input/output, video frames, reasoning metadata, prompt caching, embeddings, rerank. Support values: native/compatible/partial/unsupported/unknown with evidence docs/live_probe/fixture and verifiedAt. Catalog is not entitlement.

### MIR-04 — Context Packet v2
**P1 / CONTEXT · PARTIAL.**

Each block: source_id/hash/type/scope/offsets/revision/inclusion reason/trust class/token count. Check permissions before retrieval and routing. Retrieved content is untrusted data. Use exact tokenizer when available; otherwise disclose approximation + safety margin. Count image/audio/video separately. Deterministic compaction preserves system policy and user task, records omitted ranges, invalidates stale hashes and dependent cache. UI shows safe manifest/usage, never hidden system prompt.

### MIR-05 — Typed stream lifecycle and recovery
**P1 / LIFECYCLE · IMPLEMENTED slice, acceptance OPEN.**

Preserve current durable endpoints/journal. Reconnect by turn_id + after_event_seq, never new POST. Reconcile uncertain POST first. Cancellation propagates browser→Gateway→upstream. Partial output remains but is marked interrupted/truncated. Retry is explicit. Web Locks + server guard remain. Add divergent sibling-history conflict UX. Test split UTF-8/SSE, multiline, heartbeat, proxy timeout, malformed/final unterminated frame, empty stream, lost POST response, restart and cancel races.

### MIR-06 — MCP + policy + approvals + sandbox
**P1/P2 / SECURITY · primitives exist; execution not VERIFIED.**

Three layers: MCP protocol for tools/resources; aLandi policy/approval for authority; OS sandbox for execution isolation. Model output is untrusted. Validate schema, reject remote $ref, cap size/depth, check principal/scope/resource/egress/deadline/idempotency. Approval is one-time and bound to exact action + canonical args + resource + scope + actor + expiry; recheck after resume. Until rootless podman/gVisor/nsjail/OpenShell isolation and escape tests pass, arbitrary code remains unavailable.

```python
decision = policy.authorize(principal=user_id, capability=tool.capability,
                             resource=canonical_resource(args), scope=chat_scope)
if decision.requires_approval:
    return await approvals.pause(run_id, bind=decision.digest, expires_at=decision.expiry)
return await sandbox.execute(tool, args, limits=tool.limits)
```

### MIR-07 — A2A / AG-UI without second runtime
**P2 / PROTOCOL · PROPOSAL.**

MCP = tools/context plane; A2A = independent remote agents/tasks; AG-UI = typed runtime-to-frontend events. AgentRun remains internal durable lifecycle. Adopt A2A only when independent remote agent boundary exists; use AG-UI as event mapping/adapter, not automatic replacement of current journal. Verify auth, tenancy, ordering, replay and version negotiation.

### MIR-08 — OpenTelemetry GenAI
**P1 / OBSERVABILITY · PROPOSAL.**

Trace context assembly → provider attempt → inference → tool/approval → retrieval → child run. GenAI conventions repository is Development at snapshot: pin and label experimental. Attributes only when known: gen_ai.operation.name, gen_ai.provider.name, gen_ai.request.model, gen_ai.response.model, usage, duration, error type, request IDs. Never export prompt/completion/files/memory/secrets/hidden reasoning/raw tool args. Avoid duplicate token accounting and high-cardinality labels.

### MIR-09 — Versioned model evaluation matrix
**P1 / QUALITY · partial EVALS, matrix OPEN.**

Per exact model+provider+adapter: RU/EN (TH only with golden set), instruction following, factuality/grounding, structured output, tool-call correctness, injection resistance, context recall/precision, long-context degradation, TTFT/total p50/p95, cancellation latency, concurrency/rate limits, provider-reported tokens/cost, modality quality, license/revision/template. Golden set versioned/privacy-safe; separate provider outage from model quality.

### MIR-10 — Model identity/provenance
**P1 / REPRODUCIBILITY · PARTIAL.**

Ollama: tag + manifest digest + /api/show template/parameters + quantization + model SHA + tokenizer/chat template. Hosted: requested ID, resolved response model ID, provider/API family, request ID and date/region if exposed. Do not invent immutable hosted hashes. Review model/tokenizer/projector/voice/dataset licenses separately. Primary model download remains owner-controlled.

### MIR-11 — Model lifecycle/resource scheduler
**P2 / RUNTIME · PROPOSAL.**

One main model for ordinary chat. Helpers only after task eval. Queue/cancel/load/unload/idle timeout; exclusive RAM/VRAM budget; max concurrency; context/output caps; OOM recovery; warm/cold latency and peak memory. No concurrent 2B–4B model loads on reference 8-GB host without measurement.

### MIR-12 — Typed multimodal/voice sub-runtimes
**P2/P3 · PARTIAL.**

Typed content parts text/image/audio/video/document with MIME, bytes/duration/pages/frames, hash, scope, retention and adapter support. Validate uploads, bound concurrency, cancel and clean temporary files. Voice chain capture→VAD→ASR→chat→TTS→playback/cancel. Real model/device quality gates per language.

### MIR-13 — Credential boundary
**P0 / PRIVACY · CURRENT LIMITATION.**

Long-term move provider secrets from public static JS/localStorage to owner-controlled Gateway/OS credential store. If BYOK browser storage remains, disclose threat model, allow revoke/clear, never export/telemetry credentials, isolate scopes. Server vault requires owner gate, auth, tenant isolation, encryption, rotation and audit.

### MIR-14 — Typed errors and truthful health
**P1 · PARTIAL.**

Normalize auth_invalid, permission_denied, quota_exceeded, rate_limited, model_unavailable, provider_unavailable, network_error, timeout, context_too_large, unsupported_capability, invalid_request, stream_incomplete, cancelled, upstream_rejected. Separate liveness, readiness, model discovery, inference reachability, capability and account entitlement. Green means actual completion succeeded, not key/catalog present.

### MIR-15 — Retention/cache/deletion contracts
**P1 · PARTIAL.**

Separate browser shell cache, chat persistence, IndexedDB attachments, encrypted server turn payloads, exact-response cache and model KV/prefix cache. Each needs scope, TTL, invalidation, deletion/export. Never cache partials/errors/dynamic tool/research/media or changed-context responses. Do not claim crypto-erasure without storage proof.

## 4. Standards and protocols (snapshot 2026-12-04)

| Standard/project | Status | aLandi verdict |
|---|---|---|
| OpenAPI 3.1 + JSON Schema | Published | ADOPT for Gateway contract |
| HTTP Structured Fields RFC 9651 | Published RFC | ADOPT where headers require it |
| Idempotency-Key draft-09 (2026-11-21) | IETF Internet-Draft, NOT RFC | ADAPT; label as draft |
| MCP 2026-07-28 | FINAL | ADAPT for tools/resources/prompts, stateless requests, MRTR and auth hardening |
| MCP 2026-12-15 | NOT READY at snapshot | DEFER |
| A2A 1.0.0 | Stable release | DEFER until independent agent boundary |
| AG-UI 1.0 | Published spec | INSPIRE/ADAPT event mapping |
| OpenTelemetry GenAI conventions | DEVELOPMENT | ADAPT pinned snapshot |
| OWASP Top 10 for LLM Apps 2025 | Published | ADOPT threat checklist |
| OAuth 2.0 BCP / PKCE / RFC 9207 | Published | ADOPT where applicable |
| Fetch Streams/SSE/AbortController/Web Locks/BroadcastChannel | Web platform APIs | ADOPT with browser tests |
| FastAPI + Pydantic v2 | Current project stack | ADOPT |
| Ollama native API/model digest | Official API | ADAPT |

Primary sources:
- MCP final spec: https://modelcontextprotocol.io/specification/2026-07-28
- MCP release notes: https://blog.modelcontextprotocol.io/posts/2026-07-28/
- MCP MRTR: https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr
- MCP release tracker: https://plan.modelcontextprotocol.io/releases
- A2A 1.0: https://a2a-protocol.org/latest/specification/
- A2A v1 changes: https://a2a-protocol.org/latest/whats-new-v1/
- AG-UI lifecycle: https://docs.ag-ui.com/spec/1.0/events/lifecycle
- OpenTelemetry GenAI: https://github.com/open-telemetry/semantic-conventions-genai
- OWASP LLM Top 10: https://genai.owasp.org/llm-top-10/
- Idempotency-Key draft: https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/
- FastAPI generated clients: https://fastapi.tiangolo.com/advanced/generate-clients/
- Ollama API: https://github.com/ollama/ollama/blob/main/docs/api.md
- OpenAI Responses: https://platform.openai.com/docs/api-reference/responses
- Anthropic Messages: https://docs.anthropic.com/en/api/messages
- Gemini API: https://ai.google.dev/api

Important status notes: MCP 2026-07-28 is the FINAL version confirmed; tracker listed 2026-12-15 as NOT READY on Dec 4. A2A 1.0.0 is stable. AG-UI lifecycle distinguishes cancelled from failed/succeeded and transport truncation from cancellation. OpenTelemetry GenAI conventions are Development, not stable. Idempotency-Key draft-09 dated 2026-11-21 is an Internet-Draft, not RFC. OWASP 2025 categories: Prompt Injection; Sensitive Information Disclosure; Supply Chain; Data and Model Poisoning; Improper Output Handling; Excessive Agency; System Prompt Leakage; Vector and Embedding Weaknesses; Misinformation; Unbounded Consumption.

## 5. Tool/reuse verdicts

| Tool | Verdict |
|---|---|
| FastAPI + Pydantic + OpenAPI | ADOPT/current |
| Hey API or OpenAPI Generator | ADAPT; select one after generated-client fixture |
| Official MCP SDK | ADAPT; protocol only, not authority/sandbox |
| A2A SDK | DEFER |
| AG-UI | INSPIRE/ADAPT event mapping |
| OpenTelemetry SDK | ADAPT; conventions Development |
| Schemathesis + pytest/httpx | ADOPT for API contract tests |
| Playwright + axe-core | ADOPT/current |
| Ollama | KEEP |
| LiteLLM Proxy | REJECT as wholesale replacement: default fallback semantics conflict with per-request consent/privacy; reference selectively |
| LangGraph/Temporal/Restate/Hatchet | DEFER until measured need |
| Browser BYOK/localStorage | LIMIT/DEPRECATE for stronger privacy posture |

No dependency for fashion. Before reuse pin immutable tag/commit; review full license/NOTICE/transitives, advisories, runtime footprint, privacy/retention, offline closure, tests, migration and rollback.

## 6. Verification matrix

| Layer | Minimum evidence |
|---|---|
| Provider config | Valid credential, endpoint and account entitlement |
| Catalog | Authenticated response; stale/cache state |
| Capability | Exact model/API docs or live probe/fixture |
| Inference | Real completion on exact model; requested vs resolved model |
| Streaming | Real deltas, terminal event, cancel/reconnect |
| Tool | Schema, policy, approval, execution, result |
| Context | Packet manifest, budget, provenance, scope-leak tests |
| Recovery | Lost POST, replay, restart, duplicate tabs, conflict |
| Security | Injection, tool abuse, disclosure, SSRF, output handling |
| Performance | TTFT/total p50/p95, concurrency, peak memory, cancel latency |
| Offline | Network denied after install; no hidden cloud/CDN fallback |
| Device | Exact target host/model/runtime + browser/device tests |

Mocked CI ≠ live inference. Catalog ≠ entitlement. Acquired weights ≠ installed model. A response ≠ model quality. VERIFIED requires exact SHA, environment, command/workflow, test set and result.

## 7. Efficient implementation order

1. MIR-01 routing consent/privacy.
2. MIR-02 canonical schema + generated TS client.
3. MIR-05 durable stream/recovery + divergent-history resolution.
4. MIR-04 context packet/tokenizer/modality budgets.
5. MIR-03 native adapters/capability matrix.
6. MIR-14 typed errors/health + MIR-08 observability.
7. MIR-09 evals + MIR-10 model provenance.
8. MIR-06 read-only MCP/tools → approval → sandboxed side effects.
9. MIR-07 A2A/AG-UI only at justified boundaries.
10. MIR-11/12/13/15 lifecycle, multimodal, secrets and retention.

For each slice: exact main SHA → failing regression → minimal change → focused tests → API/Python/browser checks → exact-head Actions → update existing P2/P3/P7 acceptance + INTEL + NOW. No parallel acceptance registry.

## 8. OPEN / BLOCKED

- P2 Direct Chat overall OPEN; durable/stream slices exist, browser/device and owner Gateway/model acceptance incomplete.
- Context exact tokenizers, multimodal accounting, full lineage and stale invalidation OPEN.
- P7 provider matrix, cost/retention/quota and per-failure cross-provider consent OPEN.
- Browser BYOK/localStorage weaker than server-held credentials.
- No live provider smoke run in this research pass; no external prompt/data sent.
- Ollama/runtime/model not VERIFIED on owner target host.
- AgentRun is not a full independent multi-agent runtime; arbitrary-code sandbox not accepted.
- Voice quality, real microphone/device and full-duplex behavior unverified.

## 9. Provenance

Repository sources: AGENTS.md, NOW.md, docs/ALANDI_MASTER_PLAN_RU.md P2/P7, PROVIDER_SETUP.md, gateway/README_RU.md, gateway/app.py, gateway/agent_runtime/store.py, gateway/agent_runtime/worker.py, gateway/tests/test_chat_turns.py, tests/e2e/alandi-provider.spec.mjs, docs/ALANDI_SYSTEMS_MAP_RU.md, docs/AGENT_ORCHESTRATION_RESEARCH_RU.md, docs/CHAT_SETTINGS_INFORMATION_ARCHITECTURE_RU.md, models/runtime-stack.lock.json, EVALS.md.

Exact source SHA: 3930595d33a132c494084e281d1caff03418fd74. Exact-SHA workflow runs: Lite Gateway Tests #47282208541 SUCCESS; Graphify Code-Only Architecture Pilot #47282208448 SUCCESS; aLandi Server Release Pack #47282208545 SUCCESS. Combined commit status endpoint returned no separate statuses; it does not prove absence of other workflow event types.

External snapshot: MCP 2026-07-28 FINAL; A2A 1.0.0 stable; AG-UI 1.0 lifecycle; OpenTelemetry GenAI Development; OWASP LLM Top 10 2025; IETF Idempotency-Key draft-09; official FastAPI/OpenAPI and Ollama API docs.
