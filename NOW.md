# aLandi — NOW / checkpoint

## Current checkpoint
- Live main before this checkpoint update: `701a5e46030a08bcbd2248c13291c15b2e5c66bd`. P2.14 client replay-cursor code is implemented; its RU/EN Chromium regression is authored. The follow-up assertion now checks that recovery does not create a second POST while confirming the original prompt was sent once.
- Exact-head Quality `46418417101` on `701a5e4`: Jekyll, required root-app smoke, Integrity, Security and Context passed; full Chromium was still running at the last check. Pages `46418415169` and Graphify `46418417205` passed on that SHA. A new docs/test checkpoint commit will require its own exact-head run.
- P0 — shared root UI, navigation, global AgentRun cockpit and public-site/security boundaries are partially implemented. Root smoke passes; full RU/EN/mobile/keyboard/assistive-technology acceptance remains open.
- P1 — one shared shell with aLandi/aNoteBooki/aCodingi modes; Notebook and Coding Project local persistence are partial. Coding workspace has no process sandbox, shell or test runner.
- P2.13 — ordinary text Direct Chat SSE, partial-output preservation, cancel and token-limit disclosure implemented.
- P2.14 — durable turn IDs/idempotency, encrypted payloads, sequenced journal, server replay/cancel/restart fencing, cross-tab Web Lock and content-free BroadcastChannel implemented in slices. New browser cursor stores monotonic SSE IDs per chat/turn and resumes from the cursor only when matching interrupted partial content exists; otherwise it replays from zero. Sibling-tab state reconciliation and published-browser/mobile/live-Gateway acceptance remain open.
- P2.15 — bounded context manifest and heuristic budget fit partial; exact tokenizer, multimodal accounting, Source Vault BlockRefs and stale-source invalidation open.
- P2.16 — per-chat text drafts and IndexedDB attachment staging/restore/removal/cleanup partial; durable upload jobs and edit/branch/version/regenerate/long-thread navigation open.
- P2.17 — requested-vs-actual route provenance and allowlisted attempt trace partial; provider capability/liveness/inference and reported usage/cost remain open.
- P2.18/P2.19 — RU/EN status announcements and shared AgentRun message details partial; native screen-reader, keyboard-only and mobile acceptance open.
- P3 — AgentRun fixed profiles, bounded sequential team/coder-review DAG, WAL/event_seq replay and real status cockpit partial. Worker concurrency is one; tools are disabled; no shell, approvals, auto-router, multi-run broker or coding sandbox.
- P4 — Notebook and Source Vault ingestion/extraction are partial. Durable conversion jobs, complete SourceRecord/BlockRef/artifact lineage and Studio pipelines remain open; Notebook expansion stays frozen.
- P5 — Offline Core mini-edition is specified, not implemented. Existing three Actions archives are auxiliary support assets only, not a single archive, installer or offline-ready product. Largest primary model remains owner-supplied; no host install is claimed.
- P6 — voice/ASR/TTS/voice-cloning candidates and acquired assets only; no verified production adapter, target-host benchmark or native-device acceptance.
- P7 — provider isolation, explicit one-request fallback consent and bounded retry rules are implemented in slices; live owner provider session/catalog/credentials remain unverified.
- P8 — Pages build/publish and code-level CI are separate from published browser, owner VPS/model/hardware and native-device evidence. No manual Pages deployment or Pages workflow/settings change.
  
## Queues and upstream decisions
- Open issues at last live queue check: #198 (P2), #197 (Offline Core), #111 (release constraints).
- Open PRs #195 and #187 are based on old main SHAs. Their runtime/provider diagnostics, RU/EN tests and quality-sentinel fixes are present in current main; only relevant UI source references from #187 are being ported. Close as superseded after confirming exact current-main evidence.
- AG-UI 1.0 (MIT): INSPIRE as a versioned typed-event compatibility target; no SDK dependency added.
- OpenHands SDK (MIT): DEFER until rootless sandbox, filesystem/network/resource policy, approvals, audit and rollback exist.
- Paperclip (MIT): INSPIRE selected governance patterns; reject whole-platform transplant because it adds a competing Node/Postgres control plane.
- Owner HELM prototype: INSPIRE presentation ideas only; reject demo/mock state as runtime. Real aLandi cockpit remains backed by Gateway snapshots/events.
- INTEL.md is the source/license/verdict register. Do not infer a source license for models, weights or datasets from the host application's license.

## Invariants and owner gates
- Direct chat is default. No silent provider/model fallback; cross-provider transfer requires fresh one-request consent. Private-memory requests stay on aServi.
- No private prompts/files sent externally; no secrets in localStorage/logs/exports; no fake progress or stored hidden reasoning.
- No large primary model download; no unlicensed/private/heavyweight assets in public repo or Pages.
- Do not manually deploy Pages or change Pages workflows/settings. No DNS/Tunnel/host/firewall/secrets/permissions, paid resources or destructive deletion without separate narrow authorization.
- Keep risky features default-off. Every control works or is explicitly unavailable. Add a regression for changed behavior.
- VERIFIED requires exact SHA and environment. CI, Pages build, published browser, owner VPS/model and native device are distinct evidence.

## Next
Finish the exact-head Chromium run, triage every failure rather than assuming the earlier fixture fix explains the suite, then continue bounded P0/P2/P3/P5 implementation slices.
