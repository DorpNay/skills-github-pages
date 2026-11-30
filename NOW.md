# aLandi — NOW / checkpoint

## Current checkpoint
- **Parent main SHA:** `41a8cd0f9630a0efb1f310c6a855efdd7284913b`. This checkpoint adds local per-chat composer drafts and their browser regressions.
- **P2.13 IMPLEMENTED in current browser/Gateway path:** ordinary text-only Direct Chat streams incrementally; the client parses SSE, renders deltas, preserves partial output on interruption and propagates AbortController cancellation.
- **P2.14 PARTIAL:** existing AgentRun journal + encrypted payload vault back durable Direct Chat turns: stable IDs, idempotency, one active turn per chat, sequenced content-free events, replay/cancel/restart fencing and browser reload recovery. Persistent client replay cursor and duplicate-tab coordination remain open.
- **P2.15 PARTIAL:** local per-chat context manifest stores source IDs/types/scopes/inclusion reasons/offsets/character counts/digests; prompt, memory text and image data URLs are not persisted in the manifest. RU/EN meter remains approximate; Source Vault/Notebook BlockRefs, stale-source invalidation, server manifest contract and exact provider tokenization remain open.
- **P2.16 PARTIAL — local drafts:** current patch persists bounded 30k text drafts per chat in the existing local chat record, debounces writes, flushes before switching/pagehide, restores on switch/reload, and blocks chat navigation if the outgoing draft cannot be saved. Draft is not model context until explicit send. RU/EN and storage-failure Chromium regressions added. Attachment reload persistence, per-file status, edit/branch/version and long-thread navigation remain open.
- **P3 AgentRun PARTIAL:** token-budget guard preserves trusted system instructions and task head/tail; coder Skills use fixed allowlist; Ollama finish/token/timing metrics captured; synthesis water-fills character budgets. Metadata is not yet projected in chat UI; worker single-slot and tools disabled.
- **P0/site/security audit slice IMPLEMENTED:** Jekyll excludes internal/backend/model/research sources from Pages; SQLite runtime ignored; authorized GETs bypass SW cache; missing build revision disables shell cache; SW updates wait for active clients; Gateway rejects known example keys and /readyz caches upstream health without exposing auth config.
- **CI blocker FIXED on exact SHA `41a8cd0f9630a0efb1f310c6a855efdd7284913b`:** dev-only tinycss2 1.5.1 + webencodings 0.6.1 locked, Graphify CI pin aligned, INTEL records upstream/license/artifact evidence. Lite Gateway Tests, Graphify Pilot, Pinned Python Runtime Cache and Pages build/deploy all PASS on this exact SHA. Gateway matrix (Python 3.12/3.13/3.14) includes uv lock check/sync, gateway tests, root regressions, deploy preflight and six-layer offline evaluation.
- **Exact Pages evidence:** run #1095 PASS on SHA `41a8cd0...`. This is Pages build/deploy evidence, not a published-browser Chromium acceptance.
- **Open technical/release work:** persistent Direct Chat replay cursor/multi-tab coordination; RU/EN/mobile published-browser acceptance; P2.15 Source Vault and precise token budget; rest of P2.16; P2.17 route/model observability; P2.18 interaction UX; P2.19 shared chat work surface; P2.20 failure/recovery matrix; owner Gateway/Ollama and native-device checks.
- **Audit sources:** owner-provided stack audit (30 findings) and model/agents audit (16 findings), dated 2026-11-30. INTEL.md records verdicts; no third-party framework/model/dataset/binary was copied.
- **Known limits:** token sizing remains heuristic; no owner-server/VPS/Ollama hardware/KV benchmark or native-device verification. CI and Pages are GitHub-hosted evidence only.

## Priorities and queues
- Owner priority: P2 Direct Chat 2.0 plus P0 visual/UI/site/shell/interaction/control; preserve P0 release blockers. Issue #198.
- P2.13 stream: implemented in browser/Gateway code; exact CI on parent SHA passed. P2.14 durable turn: implemented server contract and reload replay, but client cursor and multi-tab arbitration open.
- P2.15 context assembly: partial metadata manifest and bounded context; Source Vault/Notebook references, stale invalidation and exact tokenizer remain open.
- P2.16 drafts: local per-chat text persistence/recovery implemented in this checkpoint; attachments/versioning/navigation remain open.
- P3 AgentRun partial; P4 Source Vault partial. P5 Offline Core mini-edition is specified, not implemented; portability of the full product is separate; issue #197. P6 voice candidates are not production-ready.
- Open PRs #195 and #187 are stale/dirty and overlap changes already present on current main; do not merge without reconciliation. No close action has been taken. Open issues #198, #197 and #111.
- Support-assets archive (~14.15 GB) is auxiliary only, not Offline Core or the full installer; do not duplicate/download the main model.

## Invariants and owner gates
- Direct Chat default. No silent provider/model fallback. Private prompts/files/voice are never sent externally without explicit consent.
- No private/heavy/unlicensed assets in public repo/Pages; largest main chat model remains owner-supplied.
- No manual Pages deploy or workflow/settings changes, destructive/branch deletion, DNS/Tunnel/host/firewall/secrets/permissions, paid resources or external private-data transfer without separate precise authorization.
- Pages auto-publish workflow remains untouched; normal main commits may trigger standard publication.
- VERIFIED means exact SHA + named environment. CI, Pages, published browser, owner server/model and native device are separate evidence.
- Canon: AGENTS.md v4.0; P0–P8 acceptance in docs/ALANDI_MASTER_PLAN_RU.md; source/license/verdict register in INTEL.md. Project Sources are synchronized manually.
