# aLandi — NOW / checkpoint

## Current main checkpoint — P2 Direct Chat
- **Code + regression tests:** `462a6bac827cc2fc31a897eadcd042d7f52318d1`. Follow-up formatting-only code commit is not needed; this is the active implementation SHA.
- **P2.13/P2.14:** ordinary no-tools Direct Chat uses durable Gateway turns: stable chat/turn IDs, idempotency, one active turn per chat, encrypted prompt/output payloads, content-free sequenced event journal, SSE replay, cancel, restart fencing, and browser reload recovery. Bridge closure bug fixed: the bridge is inside the root app IIFE and has access to the app's storage/chat state.
- aServi browser fixture now tests `POST /v1/chat/turns` + SSE for ordinary chat; legacy `/v1/chat/completions` in that fixture serves only the JSON connection probe and rejects accidental normal-chat fallback.
- **P2.15 partial implementation:** per-chat local context manifest records source IDs/types/scopes/inclusion reasons/offsets/character counts/digests; includes complete recent chat turns, assembled system prompt, explicitly selected project context, eligible personal/shared/project memory, and image/frame attachment hashes/byte estimates. Persisted manifest is metadata-only; no prompt, memory text or data URL is saved in it. Context picker shows RU/EN approximate token usage and hashed source list. Token estimate is characters/1.25; image tokens are not counted; no browser tokenizer is claimed.
- **Regression:** added RU/EN Chromium cases proving outbound history and stored manifest stay within the active chat scope, contain source digests, and do not persist raw sentinel text. Existing 4096/131072 context-window tests retained.
- **Gateway VERIFIED:** backend code SHA `a1c9778391165847c90899716c2cc07a2971222e`: 331 passed on Python 3.12/3.13/3.14; deployment preflight and six-layer offline eval passed on all three. Owner server configuration itself was not changed or verified.
- **Current CI on code SHA:** Quality Sentinels run #46329246240 is in progress. Jekyll, Security, Integrity, Context and root app interaction smoke have passed; Chromium local exercise is still running. Pages build/deploy #46329245532 and Graphify #46329246221 succeeded on this exact SHA.
- **OPEN:** Chromium completion and published-site client verification; P2.15 Source Vault/Notebook block references, precise provider-tokenizer accounting, server-side context-manifest contract; P2.14 persistent replay cursor and multi-tab coordination; live owner Gateway/Ollama and native-device checks.
- **Gateway configuration:** `ALANDI_CHAT_TURNS_ENABLED=true` and valid `ALANDI_API_KEY` (32+ chars) are required. No owner server/infra configuration changed.

## Priorities and queues
- Owner priority: P2 Direct Chat 2.0 plus P0 visual/UI/site/shell/interaction/controllability. Issue #198; preserve all P0 release blockers.
- P2.13 incremental streaming and P2.14 durable turns: partially implemented; exact browser acceptance and owner-server checks remain open.
- P2.15 context assembly/provenance: partial, with local metadata manifest and RU/EN context meter; Source Vault/Notebook references and exact tokenizer accounting remain open.
- P2.16–P2.20 remain open: recoverable drafts/attachment lifecycle/versions; route/model observability; interaction system; shared chat work surface; full failure/recovery matrix.
- P3 AgentRun journal/worker partial; reuse its store, no second event DB. P4 Source Vault partial. P5 Offline Core mini-edition specified but not implemented; full portability separate; issue #197. P6 voice candidates are not production-ready.
- Open PRs #195 (Chromium release gate/provider safety), #187 (provider diagnostics localization). Open issues #198, #197, #111. No PR merged/closed.
- Support-assets archive (~14.15 GB) is auxiliary only, not Offline Core or full installer; do not duplicate/download the main model.

## Invariants and owner gates
- Direct Chat default; no silent provider/model fallback. Private prompts/files/voice never sent externally without explicit consent.
- No private/heavy/unlicensed assets in public repo/Pages. Largest main chat model is owner-supplied.
- No manual Pages deploy/workflow/settings changes, merge/close PR, destructive/branch deletion, DNS/Tunnel/host/firewall/secrets/permissions, billing or external private-data transfer without separate precise authorization.
- Pages auto-publish untouched; ordinary main commits may trigger standard publication.
- VERIFIED means exact SHA + named environment. CI, Pages, published browser, owner server/model and native device are separate evidence.
- Canon: AGENTS.md v4.0; P0–P8 acceptance in docs/ALANDI_MASTER_PLAN_RU.md; sources/licenses/verdicts in INTEL.md. Project Sources are manually synchronized.
