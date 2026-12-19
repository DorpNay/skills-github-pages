# Landing Core — acceptance evidence ledger

This file records evidence and open gates only. Requirement wording and canonical IDs remain in `docs/ALANDI_MASTER_PLAN_RU.md`; do not create a competing backlog. Statuses distinguish implementation from verification.

## Evidence checkpoint

**App-code SHA:** `3d6828cc71cdf0bf7e53e6450cc734937eb41406`  
**Latest docs/release checkpoint SHA:** `ba76a74c1b32822190749f9051bcba896c14ead2` (no app-code changes since the app-code SHA)

| Gate | Exact-SHA result |
|---|---|
| Pages build/deploy | [50428842887](https://github.com/DorpNay/skills-github-pages/actions/runs/50428842887) — **SUCCESS** on app-code SHA; latest docs checkpoint run [50429305959](https://github.com/DorpNay/skills-github-pages/actions/runs/50429305959) — **IN_PROGRESS** |
| Graphify | [50428844202](https://github.com/DorpNay/skills-github-pages/actions/runs/50428844202) — **SUCCESS** |
| Independent Quality Sentinels | [50429307023](https://github.com/DorpNay/skills-github-pages/actions/runs/50429307023) — **PENDING** on docs/release checkpoint SHA |
| Server Release Pack | [50429307022](https://github.com/DorpNay/skills-github-pages/actions/runs/50429307022) — **IN_PROGRESS** on docs/release checkpoint SHA; artifact/checksums pending. |
| Owner Gateway / authenticated completion | **NOT_RUN / OWNER-GATED** |
| iOS Safari / real microphone and TTS | **NOT_RUN** |
| Consolidated E1.30 acceptance | **OPEN** |

The older Quality run [50427503185](https://github.com/DorpNay/skills-github-pages/actions/runs/50427503185) on `1f0e4ed` recorded one stale source assertion and four sidebar/menu browser failures. Subsequent commits corrected the source contract, menu layering, memory-settings test setup and the intentional two-tap outside-dismiss contract. Do not treat the older run as evidence of success.

## E1 evidence matrix

| ID | Status | Evidence / remaining gate |
|---|---|---|
| E1.1 | PARTIAL | Pages pipeline SUCCESS on app-code SHA; Quality/root smoke and live published-client smoke remain. |
| E1.2 | IMPLEMENTED / UNVERIFIED | Shared tokens, themes, keyboard/touch geometry and reduced-motion-aware polish; full desktop/mobile/Lighthouse acceptance remains. |
| E1.3 | PARTIAL | RU/EN dictionaries and localization tests exist; complete aria/title/placeholder/error sweep remains. |
| E1.4 | PARTIAL | Planned/disabled capability states exist; final affordance inventory remains. |
| E1.5 | PARTIAL | Pages builds; performance budget and full browser gate remain. |
| E1.6 | IMPLEMENTED / OWNER-GATED | Direct Chat streaming/stop/retry code and tests; real owner Gateway/model completion not run. |
| E1.7 | PARTIAL | Four Managed + two BYOK routes implemented; exact-SHA lifecycle tests and live provider smoke remain. |
| E1.8 | IMPLEMENTED / UNVERIFIED | Streaming, stop, partial output, retry, branches, drafts and recovery; composer focus contract added, browser acceptance pending. |
| E1.9 | IMPLEMENTED / UNVERIFIED | Fast/Thorough request behavior and regression tests; exact-SHA Quality remains pending. |
| E1.10 | IMPLEMENTED / UNVERIFIED | Per-chat Internet preference and tool gating; live online/offline network smoke remains. |
| E1.11 | PARTIAL | Search routes/fallback and URL tests; live source attribution remains. |
| E1.12 | PARTIAL | Tools/Skills framework exists; minimum real user-facing tool walk-through remains. |
| E1.13 | PARTIAL | Chat-native bounded worker exists; one real delegated task remains. |
| E1.14 | PARTIAL | Worker lifecycle/reconnect/cancel tests exist; real owner-Gateway task remains. |
| E1.15 | DEFERRED / RESOLVED | Full coding agent moved to E2.1; not a Stage 1 blocker. |
| E1.16 | PARTIAL | Context manifest and scope tests exist; live model-payload/project-switch verification remains. |
| E1.17 | PARTIAL | Personal/shared memory CRUD and portable bundles exist; device/quota acceptance remains. |
| E1.18 | PARTIAL | Project instructions/memory scopes tested; live cross-project isolation remains. |
| E1.19 | PARTIAL | Per-chat settings/drafts/history continuity implemented; full reload/recovery acceptance remains. |
| E1.20 | PARTIAL | Project/chat create/move/detach flows exist; integrated export/import round-trip remains. |
| E1.21 | PARTIAL | Local attachment metadata/download/bytes exist; remote Project Sources and processed artifacts are not unified. |
| E1.22 | IMPLEMENTED / UNVERIFIED | User-selected directory tree and ZIP fallback implemented; exact-SHA browser and iOS acceptance remain. |
| E1.23 | PARTIAL | ZIP attachment restore, duplicate-index dedup and non-overwrite behavior covered; clean-profile chronological round-trip and remote-source transfer remain. |
| E1.24 | PARTIAL | Desktop folder permission and ZIP fallback exist; iOS Safari/file-picker acceptance remains. |
| E1.25 | IMPLEMENTED / UNVERIFIED | Browser dictation and Gateway transcription path exist; mocked browser test added, real permission/device acceptance remains. |
| E1.26 | IMPLEMENTED / UNVERIFIED | Browser SpeechSynthesis and Gateway TTS fallback exist; mocked speak/stop test added, real device acceptance remains. |
| E1.27 | PARTIAL / OWNER-GATED | Half-duplex client flow exists; local Gateway ASR/TTS are disabled by default and live cycle is unverified. |
| E1.28 | PACK VERIFIED ON PRIOR SHA ONLY | Release Pack passed on `62d8d2a`; exact final-SHA pack and artifact are still required. No VPS deployment implied. |
| E1.29 | PARTIAL / OWNER-GATED | Runbook is packaged; target OS/host commands have not been validated on the owner machine. |
| E1.30 | OPEN | Consolidated Quality/Chromium/Lighthouse/live Pages/Gateway/owner-host acceptance not complete. |

## Acceptance rules
- **IMPLEMENTED** means code exists; it does not imply browser or runtime success.
- **VERIFIED** requires a terminal successful check on the exact relevant SHA and environment.
- **OWNER-GATED / NOT_RUN** must stay explicit until the owner performs the action.
- Never convert queued, pending, in-progress, skipped or cancelled jobs into passes.
