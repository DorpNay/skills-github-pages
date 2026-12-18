# aLandi — ACCEPTANCE LEDGER

**Authority:** sole live Stage 1 acceptance status/evidence ledger.  
**Scope definition:** docs/ALANDI_MASTER_PLAN_RU.md.  
**Operational checkpoint:** NOW.md. **Owner-only actions:** OWNER.md.  
**Current PR:** #214 — https://github.com/DorpNay/skills-github-pages/pull/214  
**Main baseline:** c1d5a3f8691eb12a1afe41eb26cbca05f99dbeb2  
**Previous exact PR head:** 4c69728c64d9b33359dd59025115408f4fcf002f
**Implementation candidate:** 4c69728c64d9b33359dd59025115408f4fcf002f (current code candidate; exact-SHA verification in progress).

## Status vocabulary

- **VERIFIED** — the named scenario passed on the exact SHA and has a run/artifact/owner record.
- **IMPLEMENTED / UNVERIFIED** — code and/or focused tests exist; the complete target scenario has not passed.
- **PARTIAL** — only part of the requested behavior exists or the integration is incomplete.
- **OWNER-GATED** — requires credentials, target host, device or explicit owner action; not a code failure and not counted as passed.
- **DEFERRED** — consciously outside Stage 1 scope.
- **NOT_RUN / OPEN** — no valid execution evidence yet.

A cancelled job is never PASS. A Jekyll build is not a deployed Pages contract. Mock tests are not live provider evidence. Keep evidence tied to the exact commit SHA.

## 1. Root product, interface and release workflow

| ID | Status | Acceptance / evidence |
|---|---|---|
| 1.1 | PARTIAL | Root app and shared navigation are implemented. Exact first-visit/deep-link/reload acceptance is pending; PR live Pages contract is skipped. |
| 1.2 | IMPLEMENTED / UNVERIFIED | Responsive layout, mobile controls, focus and accessibility checks exist; full Chromium, Lighthouse budget and native-device acceptance are not green on one final SHA. |
| 1.3 | PARTIAL | RU/EN localization is broad, but accessible names, titles, placeholders, dialogs, errors and empty/recovery states still need a complete locale sweep. |
| 1.4 | PARTIAL | Planned/disabled capability states exist. A full clickable-affordance audit (each control must work or state unavailable) remains open. |
| 1.5 | PARTIAL | Jekyll build produced the site on 4c69728; the build sentinel failed because its script-tag regex was over-escaped (test defect identified, correction queued). Root app smoke, integrity, security and context sentinels passed on 4c69728; Chromium was cancelled and Pages release contract skipped on PR event. |

## 2. Main chat, provider/model routing and chat controls

| ID | Status | Acceptance / evidence |
|---|---|---|
| 2.1 | OWNER-GATED / NOT_RUN | Direct Chat and provider adapters exist. A real authenticated completion against the owner's chosen Gateway/provider/model has not been run. |
| 2.2 | PARTIAL | Provider model catalogs exist. The final curated primary/helper model IDs, context/resource limits and live availability matrix are not frozen. |
| 2.3 | IMPLEMENTED / UNVERIFIED | SSE streaming, Stop/partial output, retry/regenerate, edit branching, drafts, history and dedupe have code/tests; exact-SHA Chromium acceptance remains. |
| 2.4 | IMPLEMENTED / UNVERIFIED | Fast/Thorough request-level behavior is separated in code and covered by tests; verify final actual Gateway payload and live behavior. |
| 2.5 | IMPLEMENTED / UNVERIFIED | Internet preference is per-chat and gates tool exposure; prove Internet Off makes no network/tool call and On performs attributed search on the live route. |

## 3. Internet search and chat tools

| ID | Status | Acceptance / evidence |
|---|---|---|
| 3.1 | PARTIAL | web_search, public-knowledge search and webpage reading are implemented with fallback paths; complete live configuration is not proven. |
| 3.2 | IMPLEMENTED / UNVERIFIED | Internet Off removes online tools from the request path in code/tests; instrumented no-network acceptance on final SHA remains. |
| 3.3 | OWNER-GATED / NOT_RUN | Chat tool call loop exists. Run a live search from chat and verify source URLs/attribution; mock tool invocation does not satisfy this item. |

## 4. Chat-native agent and coding boundary

| ID | Status | Acceptance / evidence |
|---|---|---|
| 4.1 | PARTIAL | Chat-native AgentRun request path exists; automatic/requested delegation in ordinary conversation needs one live owner-Gateway demonstration. |
| 4.2 | PARTIAL | Bounded worker lifecycle, durable events, cancellation and reconnect logic exist; actual worker capability, result limits and resume need live acceptance. |
| 4.3 | DEFERRED — Stage 2 E2.1 | Arbitrary code execution, project file edits and shell/test execution require a genuine isolated sandbox; this is deliberately not a Stage 1 release gate. |

## 5. Chat/project context, local memory and continuity

| ID | Status | Acceptance / evidence |
|---|---|---|
| 5.1 | PARTIAL | Scoped context manifest and privacy barriers exist. Verify actual outbound payload (not only the manifest) contains only the active chat/project and allowed facts. |
| 5.2 | PARTIAL | Personal/shared memory CRUD, scope controls and IndexedDB persistence exist; full desktop/iOS quota, reload, corruption and recovery acceptance remains. |
| 5.3 | PARTIAL | Project instructions, memory and project-only/global scopes are implemented and tested; live isolation across two projects is not yet accepted. |
| 5.4 | PARTIAL | Project/chat CRUD, rename, move/detach, clone and navigation exist; integrated reload/round-trip acceptance remains. |
| 5.5 | PARTIAL | Storage rollback/recovery safeguards and backup paths exist; quota/corruption/reload end-to-end tests on a clean profile remain. |

## 6. File Library, attachments and local portability

| ID | Status | Acceptance / evidence |
|---|---|---|
| 6.1 | IMPLEMENTED / UNVERIFIED | Unified File Library code shows local attachments, remote Project Sources and local restored copies; metadata, download and confirmed remote delete need exact-SHA browser acceptance. |
| 6.2 | IMPLEMENTED / UNVERIFIED | ZIP/directory export/import includes available Project Source artifacts, SHA index and local-copy restore; run full clean-profile round-trip on final SHA. |
| 6.3 | PARTIAL | Blob/dataURL transfer, SHA validation and conflict-safe restore are implemented; test all size limits, unavailable-byte metadata, duplicate names and partial failures. |
| 6.4 | IMPLEMENTED / UNVERIFIED | User-selected directory export and ZIP fallback exist; permission grant/revoke, partial-write recovery and repeat-export acceptance remain. |
| 6.5 | OWNER-GATED / NOT_RUN | iOS Safari Files download/share/file-picker import and persistent-storage behavior require a real iPhone/iPad; never promise arbitrary folder access on iOS. |

## 7. Voice and language interaction

| ID | Status | Acceptance / evidence |
|---|---|---|
| 7.1 | IMPLEMENTED / UNVERIFIED | Browser dictation and optional Gateway ASR routes exist; microphone permissions, supported browsers, cancellation and real-device transcription are not accepted. |
| 7.2 | IMPLEMENTED / UNVERIFIED | Browser SpeechSynthesis and optional Gateway TTS exist; stop, language, voice availability and device output need acceptance. |
| 7.3 | PARTIAL / RUNTIME-DEPENDENT | Half-duplex voice flow exists, but Gateway ASR/TTS are disabled by default until real runtimes/capabilities are configured and verified. |
| 7.4 | DEFERRED | Full duplex, AEC, barge-in and advanced voice processing are not Stage 1 gates. |

## 8. Server release, owner runbook and live handoff

| ID | Status | Acceptance / evidence |
|---|---|---|
| 8.1 | VERIFIED — PACK ONLY | Server Release Pack passed on historical SHA 4f53ebdf78cbcad6c812746e3103cb861eb4e138, run 49848416893. This artifact is not a deployed host; rebuild for the final accepted SHA. |
| 8.2 | IMPLEMENTED / UNVERIFIED | OWNER_DEPLOYMENT_RUNBOOK_RU.md and OWNER.md exist; target OS/architecture/model route are not confirmed on the owner's machine. |
| 8.3 | OWNER-GATED / NOT_RUN | scripts/owner-smoke.sh prepares authenticated completion, source-attributed search, private backup/restore rehearsal and rollback dry-run. No live owner host smoke has been executed. |
| 8.4 | OWNER-GATED / NOT_RUN | Owner install, device (iOS/microphone/TTS) smoke and explicit sign-off remain the owner's actions. |

## 9. Consolidated release acceptance

| ID | Status | Acceptance / evidence |
|---|---|---|
| 9.1 | PARTIAL | PR Quality run 50266954591 on 4c69728: Integrity, root app smoke, Security and Context PASS; Jekyll build step failed only at the app-bundle script-tag sentinel due to over-escaped regex; Chromium CANCELLED; Pages release contract skipped on PR event. |
| 9.2 | OPEN / NOT_RUN | Served SHA, first visit, deep link, reload and live Pages cache/service-worker contract must pass after authorized publication. |
| 9.3 | OWNER-GATED / NOT_RUN | Owner must verify live Gateway completion/search/backup/device checks and explicitly confirm. |
| 9.4 | OPEN | Stage 1 may be called code-complete only after all automatable gates pass on one SHA; release completion additionally requires owner-gated confirmation. |

## Exact evidence and next acceptance attempt

- Current PR Quality run: https://github.com/DorpNay/skills-github-pages/actions/runs/50266954591 (head 4c69728c64d9b33359dd59025115408f4fcf002f). Integrity, root app smoke, Security and Context PASS; Jekyll build sentinel fails on a regex escaping defect in the sentinel itself; Chromium CANCELLED; published Pages contract skipped on the PR event.
- Same prior head: Dead Code Audit https://github.com/DorpNay/skills-github-pages/actions/runs/50245861164 SUCCESS; Lite Gateway Tests https://github.com/DorpNay/skills-github-pages/actions/runs/50245861149 SUCCESS; Graphify https://github.com/DorpNay/skills-github-pages/actions/runs/50245861105 SUCCESS.
- Historical Server Release Pack: run 49848416893 on SHA 4f53ebdf78cbcad6c812746e3103cb861eb4e138 — pack-only evidence. A new exact-SHA pack is required after the owner-smoke integration.
- Next exact-head PR checks: https://github.com/DorpNay/skills-github-pages/pull/214/checks
- Evidence for live owner actions must be added by the owner after execution. Never change OWNER-GATED/NOT_RUN to PASS based on a script merely existing.
