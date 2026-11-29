# aLandi — NOW / checkpoint для немедленного продолжения

Срез: 2026-11-29 · repo `DorpNay/skills-github-pages` · branch `main`
Live main перед этим пакетом: `1d967395f72c28d02b5ca7c376522eb2fc5d8a44`; текущий commit — docs-only checkpoint, code-bearing SHA остаётся `34003ced568bd77f854f540d0e0ed68aef37c44c`.
Canon: AGENTS.md v4.0 · P0–P8: `docs/ALANDI_MASTER_PLAN_RU.md` · источники/лицензии: `INTEL.md`.

## Owner gates и инварианты
- Main-first, exact parent + guarded fast-forward; без force-push/rebase/reset.
- Без отдельного узкого approval: не merge/close PR, destructive delete/branch, deploy/manual Pages deploy, Pages workflow/settings, DNS/Tunnel/host/firewall/secrets/permissions, billing.
- Pages auto-publish защищён; обычный main commit может вызвать штатный build.
- Direct chat — default; no silent provider/model fallback; private prompt/file/voice не передаются наружу без явного согласия.
- Самую большую основную чат-модель предоставляет владелец; не скачивать. Не хранить private/heavy/unlicensed weights в Git/Pages.
- VERIFIED только на exact SHA + named environment; CI, Pages, live browser, server/model и device — разные факты.

## Реализация и приоритеты
- **NEW PRIORITY (owner 2026-11-29): P2 Direct Chat 2.0 вместе с P0 visual/UI/site/interaction surface.** Сначала закрывать текущие P0 release blockers, параллельно готовить и затем реализовывать Direct Chat вертикальными срезами. Issue #198.
- P0/P1: root UI и RU/EN продолжаются; aCodingi partial, aNoteBooki можно удерживать на стабильном полезном основании.
- P2 current code audit: Gateway `stream=true` SSE passthrough + tests exist; browser `requestChatCompletion()` uses JSON-only `fetchJson()`, ordinary turn payload sets `stream:false`. Direct answer is not token-streamed in UI. Browser owns ordinary chat history; durable server-owned chat-turn replay/cross-tab active-turn guard not implemented for Direct Chat. AbortController Stop, project/memory scope, one-request route consent and attachment staging exist in pieces.
- P2 next slices: (A) SSE client + incremental transcript + cancel/partial/incomplete recovery; (B) durable turn IDs/idempotency/replay/reconnect; (C) bounded provenance-aware context + privacy; (D) composer/drafts/attachments/message versions; (E) route/model diagnostics; (F) shared research/AgentRun/Coding status + visual/accessibility acceptance.
- P3 PARTIAL: AgentRun journal/tasks and replay cursor checkpoint; don't build a second event store. P4 PARTIAL: tab-memory staging, SHA-256 Artifact IDs, typed lineage and private sidecar; no durable conversion queue/universal editor. P5 SPECIFIED/PARTIAL: Offline Core mini-edition and full portability separate; issue #197. P6 EXPERIMENTAL: Qwen3-TTS candidate; no production voice profile/runtime proof.
- Current support-assets archives (~14.15 GB) are auxiliary assets only, not Offline Core and not full installer. Preserve; do not duplicate or call complete.

## External-source verdicts for Direct Chat (reviewed 2026-11-29)
- TanStack AI streaming docs: ADAPT SSE lifecycle, AbortController propagation, incomplete-stream and backpressure patterns; no new framework dependency.
- Vercel Chat SDK 4.45.0: INSPIRE typed events, bounded rendering and single-use approval receipts; never expose hidden reasoning.
- LibreChat 0.8.8 (2026-09-30): INSPIRE steer/queue/approval, context/tool timing and traces; enable only with durable run boundaries.
- OpenAI Agents JS 0.22.0-alpha.2 (2026-11-08): DEFER alpha runtime; INSPIRE exact-step steering, typed interruptions, budgets and uncertain-mutation reconciliation.
- OpenAI guardrails/approvals docs: ADAPT same-run pause/approve/resume for side-effecting tools.
- Detailed evidence/dispositions in `INTEL.md`; requirements/acceptance in P2.13–P2.21 and `docs/CHAT_SETTINGS_INFORMATION_ARCHITECTURE_RU.md`.

## Очереди и проверки
- Open PR #195, PR #187, issue #111, issue #197 and new issue #198 remain open/untouched except creation of #198.
- Live main exact SHA before this docs package: `1d967395f72c28d02b5ca7c376522eb2fc5d8a44`. Connector combined-status read returned no status rows; commit-workflow wrapper is PR-trigger-only and returned no main runs. Do not claim exact-head CI/Actions or browser/server verification.
- Earlier P0 Chromium failures and partial P2 browser acceptance remain open; read the master plan's latest exact evidence before declaring release-ready.
- Agent Relay shared-session/inbox result previously empty; no parallel agent work claimed.

## Следующий ход
1. Implement P2 Slice A on current main: browser SSE parser + streamed assistant transcript for simple direct turns, preserving existing JSON/tool path; add focused chunk/cancel/truncation/RU/EN regression.
2. Continue Slice B durable turn state/replay using existing Gateway/SQLite patterns; no second journal.
3. Keep P0 blockers and issue #197 on the canonical registry; no host/Pages/manual deployment/secret actions.
