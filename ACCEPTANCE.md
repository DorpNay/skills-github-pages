# Landing Core — acceptance evidence ledger

This file records evidence only. Requirement wording and canonical IDs remain in `docs/ALANDI_MASTER_PLAN_RU.md`; do not create a competing backlog. Statuses distinguish implementation from verification.

## Current exact-SHA checkpoint — 2026-12-21

**Runtime/app-code SHA:** `af7362da69ae979f487f0e85548799f0e686fa47`  
**Full-browser acceptance candidate:** `0482deaeed85f585a8d17e55fb6baae1d15d6e7c`  
**Latest SHA-bound server pack:** `5ec93cb23a2490094af0a34c2fe744e52016ca79` (docs-only over the same runtime).

| Gate | Exact-SHA result |
|---|---|
| Pages build/deploy, [50753687438](https://github.com/DorpNay/skills-github-pages/actions/runs/50753687438) | **SUCCESS** on acceptance candidate `0482dea` |
| Latest docs-only Pages deploy, [50754306729](https://github.com/DorpNay/skills-github-pages/actions/runs/50754306729) | **IN_PROGRESS** on `5ec93cb` |
| Search Browser Regression, [50753193012](https://github.com/DorpNay/skills-github-pages/actions/runs/50753193012) | **SUCCESS** on runtime `af7362d` |
| Independent Quality + full Chromium, [50753690403](https://github.com/DorpNay/skills-github-pages/actions/runs/50753690403) | **IN_PROGRESS** on `0482dea`; root smoke, integrity, context, security and published-release contract PASS; full Chromium and published-site tests still running |
| Server Release Pack, [50754308270](https://github.com/DorpNay/skills-github-pages/actions/runs/50754308270) | **SUCCESS**; artifact `alandi-server-release-5ec93cb23a2490094af0a34c2fe744e52016ca79`, ID `17417617054`, 2,276,910 bytes, SHA-256 `87ac4a0a4d15c515cf95907f5bca47dcb1009979da608061af18fdd53f3a4c1a` |
| Lite Gateway Tests, [50751801500](https://github.com/DorpNay/skills-github-pages/actions/runs/50751801500) | **SUCCESS** on `dd967a8`; Gateway runtime unchanged since |
| Owner Gateway/model completion | **NOT_RUN / OWNER-GATED** — no host install or authenticated live model/search completion |
| iOS Safari / physical microphone and TTS | **NOT_RUN / OWNER-GATED** |
| Consolidated E1.30 | **OPEN** |

The portable ZIP regression now asserts chronological indexes, attachment bytes, stable project ID restoration, chat/project/message timestamps, secret exclusion and idempotent re-import. The exact-SHA full Chromium job is the active evidence gate; do not convert its running state into PASS.

---

## Historical evidence checkpoint



**App-code SHA:** `6d2a0ca8dc3cc5453f947471f14d7e57c075eabc`

| Gate | Exact-SHA result |
|---|---|
| Pages build/deploy | [50492092394](https://github.com/DorpNay/skills-github-pages/actions/runs/50492092394) — **SUCCESS** |
| Graphify | [50492093514](https://github.com/DorpNay/skills-github-pages/actions/runs/50492093514) — **SUCCESS** |
| Server Release Pack | [50492093466](https://github.com/DorpNay/skills-github-pages/actions/runs/50492093466) — **SUCCESS**; artifact 17311801061, 2,260,007 bytes, archive SHA-256 `222990e6669549fd08ce4a3cc0347931c297518d19b014dc3622763a63c3c88e` |
| Lite Gateway Tests | [50491589341](https://github.com/DorpNay/skills-github-pages/actions/runs/50491589341) — **SUCCESS** on backend SHA `7051da9`; Python 3.12/3.13/3.14 |
| ARM64 model and Gateway smoke | [50491589343](https://github.com/DorpNay/skills-github-pages/actions/runs/50491589343) — **SUCCESS** on SHA `7051da9`; real Qwen3.5 final-answer inference |
| Independent Quality Sentinels | [50492093387](https://github.com/DorpNay/skills-github-pages/actions/runs/50492093387) — **PENDING** on app-code SHA |
| Owner Gateway / authenticated live search | **NOT_RUN / OWNER-GATED** |
| iOS Safari / physical microphone and TTS | **NOT_RUN** |
| Consolidated E1.30 acceptance | **OPEN** |

The Gateway and ARM64 runs are on `7051da9` because the subsequent `6d2a0ca` changes only the landing UI, browser tests and documentation; Gateway and ARM64 workflow sources are unchanged. The older Quality run [50488943324](https://github.com/DorpNay/skills-github-pages/actions/runs/50488943324) on `52e66` remains in progress and has an integrity-sentinel failure because the legacy provider-key migration rationale comment was missing. That rationale is present in `6d2a0ca`; the new exact-SHA Quality run is pending. Do not count the older run as a pass.
## E1 evidence matrix

| ID | Status | Evidence / remaining gate |
|---|---|---|
| E1.1 | PARTIAL | Pages deployment SUCCESS on `0482dea`; Quality/root smoke PASS but full Chromium + published-site acceptance still IN_PROGRESS on exact HEAD `0482dea`; latest docs-only Pages deployment pending. |
| E1.2 | IMPLEMENTED / UNVERIFIED | Shared tokens, themes, keyboard/touch geometry, reduced-motion polish and menu-layer fixes; full desktop/mobile/Lighthouse gate remains. |
| E1.3 | PARTIAL | RU/EN dictionaries and localization tests exist; complete aria/title/placeholder/error sweep remains. |
| E1.4 | PARTIAL | Planned/disabled capability states exist; final affordance inventory remains. |
| E1.5 | PARTIAL | Pages build passes; performance budget and full browser gate remain. |
| E1.6 | IMPLEMENTED / OWNER-GATED | Direct Chat streaming/stop/retry code and tests; real owner Gateway/model completion not run. |
| E1.7 | PARTIAL | Four Managed + two BYOK routes implemented; exact-SHA lifecycle tests and live provider smoke remain. |
| E1.8 | IMPLEMENTED / UNVERIFIED | Streaming, stop, partial output, retry, branches, drafts, recovery and viewport-safe composer focus; current browser acceptance pending. |
| E1.9 | IMPLEMENTED / UNVERIFIED | Fast/Thorough request behavior and regression tests; exact-SHA Quality pending. |
| E1.10 | IMPLEMENTED / UNVERIFIED | Per-chat Internet On/Off gating and tests; live network smoke remains. Internal AgentRun is not a web-search bypass. |
| E1.11 | IMPLEMENTED / VERIFICATION PENDING | Gateway search: private SearXNG priority, Tavily keyless fallback, Fast/Thorough basic/advanced depth; ordinary chat adds up to five source links and provider attribution. Gateway tests pass; exact-SHA browser E2E pending; owner live Gateway request NOT_RUN. |
| E1.12 | PARTIAL | Tools/Skills framework exists; real user-facing tool/skill walk-through remains. |
| E1.13 | IMPLEMENTED / OWNER-GATED | Direct Chat exposes bounded `delegate_agent_task` only in Thorough mode or on explicit request, with aLandi selected and Gateway capability verified. Result is posted to the same chat; mocked E2E added. Live owner-Gateway task remains NOT_RUN. |
| E1.14 | PARTIAL / OWNER-GATED | Bounded worker lifecycle/cancel/reconnect support exists; live task, owner-Gateway resume and runtime verification remain. |
| E1.15 | DEFERRED / RESOLVED | Full coding agent and genuine isolated sandbox moved to E2.1; not a Stage 1 blocker. |
| E1.16 | PARTIAL | Context manifest and scope tests exist; live model-payload/project-switch verification remains. |
| E1.17 | PARTIAL | Personal/shared memory CRUD and portable bundles exist; device/quota acceptance remains. |
| E1.18 | PARTIAL | Project instructions/memory scopes tested; live cross-project isolation remains. |
| E1.19 | PARTIAL | Per-chat settings/drafts/history continuity implemented; full reload/recovery acceptance remains. |
| E1.20 | PARTIAL | Project/chat create/move/detach flows exist; integrated chronological export/import round-trip remains. |
| E1.21 | IMPLEMENTED / PENDING | Unified File Library shows browser-local attachments plus project-scoped aServi sources and original/derived artifacts; supports remote artifact download and confirmed source deletion. Exact-SHA full Chromium acceptance in progress. |
| E1.22 | IMPLEMENTED / UNVERIFIED | User-selected directory tree and ZIP fallback implemented; unsupported folder-picker → actual ZIP download E2E added; exact-SHA and iOS acceptance remain. |
| E1.23 | IMPLEMENTED / ACCEPTANCE PENDING | v2 chronological directory/ZIP, local + explicitly exported remote Project Source artifact bytes, v1/v2 import, stable project IDs and timestamp preservation; exact-SHA full Chromium round-trip in progress. |
| E1.24 | PARTIAL | Desktop folder permission and ZIP fallback exist; real iOS Safari/file-picker/storage acceptance remains. |
| E1.25 | IMPLEMENTED / UNVERIFIED | Browser dictation and Gateway transcription path exist; mocked browser test added, real permission/device acceptance remains. |
| E1.26 | IMPLEMENTED / UNVERIFIED | Browser SpeechSynthesis and Gateway TTS fallback exist; mocked speak/stop test added, real device acceptance remains. |
| E1.27 | PARTIAL / OWNER-GATED | Half-duplex client flow exists; local ASR/TTS runtime remains disabled/unverified. |
| E1.28 | PACK VERIFIED | Exact-SHA Server Release Pack SUCCESS on `5ec93cb`; artifact ID 17417617054, 2,276,910 bytes, SHA-256 `87ac4a0a4d15c515cf95907f5bca47dcb1009979da608061af18fdd53f3a4c1a`. Includes Direct-IP Caddy template; no VPS deployment implied. |
| E1.29 | PARTIAL / OWNER-GATED | Runbook is prepared; target OS/host commands have not been validated on the owner machine. |
| E1.30 | OPEN | Full Chromium is running; responsive/Lighthouse, owner Gateway/model, physical voice/iOS and consolidated live acceptance remain. |

## Acceptance rules
- **IMPLEMENTED** means code exists; it does not imply browser or runtime success.
- **VERIFIED** requires a terminal successful check on the exact relevant SHA and environment.
- **OWNER-GATED / NOT_RUN** must stay explicit until the owner performs the action.
- Never convert queued, pending, in-progress, skipped or cancelled jobs into passes.
