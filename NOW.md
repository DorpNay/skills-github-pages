# aLandi — NOW

**Delivery operating mode refresh:** 2026-12-21 · RADICAL LANDING DELIVERY · implementation first; defer broad checks until Stage 1 implementation is complete. Keep only essential sanity checks during coding; run the consolidated acceptance pass afterward.
**App/test SHA under acceptance:** `0d6bf5a8f05cf05c65b8c86ab419485b9ff290e8`; later commits on `main` are documentation-only.

**Reconciled:** 2026-12-22 · **Repository:** `DorpNay/skills-github-pages` · **Branch:** `main`
**Exact-SHA Stage 1 Quality status:** run `51011097313` is IN_PROGRESS on app/test SHA `0d6bf5a8`; root smoke, Jekyll/Lighthouse build, context, security, integrity and published Pages contract are SUCCESS; full Chromium is RUNNING. Previous run `50811843648` failed on `9adeaf69` (74 failed / 47 passed); the three test-fixture corrections are now under exact-SHA recheck.
**Latest runtime/app-code SHA:** `c0368358a21ab382129ad90f11d5f821e4e7d823`
**Latest SHA-bound server pack:** `alandi-server-release-9adeaf69d4e4a91624f4703f5d6444ebd98752ab` (source SHA `9adeaf69`; artifact ID `17440634743`; 2,522,368 bytes; GitHub artifact SHA-256 `bbbbc57d2e378716e0a355bdd8b193555a67829b475851e62977391f7eea110d`). Runtime app code remains `c0368358`; pack is prepared, not installed.
**Session map:** `docs/STAGE1_EXECUTION_MAP_RU.md` (read this + NOW; open only the active slice) · **Active register:** `docs/ALANDI_MASTER_PLAN_RU.md` · **Evidence:** `ACCEPTANCE.md` · **Sources:** `INTEL.md` · **Owner gates:** `OWNER.md`

## Mission and priority chronology
**Owner override 2026-12-21:** third-party provider integrations, BYOK routes, catalogue refresh and multi-provider lifecycle are not Stage 1 priorities or release blockers. Keep the aLandi Gateway primary model route and Direct Chat reliable; defer the rest. No additional provider accounts, keys or live provider smoke are required for Landing Core.
RADICAL LANDING DELIVERY remains active. P0–P8/V1/V2 remain contextual sources for relevant requirements, decisions, research and reusable foundations; do not reread the whole archive each session. Resume from the Stage 1 execution map and this checkpoint; inspect only the active implementation slice. Priority: root UX → Direct Chat/models/search/real controls → bounded chat-native worker → scoped context/memory/projects → File Library/portable backup → practical voice → server handoff. Implement E1.1–E1.29 first; defer broad test matrices and consolidated E1.30 verification until the implementation pass is complete. Full coding sandbox is E2.1; Offline Core is a separate Stage 2 product. Deep RAG, advanced multi-agent and full-duplex audio do not delay launch.

## Current implementation branch — 2026-12-22
- Branch: feat/stage1-external-app-module, based on main 8ebf6ecf4f98b6ef46e7941c39b5952993df9eb0.
- Externalized the current 942,573-character inline root module into assets/js/app.js; initial HTML fell from 1,273,202 to 330,685 characters (~74% smaller). The revisioned module URL is in the document head for early discovery while module execution remains deferred; no LCP score improvement is claimed yet.
- Preserved GitHub Pages subpath resolution by rebasing both dynamic imports through document.baseURI. The Service Worker permits only versioned static-asset queries and normalizes its cache key, then precaches app.js in the versioned shell.
- Updated the root E2E contract to require the revisioned external module in the document head.
- Added a bounded local arithmetic calculator tool for numeric requests; it remains available with Internet Off, rejects code/variables and division by zero, and uses a small recursive-descent parser instead of eval. Added a focused Direct Chat E2E contract for the offline tool path.
- Static V8 syntax parse and focused parser cases (17*(23+4), exponent precedence, unary minus, division-by-zero rejection): PASS. Full browser/offline/Lighthouse verification: NOT RUN. This branch is not merged to main; no Pages production deployment was triggered.
## Latest implementation
- Fixed a real Stage 1 welcome-flow bug: the delegated click guard inside `#chatBox` previously rejected the welcome screen's `new-chat` action. The guard now explicitly allows only the dedicated `.chat-welcome-new-chat` control; ordinary message-action restrictions remain.
- Stage 1 Chromium gate no longer includes the deferred shared Notebook/Coding mode suite. The dedicated Stage 2 workspace coverage remains in the repository and is not deleted.
- Corrected the bounded AgentRun E2E contract to assert the actual AgentRun admission result in the tool message; the completed worker output remains a separate assistant message in the same chat.
- Fixed the aServi E2E setup helper to open the parent `#aserviSettingsGroup` before filling the nested server fields.
- Scoped the root offline-shell smoke to Landing Core; it no longer asserts a lazily loaded Stage 2 Offline Core panel or navigates the Notebook/Coding workspaces.
- Theme contrast test now reads design tokens from the root token scope consistently with its background/surface measurements.
- Quality run `50811843648` on `9adeaf69` exposed three test-contract defects: aServi helper did not open its parent disclosure; AgentRun expected worker output in the tool message rather than admission status; root shell smoke included a lazy Stage 2 panel and Notebook/Coding navigation. Corrections are committed as `ce642ed`, `b6f68e3` and `0d6bf5a`; the new exact-SHA run `51011097313` has root smoke SUCCESS and Chromium still running.
- Mobile header overflow fixed; chat action panels anchored in sidebar; toolbar disclosure panels hidden when closed and viewport-capped when open.
- Empty-chat welcome has separate RU/EN New chat action; welcome prompt focuses composer.
- Service Worker update lifecycle waits for explicit RU/EN Update action; no forced reload during active work.
- Local directory v2 chronological tree and stable-ID indexes cover Chats, Projects, Library, Exports and Backups; importer remains backward compatible with v1.
- Export includes local attachment bytes and explicitly exported Gateway Project Source original/derived artifacts. Declared size and SHA-256 are verified; unavailable/over-limit items are recorded as skipped. Import restores validated bytes as local-only copies and never silently re-uploads them.
- Chat/project/message timestamps survive load, export/import and project bundles. Stable project IDs are preserved on portable restore when conflict-free.
- Local File Library renderer restored; local attachments and project-scoped remote Project Sources are presented in one view.
- Voice capture failures now have RU/EN copy for unsupported browsers and denied microphone permission; E2E covers supported recording, editable transcript, unsupported MediaRecorder, denied microphone, unsupported SpeechRecognition and recognition error cleanup. Browser dictation/read-aloud and Gateway half-duplex flow are implemented; physical mic and real ASR/TTS remain owner/device checks.

## Published Pages and exact-SHA workflow ladder
- **Live Pages verified:** Quality run `51011097313` confirmed both cache-busted and canonical root URLs serve exact build revision `0d6bf5a8f05cf05c65b8c86ab419485b9ff290e8`. It contains runtime candidate `c0368358`; later main commits are documentation-only.
- **Server Release Pack 50811843782:** **SUCCESS** on source SHA `9adeaf69d4e4a91624f4703f5d6444ebd98752ab`; artifact `alandi-server-release-9adeaf69d4e4a91624f4703f5d6444ebd98752ab`, ID `17440634743`, 2,522,368 bytes, GitHub artifact SHA-256 `bbbbc57d2e378716e0a355bdd8b193555a67829b475851e62977391f7eea110d`.
- **Independent Quality Sentinels 51011097313:** **IN PROGRESS** on SHA `0d6bf5a8`; all completed sentinels and root smoke are SUCCESS, Chromium remains RUNNING. The prior `50811843648` failure on `9adeaf69` remains historical evidence, not the result for this corrected SHA.
- **Pages build/deploy:** the published Pages contract in run `51011097313` verified live revision `0d6bf5a8` on both cache-busted and canonical URLs. Lighthouse lab baseline: Performance 69, Accessibility 100, Best Practices 92, SEO 100; median LCP 6,306 ms, CLS 0.032, TBT 292 ms, FCP 2,256 ms. Performance optimization remains open.
- **Search Browser Regression 50755111296:** SUCCESS on previous runtime `bdd9b41`; not a substitute for current full acceptance.

## Product status
- **Language scope correction (2026-12-21):** Stage 1 does NOT require full RU/EN/TH localization. Deliver Russian-first, with English in key/common surfaces. Keep future RU/EN/TH text and voice capability possible; Thai UI/ASR/TTS is not a Stage 1 blocker.
- **IMPLEMENTED / exact-SHA acceptance pending:** Direct Chat streaming/stop/retry/recovery, primary aLandi Gateway model route, Fast/Thorough, independent Internet gate, Gateway web search, bounded chat-native delegation, scoped memory/projects, unified File Library, v2 directory/ZIP with local and explicitly exported remote artifact bytes, browser dictation/read-aloud, SW cache/update/repair, RU/EN voice capture failure states.
- **OWNER-GATED:** authenticated live model completion, live search, one bounded worker task, host installation/model route, local ASR/TTS activation, physical microphone/TTS and iOS Safari.
- **OPEN:** exact-SHA full Chromium, responsive/Lighthouse final gate, native iOS/physical voice, owner Gateway live model/search smoke and consolidated E1.30.
- **DEFERRED (owner override):** third-party provider expansion, BYOK lifecycle, provider catalogue refresh and multi-provider live smoke; none blocks Stage 1.
- **DEFERRED:** arbitrary code execution without genuine isolated sandbox, separate Offline Core product, deep RAG/Source Vault, full multi-agent, full-duplex voice.

## Release and owner boundaries
No DNS/Tunnel, host, paid resources, secrets, destructive operations or production deployment performed. Owner target remains GCP e2-standard-4 / Ubuntu 24.04 / 16 GB RAM; selected primary model `huihui_ai/qwen3.5-abliterated:4B`, 4096 context, one inference at a time; optional OpenRouter key owner-managed and budget-capped. GCP free trial is not activated and no VM/model has been installed. A green Pages build or prepared pack does not mean live Gateway completion.