# aLandi — Model Interaction Runtime (MIR): аудит и реестр улучшений

**Срез исследования:** 2026-12-05 · **Последняя implementation revalidation:** UI/browser code SHA `e628c67c7d7ecfd2d6c1b12c459a75012c4dc099`; Gateway/OpenAPI/codegen SHA `caeb7a0c3f597cf4a137a2b3b3552d42aa6944b1`; documentation checkpoint main `ffaab20e09a862b083eb6481ecf36aa50b5acf38` · **Точечное внедрение MIR-02:** AgentRun v1, Direct Chat durable-turn v1, OpenAPI 3.1.2 and types-only CI generation; полная revalidation внешнего landscape не выполнялась.  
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
| Local models | Ollama runtime/model artifacts pinned/acquired; Stage 1 abliterated Qwen3.5-4B primary is registry-pinned, not installed on owner host | ARTIFACTS VERIFIED ≠ installed ≠ live inference |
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

### MIR-01 — Consent-before-route-change for model/provider recovery
**P0 / SECURITY · IMPLEMENTED in browser route path; VERIFIED status OPEN.** Every change from the selected model/provider to an alternate model or provider requires fresh per-request consent.

**Live implementation evidence (main):**
- `cdb6b4a39201bab399d3228d659925d97c470eb2` — removed persistent cross-provider opt-in from candidate selection.
- `61b46450089b0272b49dc7a0d0a3538ad6718631` — added request-scope classification, SHA-256 binding over serialized request + destination + data-scope ID, one-request grant with a 60-second age bound, explicit destination/privacy/cost disclosure, and fail-closed handling when WebCrypto binding cannot be created.
- `d5d6f676d4894b8227c725396694a755766fd8fb` — restores the unsent user draft and selected route when consent is declined or unavailable.
- `dd11c39bfabc1350c8d477131b9078e1a8d7edab` — requires consent for same-provider model changes as well as provider changes, localizes the data-scope summary (including private memory and attachments), and distinguishes same-provider processing from a new provider recipient.
- Main implementation is in `index.md`; regression surface includes `tests/e2e/app.spec.mjs`, `tests/e2e/alandi-provider.spec.mjs` and static contracts in `scripts/quality-agents.mjs`.

**Do not reimplement this slice from scratch.** First inspect the current main code and tests, then close the verification gaps:
1. Prove zero alternate-model/provider POSTs before explicit Yes, including a delayed/overlapping click and a cancelled dialog. Test same-provider model changes separately from cross-provider hops.
2. Prove the grant is consumed once and is invalid after any request-body, destination, endpoint, model or data-scope mutation; expiry and unavailable WebCrypto must fail closed.
3. Prove personal memory never leaves aServi; attachments cannot be forwarded to a different provider during fallback. A same-provider model change may retain the selected provider's data only after explicit approval. Inspect classification for false negatives; do not treat heuristic string matching as a security boundary.
4. Prove the No/Cancel path preserves exact draft, attachment staging, selected provider/model and chat history; no duplicate user message and no alternate network request.
5. Prove only eligible model-unavailable conditions may propose same-provider model recovery; every model/provider change still requires explicit approval. Auth, permission, quota/rate-limit, network and server failures must not cause blind model/provider hopping.
6. Preserve typed `provider_unavailable`, safe attempt metadata and RU/EN disclosure. No prompt, response, API key or raw Authorization data in telemetry.

**Current caveat:** the implementation uses browser-side classification and `window.confirm`; review its edge cases and accessibility, but do not replace it with a new consent framework unless existing acceptance/tests demonstrate a real gap. Persistent opt-in must remain absent. This slice is not VERIFIED merely because the commits exist.

**Review hardening (2026-12-06):** the consent destination digest must cover the complete effective HTTP endpoint, including its query string (but not the fragment, which is not sent in HTTP). The browser re-computes the binding after the confirmation dialog and fails closed if the request, destination or data-scope binding changes. A focused browser regression rejects a digest mutation between approval and dispatch. This closes one identified binding gap; MIR-01 remains `VERIFIED OPEN` until the remaining acceptance matrix and exact-head browser checks pass.

### MIR-02 — Canonical versioned API/event contract
**P2/P3/P7 cross-cutting foundation · OWNER-SPECIFIED through P3.6 · PARTIAL / IMPLEMENTED; AgentRun v1 and Direct Chat request/response, typed event-page, SSE and private OpenAPI 3.1.2 contracts IMPLEMENTED; types-only TypeScript generation runs in CI. Exact-head browser acceptance and shared Python/TypeScript fixtures remain OPEN.**

**Repository fact:** FastAPI keeps docs_url, redoc_url and openapi_url disabled publicly. The private `gateway/contracts/openapi_v1.py` exporter is the canonical OpenAPI 3.1.2 surface. AgentRun and Direct Chat routes now validate their v1 request/response/event contracts; unrelated Gateway routes remain outside this slice and must be inventoried before claiming complete route coverage. The existing `index.md` fetch bridge remains the sole browser lifecycle owner for durable Direct Chat; do not add a second transport. A pinned Hey API types-only generation job emits and compiles a private TypeScript artifact in CI; generated output is not a runtime dependency or a second SDK. Pydantic 2.14.1 is explicitly pinned in `pyproject.toml` and `gateway/requirements.txt`. Durable Direct Chat and AgentRun retain their existing IDs, idempotency, SQLite journal and event cursors.

**2026-12-05 first implementation slice (PARTIAL):** Pydantic 2.14.1 is a direct, explicitly pinned dependency in both supported manifests and the lock. `gateway/contracts/` provides a strict shared base plus `DataScopeV1`, `GatewayErrorV1`, `ModelRouteV1`, `ModelCapabilityV1` and `UsageReportV1`. Regression covers unknown-field/secret rejection, exact route identity, evidence, UTC timestamps, bounds, null-versus-zero usage semantics and Draft 2020-12 schema validity. These shared/provider primitives are not yet wired into every unrelated Gateway route; this does not block the narrower AgentRun/Direct Chat v1 contract.

**2026-12-05 AgentRun v1 route integration (PARTIAL / IMPLEMENTED):** the existing authenticated `GET /v1/agent-runs/profiles` now serializes `AgentRunCapabilityCatalogV1`, and the bounded-body `POST /v1/agent-runs` now validates `AgentRunRequestV1`. Both contracts are strict, reject unknown fields and unsupported schema versions, and carry `schema_version: "1.0"`. Catalogue validation is tied to the current worker allowlists and serial topology; it rejects duplicate models, unknown roles/strategies, tools, filesystem/network access and concurrency beyond one. The browser client sends v1 requests and fails closed on an unknown catalogue version. No runtime powers are enabled; AgentRun remains disabled by default and coder remains text-only. Regression covers version negotiation, scope binding, invalid/unknown fields, attempted capability escalation and Draft 2020-12 schema validity. Direct Chat request/response migration, typed event unions, canonical OpenAPI export and generated TypeScript transport remain open.

**2026-12-05 Direct Chat durable-turn v1 integration (IMPLEMENTED; exact-head browser verification OPEN):** `DirectChatTurnCreateV1` validates the exact `{chat_id, turn_id, request}` envelope; `Idempotency-Key` stays in the header. The nested request remains the established OpenAI-compatible payload and passes through `validate_payload`, preserving model/message/no-tools policy. Accepted, status and cancellation responses use strict v1 contracts and turn-bound relative resource paths. The existing browser bridge in `index.md` is the sole owner of ordinary Direct Chat durable turns: it intercepts eligible local text-only streams, persists only turn ID/Gateway URL/SHA-256 request fingerprint/event cursor (never prompt or key), uses cryptographically random IDs, rejects insecure non-loopback HTTP/redirects, and recovers via status + `turn_id` + `after_event_seq` without reposting. WebCrypto or required local storage absence fails closed. No new runtime, DB, event store, ID format, retry policy or persistence layer was introduced.

**2026-12-05 Direct Chat journal/replay/SSE v1 integration (IMPLEMENTED):** event pages carry `schema_version: 1.0`, turn-bound monotonic cursors and strict typed variants for known emitted event kinds; unknown historical/future kinds remain readable through an opaque compatibility variant. SSE frames validate as OpenAI-compatible one-choice chunks or bounded terminal/non-terminal errors; `[DONE]`, numeric IDs, heartbeat comments and wire payload remain compatible. The response advertises `X-aLandi-Stream-Contract: 1.0`, exposed through CORS. No journal schema or historical row was migrated.

**Target pipeline:**

```text
Pydantic v2 models + explicit validation rules
        |
        +-- runtime request/response validation
        +-- authenticated GET /v1/contracts/openapi.json (OpenAPI 3.1 export)
        +-- deterministic gateway/contracts/openapi.v1.json generated into Server Release Pack
                     |
                     v
          OpenAPI 3.1.2 + JSON Schema 2020-12
                     |
          pinned, reproducible code generation
                     v
     typed TS Gateway client + generated declarations
                     |
          thin browser transport adapter
                     v
          existing Direct Chat / AgentRun UI
```

OpenAPI 3.2.1 is the latest published OAS version at this research snapshot. It adds useful streaming/media and tag improvements, but the current FastAPI/Pydantic and candidate generator/validator toolchain must be proven compatible before selecting it. Use **OpenAPI 3.1.2 + JSON Schema 2020-12 as the initial interoperability target**, run a small 3.2.1 compatibility fixture, and do not advertise 3.2.1 support until the whole toolchain passes. The public docs/OpenAPI endpoint stays disabled; CI/build tooling may export the schema locally.

**Contract ownership and modules (adapt exact paths after checking current tree):**
- gateway/contracts/common.py: strict common types, opaque IDs, UTC timestamps, bounded strings/arrays, privacy/data-scope enums, typed errors and safe provider metadata.
- gateway/contracts/chat_v1.py: legacy OpenAI-compatible completion contract, Direct Chat create/status/cancel responses and text-only constraints.
- gateway/contracts/agent_run_v1.py: AgentRun submit/snapshot/task/profile contracts; tools and side effects remain disabled unless existing gates authorize them.
- gateway/contracts/events_v1.py: durable journal event discriminated union and separate public SSE frame contracts.
- gateway/contracts/provider_v1.py: route identity and normalized capability/usage/error contracts; provider-specific wire payloads remain inside adapters.
- scripts/export_openapi.py (or existing build-script location): deterministic schema export from the actual configured app without enabling a public /openapi.json endpoint.
- scripts/generate_gateway_client.*: pinned generator invocation; fail CI if generated output is stale.
- Generated files live in one clearly marked directory and are never hand-edited. Do not create a second API registry.

**Pydantic rules:**
- Declare and pin Pydantic v2 explicitly in pyproject.toml; choose a version compatible with the pinned FastAPI, lock it in the existing uv lock and update only through the normal dependency/security process.
- Use ConfigDict(extra="forbid", strict=True) for aLandi-owned request/event contracts. Use bounded Field(max_length=...), min_length, numeric bounds, explicit enums and discriminated unions. Do not silently coerce IDs, booleans, counters or timestamps.
- Keep explicit provider-compatible passthrough models separate. Preserve the existing OpenAI-compatible allowlist/semantics; unknown vendor extensions must not leak through by accident. Add a named, reviewed extension field only when an adapter needs it.
- Preserve read_limited_body before parsing. For endpoints with strict byte caps, parse bounded bytes through model_validate_json / TypeAdapter.validate_json; do not replace bounded streaming reads with an unbounded FastAPI body parse.
- Use JSON Schema generation in the correct validation/serialization mode. Test aliases, nullable/optional fields, discriminators, unions, date-time, bytes/media references and custom validators against the generated artifact. Pydantic schema generation is not proof that every external consumer interprets every keyword identically.
- Keep docs disabled in the deployed Gateway. Do not expose internal routes, admin schemas or server configuration in a public static site.

**Canonical request/response shapes:**
- ChatCompletionRequestV1: existing OpenAI-compatible fields accepted by validate_payload; preserve current model allowlist, roles, token/stream options, no unsupported tool payload on Direct Chat. Do not replace the existing public request with a new proprietary chat format.
- DirectChatTurnCreateV1: exact body {chat_id, turn_id, request}; keep Idempotency-Key in the HTTP header, not duplicated in JSON. Keep existing stable ID patterns and reject malformed/oversized identifiers without forcing a UUID migration.
- DirectChatTurnAcceptedV1: turn_id, chat_id, state, last_event_seq, status_url, events_url, stream_url.
- DirectChatTurnSnapshotV1: turn_id, chat_id, typed terminal/current state, last_event_seq, UTC updated_at.
- AgentRunCreateV1 / AgentRunSnapshotV1: match current profile/strategy/scope/context/idempotency behavior; no new tool permissions are implied by schema fields.
- ModelRouteV1: provider_id, exact model_id, api_family, optional non-secret endpoint identity. Never serialize credentials, raw headers or bearer tokens.
- ModelCapabilityV1: exact provider+model+API-family key, feature, state (native/compatible/partial/unsupported/unknown), evidence type, source/version and verified timestamp. Catalog presence must not be represented as entitlement or live inference.
- UsageReportV1: nullable provider-reported input/output/cache/reasoning token counts and timings with provenance. Do not estimate cost or token counts as if provider-reported.
- GatewayErrorV1: stable code, localized-safe message, retryable, optional safe provider_status and request_id. Map HTTP errors consistently. Evaluate RFC 9457 Problem Details for future additive responses; do not break existing detail/error consumers during the first contract migration.

**Idempotency contract:**
- Scope key uniqueness by authenticated owner/tenant + operation + chat/run scope; bind it to a canonical request fingerprint that excludes volatile trace headers but includes model, route, context references, schema version and all side-effect-relevant fields.
- Same key + same fingerprint returns the same durable turn/run and replay-safe identity. Same key + changed fingerprint returns typed 409. Concurrent duplicates must not start two upstream model requests.
- Document the retention window and behavior after expiry; never imply exactly-once remote execution. Gateway can deduplicate its own creation; a remote provider's charge/action is outside the Gateway transaction.
- IETF Idempotency-Key draft-09 (November 2026) is still an Internet-Draft, not an RFC. It specifies an RFC 9651 Structured Field String. Current Gateway accepts its established bounded unquoted header form. Preserve existing clients for v1; if adopting quoted Structured Fields, do so as a separately tested compatibility migration, not an accidental parser change.

**Event contract — keep two layers distinct:**
1. **Durable journal envelope**: existing event_id, per-run monotonic event_seq, run_id, stable event_type, UTC timestamp and typed bounded metadata. Keep SQLite append-only/WAL semantics and legacy after_event_id compatibility. Add schema_version in a backward-compatible way; do not rewrite historic rows just to rename events.
2. **Public stream frame**: existing Direct Chat SSE/OpenAI-compatible chunk contract, plus typed terminal/error frames. Document text/event-stream, frame IDs, after_event_seq, heartbeat, terminal semantics and the mapping from journal events to wire frames. AgentRun event JSON remains a separate API response.

Use a Pydantic discriminated union over the actual existing event names (including run_created, run_started, assistant_delta, run_succeeded, run_failed, run_cancelled, run_needs_human, turn_interrupted, and task lifecycle names). Preserve unknown historic event names as an explicit legacy/unknown compatibility variant for reads only; new writes must be allowlisted. Each event's metadata has its own strict model. For Direct Chat, assistant_delta journal metadata remains counters/checkpoints only; actual prompt/output stays in the encrypted payload vault. Never place prompt, completion, attachment, API key, raw tool arguments/results, hidden reasoning or private source content in event metadata.

**Generated TypeScript client:**
- Evaluate @hey-api/openapi-ts first (MIT, TypeScript SDK/type/schema plugins; current docs require Node.js 22+), and OpenAPI Generator TypeScript Fetch (Apache-2.0) as the comparison fixture. Pin exact package versions and npm lockfile. Select one based on output stability, OAS 3.1.2 handling, readable types, browser Fetch support, bundle size, generated diff and maintenance burden.
- Do not migrate the whole 180 KB index.md UI to TypeScript. Extract only the Gateway transport/typed request/response boundary into a small TS module, compile to browser ESM JS, and let the existing UI call it. If the actual static build cannot consume ESM cleanly, prefer generated type declarations + a thin reviewed JS adapter rather than introducing a large bundler.
- Generated client must support AbortSignal/cancellation, authorization injection from the existing secure boundary (never hard-code keys), trace/idempotency headers, SSE streaming separately from ordinary JSON methods, no-store/cache policy and safe typed error decoding. The generated client must not create a second retry/fallback policy.
- Build-time generation uses Node 24 in CI/dev only; the deployed/offline Gateway/browser runtime must not require Node, npm, registry access or codegen. Vendor no generator runtime or network-loaded SDK.

**MIR-02 acceptance / regression:**
1. Contract parity: every current public Gateway route has request, success and error schema or is explicitly excluded with a reason. No undocumented request keys; no accidentally exposed admin/secret/config route.
2. Generate OpenAPI deterministically twice; output hash identical; generated TypeScript diff is clean on a second run.
3. Python validation and TS client share fixtures for valid, invalid, boundary, unknown-field, optional/null, Unicode/RU/EN, large body and discriminated-union cases.
4. Exercise OpenAPI/JSON Schema with an independent validator. Use existing jsonschema Draft 2020-12; add Schemathesis only as a dev dependency after a safe local fixture demonstrates value. Do not fuzz live providers or owner data.
5. Test all direct chat/AgentRun request and response shapes, HTTP status, headers, error codes, idempotency, replay cursors and backward compatibility against current E2E fixtures.
6. Test SSE chunk splitting across UTF-8 boundaries, multiple events per chunk, comments/heartbeats, terminal/cancel/error and reconnect cursor. SSE wire frames must not be validated as one giant JSON document.
7. Contract migration: current clients and persisted journal rows remain readable; old event IDs/cursors remain supported through the accepted migration window; schema version mismatch fails safely with a typed error.
8. Security: reject oversized/deep JSON, duplicate/unknown fields, invalid IDs, untrusted remote schema refs, unexpected media types and unauthorized object scopes. Do not reflect secrets or raw validation input in error messages.
9. Run Python 3.12/3.13/3.14 Gateway matrix, contract tests, security/integrity sentinels, exact-head Chromium and RU/EN UI tests. No live provider request is needed for MIR-02.
10. Record exact SHA, environment, generator versions, OpenAPI version, JSON Schema dialect, test commands and results. Mark VERIFIED only after all required gates pass.

**MIR-02 must not do:** rename the existing Direct Chat API; move inference into Pages; expose OpenAPI/docs publicly; replace SQLite or the current event journal; merge Direct Chat and AgentRun into one new runtime; add an API gateway/proxy/orchestrator; introduce provider fallback; turn catalog metadata into capability proof; or transfer private data to a cloud generator/test service.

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

## 4. Standards and protocols (research snapshot 2026-12-05)

| Standard/project | Status | aLandi verdict |
|---|---|---|
| OpenAPI 3.2.1 (latest) / 3.1.2 | Published 2026-09-10 / 2025-09-19 | ADOPT 3.1.2 first for compatibility; test 3.2.1 before upgrade |
| JSON Schema 2020-12 | Current published dialect | ADOPT for schema validation |
| HTTP Structured Fields RFC 9651 | Published RFC | ADOPT where headers require it |
| Problem Details RFC 9457 | Published RFC | ADAPT additive typed errors; preserve v1 clients |
| Idempotency-Key draft-09 (2026-11-21) | IETF Internet-Draft, NOT RFC | ADAPT; label as draft |
| MCP 2026-07-28 | FINAL | ADAPT for tools/resources/prompts, stateless requests, MRTR and auth hardening |
| MCP 2026-12-15 | NOT READY at snapshot | DEFER |
| A2A 1.0.0 | Stable release | DEFER until independent agent boundary |
| AG-UI 1.0 | Published spec | INSPIRE/ADAPT event mapping |
| OpenTelemetry GenAI conventions | DEVELOPMENT | ADAPT pinned snapshot |
| OWASP Top 10 for LLM Apps 2025 | Published | ADOPT threat checklist |
| OAuth 2.0 Security BCP RFC 9700 / RFC 8707 / RFC 9207 | Published | ADOPT where applicable |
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


**2026-12-05 standards corrections and additions:**
- OpenAPI 3.2.1 was released 2026-09-10 and adds streaming-media and tag improvements. The earlier 3.1-only snapshot was incomplete. Initial project target remains 3.1.2 pending generator/runtime compatibility tests.
- JSON Schema 2020-12 is still current. Pydantic supports JSON Schema generation; FastAPI documents generating SDKs from response/request models.
- MCP 2026-07-28 is stable/final and its security guide requires audience-bound tokens and forbids token passthrough. Tasks/MRTR are protocol capabilities, not aLandi approval policy.
- A2A 1.0 shipped 2026-03-12; AG-UI 1.0 is frozen/stable since 2026-09-17 with a JSON Schema-backed contract. Neither requires adoption as a runtime replacement.
- OTel GenAI semantic conventions moved to open-telemetry/semantic-conventions-genai; their Development status remains. Do not rely on the old registry page as the current spec.
- OAuth 2.0 Security BCP is RFC 9700 (January 2025); use RFC 8707 resource indicators and RFC 9207 issuer identification where applicable.
- Anthropic's token-count endpoint explicitly returns estimates and excludes some hosted tools/remote file URL inputs; use the exact target model and provider usage as source of truth.
- LiteLLM's router owns retry/fallback loops and can route between model groups; useful reference for error classification, but its default fallback behavior conflicts with aLandi's consent-before-transfer policy.
- Promptfoo and Inspect AI are MIT-licensed evaluation candidates; Promptfoo's documented offline switches are not a network firewall. DeepEval is Apache-2.0. Do not add an evaluation framework before a local bake-off.

Additional primary references reviewed:
- OpenAPI 3.2.1 history: https://spec.openapis.org/oas/v3.2
- JSON Schema 2020-12: https://json-schema.org/specification
- Pydantic JSON Schema: https://docs.pydantic.dev/latest/concepts/json_schema/
- FastAPI SDK generation: https://fastapi.tiangolo.com/advanced/generate-clients/
- IETF Idempotency-Key draft-09: https://datatracker.ietf.org/doc/html/draft-ietf-httpapi-idempotency-key-header
- MCP security considerations: https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/basic/authorization/security-considerations.mdx
- A2A 1.0: https://a2a-protocol.org/latest/announcing-1.0/
- AG-UI 1.0: https://github.com/ag-ui-protocol/ag-ui/discussions/2792
- OpenTelemetry GenAI: https://github.com/open-telemetry/semantic-conventions-genai
- OWASP API Security Top 10: https://owasp.org/www-project-api-security/
- OWASP browser storage: https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html
- OpenAI function calling/streaming: https://developers.openai.com/api/docs/guides/function-calling and https://developers.openai.com/api/docs/guides/streaming-responses
- Anthropic tool-use/token-count: https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works and https://platform.claude.com/docs/en/build-with-claude/token-counting
- Gemini streaming/function calling: https://ai.google.dev/gemini-api/docs/streaming and https://ai.google.dev/gemini-api/docs/function-calling
- Ollama OpenAPI schema: https://github.com/ollama/ollama/blob/main/docs/openapi.yaml
- Hey API: https://heyapi.dev/docs/openapi/typescript/get-started
- Schemathesis: https://github.com/schemathesis/schemathesis
- Inspect AI: https://github.com/UKGovernmentBEIS/inspect_ai
- Promptfoo: https://www.promptfoo.dev/docs/faq/
- DeepEval: https://github.com/confident-ai/deepeval
- LiteLLM reliability: https://docs.litellm.ai/docs/router/learn/reliability


## 5. Tool/reuse verdicts

| Candidate | License / footprint evidence | Verdict for aLandi |
|---|---|---|
| FastAPI + Pydantic v2 + OpenAPI | Existing stack; FastAPI pinned 0.165.0; Pydantic currently transitive, not direct | ADOPT; direct pin and schema contract |
| @hey-api/openapi-ts 0.99.0 | MIT; Node.js 22+; exact release pin; types-only plugin | SELECTED for private schema-derived types; CI runs generation twice and strict TypeScript compile. No SDK/runtime plugin; output is a short-lived CI artifact, not bundled into Pages. |
| OpenAPI Generator TypeScript Fetch 7.28.0 | Apache-2.0; stable generator, but documented `oneOf` support gap and OAS 3.1 compatibility remains beta | DEFER for this contract; current SSE response uses `oneOf`, so do not flatten or weaken the schema to fit it. |
| Schemathesis | MIT; property-based OpenAPI/GraphQL/gRPC testing; local CLI/pytest | ADAPT dev-only for safe local Gateway contract fuzzing |
| Prism | Apache-2.0; OpenAPI 2/3 mock and validation proxy; Node runtime | DEFER; useful only if contract mocking is not covered by existing MockTransport |
| JSON Schema validator | Existing jsonschema==4.26.0 | KEEP; use Draft 2020-12 in contract tests |
| Official MCP SDK | SDK language-specific licenses and transitive closure must be pinned at selection | ADAPT only for concrete MCP tools/resources; protocol is not policy or sandbox |
| A2A SDK | Stable protocol, but additional runtime/auth/lifecycle burden | DEFER until independent remote agent boundary exists |
| AG-UI 1.0 | Stable JSON Schema-backed event contract and generated SDKs | ADAPT event mapping only if frontend interoperability warrants it |
| OpenTelemetry SDK + GenAI conventions | SDK per-language license; GenAI conventions Development | ADAPT with pinned snapshot and redaction-first instrumentation |
| Inspect AI | MIT; local eval framework, tool/multi-turn tasks, prebuilt evaluations | SHORTLIST for deeper security/model eval; not a runtime dependency |
| Promptfoo | MIT; local CLI/eval/red-team; offline flags exist but are not an egress firewall; upstream now part of OpenAI | SHORTLIST only after telemetry/egress review; no hosted account or external data by default |
| DeepEval | Apache-2.0; evaluation framework; hosted Confident AI integrations are optional | DEFER; overlapping metrics, no need to install beside Inspect before comparative bake-off |
| Ollama | MIT server code; local model runtime and native API | KEEP current private runtime; pin exact runtime/model artifacts separately |
| vLLM | Apache-2.0; GPU-oriented high-throughput serving stack | DEFER; not a fit for the 8-GB CPU-first host without benchmark proof |
| llama.cpp | MIT; native CPU/GPU inference and OpenAI-compatible server | KEEP as alternate runtime candidate only; target hardware bake-off required |
| LiteLLM Proxy | MIT core, separate enterprise subtree license; rich retries/fallback/cooldown routing | REJECT as wholesale replacement: fallback routing may cross providers and conflict with consent; study retry/error taxonomy selectively |
| LangGraph / Temporal / Restate / Hatchet | Additional orchestration frameworks and state models | DEFER; current SQLite/Gateway lifecycle should be closed before another orchestrator |
| Browser localStorage BYOK | Browser JavaScript same-origin access; OWASP says do not store session identifiers there | LIMIT/DEPRECATE; migrate to owner-controlled Gateway/OS secret boundary when approved |

**Selection result:** no new runtime dependency is justified. MIR-02 uses Pydantic v2 + current FastAPI + existing jsonschema; Hey API 0.99.0 is pinned to its types-only plugin in CI, while OpenAPI Generator TypeScript Fetch is deferred because the current schema contains `oneOf`. Schemathesis remains a dev-only candidate after safe local fixture evidence. No hosted service or private-data transfer is required.

Before any reuse: pin immutable tag/commit and package version; inspect root/nested licenses, NOTICE, transitive packages, signatures/advisories, offline runtime, telemetry defaults, data retention, update/rollback and model/data licensing.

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
3. MIR-04 context packet/tokenizer/modality budgets.
4. MIR-03 native adapters/capability matrix.
5. MIR-14 typed errors/health + MIR-08 observability.
6. MIR-09 evals + MIR-10 model provenance.
7. MIR-06 read-only MCP/tools → approval → sandboxed side effects.
8. MIR-07 A2A/AG-UI only at justified boundaries.
9. MIR-11/12/13/15 lifecycle, multimodal, secrets and retention.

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
| 1 | MIR-02 API/event contract | Audit current Gateway routes and payload consumers; add strict Pydantic v2 v1-contract models; export private OpenAPI 3.1.2/JSON Schema 2020-12; compare 3.2.1 and Hey API vs OpenAPI Generator fixtures; generate only a thin typed browser Gateway client; preserve bounded body reads and current routes | Route inventory; Python↔TS fixtures; Draft 2020-12 validator; idempotency and event compatibility; safe local Schemathesis fuzz; deterministic schema/client hashes; exact-head Python matrix + Chromium; no live provider calls |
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

Follow the current checkpoint, not the historical failure narrative. The latest relevant run inspected for this handoff (`47413650629` on UI SHA `9cc6d86ab1df16e9a7208840fadb14ba7b6d7548`) has Security and Integrity SUCCESS, but the Real Chromium job was CANCELLED; therefore MIR-01/P0.20 browser verification remains open.

1. Re-read current `NOW.md`, current `main`, and the exact P0.20/MIR-01 acceptance before acting.
2. Inspect the cancelled Chromium job and its workflow conditions/logs. Complete the required browser run through the existing approved workflow path; do not change workflow triggers/settings or treat a cancelled job as a pass.
3. Re-read the current same-provider model-change and cross-provider deny/approve regression in `tests/e2e/alandi-provider.spec.mjs`, plus the route implementation in `index.md`.
4. Run focused regression for one-use grant, body/destination/model/endpoint/scope mutation, expiry, missing WebCrypto, private memory/file/media scope, No/Cancel draft restoration and overlapping sends. Add tests only for uncovered behavior; do not recreate settled coverage or weaken sentinels.
5. Once P0.20 and the applicable MIR-01 browser acceptance pass on one exact SHA, update the existing acceptance and NOW. Do not label Security/Integrity success alone as MIR-01 VERIFIED.
6. Continue with MIR-02: inventory actual `gateway/app.py` routes and frontend consumers; add Pydantic models without wire changes; export/validate private OpenAPI; select one pinned TypeScript generator using the fixture; add Python/TS shared contract and schema-drift tests. No live provider calls or private-data transfer are needed.


## 11. External-source coverage and engineering synthesis

This sweep is intentionally broad but curated: official standards and provider API docs are treated as normative for wire behavior; canonical repositories/releases for implementation/license status; security bodies for threat controls; model/eval papers for measurement limits; practitioner material only as a lead. Search snippets were not treated as final proof. No claim is made that every internet page or every provider account has been exhaustively verified.

### 11.1 Provider/API family map

| Provider family | Primary wire surface | Interaction facts relevant to adapter design | aLandi decision |
|---|---|---|---|
| OpenAI | Responses API; Chat Completions remains a separate compatibility surface | Responses emits typed lifecycle events over SSE; tool calls are structured output requiring application execution; tool search and server-side tools are distinct capabilities | ADAPT native Responses adapter only when the exact model/API needs it; do not migrate the current Ollama-compatible route blindly |
| Anthropic | Messages API | Message content is block-oriented; tool use is a structured handoff to application or Anthropic-hosted server tools; token-count endpoint supports messages/tools/images/PDFs but has documented exclusions and estimates | ADAPT native Messages adapter; keep client tools under aLandi policy; do not enable provider-hosted tools for private context |
| Google Gemini | Gemini API (GenerateContent) and newer Interactions API | Streaming function calls arrive as typed steps/deltas and arguments must be accumulated; API offers token counting, but exact model and modality support still vary | ADAPT native adapter per API family; never infer Interactions support from GenerateContent compatibility |
| Ollama | Native /api/chat, /api/show, model metadata and OpenAI-compatible endpoints | Native API exposes local-runtime details; OpenAI compatibility is a subset, not proof of identical tools/vision/streaming behavior; model digest/template/options matter | KEEP private default; capture exact digest and metadata; native adapter only where compatibility is insufficient |
| OpenAI-compatible hosted providers | Provider-specific OpenAI-compatible endpoints (current roster includes Gemini-compatible, Groq, xAI, OpenRouter, NVIDIA NIM, Hugging Face, Cloudflare Workers AI, Pollinations and custom endpoints) | Shared endpoint shape does not imply shared model entitlement, schema support, tool semantics, token accounting, rate limits, privacy or price | Keep one adapter for proven common subset; capability and error evidence per exact model+provider+API family |
| Future/other native APIs | Provider-specific APIs discovered by P7 roster decision | A new provider requires contract fixture, license/terms, retention/privacy, auth, rate limits, data residency, model lifecycle and live evidence | Do not add providers from popularity lists; owner provider decision remains separate |

**Important distinction:** the API provider, model publisher, inference host, gateway/proxy and tool host may be five different entities. Consent and privacy labels must name the actual recipient(s) that receive request content, not just the model brand. Server-side tools can create additional recipients and data flows.

### 11.2 Context, tokens and multimodal input

- Tokenizers are model-specific and can change between model generations. Anthropic's official token-count endpoint explicitly reports estimates and excludes certain hosted tools/remote file URL forms; count using the exact target model. Gemini and OpenAI also expose provider-specific token accounting, not a universal cross-provider tokenizer.
- Context budget must include system/developer instructions, chat history, selected project/source blocks, tool schemas, provider-injected wrappers, image/audio/video/PDF expansion, reserved output and safety margin. A character heuristic is not a token guarantee.
- Store both estimated and provider-reported usage with provenance. Do not sum or compare provider token counts without recording the provider's semantics (input/output/cached/reasoning tokens).
- Multimodal capability is a typed matrix: input modality, accepted MIME/container, size/duration/page/frame limits, resolution/sample rate, real-time vs batch, tool interaction, output modality, tokenizer/budget method and exact model/API revision.
- Media source refs must carry scope, hash, MIME sniff result, dimensions/duration/pages/frame sampling and retention. No external provider transfer of private files/audio/video under current owner policy.

### 11.3 Security and privacy controls mapped to the interaction path

| Threat family | External guidance | Required aLandi control |
|---|---|---|
| Prompt injection / untrusted retrieval | OWASP LLM01; MCP trust boundaries | Treat prompt, retrieved pages, files and tool output as data; policy and authorization live outside model text |
| Sensitive information disclosure | OWASP LLM02; NIST AI RMF | Scope before retrieval and routing; private-memory first-party barrier; no sensitive telemetry |
| Supply chain / poisoned models and data | OWASP LLM03/04; model cards and signed artifacts | Pin code, SDK, model digest, quantization, tokenizer, template and dataset license; verify artifact hash |
| Unsafe output / tool injection | OWASP output handling; API security | Validate structured outputs, HTML/code, paths, SQL/URLs and tool args; never execute raw model output |
| Excessive agency | OWASP LLM06; MCP approval semantics | Model proposal ≠ permission; server-side authorization + action-bound approval + sandbox |
| Prompt/system instruction leakage | OWASP prompt disclosure | Never serialize hidden policy into UI, events, telemetry or export |
| Vector/retrieval weaknesses | OWASP vector/embedding | Tenant/project/chat ACL before retrieval; stable source lineage; stale hash invalidation; embedding model/version tracking |
| Unbounded consumption | OWASP LLM10 / API4 | Body/token/output/time/concurrency/rate/cost budgets; cancellation; bounded retries; per-provider quota |
| BOLA/BOPLA / function authorization | OWASP API1/3/5 | Authorize every chat/run/source/attachment by owner and scope; reject client-supplied cross-scope IDs |
| SSRF / unsafe upstream consumption | OWASP API7/10 | Fixed provider base URL allowlist, DNS/IP revalidation, scheme/port/redirect policy, egress controls; never accept arbitrary server-side URL from model/tool |
| OAuth confused deputy/token theft | RFC 9700, RFC 8707, RFC 9207, MCP security guide | PKCE where applicable; validate issuer, audience and resource; no token passthrough; separate upstream OAuth tokens |
| Browser credential theft | OWASP HTML5 Security | localStorage is readable by same-origin JS; do not claim vault security; minimize BYOK lifetime and plan Gateway/OS credential store |
| Trace/log leakage | OTel GenAI conventions + OWASP | allowlist attributes; redact by construction; no prompt/completion/files/memory/raw tool args/headers/keys/hidden reasoning |

### 11.4 Model quality and reliability evaluation

A model leaderboard is not a runtime acceptance test. Build an operational evaluation record for exact provider + model ID/revision + API family + adapter version + prompt/context schema + task slice + runtime hardware. Include:
- RU and EN first; Thai only after reviewed native-language gold data exists.
- direct factual answer, long context, source grounding/citation correctness, JSON schema adherence, tool-call selection/arguments, prompt injection, privacy scope, refusal, multimodal extraction, cancellation and recovery.
- ground-truth task success and error taxonomy; separate capability, safety, reliability, latency and cost rather than one blended score.
- TTFT, total latency, input/output/cached tokens as reported, throughput, retries, cancellation latency, peak RAM/VRAM, cold/warm load and rate-limit behavior (p50/p95, sample count and workload profile).
- multiple trials for nondeterministic outputs; record judge rubric/version and human adjudication for high-impact or ambiguous outcomes. A judge model is not ground truth.
- offline fixture tests must be separable from live-provider tests. Live tests use synthetic, non-private prompts and explicit owner authorization; no secret is pasted into chat.
- pin datasets/prompts/eval harness versions and preserve only approved, redacted artifacts. No raw production chat automatically becomes an eval dataset.

**Shortlist:** Inspect AI for reproducible local evaluations and security tasks; Promptfoo for prompt/agent evaluation and red-team cases with telemetry/egress disabled and network-denied validation; DeepEval for metric comparison only. Run a small benchmark against the existing test harness before adopting one. Do not install multiple evaluation frameworks in production.

### 11.5 What not to copy from the ecosystem

- Do not copy automatic cross-provider fallbacks, global routing pools, dynamic model aliasing or budget-driven provider hops as defaults. They violate explicit route consent unless every hop is separately authorized.
- Do not adopt a general agent framework merely to obtain tool calls, chat streaming or event names. Existing FastAPI + SQLite journal + Direct Chat are already the system of record.
- Do not use provider-hosted browser/search/code tools with private prompts/files by default; each server-side tool may be a separate data recipient.
- Do not treat MCP, AG-UI or A2A as security boundaries. Protocol schemas do not replace aLandi's policy, approval, isolation or audit.
- Do not store raw prompts, completions, tool inputs, retrieved document text, API keys or bearer tokens in OTel spans or journal metadata, even if an upstream convention defines optional content attributes.
- Do not add a hosted observability/eval dashboard that transmits private traces without a separate owner decision.
- Do not download or enable new model weights merely because an adapter supports the protocol. Model license, acceptable use, runtime artifact, target hardware and evaluation are separate gates.

### 11.6 Research limits / follow-up evidence

- Provider docs describe API-level support, not the user's account entitlement, regional availability, quota or live quality. Exact account-level verification remains BLOCKED until owner-authorized synthetic smoke tests and credentials are available.
- Provider catalog entries can be stale; model aliases may move; hosted providers may change terms and retention. Recheck at provider-selection and before each live acceptance.
- OpenAPI generators and schemas can disagree on advanced JSON Schema features; use fixture-first selection and independent validation.
- OTel GenAI conventions and the Idempotency-Key Internet-Draft may change; pin reviewed snapshots and revisit before dependency upgrades.
- No source review authorizes private-data transfer, deployment, infrastructure, credentials, billing, Pages settings or owner-host changes.
## 12. Implementation system — one repeatable path from acceptance to verified code

This section is the practical operating manual for the MIR register. It is subordinate to `AGENTS.md`, `docs/ENGINEERING_PLAYBOOK.md` and the P0–P8 acceptance registry. It does not create new product priorities, owner authority or a second backlog.

### 12.1 Source-of-truth and change-control rules

Resolve conflicts in this order:
1. Current explicit owner decision and hard owner gates.
2. Root `AGENTS.md` for engineering authority, safety and invariants.
3. `docs/ALANDI_MASTER_PLAN_RU.md` for P0–P8 scope, priority and acceptance IDs.
4. The current owning issue/spec for detailed product behavior.
5. Live `main` code, tests and exact-head workflow evidence for implementation reality.
6. `INTEL.md` for external-source provenance, license/security/privacy findings and reuse verdicts.
7. `NOW.md` for navigation/checkpoint; if it disagrees with live GitHub, reconstruct the facts and repair NOW at the end of the slice.

Do not treat these sources as interchangeable. Requirements define desired behavior; code/tests define the actual baseline; checks define what has been verified. Existing code does not repeal an accepted owner requirement, and a stale document must not overwrite newer accepted behavior.

Use statuses consistently: `FACT`, `HYPOTHESIS`, `PROPOSAL`, `SPECIFIED`, `IMPLEMENTED`, `VERIFIED`, `BLOCKED`, `DEFERRED`, `REJECTED`. `VERIFIED` always names exact SHA + environment + evidence. `IMPLEMENTED` never implies acceptance.

### 12.2 Standard work-package lifecycle

Use this sequence for each coherent slice; scale the depth to risk, but do not omit the evidence-bearing steps:

1. **Select acceptance** — name the existing P0–P8 acceptance IDs advanced by the MIR item. If the crosswalk is unclear, inspect the master plan; do not invent IDs.
2. **Refresh baseline** — fetch current `main`, record exact SHA, read NOW lines 1–100 and only relevant spec/code/tests. Re-read touched files if HEAD moves.
3. **Trace the vertical path** — follow UI entry → state/request builder → transport → Gateway route → validation → provider/runtime → persistence/journal → response/event → UI projection. Include timeout, retry, cancel, reload and recovery.
4. **Freeze the existing contract** — capture current route/method, payload, headers, status/error mapping, event names, idempotency, persistence and privacy scope before changing anything.
5. **Prove the gap** — reproduce the defect or add a deterministic failing regression. Do not perform broad refactors based only on a code smell or upstream feature list.
6. **Choose the smallest viable change** — reuse the existing runtime, journal, store, adapter, UI entry point and test harness. Add a dependency only when an acceptance cannot be met safely with the current stack.
7. **Implement one vertical slice** — implementation + regression tests + only the documentation required to keep the contract true. Avoid mixing unrelated cleanup.
8. **Verify progressively** — focused test → owning-layer suite → cross-layer contract → browser/E2E → required exact-head Actions. Continue independent work while external/device gates are blocked.
9. **Review and commit** — inspect full diff, security/privacy/license, generated output, migrations and rollback. Commit to `main` as authorized; serialize writes to the same ref.
10. **Close the evidence loop** — check the exact resulting SHA, update the existing acceptance status and NOW, update INTEL only when external evidence changed, then move to the next unblocked slice.

Two failed attempts against the same hypothesis require fresh diagnosis. Never weaken/delete a test, skip a required check, hide a cancelled job or claim an ancestor-SHA success as current verification.

### 12.3 Repository map — where implementation should start

These are navigation anchors from the inspected code baseline, not permanent contracts. Confirm the live tree and consumers before editing:

| Responsibility | First inspection point | Must trace before change |
|---|---|---|
| Browser route selection and consent | `index.md` | candidate ordering, scope classifier, grant creation/consumption, POST boundary, draft/attachment rollback |
| Provider route regressions | `tests/e2e/alandi-provider.spec.mjs`, `tests/e2e/app.spec.mjs` | positive and negative network assertions, RU/EN dialogs, overlapping sends, real Chromium path |
| Static quality policy | `scripts/quality-agents.mjs` | sentinel predicate, source construct and exact failing job log; never edit assertion just to green CI |
| Gateway routes/contracts | `gateway/app.py` | decorators, bounded body reader, validation, serializers, auth/scope checks, exception mapping |
| Durable turn/event store | `gateway/agent_runtime/store.py` | schema/migrations, transactions, idempotency fingerprint, event sequence, replay cursor, retention |
| AgentRun worker | `gateway/agent_runtime/worker.py` | lifecycle transitions, task leases, cancellation, approval, event writes, restart behavior |
| Gateway test surface | `gateway/tests/` (start with `test_chat_turns.py`) | fixtures, concurrency, duplicate requests, restart/replay, legacy rows |
| Dependency/code generation | `pyproject.toml`, `uv.lock`, existing JS manifests/lockfiles | supported Python/Node versions, dependency ownership, pinned generator and clean regeneration |
| Product acceptance | `docs/ALANDI_MASTER_PLAN_RU.md`, current P2/P3/P7 issues | exact acceptance IDs and latest owner decisions; do not use old checklist copies as authority |

Search for actual call sites and event writers (`rg`, route inventory, test-name search) before changing shared models. The proposed module names in this document are suggestions; adapt to the real tree rather than creating empty architecture folders.

### 12.4 Dependency graph — avoid false serialisation

```mermaid
flowchart TD
  A[MIR-01: consent verification] --> B[MIR-02: API and event contracts]
  B --> C[MIR-05: stream and recovery]
  B --> D[MIR-04: context and source lineage]
  B --> E[MIR-03: provider adapters and capabilities]
  C --> F[MIR-14: typed errors and truthful health]
  E --> F
  C --> G[MIR-08: privacy-safe observability]
  D --> H[MIR-09: evaluation matrix]
  E --> H
  E --> I[MIR-10: model provenance]
  F --> J[MIR-06: tool policy, approval, sandbox]
  G --> H
  J --> K[MIR-07: protocol mapping only if required]
  I --> L[MIR-11: resource lifecycle]
  D --> M[MIR-12: multimodal]
  F --> N[MIR-13: credential boundary]
  C --> O[MIR-15: retention and deletion]
```

Interpretation:
- MIR-01 is implemented; close its outstanding exact-head browser verification before declaring it complete. Do not rewrite it from scratch.
- MIR-02 has implemented the Direct Chat/AgentRun contract, private OpenAPI 3.1.2 export, typed event-page/SSE and deterministic types-only CI generation. Remaining: shared Python/TS fixtures, checked-in/consumable generated types decision, exact-head browser acceptance and owner-server/device proof. Preserve current behavior; do not redesign unrelated routes.
- MIR-03/04/05/14 can be split into independently testable slices after the shared contract boundaries are understood. Their order is driven by actual coupling, not a mandatory waterfall.
- MIR-08/09/10 may proceed in parallel only where they consume stable, content-free events and exact model identity; telemetry must not become a second data store.
- MIR-06 is blocked on server-side authorization, approval binding and a genuine sandbox for arbitrary code. MCP alone never unblocks execution.
- MIR-07 is optional interoperability work, not a prerequisite for aLandi's own chat or agent runtime.
- MIR-11/12/13/15 are separate hardening tracks; do not bundle them into MIR-02 or claim they are all required before a typed Gateway client ships.

### 12.5 Cross-cutting invariants — test these at the owning boundary

- **Compatibility:** preserve current routes, request shapes, headers, status codes, stable IDs, idempotency semantics, stored event rows and replay cursors unless an accepted migration explicitly changes them.
- **Privacy:** authorize source scope before retrieval, compaction and routing. Personal memory remains aServi-only; private files and voice/media remain first-party-only under current owner policy. External transfer requires fresh one-request consent for the exact recipient, request and data scope.
- **No secret/content leakage:** credentials, raw Authorization headers, prompts/completions, private files, hidden reasoning and raw tool arguments/results must not enter public schemas, event metadata, traces, logs, fixtures, screenshots or release artifacts.
- **No silent recovery:** same-provider retry is bounded and condition-specific; 401/403 are not retried; 429 obeys readable provider timing/quota; model/provider changes require explicit approval; uncertain POST outcomes are reconciled by durable identity before resubmission.
- **Bounded execution:** cap bytes, nesting, string/array sizes, tokens, output, duration, concurrency, retry count and resource use at the owning layer. Inspect MIME/content; filenames and model catalogs are not proof.
- **Cancellation and partial results:** cancellation reaches the active upstream operation and releases resources. Partial output remains explicitly interrupted/truncated; it is never promoted to success.
- **Truthful state:** catalog ≠ entitlement; advertised capability ≠ tested capability; queued ≠ running; progress is measured; cancelled ≠ failed; mocked provider ≠ live inference.
- **Persistence:** migrations are restart-safe and additive where possible. Existing readers remain compatible during the declared window. No second source of truth or second event journal.
- **Offline:** CI/build-time tooling may need pinned Node/network; deployed static UI and promised Offline Core behavior must not gain hidden runtime dependence on registries, CDNs, Pages or third-party APIs.

### 12.6 Definition of Done and rollback

Mark a package `VERIFIED` only when all applicable evidence below refers to the same exact commit SHA and the correct environment:

1. Accepted behavior is implemented; no unrelated API, UX, permission or storage contract changed.
2. A deterministic regression proves the previous failure and the corrected behavior.
3. Negative tests prove forbidden requests, cross-scope reads, duplicate submissions and unauthorized side effects do not happen.
4. Failure, timeout, cancellation, retry, reload/restart, replay and partial-result behavior are covered where applicable.
5. Required Python, JS, browser, RU/EN, accessibility, Security and Integrity checks pass; skipped/cancelled/missing jobs are not PASS.
6. Generated schemas/clients reproduce deterministically and the working tree remains clean after a second generation.
7. Full diff is reviewed for secrets, private data, license/NOTICE, provenance, generated noise and public-site leakage.
8. Persistent-state or public-contract changes have a tested rollback or safe forward-recovery path.
9. Record exact SHA, environment, workflow/run/job IDs, test set, outcome and residual limitations in the existing acceptance/checkpoint.

CI cannot prove provider-account entitlement, provider retention behavior, real inference quality, target-host capacity or native-device audio. Keep these `BLOCKED` until the owner-approved environment is available. Never upgrade a mock, source inspection or downloaded artifact into live verification.

### 12.7 Per-item execution cards — same MIR IDs, no new backlog

These cards convert the existing register into implementation-ready entry/exit contracts. Detailed acceptance remains in Section 3 and the linked P0–P8 owning specs.

**MIR-01 — consent-before-route-change**
- Entry/state: code is implemented; verification remains open. Start from current `index.md` and the provider E2E/static sentinel tests.
- Change boundary: only fix demonstrated classifier, grant, disclosure, POST-ordering or rollback defects. Preserve one-request digest-bound approval and fail-closed behavior.
- Exit evidence: exact network interception proves no alternate POST before Yes, one approved POST after Yes, no POST after No/Cancel, grant one-use/expiry/mutation rejection, memory/file/media scope isolation, draft preservation and RU/EN browser behavior.
- Stop condition: any test shows private scope can cross to another recipient; block route recovery and fix the boundary before other provider work.

**MIR-02 — canonical API/event contract**
- Entry/state: PARTIAL / IMPLEMENTED; AgentRun + Direct Chat route contracts, typed journal/event/SSE, private OpenAPI 3.1.2 export and types-only Hey API CI generation are implemented. Full MIR-02 is not VERIFIED.
- Change boundary: preserve the existing browser durable-turn bridge as sole lifecycle owner; complete shared Python/TS fixtures, generated type consumption, route coverage and exact-head verification without changing wire semantics.
- Exit evidence: route coverage, Python/TS shared fixtures, Draft 2020-12 validation, legacy event/idempotency/SSE compatibility, deterministic second generation, exact-head Gateway + Chromium checks and owner-server/device acceptance.
- Stop condition: unexplained wire change, public OpenAPI exposure, unbounded body parse or secret/content field in a public contract.

**MIR-03 — native adapters and exact capability matrix**
- Entry: MIR-02 wire contracts stable; current provider adapter and API-family inventory rechecked.
- Change boundary: add a native adapter only for a proven feature gap that cannot be represented safely by the existing OpenAI-compatible adapter. Keep translation, stream parsing, cancellation and safe error mapping inside the adapter.
- Exit evidence: provider/model/API-family fixtures for normal, streaming, malformed, timeout, cancellation and errors; capability is exact-model scoped and carries evidence + verification time.
- Stop condition: provider-wide capability inferred from catalog/name, invented model IDs/endpoints, or live probe requiring unapproved credentials/data.

**MIR-04 — Context Packet v2**
- Entry: current P2.15 partial implementation and all Direct Chat/AgentRun context builders inspected.
- Change boundary: one deterministic, typed packet builder with source ID/revision/hash, scope, trust, inclusion reason, offsets, token estimate and budget; model-neutral source representation remains separate from prompt formatting.
- Exit evidence: cross-chat/project/private/shared scope isolation, deterministic compaction, stale-source invalidation, exact tokenizer fixtures where available and explicit approximation margin otherwise; multimodal budget tests.
- Stop condition: any source enters context before authorization, stale content survives revision change, or content-bearing private data leaks into telemetry/journal metadata.

**MIR-05 — stream lifecycle and recovery**
- Entry: MIR-02 event contract and existing Direct Chat durable journal/replay behavior mapped.
- Change boundary: preserve current turn IDs, idempotency, monotonic `event_seq`, SSE cursor and single-active-turn policy; reconcile uncertain POST by identity before any retry.
- Exit evidence: UTF-8/SSE chunk boundaries, multiline data, heartbeats, malformed/truncated frames, lost POST response, reload/reconnect, duplicate tabs, cancellation race, terminal states and divergent sibling-history preservation.
- Stop condition: recovery can create a second inference, lose confirmed partial output or overwrite divergent chat history.

**MIR-06 — MCP, policy, approvals and sandbox**
- Entry: concrete tool acceptance exists; server-side principal/scope/resource policy is defined.
- Change boundary: separate protocol transport, authorization policy, user approval, idempotent executor and OS isolation. MCP may expose only explicitly accepted tools/resources.
- Exit evidence: canonical action+args+resource+scope+actor+expiry approval digest, revalidation after resume, replay/expiry/scope-confusion tests, cancel/crash recovery and sandbox escape/egress/resource tests.
- Stop condition: arbitrary code can reach host filesystem/network/secrets or side effects can execute before approval. Keep such tools disabled.

**MIR-07 — A2A / AG-UI interoperability**
- Entry: an actual external UI/agent interoperability requirement exists; local lifecycle contract is stable.
- Change boundary: map existing event/lifecycle semantics at an adapter boundary. Do not add another run engine, journal, identity plane or broker.
- Exit evidence: ordering, replay, auth, tenant isolation, version negotiation and cancellation semantics round-trip without semantic loss.
- Stop condition: adoption is justified only by branding, protocol novelty or a hypothetical remote-agent use case; mark DEFERRED.

**MIR-08 — OpenTelemetry GenAI observability**
- Entry: stable route/turn/event correlation and data classification exist.
- Change boundary: traces/metrics for context build → route attempt → inference → tool/approval → terminal state; pin GenAI conventions as experimental while upstream maturity is Development.
- Exit evidence: redaction tests for prompt/completion/keys/files/tool args, low-cardinality labels, trace continuity across replay, exporter failure isolation and bounded retention.
- Stop condition: telemetry captures user content/secrets or becomes required for the product runtime to function.

**MIR-09 — model evaluation matrix**
- Entry: model identity and reproducible harness can identify exact backend/model/revision.
- Change boundary: versioned eval cases/results, not a new orchestration runtime. Separate correctness/safety/quality from latency/resource metrics.
- Exit evidence: reviewed RU/EN golden set; TH only with human-reviewed goldens; context, structured output, tool, injection and refusal behavior; p50/p95 and TTFT with environment/quantization recorded.
- Stop condition: scores from incomparable prompts, model revisions, hardware or sampling settings are presented as a ranking.

**MIR-10 — model identity and provenance**
- Entry: provider/model response attribution fields and local model digests inspected.
- Change boundary: record requested vs resolved model, API family, provider request ID, immutable local digest, tokenizer/template/quantization where available; distinguish unknown hosted revision from verified identity.
- Exit evidence: provenance survives persisted turn/export without secrets or raw user content; local Ollama identity checked against `/api/show` digest; hosted identity never fabricated.
- Stop condition: catalog name is treated as immutable revision or unknown hosted model is assigned an invented hash.

**MIR-11 — model lifecycle and resource scheduler**
- Entry: target hardware profile and measured concurrency/resource acceptance exist.
- Change boundary: resource reservations, queue/backpressure, leases, model load/unload and cancellation using the existing aServi/Ollama runtime.
- Exit evidence: cold/warm latency, RAM/PSS/VRAM, concurrent load, OOM recovery, queue fairness, timeout and reboot/restart measured on target hardware.
- Stop condition: no target hardware/quantitative budget or scheduler introduces an additional runtime/control plane without evidence.

**MIR-12 — typed multimodal and voice sub-runtimes**
- Entry: exact media type, local/external privacy route, artifact/license and target device are selected.
- Change boundary: typed media references and bounded extraction/transcription/vision/audio stages; preserve original artifact lineage and first-party-only restrictions.
- Exit evidence: MIME/size/page/frame/duration limits, cleanup/cancel, transcript/image provenance, real model quality, language/device tests and license hashes.
- Stop condition: mock endpoint, VAD-only or browser permission is presented as AEC/full-duplex/real-device quality; no unapproved external media transfer.

**MIR-13 — credential boundary**
- Entry: current BYOK storage/read paths and threat model inspected; owner decision on supported credential UX recorded.
- Change boundary: move secrets from browser-readable storage to owner-controlled Gateway/OS store where feasible; explicit migration/revocation and no accidental key migration between aServi and external providers.
- Exit evidence: browser bundle/storage/DOM/log/trace scans, origin/XSS threat tests, secret redaction, revocation/rotation and least-privilege provider isolation.
- Stop condition: proposed migration requires unapproved secret transfer, broad OAuth scope or unreviewed persistent credential storage.

**MIR-14 — typed errors and truthful health**
- Entry: existing provider error/status paths and health/readiness semantics inventoried.
- Change boundary: normalize safe error categories while retaining provider status/request IDs; distinguish liveness, readiness, catalog, capability, entitlement and successful inference.
- Exit evidence: table-driven 400/401/403/404/408/409/413/422/429/5xx/network/timeout/cancel tests; retryability policy and user-safe RU/EN messages.
- Stop condition: a green health/catalog state is used to claim model entitlement or a successful completion.

**MIR-15 — retention, cache and deletion contracts**
- Entry: data inventory identifies authoritative owner, scope, retention, cache and deletion for each persisted artifact.
- Change boundary: explicit TTL/invalidation/deletion behavior across browser cache, Gateway journal, payload store, traces, model cache and exports; preserve audit references without preserving deleted content.
- Exit evidence: expiry, invalidation, deletion propagation, restart/backup/restore, cache-key scope separation and privacy-safe tombstone tests.
- Stop condition: deletion cannot be proven across replicas/caches/backups or implementation would destructively rewrite user data without owner approval.

## 13. MIR-02 — step-by-step implementation runbook

This is the first cross-cutting contract implementation after MIR-01 verification closure. Its purpose is to make the existing API explicit and reproducible without changing its semantics or exposing internal schemas publicly.

### 13.1 Entry gate

Current project checkpoint says MIR-02 is the next implementation slice, but it must not bypass the current P0.20 browser release gate. Before changing Gateway contracts:
- Inspect the latest P0.20 exact-head Chromium result. A cancelled job is not a pass; run/complete the approved required browser verification through the existing workflow path.
- Re-read the current same-provider approve/deny regression in `tests/e2e/alandi-provider.spec.mjs` and the route implementation on current `main`.
- Confirm the MIR-01 grant boundary remains one-use, request/destination/scope-bound and fail-closed. Do not reopen or redesign settled behavior without a reproduced regression.
- Inventory current Gateway routes, request/response builders, event writers/readers, stored event fixtures and frontend consumers.
- Record the exact starting SHA and current P2/P3/P7 acceptance IDs from the master plan.

If the browser gate is red, continue only MIR-02 fixture preparation or route inventory that cannot mask or depend on the consent boundary. Do not declare MIR-01 VERIFIED or change routing semantics to make contract generation easier.

### 13.2 Phase A — freeze the actual wire contract

Generate the route inventory from the configured FastAPI app and tests. For each route capture:

| Dimension | Required observation |
|---|---|
| Identity | HTTP method, exact path, router/tag, source module, public/internal classification |
| Input | content type, bounded byte limit, query/path/header/body fields, defaults, aliases, unknown-field behavior |
| Authority | authentication mode, principal, project/chat/run scope, object-level checks |
| Output | status codes, response schema, headers, cache policy and content type |
| Failure | expected HTTP errors, safe error body, retryability and upstream metadata |
| Lifecycle | idempotency scope/fingerprint/retention, duplicate behavior and cancellation |
| Streaming | event names, SSE frame shape, event IDs, cursor, heartbeat, terminal states and parser behavior |
| Persistence | tables/columns, transaction boundaries, schema version, migrations and legacy readers |

Include health/readiness, models/capabilities, chat completions, durable chat turns, AgentRun and conditional audio routes. Exclude internal/admin/owner-only routes from the generated browser client and record the reason. The actual app route inventory is authoritative; a manually maintained route list alone is not.

Output: deterministic route coverage fixture/test. Prefer introspection of FastAPI route metadata plus explicit exclusions over a second hand-maintained registry.

### 13.3 Phase B — model existing behavior, do not redesign it

- Add Pydantic v2 models only at aLandi-owned boundaries. Keep provider-specific request/response payloads inside adapters or explicitly named compatibility envelopes.
- Match current wire behavior first: field names, defaults, accepted aliases, status codes, response shapes and error semantics. Any tightening or rename requires compatibility proof or an accepted migration.
- Derive event variants from actual event writers, stored fixtures and readers. Names in this document are examples, not an authoritative enum.
- Keep the durable journal row, public SSE frame and AgentRun event API as distinct contracts. Do not serialize one representation into all three layers by convenience.
- Preserve the existing bounded body reader. Parse only the bounded bytes; never replace it with an unbounded automatic request-body read.
- Strict new writes; tolerant legacy reads. Unknown historical event types remain readable as opaque/read-only records rather than crashing replay.
- Add explicit schema versions with safe legacy defaults. Do not rewrite old journal rows destructively just to normalize their shape.

Implementation order:
1. Add a direct Pydantic v2 dependency compatible with the pinned FastAPI; update `uv.lock` through the repository's normal workflow.
2. Add only shared primitives used by multiple real routes: IDs, UTC timestamps, bounded scalars and safe typed errors.
3. Add route-specific request/response models and shared valid/invalid fixtures.
4. Add journal/event types and legacy-read compatibility tests separately from public SSE types.
5. Convert one route at a time, preserving serialization, status and error behavior.

### 13.4 Phase C — private OpenAPI and independent schema validation

- Generate OpenAPI from the configured FastAPI app in build/test code; keep `/docs`, `/redoc` and `/openapi.json` disabled in deployed Gateway.
- Export only the browser-consumable Gateway surface. Internal/debug/admin/secret-bearing/owner-only routes must be excluded by explicit policy.
- Initial compatibility target: OpenAPI 3.1.2 + JSON Schema 2020-12. Validate a minimal OAS 3.2.1 fixture independently; do not upgrade the production target until FastAPI, Pydantic, validator and generator all pass the same fixture.
- Validate generated schemas with the existing `jsonschema` dependency in Draft 2020-12 mode. Generation is not validation.
- Cover validation and serialization schemas separately; aliases, discriminators, optional-vs-nullable, strict values, date-time, arrays/maps, media references and custom validators.
- Reject remote `$ref` resolution in tests/build validation; use only checked-in/local schemas.
- Export twice in clean environments and compare canonicalized hashes. Do not normalize away semantic changes to achieve determinism.

Output: private schema artifact, deterministic export command and independent validator test. The schema must not enter Pages/public artifacts.

### 13.5 Phase D — choose one TypeScript generator by evidence

Use the same minimal contract fixture to compare `@hey-api/openapi-ts` and OpenAPI Generator TypeScript Fetch with pinned versions. Fixture includes:
- required/optional/nullable properties, `additionalProperties`, enums, bounds and opaque IDs;
- discriminated unions, nested event metadata, aliases, date-time, arrays/maps and structured errors;
- media references as metadata; SSE remains a separate transport/parser contract;
- `AbortSignal`, custom headers, auth injection, `Idempotency-Key`, safe error decoding and browser Fetch.

Choose one generator based on schema fidelity, deterministic output, generated diff size, readability, bundle footprint, maintenance, license/NOTICE, Node compatibility and offline build behavior. Do not add both generators to production dependencies.

Node/npm may be used in pinned CI for code generation. Deployed Gateway and static browser runtime must not require Node, npm, registry access or remote SDK scripts.

### 13.6 Phase E — thin browser integration

- Generate only the Gateway client boundary. Do not rewrite the monolithic `index.md` UI or introduce a frontend bundler migration.
- Preserve existing entry points and UX; add a thin typed transport adapter after the schema/client is stable.
- Reuse current auth/credential handling; never place secrets in generated code, fixtures or bundles.
- Keep SSE parsing, reconnect, replay cursor and cancellation in the existing stream owner. Generated JSON methods must not introduce a second retry/recovery engine.
- Preserve `AbortSignal`, idempotency headers, trace correlation and no-store/cache behavior.
- No automatic provider selection, model fallback or cross-provider routing in the generated client.

### 13.7 Phase F — acceptance and release gate

1. Route coverage equals the actual FastAPI route inventory; every included route has request, success and error coverage.
2. Python and TypeScript validate the same shared valid/invalid/boundary fixtures, including RU/EN Unicode, optional/null, unknown fields and oversized payloads.
3. OpenAPI validates under Draft 2020-12; generation is reproducible and the second generation produces no diff.
4. Existing clients, route behavior, legacy event rows, idempotency and replay cursors remain compatible.
5. SSE tests cover UTF-8 chunk splitting, multiple frames/chunk, comments/heartbeats, multiline data, terminal/error/cancel, truncated final frame and reconnect cursor.
6. Security tests cover body size/depth, strict unknown fields, malformed IDs, unauthorized object scope, unsafe media types, remote `$ref` rejection and secret-free validation errors.
7. Idempotency tests prove same key+same fingerprint replays, changed fingerprint conflicts, concurrent duplicates create one durable turn, and expiry matches documented policy.
8. Required Python 3.12/3.13/3.14 Gateway matrix, Security/Integrity sentinels, relevant UI/E2E and real Chromium pass on the exact resulting head.
9. No live provider call, owner credential, private prompt/file/voice/memory data or production account is required for MIR-02.

Update the existing P2/P3/P7 acceptance IDs and NOW; do not create a new P0–P8 registry. A queued, cancelled, skipped or ancestor-SHA check is not a pass.

### 13.8 Explicit non-goals

- No public OpenAPI/docs endpoint or upload to a hosted generator/validator.
- No route renaming, error-message redesign, breaking event rename or broad response cleanup.
- No replacement of SQLite, AgentRun journal, Direct Chat persistence, Web Locks or replay protocol.
- No provider adapter rollout, live provider probe, entitlement check or credential migration.
- No second Gateway, API gateway, broker, orchestrator, retry engine or provider registry.
- No full UI rewrite, frontend framework migration or production Node dependency.
- No Pages, DNS/Tunnel, infrastructure, secrets, permissions, billing or deployment changes.
## 14. Current-head revalidation and document maintenance

**Revalidated:** 2026-12-05 against live `main` `ffaab20e09a862b083eb6481ecf36aa50b5acf38`. Browser implementation checkpoint is `e628c67c7d7ecfd2d6c1b12c459a75012c4dc099`; Gateway/OpenAPI/codegen checkpoint is `caeb7a0c3f597cf4a137a2b3b3552d42aa6944b1`. Later commits through this checkpoint are documentation/runbook/README only; no further browser or Gateway runtime change was made.

**Current project status from NOW:** MIR-01 is implemented but not verified; MIR-02 is partial/implemented, with exact-head browser acceptance, shared Python/TypeScript fixtures and generated-type consumption still open. P0.20 browser acceptance remains open. Do not infer MIR completion from the documentation update.

**Latest relevant Quality Sentinels evidence:** run `47523161847` on test revision `13e7d14bb64c7742367fbd12911ab046eb17b3af`, exercising browser-code SHA `e628c67c7d7ecfd2d6c1b12c459a75012c4dc099`: Context, Jekyll, Integrity, root-app boot/interaction smoke and Security jobs succeeded. The built-app Chromium exercise remains `IN_PROGRESS`; published-site Chromium has not started at this revalidation. The RU/EN composer test now respects the intentionally responsive short placeholders at narrow widths. Earlier runs `47519906391` and `47518656972` were cancelled and are not passes. P0.20/MIR-01 remain unverified until built-app and published-site browser stages finish.

**Gateway contract evidence:** run `47519226103` on `caeb7a0c3f597cf4a137a2b3b3552d42aa6944b1` passed Python 3.12/3.13/3.14 Gateway contract/security suites and the pinned Hey API types-only generation + strict TypeScript compile. The generated output is a short-lived Actions artifact, not a committed runtime client.

**Server release evidence:** run `47520354951`, source SHA `05a24cf0d25c4e9028ccd97ab50c248d2c8edbc6`, succeeded. Artifact `15932234985` was downloaded; outer SHA-256, internal `SHA256SUMS`, `server_pack.py verify` and non-mutating install dry-run passed in the current container. It contains no model weights or host state. This is package integrity evidence, not target-server acceptance.

**Current main exact-head checks:** current documentation head `ffaab20e09a862b083eb6481ecf36aa50b5acf38` has Pages build `47520649157` in progress at revalidation. No claim of published-site verification is made.

**Open governance queue observed in the same refresh:** no open PRs; issues #111, #197 and #198 remain open.

Maintenance rules:
- At each implementation task, refresh current `main`, NOW and the exact checks. Historical SHAs and run IDs in this document are provenance, not current verification.
- Re-read only affected sections; update this document when an implementation decision or acceptance contract changes, not after every code commit.
- If code and spec differ, classify the difference as accepted newer behavior, regression or stale documentation before editing either side.
- Keep `docs/ALANDI_MASTER_PLAN_RU.md` as the only P0–P8 acceptance registry. This document is a technical implementation map, not a second roadmap.
- Update `INTEL.md` only when external-source version, license, security, privacy, runtime or reuse verdict materially changes.
- Keep implementation and verification states separate. Never claim all MIR items are complete because the register is fully specified.


### 13.9 2026-12-05 live implementation checkpoint

- Private OpenAPI document version is now 3.1.2 (not 3.1.0); the JSON Schema dialect remains Draft 2020-12.
- Hey API `@hey-api/openapi-ts@0.99.0` is pinned in the Gateway CI workflow with only `@hey-api/typescript`. The workflow exports OpenAPI, generates twice, compares output byte-for-byte, runs strict `tsc --noEmit`, and uploads the generated private types as a short-lived Actions artifact. Node 24, npm, generator and TypeScript are CI/dev-only; no runtime SDK or Pages asset is added.
- OpenAPI Generator TypeScript Fetch 7.28.0 is deferred: the current contract includes a `oneOf` SSE response and the official feature matrix does not support that union reliably.
- The existing browser fetch bridge remains the sole Direct Chat transport. Its request fingerprint is now SHA-256, turn IDs require WebCrypto secure randomness, insecure non-loopback HTTP and redirects are rejected, and the initial recovery record must persist before a server turn is sent. No duplicate transport or second lifecycle was retained.
- Existing RU/EN E2E coverage already exercises durable create/stream, idempotency headers, cursor replay after reload, switching back to another chat, concurrent recovery, cross-tab locks and interrupted partial output. A new assertion checks the 64-hex request fingerprint without persisting the prompt.
- **Still OPEN:** Python/TypeScript shared fixture parity; a durable repository-consumption strategy for generated types (current CI output is artifact-only); full exact-head Chromium/Quality run; complete unrelated Gateway route inventory; native owner-server/device acceptance. A cancelled Chromium job is not a pass.
