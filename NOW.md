# aLandi — NOW / checkpoint

## Latest delivery — P2 Direct Chat durability
- Code/test baseline: `a1c9778391165847c90899716c2cc07a2971222e`; documentation checkpoint is committed directly after this baseline.
- **IMPLEMENTED; Gateway CI VERIFIED on the code/test baseline.** Direct Chat durable-turn API + encrypted AgentRun payload vault + browser bridge for ordinary text/no-tools requests.
- Server contract: stable turn ID + idempotency key; one active turn per conversation; encrypted prompt/output at rest; content-free typed events; monotonic event sequence/replay; DELETE cancellation; restart fences orphaned turns. Lifecycle follows queued → running → verifying → succeeded.
- Browser: reuses turn ID for uncertain POST; reconnects after reload and reconstructs from event sequence 0; no duplicate model inference on replay. Persistent client cursor, duplicate-tab coordination and browser acceptance remain open.
- Exact baseline checks: Lite Gateway Tests SUCCESS — 331 passed on Python 3.12/3.13/3.14; deployment-template preflight + deterministic six-layer offline eval SUCCESS on all three; Graphify SUCCESS; Pages build/deploy SUCCESS (run `46314161833`). These checks do not verify the owner's live server/model or browser devices.
- **Configuration:** owner Gateway requires `ALANDI_CHAT_TURNS_ENABLED=true` and a valid `ALANDI_API_KEY` (32+ chars). No owner server configuration was changed or verified.
- **OPEN:** RU/EN browser flow at published site; live owner Gateway/Ollama; native device; browser recovery under multi-tab; client cursor persistence; review legacy API-key storage against the no-secrets-in-localStorage invariant.
- **NEXT:** complete P2.14 browser reconnect/duplicate-tab acceptance, then P2.15 provenance-aware context assembly and P2.18 chat interaction/UI system.

## Priority and queues
- Owner priority: P2 Direct Chat 2.0 together with P0 visual/UI/site/shell/interaction and controllability. Issue #198. Preserve existing P0 release blockers.
- Open PRs #195 (Chromium release gate/provider safety), #187 (provider diagnostics localization). Open issues #198 (Direct Chat), #197 (Offline Core + portability), #111 (first deployment release gates). Do not merge/close without the scoped owner gate.
- P2.13 incremental streaming: partially implemented; server cancellation/recovery now extended by P2.14, but full browser acceptance remains open.
- P2.14 durable turns: partially implemented; API, encryption, idempotency, single-active-turn, replay, cancel and reload bridge exist. Client cursor persistence and full browser/device acceptance remain open.
- P2.15–P2.20 remain open: context assembly/privacy, composer/drafts/attachments/versions, route/model observability, interaction system, shared chat work surface, full failure/recovery matrix.
- P3 AgentRun journal/worker is partial; reuse its store, no second event DB. P4 Source Vault partial. P5 Offline Core mini-edition specified but not implemented; full portability is separate; issue #197. P6 voice candidates are not production-ready.
- Existing support-assets archive (~14.15 GB) is auxiliary only, not Offline Core or full installer; do not duplicate/download main model.

## Invariants and owner gates
- Direct Chat default; no silent provider/model fallback. Private prompts/files/voice never sent externally without explicit consent.
- No private/heavy/unlicensed assets in public repo/Pages. Largest main chat model is owner-supplied.
- No manual Pages deploy/workflow/settings changes, merge/close PR, destructive deletion, branch deletion, DNS/Tunnel/host/firewall/secrets/permissions, billing or external private-data transfer without separate precise authorization.
- Pages auto-publish remains untouched; ordinary main commits may trigger standard publication.
- VERIFIED always means exact SHA + named environment. CI, Pages, published browser, owner server/model and native device are separate evidence.
- Canon: AGENTS.md v4.0; P0–P8 and acceptance in `docs/ALANDI_MASTER_PLAN_RU.md`; source/license verdicts in `INTEL.md`. Project Sources are manually synchronized.
