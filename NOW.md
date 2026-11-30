# aLandi — NOW / checkpoint

## Current checkpoint
- Последний проверенный functional/code SHA: `9b0bb703c691632d1e1bc48479c8aaf4af3951a4`; текущий main до этого test-fixture correction: `1f87c378f4a9a9247aad4bc126868033c0f163f2` (после функционального SHA — governance/checkpoint docs). Исправлен P2.14 SSE regression fixture: ранее в тестовых строках передавались буквальные `\\n`, теперь формируются реальные SSE line breaks. P2.14 sibling-tab/cursor behavior остаётся NOT VERIFIED до exact-head Chromium run. The AgentRun WAL/FULL + append-only journal implementation was committed in `1d4e267225aca9ea69b1050e6c78f3804749ce2d`. P2.14 persists SSE cursors only for assistant text-delta frames (whose Gateway journal entries carry `output_chars`), not lifecycle/no-op/finish frames. Sibling tabs refresh same-origin transcript state on a content-free completion notice, guarded by user-message prefix checks and preserving the local composer draft/focus. RU/EN E2E covers those behaviors. This follow-up hardens P3.6: AgentRun now requires WAL/FULL durability and has DB-enforced append-only event and monotonic event_seq guards; focused regression added.
- Exact-head Gateway run `46422705131` on `9b0bb70` passed on Python 3.12/3.13/3.14; Graphify run `46422705118` and Pages run `46423053040` on `1f87c37` passed. Quality run `46420690533` on ancestor `b157454` remained in progress at last check and is not current-head evidence. The test-fixture correction in this commit requires a fresh exact-head Quality run.
- P3.6 legacy-migration fixture regression: run `46422243155` on `1d4e267` initially failed because current-schema triggers referenced `event_seq` during simulation of the old schema. Commit `9b0bb70` corrected the fixture by dropping the three current-schema triggers before the simulated legacy migration; production WAL/append-only guards remain active. Corrected exact-head Gateway matrix passed.
- **Governance:** `AGENTS.md` v5.0 (commit `be8d9a7`) and `.github/skills/alandi-dev-support/SKILL.md` (commit `64678f4`) now define ACTIVE FINALIZATION. This is a documentation/agent-instruction change; P0–P8 acceptance and owner gates are unchanged.
- Exact-head checks for `9b0bb70`: Gateway (3 Python versions), Graphify and Pages build/deploy all completed successfully. Exact docs-only main HEAD `fde1749` Pages build/deploy also completed successfully.
- P0 — shared root UI, navigation, global AgentRun cockpit and public-site/security boundaries are partially implemented. Root smoke passes; full RU/EN/mobile/keyboard/assistive-technology acceptance remains open.
- P1 — one shared shell with aLandi/aNoteBooki/aCodingi modes; Notebook and Coding Project local persistence are partial. Coding workspace has no process sandbox, shell or test runner.
- P2.13 — ordinary text Direct Chat SSE, partial-output preservation, cancel and token-limit disclosure implemented.
- P2.14 — durable turn IDs/idempotency, encrypted payloads, sequenced journal, server replay/cancel/restart fencing, cross-tab Web Lock and content-free BroadcastChannel implemented in slices. New browser cursor stores monotonic SSE IDs per chat/turn and resumes from the cursor only when matching interrupted partial content exists; otherwise it replays from zero. Sibling-tab state reconciliation and published-browser/mobile/live-Gateway acceptance remain open.
- P2.15 — bounded context manifest and heuristic budget fit partial; exact tokenizer, multimodal accounting, Source Vault BlockRefs and stale-source invalidation open.
- P2.16 — per-chat text drafts and IndexedDB attachment staging/restore/removal/cleanup partial; durable upload jobs and edit/branch/version/regenerate/long-thread navigation open.
- P2.17 — requested-vs-actual route provenance and allowlisted attempt trace partial; provider capability/liveness/inference and reported usage/cost remain open.
- P2.18/P2.19 — RU/EN status announcements and shared AgentRun message details partial; native screen-reader, keyboard-only and mobile acceptance open.
- P3 — AgentRun fixed profiles, bounded sequential team/coder-review DAG, WAL/FULL event journal, DB-enforced append-only monotonic replay and real status cockpit partial. Worker concurrency is one; tools are disabled; no shell, complete approval lifecycle, auto-router, multi-run broker or coding sandbox.
- P4 — Notebook and Source Vault ingestion/extraction are partial. Durable conversion jobs, complete SourceRecord/BlockRef/artifact lineage and Studio pipelines remain open; Notebook expansion stays frozen.
- P5 — Offline Core mini-edition is specified, not implemented. Existing three Actions archives are auxiliary support assets only, not a single archive, installer or offline-ready product. Largest primary model remains owner-supplied; no host install is claimed.
- P6 — voice/ASR/TTS/voice-cloning candidates and acquired assets only; no verified production adapter, target-host benchmark or native-device acceptance.
- P7 — provider isolation, explicit one-request fallback consent and bounded retry rules are implemented in slices; live owner provider session/catalog/credentials remain unverified.
- P8 — Pages build/publish and code-level CI are separate from published browser, owner VPS/model/hardware and native-device evidence. No manual Pages deployment or Pages workflow/settings change.
  
## Queues and upstream decisions
- Open issues at last live queue check: #198 (P2), #197 (Offline Core), #111 (release constraints).
- Open PR queue: empty. PRs #195 and #187 were closed as superseded without merge after confirming their runtime/provider diagnostics, RU/EN tests and quality-sentinel fixes were already in main; useful USWDS/WAI-ARIA/WCAG source references from #187 were ported into INTEL.md. Open issues #198, #197 and #111 remain active.
- AG-UI 1.0 (MIT): INSPIRE as a versioned typed-event compatibility target; no SDK dependency added.
- OpenHands SDK (MIT): DEFER until rootless sandbox, filesystem/network/resource policy, approvals, audit and rollback exist.
- Paperclip (MIT): INSPIRE selected governance patterns; reject whole-platform transplant because it adds a competing Node/Postgres control plane.
- Owner HELM prototype: ADAPT presentation and information architecture only; reject demo/mock state as runtime. Real aLandi cockpit remains backed by Gateway snapshots/events.
- INTEL.md is the source/license/verdict register. Do not infer a source license for models, weights or datasets from the host application's license.

## Invariants and owner gates
- Direct chat is default. No silent provider/model fallback; cross-provider transfer requires fresh one-request consent. Private-memory requests stay on aServi.
- No private prompts/files sent externally; no secrets in localStorage/logs/exports; no fake progress or stored hidden reasoning.
- No large primary model download; no unlicensed/private/heavyweight assets in public repo or Pages.
- Do not manually deploy Pages or change Pages workflows/settings. No DNS/Tunnel/host/firewall/secrets/permissions, paid resources or destructive deletion without separate narrow authorization.
- Keep risky features default-off. Every control works or is explicitly unavailable. Add a regression for changed behavior.
- VERIFIED requires exact SHA and environment. CI, Pages build, published browser, owner VPS/model and native device are distinct evidence.

## Next
Начать следующий связный P0 browser/UI acceptance пакет; при появлении независимых CI или owner-only gates продолжать соседние задачи. Затем P1–P5, P6/P7 и P8. Live host/model/device acceptance остаётся отдельным owner/environment gate.
