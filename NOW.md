# aLandi — NOW / checkpoint

## Current main checkpoint — P2 Direct Chat
- Code/UI/E2E SHA: 0248a3a1cedbc7aca2d888b882606a5f330dc708; this checkpoint commit is a documentation-only child.
- **IMPLEMENTED:** ordinary text/no-tools Direct Chat now routes through durable Gateway turns. Stable turn ID + idempotency key; one active turn per conversation; encrypted prompt/output payloads; content-free sequenced event journal; SSE replay; cancel; restart fencing; browser reload recovery from sequence 0.
- Lifecycle is queued → running → verifying → succeeded. Browser recovery credentials/base URL are resolved from the active aServi Gateway profile, not generic-provider settings.
- **Gateway VERIFIED** on backend code SHA a1c9778391165847c90899716c2cc07a2971222e: 331 passed on Python 3.12/3.13/3.14; deployment-template preflight and six-layer offline eval passed on all three. Graphify SUCCESS and Pages build/deploy SUCCESS on 0248a3a1cedbc7aca2d888b882606a5f330dc708.
- **Browser acceptance:** RU/EN E2E added on 0248a3a1cedbc7aca2d888b882606a5f330dc708, checking durable POST envelope, turn/idempotency headers, SSE output and absence of legacy /v1/chat/completions call. Chromium workflow run #46314585388 is IN_PROGRESS; do not call this VERIFIED until it completes.
- **OPEN:** persistent client replay cursor; duplicate-tab UX/coordination; full RU/EN browser acceptance; live owner Gateway/Ollama and native-device checks. Review legacy API-key storage against the no-secrets-in-localStorage invariant.
- **Gateway configuration:** ALANDI_CHAT_TURNS_ENABLED=true and valid ALANDI_API_KEY (32+ chars) required. No owner server configuration changed or verified.

## Priorities and queues
- Owner priority: P2 Direct Chat 2.0 with P0 visual/UI/site/shell/interaction/controllability. Issue #198; preserve all P0 release blockers.
- P2.13 incremental streaming: partially implemented; Gateway cancel/replay now integrated for ordinary text turns. Full browser acceptance pending.
- P2.14 durable turns: partially implemented as above; persistent client cursor and multi-tab UX remain open.
- P2.15–P2.20 remain open: provenance-aware context/privacy, composer/drafts/attachments/versions, route/model observability, interaction system, shared chat work surface, complete failure/recovery matrix.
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
