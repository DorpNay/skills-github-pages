# Landing Core — acceptance evidence ledger

This file records evidence only. Requirement wording and canonical IDs remain in `docs/ALANDI_MASTER_PLAN_RU.md`; do not create a competing backlog. Statuses distinguish implementation from verification.

## Current exact-SHA checkpoint — 2026-12-21

**Latest runtime/app-code candidate:** `c0368358a21ab382129ad90f11d5f821e4e7d823`.  
**Latest source/acceptance SHA:** `9adeaf69d4e4a91624f4703f5d6444ebd98752ab` (documentation and CI scope update; no runtime change).  
**Live Pages revision:** `9adeaf69d4e4a91624f4703f5d6444ebd98752ab`; the exact-main published Pages release-contract job and Pages build/deployment both completed SUCCESS. The revision includes the runtime candidate above; the latest commit changes docs/CI only.  
**Latest SHA-bound server pack source:** `9adeaf69d4e4a91624f4703f5d6444ebd98752ab`; artifact ID `17440634743`, 2,522,368 bytes, SHA-256 `bbbbc57d2e378716e0a355bdd8b193555a67829b475851e62977391f7eea110d`.

| Gate | Exact-SHA result |
|---|---|
| Independent Quality + Stage 1 Chromium, [50811843648](https://github.com/DorpNay/skills-github-pages/actions/runs/50811843648) | **IN PROGRESS** on exact source SHA `9adeaf69`; Integrity/Security/Context/Jekyll/Pages checks SUCCESS; root smoke 26/27 with lazy Offline Core test mismatch; full Chromium in progress. Fix in [PR #215](https://github.com/DorpNay/skills-github-pages/pull/215), awaiting PR checks. |
| Superseded Quality run, [50799198215](https://github.com/DorpNay/skills-github-pages/actions/runs/50799198215) | **CANCELLED** after Stage 1 scope correction; completed sentinels were SUCCESS but do not prove the final browser suite |
| Search Browser Regression, [50765000954](https://github.com/DorpNay/skills-github-pages/actions/runs/50765000954) | **SUCCESS** on older runtime SHA `4971a1f`; not current full acceptance |
| Server Release Pack, [50811843782](https://github.com/DorpNay/skills-github-pages/actions/runs/50811843782) | **SUCCESS** on exact source SHA `9adeaf69`; artifact ID `17440634743`, 2,522,368 bytes, SHA-256 `bbbbc57d2e378716e0a355bdd8b193555a67829b475851e62977391f7eea110d` |
| Live GitHub Pages | **VERIFIED**; Pages deployment and exact-main published release-contract job SUCCESS on revision `9adeaf69` |
| Owner Gateway/model completion | **NOT_RUN / OWNER-GATED** — no host install or authenticated live model/search completion |
| iOS Safari / physical microphone and TTS | **NOT_RUN / OWNER-GATED** |
| Consolidated E1.30 | **OPEN** |

The Stage 1 Chromium gate excludes Browser Local/Coding Workspace, Offline Core, the shared Notebook/Coding mode suite and third-party provider lifecycle so Stage 2 work cannot delay Landing Core. It retains Stage 1 Direct Chat/Gateway/search/AgentRun/context/memory/projects/File Library/chronological portability/voice/RU-EN/theme coverage. Third-party provider lifecycle tests are excluded by the 2026-12-21 owner override; they are not required for Landing Core. Stage 1 language acceptance is Russian-first with English in key/common surfaces. RU/EN/TH remains the broader project language direction, not a full three-locale Stage 1 gate. Recent test maintenance fixed the Settings selector, bounded AgentRun fixture expectation and root-scope theme token measurement. A production click-delegation defect that discarded the welcome New chat action inside `#chatBox` is fixed in the runtime candidate. These changes are implemented and deployed, but the exact-current-runtime full Chromium result remains unverified. The current root-smoke failure is isolated to `offline-shell.spec.mjs` expecting a lazily loaded Offline Core UI field before opening its settings section; PR #215 updates the test sequence while retaining the full cache-ready assertion.

---

## E1 evidence matrix

| ID | Status | Evidence / remaining gate |
|---|---|---|
| E1.1 | PARTIAL / EXACT-SHA PENDING | Live Pages still serves main revision `9adeaf69` (runtime candidate `c0368358`); PR #215 candidate `654dede` root smoke is SUCCESS (25/25), Jekyll/Integrity/Security/Context are SUCCESS, full Stage 1 Chromium remains IN_PROGRESS. Responsive/Lighthouse and device acceptance remain open. |
| E1.2 | IMPLEMENTED / UNVERIFIED | Shared tokens, themes, keyboard/touch geometry, reduced-motion polish and menu-layer fixes; Stage 1 browser acceptance, responsive desktop/mobile and Lighthouse gate remain. |
| E1.3 | PARTIAL | Russian-first copy and key English surfaces; complete Stage 1 Russian sweep and required English key-surface coverage remain to be verified. Full Thai UI parity is outside Stage 1. |
| E1.4 | PARTIAL | Planned/disabled capability states exist; final affordance inventory remains. |
| E1.5 | PARTIAL | Pages build passes; performance budget and full browser gate remain. |
| E1.6 | IMPLEMENTED / OWNER-GATED | Direct Chat streaming/stop/retry code and tests; real owner Gateway/model completion not run. |
| E1.7 | DEFERRED BY OWNER OVERRIDE | Third-party provider expansion, BYOK, catalogue refresh and multi-provider lifecycle are outside Stage 1 release scope; primary aLandi Gateway route remains in E1.6. |
| E1.8 | IMPLEMENTED / UNVERIFIED | Streaming, stop, partial output, retry, branches, drafts, recovery and viewport-safe composer focus; exact-SHA Stage 1 Chromium pending. |
| E1.9 | IMPLEMENTED / UNVERIFIED | Fast/Thorough request behavior and regression tests; exact-SHA Quality pending. |
| E1.10 | IMPLEMENTED / UNVERIFIED | Per-chat Internet On/Off gating and tests; live network smoke remains. Internal AgentRun is not a web-search bypass. |
| E1.11 | IMPLEMENTED / VERIFICATION PENDING | Gateway search: private SearXNG priority, Tavily keyless fallback, Fast/Thorough basic/advanced depth; ordinary chat adds up to five source links and provider attribution. Gateway tests pass; exact-SHA browser E2E pending; owner live Gateway request NOT_RUN. |
| E1.12 | IMPLEMENTED / EXACT-SHA BROWSER ACCEPTANCE PENDING | Search/read tools, attachment processing, bounded internal operation and per-chat Skills profiles are implemented. Only Research and Multimodal task Skills are public in Pages output; Planning, Code Review, Data Analysis, Agent Systems and coder/specialist packs remain excluded and the four non-public presets are visibly Planned (Stage 2). E2E checks both public profile assets, all internal profile paths return 404, agent-system requests fall back to public Research, selected Research instructions reach Gateway and Internet Off exposes no web tools. Exact-SHA Chromium result is pending. |
| E1.13 | IMPLEMENTED / OWNER-GATED | Direct Chat exposes bounded `delegate_agent_task` only in Thorough mode or on explicit request, with aLandi selected and Gateway capability verified. Result is posted to the same chat; explicit-delegation mocked E2E is in the exact-SHA Stage 1 Chromium candidate. Live owner-Gateway task remains NOT_RUN. |
| E1.14 | IMPLEMENTED / OWNER-GATED | The bounded worker client now has browser E2E coverage for restoring an in-flight chat run from its saved event cursor, receiving the terminal result, and confirmed Gateway cancellation. Live owner-Gateway runtime/resume acceptance remains NOT_RUN. |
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
| E1.27 | IMPLEMENTED / DEVICE OWNER-GATED | Half-duplex browser/Gateway voice loop is implemented and E2E covers microphone capture → Gateway ASR → model response → Gateway TTS → next listening turn, plus stop. Real device permissions, iOS Safari and owner-Gateway smoke remain NOT_RUN; continuous full-duplex and standalone offline speech remain DEFERRED. |
| E1.28 | PACK VERIFIED | Server Release Pack SUCCESS on main source SHA `9adeaf69d4e4a91624f4703f5d6444ebd98752ab`; artifact `alandi-server-release-9adeaf69d4e4a91624f4703f5d6444ebd98752ab`, ID 17440634743, 2,522,368 bytes, SHA-256 `bbbbc57d2e378716e0a355bdd8b193555a67829b475851e62977391f7eea110d`. This does not represent PR candidate `654dede` and no VPS install is implied. |
| E1.29 | PARTIAL / OWNER-GATED | Runbook is prepared; target OS/host commands have not been validated on the owner machine. |
| E1.30 | OPEN / EXACT-SHA CANDIDATE RUNNING | PR #215 candidate `654dede`: root smoke 25/25 PASS; Jekyll, Integrity, Security, Context, Search Browser (5/5), Gateway (Python 3.12–3.14, 596+134 checks) and Graphify PASS; full Stage 1 Chromium is IN_PROGRESS. Responsive/Lighthouse, post-merge published revision, owner Gateway/model, physical voice/iOS and consolidated live acceptance remain. |

## Acceptance rules
- **IMPLEMENTED** means code exists; it does not imply browser or runtime success.
- **VERIFIED** requires a terminal successful check on the exact relevant SHA and environment.
- **OWNER-GATED / NOT_RUN** must stay explicit until the owner performs the action.
- Never convert queued, pending, in-progress, skipped or cancelled jobs into passes.
