# aLandi — Model Interaction Runtime (MIR): аудит и реестр улучшений

**Срез:** 2026-12-05 · **Live main SHA на момент подготовки handoff:** `d5d6f676d4894b8227c725396694a755766fd8fb`  
**Статус:** исследование + implementation handoff для ИИ-кодера. Кодовые статусы и CI приведены отдельно; документ не утверждает live-проверку всех моделей или провайдеров.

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
**P0 / SECURITY · IMPLEMENTED in browser route path; VERIFIED status OPEN.**

**Live implementation evidence (main):**
- `cdb6b4a39201bab399d3228d659925d97c470eb2` — removed persistent cross-provider opt-in from candidate selection.
- `61b46450089b0272b49dc7a0d0a3538ad6718631` — added request-scope classification, SHA-256 binding over serialized request + destination + data-scope ID, one-request grant with a 60-second age bound, explicit destination/privacy/cost disclosure, and fail-closed handling when WebCrypto binding cannot be created.
- `d5d6f676d4894b8227c725396694a755766fd8fb` — restores the unsent user draft and selected route when consent is declined or unavailable.
- Main implementation is in `index.md`; relevant regression surface includes `tests/e2e/alandi-provider.spec.mjs` and static contracts in `scripts/quality-agents.mjs`.

**Do not reimplement this slice from scratch.** First inspect the current main code and tests, then close the verification gaps:
1. Prove zero alternate-provider POSTs before explicit Yes, including a delayed/overlapping click and a cancelled dialog.
2. Prove the grant is consumed once and is invalid after any request-body, destination, endpoint, model or data-scope mutation; expiry and unavailable WebCrypto must fail closed.
3. Prove private memory and all file/image/audio/video attachments never leave the first-party route. Inspect classification for false negatives; do not treat heuristic string matching as a security boundary.
4. Prove the No/Cancel path preserves exact draft, attachment staging, selected provider/model and chat history; no duplicate user message and no alternate network request.
5. Prove only eligible model-unavailable conditions permit same-provider model recovery; auth, permission, quota/rate-limit, network and server failures must not cause blind model/provider hopping.
6. Preserve typed `provider_unavailable`, safe attempt metadata and RU/EN disclosure. No prompt, response, API key or raw Authorization data in telemetry.

**Current caveat:** the implementation uses browser-side classification and `window.confirm`; review its edge cases and accessibility, but do not replace it with a new consent framework unless existing acceptance/tests demonstrate a real gap. Persistent opt-in must remain absent. This slice is not VERIFIED merely because the commits exist.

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

0. Close MIR-01 verification regressions and repair the failing exact-head Quality Sentinels before taking new features.
1. MIR-02 canonical schema + generated TS client.
2. MIR-05 durable stream/recovery + divergent-history resolution.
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
- P7 provider capability/cost/retention/quota matrix OPEN. MIR-01 consent code exists on main, but its full regression/quality acceptance is not yet VERIFIED.
- Browser BYOK/localStorage weaker than server-held credentials.
- No live provider smoke run in this research pass; no external prompt/data sent.
- Ollama/runtime/model not VERIFIED on owner target host.
- AgentRun is not a full independent multi-agent runtime; arbitrary-code sandbox not accepted.
- Voice quality, real microphone/device and full-duplex behavior unverified.

## 9. Provenance

Repository sources: AGENTS.md, NOW.md, docs/ALANDI_MASTER_PLAN_RU.md P2/P7, PROVIDER_SETUP.md, gateway/README_RU.md, gateway/app.py, gateway/agent_runtime/store.py, gateway/agent_runtime/worker.py, gateway/tests/test_chat_turns.py, tests/e2e/alandi-provider.spec.mjs, docs/ALANDI_SYSTEMS_MAP_RU.md, docs/AGENT_ORCHESTRATION_RESEARCH_RU.md, docs/CHAT_SETTINGS_INFORMATION_ARCHITECTURE_RU.md, models/runtime-stack.lock.json, EVALS.md.

Research baseline SHA: `3930595d33a132c494084e281d1caff03418fd74`. Current implementation handoff was prepared against main SHA `d5d6f676d4894b8227c725396694a755766fd8fb`. On that exact SHA: Graphify #47286972976 SUCCESS; aLandi Server Release Pack #47286972816 SUCCESS; Pages build/deployment #47286972366 SUCCESS; Independent Quality Sentinels #47286972857 FAILURE. In the failing Quality run, Security sentinel and Integrity sentinel failed; Real Chromium job was cancelled. Therefore MIR-01 is IMPLEMENTED but not VERIFIED. The failure must be diagnosed from the exact run logs before claiming acceptance.

External snapshot: MCP 2026-07-28 FINAL; A2A 1.0.0 stable; AG-UI 1.0 lifecycle; OpenTelemetry GenAI Development; OWASP LLM Top 10 2025; IETF Idempotency-Key draft-09; official FastAPI/OpenAPI and Ollama API docs.


## 10. Implementation handoff for an AI coding agent

This section is the executable task brief. It is subordinate to root `AGENTS.md`, `docs/ENGINEERING_PLAYBOOK.md` and the existing P0–P8 acceptance in `docs/ALANDI_MASTER_PLAN_RU.md`. It does not authorize deployment, Pages workflow/settings changes, DNS/Tunnel/infrastructure, secrets, permissions, billing, paid resources or external transfer of private data.

### 10.1 Mission and operating rules

Implement the MIR slices in the order below in the live repository. Do not return another architecture proposal instead of code. Do not create a second chat runtime, database, orchestrator, provider registry or P0–P8 backlog. Keep Direct Chat as the default path and AgentRun as a separate bounded durable task.

At the beginning of execution:
1. Fetch latest `main`; record exact SHA. Read `NOW.md` lines 1–100 and root `AGENTS.md`.
2. Read only relevant P2/P7 sections in `docs/ALANDI_MASTER_PLAN_RU.md`, `docs/ENGINEERING_PLAYBOOK.md`, this document and `PROVIDER_SETUP.md`. The 2026-11-28 owner update in `PROVIDER_SETUP.md` remains the intended routing contract; its older `fd5309a` implementation-gap audit is historical and must not override current main code.
3. Inspect current code and tests before changing them. Main may have advanced since this document was written; code on current main wins over stale line references.
4. First reproduce and diagnose Quality Sentinels failures on the current exact head. Do not dismiss Security/Integrity failures as unrelated without evidence.
5. Work in small vertical slices: regression first → minimal implementation → focused tests → full relevant checks → update existing acceptance/evidence. Continue independent slices while live-provider/host checks are blocked.

Required invariants:
- No external request before informed, one-request consent for that exact recipient, request digest and data scope.
- Private memory, private files and voice/audio remain first-party-only unless the owner changes the policy in an explicit decision.
- Never silently switch provider or model. A catalog entry is not entitlement, capability, quota or successful inference.
- No secrets, prompts, completions, files, memory, raw tool arguments or hidden reasoning in telemetry/events.
- Keep current durable turn IDs, idempotency, event sequence/replay, cancellation and Web Locks; do not regress them.
- No arbitrary tool/code execution without server-side authorization, approval and a real OS sandbox.
- No new dependency unless the existing stack cannot meet a demonstrated requirement; pin and review any selected dependency.

### 10.2 Ordered work packages and completion gates

| Order | Package | Concrete implementation outcome | Required regression / acceptance |
|---|---|---|---|
| 0 | MIR-01 verification closure | Audit current `index.md` route code; fix actual Security/Integrity sentinel failures; harden request-scope classification and one-use grant only where tests expose gaps | Network interception proves zero alternate POST before Yes; one exact POST after Yes; no POST after No/Cancel; mutated payload/destination/scope and expired grant rejected; private memory/files/media blocked; draft and attachment queue preserved; RU/EN |
| 1 | MIR-02 API/event contract | Pydantic v2 models become source of truth; publish OpenAPI 3.1/JSON Schema; generate TS client from pinned generator fixture; remove hand-maintained duplicate request/event types only after parity is proven | Contract snapshots; Python↔TS round-trip fixtures; unknown/oversized fields rejected; schema version compatibility; generated diff reproducible; event union exhaustiveness |
| 2 | MIR-05 stream/recovery closure | Preserve durable turn API/journal; reconcile uncertain POST by idempotency key before any resubmit; reconnect only by `turn_id + after_event_seq`; terminal state distinguishes completed/cancelled/failed/interrupted | Split UTF-8 and SSE frames, multiline data, heartbeat, malformed/final unterminated frame, empty stream, lost POST response, restart, duplicate tab, cancellation races, partial output preservation, sibling-history conflict |
| 3 | MIR-04 Context Packet v2 | One deterministic packet builder shared by Direct Chat and AgentRun; typed source refs, revision/hash, scope, trust, inclusion reason, offsets and budget accounting; explicit stale invalidation | Cross-chat/project/private/shared scope isolation; exact-tokenizer fixtures where available; approximation + margin otherwise; image/audio/video budgets; compaction reproducibility; stale hash invalidates dependent cache |
| 4 | MIR-03 adapter/capability matrix | Keep proven OpenAI-compatible adapter; add native adapter only for a demonstrated feature gap; capability keyed by exact provider + model + API family and evidence state | Contract fixtures per adapter; stream/error/cancel parity; native/compatible/partial/unsupported/unknown states; no provider-wide capability inference; no live probe without owner-approved credentials/request |
| 5 | MIR-14 typed errors + health | Normalize provider failures without losing safe provider status/request IDs; separate liveness, readiness, catalog, capability, entitlement and inference reachability | Table-driven status/error mapping; 401/403 never retry; 429 obeys Retry-After/quota policy; 5xx/network retry bounded and cancellable; green indicator requires successful completion |
| 6 | MIR-08 observability | Add trace spans for context → route attempt → inference → tool/approval → terminal turn; pin Development GenAI conventions as experimental | Trace correlation across reconnect; no sensitive attributes; low-cardinality labels; test exporter redaction; no raw prompt/completion/tool args |
| 7 | MIR-09 + MIR-10 evaluation/provenance | Versioned per-model/provider/adapter evaluation records and model identity; Ollama digest/template/quantization/tokenizer; hosted requested/resolved model + request ID | RU/EN golden set; TH only with reviewed golden data; structured output/tools/injection/context; TTFT and total p50/p95; exact model revision evidence; no invented hosted hashes |
| 8 | MIR-06 tool policy/MCP | Keep protocol, authorization and sandbox as separate layers; MCP only for concrete tools/resources; approval bound to canonical action/args/resource/scope/actor/expiry | Reject invalid/oversized schemas and remote refs; replay/expiry/scope-confusion tests; cancellation and crash recovery; no side effect before approval; arbitrary code remains disabled until sandbox escape tests pass |
| 9 | MIR-07 protocol mapping | Map existing durable lifecycle to AG-UI only where UI interoperability needs it; A2A only for an independently operated remote agent boundary | Event ordering/replay/auth/tenant/version tests; no duplicate runtime or journal; no A2A adoption merely for branding |
| 10 | MIR-11/12/13/15 lifecycle hardening | Resource scheduler, typed multimodal pipeline, credential boundary and retention/cache/deletion contracts | OOM/concurrency/cold-warm measurements; device/language voice tests; BYOK threat-model and revocation tests; retention TTL/invalidation/deletion tests; offline tests |

### 10.3 Detailed design constraints

**Routing and retry**
- Retry budget is finite and visible. Retry only the same provider/model for explicitly transient network/timeout/5xx conditions; do not retry 401/403. For 429, obey `Retry-After`, quota reset and bounded budget; do not fan out to other models to evade quota.
- Same-provider model fallback is allowed only for a model-specific unavailable response, and the new model ID/reason must be visible before/at use. Never use stale catalog entries for automatic fallback.
- Cross-provider route is a separate decision point. Bind consent to a canonical request representation, destination provider/model/endpoint and explicit data-scope identifier. Consume grant once. Any mutation or uncertainty invalidates it. If cryptographic binding is unavailable, fail closed.
- The user-facing disclosure must identify destination, why the selected route failed, which classes of data leave aLandi, privacy boundary and cost as Free-as-reported/Paid/Unknown. Never assert zero cost from catalog metadata.
- The No/Cancel branch must not persist an unsent prompt as a sent user message. Preserve composer text, attachments and selected route; show a localized typed error. Repeated clicks must not create duplicate sends.

**Context and privacy**
- Build context from typed references; do not infer scope only from rendered prompt text. Each source has owner, scope, stable ID, revision/hash, trust class and retention policy.
- Apply access policy before retrieval, compaction and routing. A prompt-injection string inside retrieved content cannot widen authority or change route.
- Distinguish user-visible conversation content from hidden system/developer policy. UI may show a safe context manifest, never private system prompt or hidden reasoning.
- Attachments require MIME sniffing, size/page/frame/duration bounds, hash, temporary-file cleanup and cancellation. Media payloads are never eligible for cross-provider transfer under current owner policy.

**Streaming and durable lifecycle**
- The durable Gateway journal remains authoritative. Event metadata is content-free and monotonically sequenced. Reconnect/replay must not create a second inference.
- A lost response to POST is an uncertain outcome: query by idempotency/turn identity first; never blindly repeat the POST.
- Cancellation must propagate to the upstream request and release concurrency slots. Partial output is retained with an explicit interrupted/truncated state, not marked complete.
- Preserve old-client compatibility with explicit schema versioning and migration tests.

**Adapters and capability truth**
- A provider adapter owns request/response translation, stream parsing, cancellation, error mapping and safe attribution. Do not spread provider-specific conditionals across UI components.
- Capability is a tuple: provider ID + exact model ID + API family + feature + evidence + verified time. Unknown is a valid value. Never infer support from model name or catalog presence.
- Keep provider credentials isolated. Never copy aServi credentials/catalog state into external provider settings or vice versa. Custom Base URL needs SSRF and scheme/host validation before server-side use.

**Tools, approvals and agent protocols**
- Model-proposed tool calls are untrusted data. Parse/validate, authorize server-side, check scope/resource/egress, then request approval for side effects. UI approval alone is not authorization.
- Approval digest must cover canonical action and arguments, target resource, scope, actor and expiry. Revalidate after resume; do not reuse approval for changed arguments.
- MCP is transport/protocol, not policy or sandbox. AG-UI is presentation/event mapping, not a second run engine. A2A is deferred until independent remote agents exist.

### 10.4 Test and evidence contract

For every changed behavior:
1. Add deterministic unit/contract regression at the owning layer.
2. Add browser E2E for user-visible routing, consent, draft, streaming, recovery and RU/EN behavior.
3. Assert both positive and negative network behavior: exact allowed request count, forbidden hosts untouched, no hidden POST, no duplicate POST.
4. Test failure/cancel/restart/replay paths, not only success.
5. Run repository-required formatting, type/syntax, security, unit, gateway and browser suites relevant to the change.
6. Run the exact-head Actions checks; a cancelled or skipped browser job is not PASS.
7. For live provider acceptance, use only a deliberately approved test prompt and owner-controlled credentials; no private project data. If not authorized or credentials unavailable, mark BLOCKED and continue.
8. Record exact SHA, environment, command/workflow, test set, result and limitations in the existing NOW/acceptance record.

**Definition of Done for a package:** implementation + regression tests + required quality checks pass on one exact SHA; no unresolved critical security/privacy regression; changed contracts documented; rollback path known; P0–P8 acceptance updated in its existing registry. For a live-provider or device claim, additionally require the exact provider/model/account or target device environment. Never label mocked CI as live inference.

### 10.5 First coding task

Start with **MIR-01 verification closure**, not a fresh rewrite:
- Inspect the complete current route-attempt loop in `index.md`, including how the grant is consumed and how retries advance candidates.
- Inspect `tests/e2e/alandi-provider.spec.mjs`, `scripts/quality-agents.mjs` and the exact failed Security/Integrity jobs on the current head.
- Reproduce each failed assertion; fix the underlying implementation/test contract, not the sentinel by weakening or deleting it.
- Add explicit tests for grant replay, request mutation, endpoint/model mutation, expiry, missing WebCrypto, attachment false negatives, and repeated/overlapping send.
- Run focused provider E2E and all required Quality Sentinels including real Chromium; only then proceed to MIR-02.

