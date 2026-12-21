# Landing Core — acceptance evidence ledger

This file records evidence only. Requirement wording and canonical IDs remain in `docs/ALANDI_MASTER_PLAN_RU.md`; do not create a competing backlog. Statuses distinguish implementation from verification.

## Current exact-SHA checkpoint — 2026-12-21

**Main branch checkpoint:** documentation/evidence-only commits follow browser-test candidate `e160037`; app/test tree is unchanged.  
**Runtime/app-code SHA:** `4971a1fabbe6fefcecb645bdb9526cfd53bce4da`.  
**Stage 1 browser-test candidate:** `e16003782923a0b0b42d5e6d15ea73932a47832a` (app and test tree unchanged by later documentation-only commits).

| Gate | Exact-SHA result |
|---|---|
| Independent Quality + Stage 1 Chromium, [50799865023](https://github.com/DorpNay/skills-github-pages/actions/runs/50799865023) | **QUEUED** on browser-test candidate `e160037`; final Chromium and published-site steps not yet verified |
| Superseded Quality run, [50799198215](https://github.com/DorpNay/skills-github-pages/actions/runs/50799198215) | **CANCELLED** after the Stage 1 scope correction; completed Jekyll, root boot, integrity, context, security and published-release sentinels were SUCCESS |
| Search Browser Regression, [50765000954](https://github.com/DorpNay/skills-github-pages/actions/runs/50765000954) | **SUCCESS** on runtime SHA `4971a1f` |
| Server Release Pack, [50765000887](https://github.com/DorpNay/skills-github-pages/actions/runs/50765000887) | **SUCCESS** on runtime SHA `4971a1f`; artifact ID `17420879424`, 2,522,179 bytes, SHA-256 `a51231d9de0b81020fb8ee599f115699b5055a7f35a4db04762ff27a059a11c4` |
| Documentation-checkpoint Server Release Pack, [50800080792](https://github.com/DorpNay/skills-github-pages/actions/runs/50800080792) | **SUCCESS** on checkpoint SHA `7a8bea1`; artifact ID `17437321444`, 2,522,180 bytes, SHA-256 `d31bbb0375efafe6105eec261b164eab46b7f8e9837c1ff70f267f465c85b0ee` |
| Graphify advisory, [50799198122](https://github.com/DorpNay/skills-github-pages/actions/runs/50799198122) | **FAILURE / ADVISORY ONLY**, not a Landing Core release gate |
| Published Pages exact-revision check | **NOT_VERIFIED** for current main; previous runtime deployment evidence is not promoted to current-SHA proof |
| Owner Gateway/model completion | **NOT_RUN / OWNER-GATED** — no host install or authenticated live model/search completion |
| iOS Safari / physical microphone and TTS | **NOT_RUN / OWNER-GATED** |
| Consolidated E1.30 | **OPEN** |

The Stage 1 Chromium gate excludes Browser Local/Coding Workspace and Offline Core suites so Stage 2 work cannot delay Landing Core. It retains Stage 1 chat/provider/search/AgentRun/context/memory/projects/File Library/chronological portability/voice/RU-EN/theme coverage. Nine Settings selectors were corrected to target the header control; the AgentRun fixture now explicitly asks for delegation. The exact-SHA browser result remains pending.

---

## E1 evidence matrix

| ID | Status | Evidence / remaining gate |
|---|---|---|
| E1.1 | PARTIAL | Runtime SHA `4971a1f`; Search Browser Regression SUCCESS; Stage 1 Quality/Chromium queued on test candidate `e160037`; current Pages exact-revision, responsive/Lighthouse and device acceptance remain unverified. |
| E1.2 | IMPLEMENTED / UNVERIFIED | Shared tokens, themes, keyboard/touch geometry, reduced-motion polish and menu-layer fixes; Stage 1 browser acceptance, responsive desktop/mobile and Lighthouse gate remain. |
| E1.3 | PARTIAL | RU/EN dictionaries and localization tests exist; complete aria/title/placeholder/error sweep remains. |
| E1.4 | PARTIAL | Planned/disabled capability states exist; final affordance inventory remains. |
| E1.5 | PARTIAL | Pages build passes; performance budget and full browser gate remain. |
| E1.6 | IMPLEMENTED / OWNER-GATED | Direct Chat streaming/stop/retry code and tests; real owner Gateway/model completion not run. |
| E1.7 | PARTIAL | Four Managed + two BYOK routes implemented; exact-SHA lifecycle tests and live provider smoke remain. |
| E1.8 | IMPLEMENTED / UNVERIFIED | Streaming, stop, partial output, retry, branches, drafts, recovery and viewport-safe composer focus; exact-SHA Stage 1 Chromium pending. |
| E1.9 | IMPLEMENTED / UNVERIFIED | Fast/Thorough request behavior and regression tests; exact-SHA Quality pending. |
| E1.10 | IMPLEMENTED / UNVERIFIED | Per-chat Internet On/Off gating and tests; live network smoke remains. Internal AgentRun is not a web-search bypass. |
| E1.11 | IMPLEMENTED / VERIFICATION PENDING | Gateway search: private SearXNG priority, Tavily keyless fallback, Fast/Thorough basic/advanced depth; ordinary chat adds up to five source links and provider attribution. Gateway tests pass; exact-SHA browser E2E pending; owner live Gateway request NOT_RUN. |
| E1.12 | PARTIAL | Tools/Skills framework exists; real user-facing tool/skill walk-through remains. |
| E1.13 | IMPLEMENTED / OWNER-GATED | Direct Chat exposes bounded `delegate_agent_task` only in Thorough mode or on explicit request, with aLandi selected and Gateway capability verified. Result is posted to the same chat; explicit-delegation mocked E2E is in the exact-SHA Stage 1 Chromium candidate. Live owner-Gateway task remains NOT_RUN. |
| E1.14 | PARTIAL / OWNER-GATED | Bounded worker lifecycle/cancel/reconnect support exists; live task, owner-Gateway resume and runtime verification remain. |
| E1.15 | DEFERRED / RESOLVED | Full coding agent and genuine isolated sandbox moved to E2.1; not a Stage 1 blocker. |
| E1.16 | PARTIAL | Context manifest and scope tests exist; live model-payload/project-switch verification remains. |
| E1.17 | PARTIAL | Personal/shared memory CRUD and portable bundles exist; device/quota acceptance remains. |
| E1.18 | PARTIAL | Project instructions/memory scopes tested; live cross-project isolation remains. |
| E1.19 | PARTIAL | Per-chat settings/drafts/history continuity implemented; full reload/recovery acceptance remains. |
| E1.20 | PARTIAL | Project/chat create/move/detach flows exist; integrated chronological export/import round-trip remains. |
| E1.21 | IMPLEMENTED / PENDING | Unified File Library shows browser-local attachments plus project-scoped aServi sources and original/derived artifacts; supports remote artifact download and confirmed source deletion. Exact-SHA Stage 1 Chromium acceptance pending. |
| E1.22 | IMPLEMENTED / UNVERIFIED | User-selected directory tree and ZIP fallback implemented; unsupported folder-picker → actual ZIP download E2E added; exact-SHA Stage 1 Chromium and iOS acceptance remain. |
| E1.23 | IMPLEMENTED / ACCEPTANCE PENDING | v2 chronological directory/ZIP, local + explicitly exported remote Project Source artifact bytes, v1/v2 import, stable project IDs and timestamp preservation; exact-SHA Stage 1 Chromium round-trip pending. |
| E1.24 | PARTIAL | Desktop folder permission and ZIP fallback exist; real iOS Safari/file-picker/storage acceptance remains. |
| E1.25 | IMPLEMENTED / UNVERIFIED | Browser dictation and Gateway transcription path exist; mocked browser test added, real permission/device acceptance remains. |
| E1.26 | IMPLEMENTED / UNVERIFIED | Browser SpeechSynthesis and Gateway TTS fallback exist; mocked speak/stop test added, real device acceptance remains. |
| E1.27 | PARTIAL / OWNER-GATED | Half-duplex client flow exists; local ASR/TTS runtime remains disabled/unverified. |
| E1.28 | PACK VERIFIED | Server Release Pack SUCCESS on checkpoint SHA `7a8bea1` (runtime SHA `4971a1f`); artifact ID 17437321444, 2,522,180 bytes, SHA-256 `d31bbb0375efafe6105eec261b164eab46b7f8e9837c1ff70f267f465c85b0ee`. No VPS deployment implied. |
| E1.29 | PARTIAL / OWNER-GATED | Runbook is prepared; target OS/host commands have not been validated on the owner machine. |
| E1.30 | OPEN | Stage 1-focused exact-SHA Chromium is queued; responsive/Lighthouse, current published revision, owner Gateway/model, physical voice/iOS and consolidated live acceptance remain. |

## Acceptance rules
- **IMPLEMENTED** means code exists; it does not imply browser or runtime success.
- **VERIFIED** requires a terminal successful check on the exact relevant SHA and environment.
- **OWNER-GATED / NOT_RUN** must stay explicit until the owner performs the action.
- Never convert queued, pending, in-progress, skipped or cancelled jobs into passes.
