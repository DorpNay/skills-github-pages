# Landing Core — acceptance evidence ledger

This file records evidence only. Requirement wording and canonical IDs remain in `docs/ALANDI_MASTER_PLAN_RU.md`; do not create a competing backlog. Statuses distinguish implementation from verification.

## Evidence checkpoint

**App-code SHA:** `78ab8434b5d21642a77e5a579b9201da926cf9ce`

| Gate | Exact-SHA result |
|---|---|
| Pages build/deploy | [50432184375](https://github.com/DorpNay/skills-github-pages/actions/runs/50432184375) — **SUCCESS** |
| Graphify | [50432185710](https://github.com/DorpNay/skills-github-pages/actions/runs/50432185710) — **SUCCESS** |
| Server Release Pack | [50432185723](https://github.com/DorpNay/skills-github-pages/actions/runs/50432185723) — **SUCCESS**; artifact 17287250359, 2,245,771 bytes, SHA-256 `9587e913879286bf9db759a6f270324b9bf17ea30e9f9ddffd4ee88dd6059f36` |
| Independent Quality Sentinels | [50432185714](https://github.com/DorpNay/skills-github-pages/actions/runs/50432185714) — **PENDING** at last read |
| Owner Gateway / authenticated completion | **NOT_RUN / OWNER-GATED** |
| iOS Safari / physical microphone and TTS | **NOT_RUN** |
| Consolidated E1.30 acceptance | **OPEN** |

The older Quality run [50431349944](https://github.com/DorpNay/skills-github-pages/actions/runs/50431349944) on `a243ab4` had two known failures: root app smoke exposed three sidebar/menu interactions (scrim intercept and project/chat stacking), and the integrity sentinel expected the xAI provider without its current BYOK marker. The menu and provider-contract fixes are included in app-code SHA `78ab843`. The older run's Chromium job was still running at last read; do not treat it as a pass or as evidence for the current SHA.

## E1 evidence matrix

| ID | Status | Evidence / remaining gate |
|---|---|---|
| E1.1 | PARTIAL | Pages pipeline SUCCESS; exact-SHA Quality and published-client Chromium acceptance pending. |
| E1.2 | IMPLEMENTED / UNVERIFIED | Shared tokens, themes, keyboard/touch geometry, reduced-motion polish and menu-layer fixes; full desktop/mobile/Lighthouse gate remains. |
| E1.3 | PARTIAL | RU/EN dictionaries and localization tests exist; complete aria/title/placeholder/error sweep remains. |
| E1.4 | PARTIAL | Planned/disabled capability states exist; final affordance inventory remains. |
| E1.5 | PARTIAL | Pages build passes; performance budget and full browser gate remain. |
| E1.6 | IMPLEMENTED / OWNER-GATED | Direct Chat streaming/stop/retry code and tests; real owner Gateway/model completion not run. |
| E1.7 | PARTIAL | Four Managed + two BYOK routes implemented; exact-SHA lifecycle tests and live provider smoke remain. |
| E1.8 | IMPLEMENTED / UNVERIFIED | Streaming, stop, partial output, retry, branches, drafts, recovery and viewport-safe composer focus; current browser acceptance pending. |
| E1.9 | IMPLEMENTED / UNVERIFIED | Fast/Thorough request behavior and regression tests; exact-SHA Quality pending. |
| E1.10 | IMPLEMENTED / UNVERIFIED | Per-chat Internet On/Off gating and tests; live network smoke remains. Internal AgentRun is not a web-search bypass. |
| E1.11 | PARTIAL | Search routes/fallback and source-evidence tests exist; live source attribution remains. |
| E1.12 | PARTIAL | Tools/Skills framework exists; real user-facing tool/skill walk-through remains. |
| E1.13 | IMPLEMENTED / OWNER-GATED | Direct Chat exposes bounded `delegate_agent_task` only in Thorough mode or on explicit request, with aLandi selected and Gateway capability verified. Result is posted to the same chat; mocked E2E added. Live owner-Gateway task remains NOT_RUN. |
| E1.14 | PARTIAL / OWNER-GATED | Bounded worker lifecycle/cancel/reconnect support exists; live task, owner-Gateway resume and runtime verification remain. |
| E1.15 | DEFERRED / RESOLVED | Full coding agent and genuine isolated sandbox moved to E2.1; not a Stage 1 blocker. |
| E1.16 | PARTIAL | Context manifest and scope tests exist; live model-payload/project-switch verification remains. |
| E1.17 | PARTIAL | Personal/shared memory CRUD and portable bundles exist; device/quota acceptance remains. |
| E1.18 | PARTIAL | Project instructions/memory scopes tested; live cross-project isolation remains. |
| E1.19 | PARTIAL | Per-chat settings/drafts/history continuity implemented; full reload/recovery acceptance remains. |
| E1.20 | PARTIAL | Project/chat create/move/detach flows exist; integrated chronological export/import round-trip remains. |
| E1.21 | PARTIAL | Local attachment library works; one unified surface for local attachments, remote Project Sources and processed artifacts remains. |
| E1.22 | IMPLEMENTED / UNVERIFIED | User-selected directory tree and ZIP fallback implemented; unsupported folder-picker → actual ZIP download E2E added; exact-SHA and iOS acceptance remain. |
| E1.23 | PARTIAL | IndexedDB Blob bytes are now tested through ZIP export, clean-profile restore and idempotent re-import; chronological workspace round-trip and remote-source bytes remain. |
| E1.24 | PARTIAL | Desktop folder permission and ZIP fallback exist; real iOS Safari/file-picker/storage acceptance remains. |
| E1.25 | IMPLEMENTED / UNVERIFIED | Browser dictation and Gateway transcription path exist; mocked browser test added, real permission/device acceptance remains. |
| E1.26 | IMPLEMENTED / UNVERIFIED | Browser SpeechSynthesis and Gateway TTS fallback exist; mocked speak/stop test added, real device acceptance remains. |
| E1.27 | PARTIAL / OWNER-GATED | Half-duplex client flow exists; local ASR/TTS runtime remains disabled/unverified. |
| E1.28 | PACK VERIFIED | Exact-SHA Server Release Pack SUCCESS on `78ab843`; artifact ID 17287250359 and SHA-256 recorded above. No VPS deployment implied. |
| E1.29 | PARTIAL / OWNER-GATED | Runbook is prepared; target OS/host commands have not been validated on the owner machine. |
| E1.30 | OPEN | Consolidated Quality/Chromium/Lighthouse/live Pages/Gateway/owner acceptance not complete. |

## Acceptance rules
- **IMPLEMENTED** means code exists; it does not imply browser or runtime success.
- **VERIFIED** requires a terminal successful check on the exact relevant SHA and environment.
- **OWNER-GATED / NOT_RUN** must stay explicit until the owner performs the action.
- Never convert queued, pending, in-progress, skipped or cancelled jobs into passes.
