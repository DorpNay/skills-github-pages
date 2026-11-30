# aLandi — NOW / checkpoint

## Current checkpoint
- **Parent main SHA:** `be5d0e176408d81025a0e6e98741590a15854655`. Latest main commit `feat(chat): expose localized route attempt history` adds an expandable RU/EN list of actual provider/model attempts to each assistant message, including failed attempts before fallback. Route metadata remains allowlisted and excludes credentials, Base URLs, prompts and request bodies.
- **P2.13 IMPLEMENTED:** ordinary text-only Direct Chat uses SSE deltas, preserves partial output on interruption and propagates AbortController cancellation.
- **P2.14 PARTIAL:** stable IDs/idempotency, one active turn per chat, encrypted prompt/output payloads, sequenced content-free events, SSE replay/cancel/restart fencing and reload recovery. Persistent client replay cursor and cross-tab coordination remain open.
- **P2.15 PARTIAL:** local context manifest stores source IDs/types/scopes/inclusion reasons/offsets/counts/digests; prompt, memory text and image data URLs are not stored in the manifest. RU/EN meter approximate; Source Vault/Notebook BlockRefs, stale invalidation, server manifest contract and exact tokenizer remain open.
- **P2.16 PARTIAL — local drafts:** per-chat 30k text drafts in existing local chat records; debounced saves, navigation/pagehide flush, switch/reload restore, save-failure navigation block. Draft enters model context only after explicit send. RU/EN and quota-failure regressions added. Attachment persistence/status, edit/branch/version/regenerate and long-thread navigation remain open.
- **P2.18 PARTIAL — screen-reader batching:** chat transcript is no longer a whole-history live region; a separate atomic RU/EN status announces completion, interruption, stop or failure once. Exact-head Quality Sentinels run `46345593047` on `be5d0e176408d81025a0e6e98741590a15854655`: integrity, context, Jekyll, root-app smoke and security jobs passed; full Chromium browser job was still in progress at checkpoint. NVDA/VoiceOver/TalkBack and mobile touch/keyboard acceptance remain open.
- **P2.17 PARTIAL — route provenance:** requested provider/model is separate from actual route; up to eight allowlisted attempts retain provider/model/stage/elapsed/status/typed failure. RU/EN UI exposes requested → actual route, measured elapsed time and an expandable localized attempt trace, including failed model attempts before fallback. No guessed token/cost. Keys, Base URLs and prompt text are excluded by the normalizer. Regression coverage added for same-provider fallback, consented cross-provider fallback and HTTP 503 redaction. The exact-head Quality Sentinels run `46345593047` includes the real Chromium suite, still in progress at checkpoint.
- **P3 AgentRun PARTIAL:** token-budget guard preserves trusted system instructions and task head/tail; coder Skills use fixed allowlist; Ollama finish/token/timing metrics captured; synthesis water-fills character budgets. Metadata is not fully projected in chat UI; worker single-slot; tools disabled.
- **P0/site/security audit slice IMPLEMENTED:** internal/backend/model/research sources excluded from Pages; two public on-demand task Skills included by explicit allowlist; internal/coder Skills remain excluded. SQLite runtime ignored; authorized GETs bypass SW cache; missing build revision disables shell cache; SW waits for active clients; Gateway rejects known example keys and /readyz caches health without auth config.
- **CI blocker FIXED on exact SHA `41a8cd0f9630a0efb1f310c6a855efdd7284913b`:** dev-only tinycss2 1.5.1 + webencodings 0.6.1 locked, Graphify pin aligned; Gateway matrix (Python 3.12/3.13/3.14), Graphify, pinned runtime cache and Pages passed there.
- **P2.16 corrective exact-head CI on `140712f087184529fc73fc44c6b1465fb472eabb`:** Pages build/deploy, Graphify, root app smoke, Jekyll artifact, integrity, security and context sentinels passed. Full Chromium job was still running at last check; do not call P2.16 VERIFIED yet.
- **Known limits:** token budget heuristic; no owner Gateway/VPS/Ollama hardware/KV benchmark or native-device verification. CI and Pages are GitHub-hosted evidence only.

## Priorities and queues
- Owner priority: P2 Direct Chat 2.0 plus P0 visual/UI/site/shell/interaction/control. Preserve release blockers. Issue #198.
- P2.13 streaming implemented; P2.14 durable turn server contract implemented, client cursor/multi-tab open; P2.15 context manifest partial; P2.16 local drafts partial; P2.17 route provenance partial.
- P2.18 screen-reader batching partially implemented; keyboard/mobile/reduced-motion acceptance remains; P2.19 shared chat work surface; P2.20 failure/recovery; P2.21 integrated acceptance.
- P3 AgentRun partial; P4 Source Vault partial. P5 Offline Core mini-edition specified, not implemented; issue #197. P6 voice candidates not production-ready.
- Open PRs #195 and #187 are based on old main SHAs (`dec5e1c` and `484c3b9`) and are stale relative to current main; reconcile each diff against `be5d0e1` before considering any port. No merge/close action taken. Open issues #198, #197 and #111.
- Support-assets archive (~14.15 GB) auxiliary only, not Offline Core/full installer; do not duplicate/download main model.

## Invariants and owner gates
- Direct Chat default. No silent provider/model fallback. Cross-provider transfer requires fresh one-request consent; private-memory requests stay on aServi.
- No private/heavy/unlicensed assets in public repo/Pages; largest model remains owner-supplied. Only approved public Skills are emitted.
- No manual Pages deploy/workflow/settings changes, destructive/branch deletion, DNS/Tunnel/host/firewall/secrets/permissions, paid resources or private-data transfer without separate precise authorization.
- Pages auto-publish workflow remains untouched; normal main commits can trigger publication.
- VERIFIED means exact SHA + named environment. CI, Pages, published browser, owner server/model and native device are separate evidence.
- Canon: AGENTS.md v4.0; P0–P8 acceptance in docs/ALANDI_MASTER_PLAN_RU.md; source/license/verdict register in INTEL.md. Project Sources synchronize manually.
