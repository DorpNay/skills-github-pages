# aLandi — NOW / checkpoint

## Current checkpoint
- **Checkpoint base main SHA:** 73525facdabd6d74a77305d8d3ac94182fd3efa0 (plan checkpoint; code/test slice at 6f780af845c7b49ba9d196ce058b93824bc5ace7). Direct Chat now classifies upstream error objects in the final unterminated SSE frame as failures; Gateway regressions cover partial-output replay after truncation, private-error redaction and upstream HTTP 401/429/503 redaction. Lite Gateway Tests passed on the exact code/test SHA across Python 3.12/3.13/3.14.
- **P2.13 IMPLEMENTED:** ordinary text-only Direct Chat uses SSE deltas, preserves partial output on interruption and propagates AbortController cancellation.
- **P2.14 PARTIAL:** stable IDs/idempotency, one active turn per chat, encrypted prompt/output payloads, sequenced content-free events, SSE replay/cancel/restart fencing and reload recovery. Browser Web Locks now serialize Direct Chat sends across tabs by chat ID; persistent client replay cursor and cross-tab status broadcast remain open.
- **P2.15 PARTIAL:** local context manifest stores source IDs/types/scopes/inclusion reasons/offsets/counts/digests; prompt, memory text and image data URLs are not stored in the manifest. RU/EN meter approximate; Source Vault/Notebook BlockRefs, stale invalidation, server manifest contract and exact tokenizer remain open.
- **P2.16 PARTIAL — local drafts:** per-chat 30k text drafts in existing local chat records; debounced saves, navigation/pagehide flush, switch/reload restore, save-failure navigation block. Draft enters model context only after explicit send. Attachment persistence/status, edit/branch/version/regenerate and long-thread navigation remain open.
- **P2.17 PARTIAL — route provenance:** requested route distinct from actual route; up to eight allowlisted attempts retain provider/model/stage/elapsed/status/typed failure. RU/EN UI exposes requested → actual route and expandable attempt trace. No guessed token/cost; keys, Base URLs and prompt text excluded.
- **P2.18 PARTIAL — accessibility:** chat transcript is not a whole-history live region; separate atomic RU/EN status announces completion/interruption/stop/error once. Chromium/assistive technology/native-device acceptance remains open.
- **P2.19 PARTIAL — shared chat work surface:** AgentRun terminal messages retain run ID, state, model/profile/strategy, elapsed time and up to 20 allowlisted journal events. RU/EN expandable details; prompt/context/event payloads excluded. Unified research/tools activity and artifact lineage remain open.
- **P3 AgentRun PARTIAL:** token-budget guard preserves trusted system instructions and task head/tail; coder Skills use fixed allowlist; Ollama finish/token/timing metadata captured; synthesis water-fills character budgets. Worker single-slot; tools disabled.
- **P0/site/security audit slice IMPLEMENTED:** internal/backend/model/research sources excluded from Pages; public Skills included by explicit allowlist; internal/coder Skills excluded. SQLite runtime ignored; authorized GETs bypass SW cache; missing build revision disables shell cache; SW waits for active clients; Gateway rejects example keys and /readyz caches health without auth config.
- **CI blocker FIXED on 41a8cd0f9630a0efb1f310c6a855efdd7284913b:** dev-only tinycss2 1.5.1 + webencodings 0.6.1 locked; Graphify aligned; Gateway matrix, Graphify, pinned runtime cache and Pages passed there.
- **Latest exact-head checks before this slice:** on 72bab4c6b4ea29bbbb75b41459b5698b95c8143e, integrity, security and context sentinels passed; Chromium, root app smoke and Jekyll artifact jobs were running. Their result is superseded by the next push-triggered exact-head run.
- **Known limits:** token budget heuristic; no owner Gateway/VPS/Ollama hardware/KV benchmark or native-device verification. CI/Pages are GitHub-hosted evidence only.

## Priorities and queues
- Owner priority: P2 Direct Chat 2.0 plus P0 visual/UI/site/shell/interaction/control. Issue #198.
- P2.13 streaming implemented; P2.14 durable turn contract and cross-tab send lock partial; P2.15 context manifest partial; P2.16 local drafts partial; P2.17 route provenance partial; P2.18 accessibility partial; P2.19 shared work surface partial.
- P2.20 PARTIAL: Gateway regressions prove partial-output replay after truncation, final unterminated SSE error classification/redaction, and body-redacted upstream 401/429/503 outcomes; network/header/timeout/restart/browser/storage/attachment cases remain open. P2.21 PARTIAL: Lite Gateway Tests passed on exact code/test SHA 6f780af across Python 3.12/3.13/3.14; browser and owner-environment gates remain open. P3 AgentRun partial; P4 Source Vault partial. P5 Offline Core mini-edition specified, not implemented; issue #197. P6 voice candidates not production-ready.
- Open PRs #195 and #187 are stale and based on old main SHAs; inspect/reconcile their diffs before considering a port. Open issues #198, #197 and #111.
- Support-assets archive (~14.15 GB) auxiliary only, not Offline Core/full installer; do not duplicate/download main model.

## Invariants and owner gates
- Direct Chat default. No silent provider/model fallback. Cross-provider transfer requires fresh one-request consent; private-memory requests stay on aServi.
- No private/heavy/unlicensed assets in public repo/Pages; largest model remains owner-supplied. Only approved public Skills are emitted.
- No manual Pages deploy/workflow/settings changes, destructive/branch deletion, DNS/Tunnel/host/firewall/secrets/permissions, paid resources or private-data transfer without separate precise authorization.
- Pages auto-publish workflow remains untouched; normal main commits may trigger publication.
- VERIFIED means exact SHA + named environment. CI, Pages, published browser, owner server/model and native device are distinct evidence.
- Canon: AGENTS.md v4.0; P0–P8 acceptance in docs/ALANDI_MASTER_PLAN_RU.md; source/license/verdict register in INTEL.md.
