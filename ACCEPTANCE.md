# Landing Core — acceptance evidence ledger

## Latest exact-SHA checkpoint — 2026-12-24 (base main 362f51ec29edb4c04bf3a7047ba2d430e15721be)

**App/test SHA:** `6d5c6bec0befac945565ec406d70f28029cc4c79`; runtime bootstrap `ab01ddd5b501351b5c49d951281873c5b15a5882`.
**Pages:** run [51023435233](https://github.com/DorpNay/skills-github-pages/actions/runs/51023435233) SUCCESS on docs-only SHA `f6f55e5b294029cb48a579ff91a9525d7089a08a`, which contains the same app/test code SHA.
**Server Release Pack:** run [51608198010](https://github.com/DorpNay/skills-github-pages/actions/runs/51608198010) SUCCESS on exact source SHA `362f51ec29edb4c04bf3a7047ba2d430e15721be`; artifact ID `17775564583`, size `2,524,379` bytes, SHA-256 `62f6767709e1eb6aaaa93daf9365d9b702230a43a569f11d960422a92eeae7ec`. Prepared only; no host install.
**Quality:** run [51013122527](https://github.com/DorpNay/skills-github-pages/actions/runs/51013122527) on `6d5c6bec`: integrity, context, security, Jekyll and required root smoke SUCCESS; published Pages release contract initially FAILURE and was re-run (IN PROGRESS at this checkpoint); full Chromium, static analysis and Lightpanda SKIPPED. This is not a Quality pass and does not verify E1.30.
**Owner/device gates:** authenticated owner Gateway model/search/worker, clean-profile full portability recovery, iOS Safari and physical voice remain NOT VERIFIED / OWNER-GATED.
**E1.30:** OPEN.

The older evidence matrix and 2026-12-22 checkpoint below are historical snapshots. Keep their earlier artifacts as historical evidence, but use this checkpoint and the live workflow results for current release decisions.

---


This file records evidence only. Requirement wording and canonical IDs remain in `docs/ALANDI_MASTER_PLAN_RU.md`; do not create a competing backlog. Statuses distinguish implementation from verification.

## Historical exact-SHA checkpoint — 2026-12-22 (superseded)
**New runtime change (2026-12-22):** main 942,578-character inline Landing bootstrap changed from classic script to `type="module"`, which defers execution until parsing completes (MDN module-script semantics). Focused E2E assertion added. Runtime commit `ab01ddd5`; test commit `6d5c6bec`. **IMPLEMENTED / NOT VERIFIED** on the new SHA. Existing published revision and server pack predate this change; refresh only after implementation is complete.


**Latest runtime/app-code candidate:** `ab01ddd5b501351b5c49d951281873c5b15a5882` (native deferred module bootstrap).  
**Current app/test SHA:** `6d5c6bec0befac945565ec406d70f28029cc4c79`; later commits are documentation-only. Quality run `51011097313` applies to previous app/test SHA `0d6bf5a8`, not this newer runtime/test change.  
**Live Pages revision:** `0d6bf5a8f05cf05c65b8c86ab419485b9ff290e8`; Quality run `51011097313` verified this previous revision. It does not yet include the deferred module bootstrap commit.  
**Latest SHA-bound server pack source:** `ab01ddd5b501351b5c49d951281873c5b15a5882`; artifact ID `17527032790`, 2,523,137 bytes, GitHub artifact SHA-256 `0a3f7c97175e4057b8d3aad48a7aad546850d63cd60a3e3fc6023ad08f3b5f06`. It includes the native deferred module bootstrap; pack is prepared, not installed.

| Gate | Exact-SHA result |
|---|---|
| Independent Quality + Stage 1 Chromium, [51011097313](https://github.com/DorpNay/skills-github-pages/actions/runs/51011097313) | **Previous SHA only** `0d6bf5a8`; root smoke/build/context/security/integrity/Pages contract SUCCESS; full Chromium was RUNNING at last inspection. Does not cover the new module bootstrap. |
| Previous Quality run, [50811843648](https://github.com/DorpNay/skills-github-pages/actions/runs/50811843648) | **FAILURE** on SHA `9adeaf69`; Chromium 74 failed / 47 passed and root smoke failed; corrected fixtures are being rechecked |
| Earlier Quality run, [50799865023](https://github.com/DorpNay/skills-github-pages/actions/runs/50799865023) | **CANCELLED** on earlier candidate `e160037` |
| Superseded Quality run, [50799198215](https://github.com/DorpNay/skills-github-pages/actions/runs/50799198215) | **CANCELLED** after Stage 1 scope correction; completed sentinels were SUCCESS but do not prove the final browser suite |
| Search Browser Regression, [50765000954](https://github.com/DorpNay/skills-github-pages/actions/runs/50765000954) | **SUCCESS** on older runtime SHA `4971a1f`; not current full acceptance |
| Server Release Pack, [51013021078](https://github.com/DorpNay/skills-github-pages/actions/runs/51013021078) | **SUCCESS** on source SHA `ab01ddd5`; artifact ID `17527032790`, 2,523,137 bytes, GitHub artifact SHA-256 `0a3f7c97175e4057b8d3aad48a7aad546850d63cd60a3e3fc6023ad08f3b5f06` |
| Live GitHub Pages | **VERIFIED** by run `51011097313`; cache-busted and canonical URLs both serve exact app/test SHA `0d6bf5a8` |
| Lighthouse lab baseline, run `51011097313` | **MEASURED / NOT A PASS on previous SHA:** Performance 69, Accessibility 100, Best Practices 92, SEO 100; median LCP 6,306 ms, CLS 0.032, TBT 292 ms, FCP 2,256 ms. Native module bootstrap is implemented on newer SHA; impact not measured yet. |
| Owner Gateway/model completion | **NOT_RUN / OWNER-GATED** — no host install or authenticated live model/search completion |
| iOS Safari / physical microphone and TTS | **NOT_RUN / OWNER-GATED** |
| Consolidated E1.30 | **OPEN** |

The Stage 1 Chromium gate excludes Browser Local/Coding Workspace, Offline Core, the shared Notebook/Coding mode suite and third-party provider lifecycle so Stage 2 work cannot delay Landing Core. It retains Stage 1 Direct Chat/Gateway/search/AgentRun/context/memory/projects/File Library/chronological portability/voice/RU-EN/theme coverage. Third-party provider lifecycle tests are excluded by the 2026-12-21 owner override; they are not required for Landing Core. Stage 1 language acceptance is Russian-first with English in key/common surfaces. RU/EN/TH remains the broader project language direction, not a full three-locale Stage 1 gate. The failed run's logs identified three test-contract issues: the aServi helper did not open its parent disclosure; the AgentRun fixture expected completed worker output in the tool result rather than the admission result; and root offline-shell smoke expected a lazily loaded Stage 2 panel and included Notebook/Coding navigation. Corrections are committed on `main`: `ce642ed` opens the aServi parent group, `b6f68e3` asserts the real admission result, and `0d6bf5a` scopes root shell smoke to Landing Core. These corrections are IMPLEMENTED; root smoke and all completed sentinels are VERIFIED on app/test SHA `0d6bf5a8` in run `51011097313`, while full Chromium remains IN PROGRESS. The production welcome New chat event-guard fix remains in runtime candidate `c0368358` and is included in the published revision.

---

## E1 evidence matrix

| ID | Status | Evidence / remaining gate |
|---|---|---|
| E1.1 | PARTIAL | Runtime candidate `c0368358`; live Pages revision `0d6bf5a8` verified by exact-SHA published contract; full Chromium is still running, performance optimization and device acceptance remain open. |
| E1.2 | IMPLEMENTED / PERFORMANCE GATE OPEN | Shared tokens, themes, keyboard/touch geometry, reduced-motion polish and menu-layer fixes. Lighthouse baseline: performance 69, median LCP 6,306 ms, CLS 0.032, TBT 292 ms; responsive/device acceptance and performance optimization remain. |
| E1.3 | PARTIAL | Russian-first copy and key English surfaces; complete Stage 1 Russian sweep and required English key-surface coverage remain to be verified. Full Thai UI parity is outside Stage 1. |
| E1.4 | PARTIAL | Planned/disabled capability states exist; final affordance inventory remains. |
| E1.5 | PARTIAL | Pages build passes; performance budget and full browser gate remain. |
| E1.6 | IMPLEMENTED / OWNER-GATED | Direct Chat streaming/stop/retry code and tests; real owner Gateway/model completion not run. |
| E1.7 | DEFERRED / OWNER OVERRIDE | Third-party provider expansion, BYOK lifecycle, catalogue refresh and multi-provider live smoke are not Stage 1 acceptance requirements; the selected aLandi Gateway primary route is covered by E1.6. |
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
| E1.28 | PACK VERIFIED | Server Release Pack SUCCESS on source SHA `ab01ddd5`; artifact ID 17527032790, 2,523,137 bytes, GitHub artifact SHA-256 `0a3f7c97175e4057b8d3aad48a7aad546850d63cd60a3e3fc6023ad08f3b5f06`. No VPS deployment implied. |
| E1.29 | PARTIAL / OWNER-GATED | Runbook is prepared; target OS/host commands have not been validated on the owner machine. |
| E1.30 | OPEN | Stage 1-focused exact-SHA Chromium is queued; responsive/Lighthouse, current published revision, owner Gateway/model, physical voice/iOS and consolidated live acceptance remain. |

## Acceptance rules
- **IMPLEMENTED** means code exists; it does not imply browser or runtime success.
- **VERIFIED** requires a terminal successful check on the exact relevant SHA and environment.
- **OWNER-GATED / NOT_RUN** must stay explicit until the owner performs the action.
- Never convert queued, pending, in-progress, skipped or cancelled jobs into passes.
