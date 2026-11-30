# aLandi — NOW / checkpoint

## Current checkpoint
- **Parent main SHA:** `9c6c92d60204445e89e05e9c3c2a3e5accdce3ca`. This follow-up corrects project-scope rendering when switching chats and restores the two intended public on-demand Skills to the Pages artifact without publishing internal Skills.
- **P2.13 IMPLEMENTED in the current browser/Gateway path:** ordinary text-only Direct Chat streams incrementally; the client parses SSE, renders deltas, preserves partial output on interruption and propagates AbortController cancellation.
- **P2.14 PARTIAL:** stable IDs/idempotency, one active turn per chat, encrypted prompt/output payloads, content-free sequenced events, SSE replay/cancel/restart fencing and reload recovery. Client replay cursor resets to sequence 0; persistent cursor and duplicate-tab coordination remain open.
- **P2.15 PARTIAL:** local context manifest stores source IDs/types/scopes/inclusion reasons/offsets/counts/digests; prompt, memory text and image data URLs are not persisted in the manifest. RU/EN meter approximate; Source Vault/Notebook BlockRefs, stale invalidation, server manifest contract and exact provider tokenization remain open.
- **P2.16 PARTIAL — local drafts:** per-chat 30k-character text drafts in existing local chat records; debounced writes, navigation/pagehide flush, switch/reload restore, save-failure navigation block. Draft enters model context only after explicit send. RU/EN and quota-failure Chromium regressions added. Attachment persistence/status, edit/branch/version/regenerate and long-thread navigation remain open.
- **P3 AgentRun PARTIAL:** token-budget guard preserves trusted system instructions and task head/tail; coder Skills use fixed allowlist; Ollama finish/token/timing metrics captured; synthesis water-fills character budgets. Metadata not projected in chat UI; worker single-slot; tools disabled.
- **P0/site/security audit slice IMPLEMENTED:** internal/backend/model/research sources excluded from Pages; SQLite runtime ignored; authorized GETs bypass SW cache; missing build revision disables shell cache; SW waits for active clients; Gateway rejects known example keys and /readyz caches upstream health without exposing auth config.
- **CI blocker FIXED on exact SHA `41a8cd0f9630a0efb1f310c6a855efdd7284913b`:** dev-only tinycss2 1.5.1 + webencodings 0.6.1 locked; Graphify CI aligned. Lite Gateway Tests (3 Python versions), Graphify Pilot, Pinned Python Runtime Cache and Pages build/deploy passed on that exact SHA.
- **First draft-slice CI on `9c6c92d60204445e89e05e9c3c2a3e5accdce3ca`:** security, integrity and context sentinels, Graphify and Pages deploy passed. Root app smoke caught project-filter scope being applied after render; Jekyll quality gate caught that public research/multimodal skill files were absent from output. These findings are corrected in this follow-up; rerun is pending. Chromium job had not completed when checkpoint was written.
- **Pages evidence on 9c6:** build/deploy #1096 PASS. Quality Jekyll artifact sentinel failed separately, so published-browser acceptance is not yet VERIFIED.
- **Known limits:** token sizing heuristic; no owner Gateway/VPS/Ollama hardware/KV benchmark or native-device verification. CI and Pages are GitHub-hosted evidence only.

## Priorities and queues
- Owner priority: P2 Direct Chat 2.0 plus P0 visual/UI/site/shell/interaction/control; preserve P0 release blockers. Issue #198.
- P2.13 incremental stream implemented; P2.14 durable turn server contract implemented, with persistent client cursor and multi-tab arbitration open.
- P2.15 metadata manifest partial; Source Vault/Notebook references, stale invalidation and exact tokenizer open.
- P2.16 local per-chat text drafts implemented; attachment persistence and message lifecycle features remain open.
- P2.17 route/model observability; P2.18 interaction system; P2.19 shared chat work surface; P2.20 failure/recovery matrix.
- P3 AgentRun partial; P4 Source Vault partial. P5 Offline Core mini-edition specified, not implemented; portability of full product separate; issue #197. P6 voice candidates not production-ready.
- Open PRs #195 and #187 are stale/dirty and overlap fixes already present on main; do not merge without reconciliation. No close action taken. Open issues #198, #197 and #111.
- Support-assets archive (~14.15 GB) auxiliary only, not Offline Core/full installer; do not duplicate/download main model.

## Invariants and owner gates
- Direct Chat default. No silent provider/model fallback. Private prompts/files/voice never sent externally without explicit consent.
- No private/heavy/unlicensed assets in public repo/Pages; largest main chat model remains owner-supplied. Only public Skills explicitly allowed by Jekyll config.
- No manual Pages deploy/workflow/settings changes, destructive/branch deletion, DNS/Tunnel/host/firewall/secrets/permissions, paid resources or private-data transfer without separate precise authorization.
- Pages auto-publish workflow remains untouched; regular main commits can trigger standard build/deploy.
- VERIFIED means exact SHA + named environment. CI, Pages, published browser, owner server/model and native device are distinct evidence.
- Canon: AGENTS.md v4.0; P0–P8 acceptance in docs/ALANDI_MASTER_PLAN_RU.md; source/license/verdict register in INTEL.md. Project Sources are synchronized manually.
