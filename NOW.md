# aLandi — NOW

**Reconciled:** 2026-12-22 · **Repository:** `DorpNay/skills-github-pages` · **Main:** `9adeaf69d4e4a91624f4703f5d6444ebd98752ab`
**Stage 1 candidate:** `stage1/offline-shell-smoke-fix` · `654dede88a90c5ab515fb4b367f1decf0eb266a2` · [PR #215](https://github.com/DorpNay/skills-github-pages/pull/215) (OPEN, not merged).
**PR base:** `9adeaf69d4e4a91624f4703f5d6444ebd98752ab`. Candidate changes are not published.
**Exact-SHA Quality:** run `50945786665` IN PROGRESS. Root smoke SUCCESS (25/25); Jekyll, Integrity, Security and Context sentinels SUCCESS; full Stage 1 Chromium is IN PROGRESS.
**Exact-SHA Search Browser Regression:** run `50945786654` SUCCESS.
**Exact-SHA Lite Gateway Tests:** run `50945786648` SUCCESS — 596 passed / 2 warnings; 134 passed plus 13 subtests; Python 3.12, 3.13 and 3.14, plus OpenAPI→TypeScript generation.
**Exact-SHA Graphify:** run `50945786656` SUCCESS.
**Live GitHub Pages:** still serves main revision `9adeaf69d4e4a91624f4703f5d6444ebd98752ab`; no PR candidate deployment has occurred.
**Latest SHA-bound Server Release Pack on main:** `alandi-server-release-9adeaf69d4e4a91624f4703f5d6444ebd98752ab`, artifact ID `17440634743`, 2,522,368 bytes, SHA-256 `bbbbc57d2e378716e0a355bdd8b193555a67829b475851e62977391f7eea110d`. This is the main-base pack, not a pack for PR candidate `654dede`, and is not installed.
**Session map:** `docs/STAGE1_EXECUTION_MAP_RU.md` · **Active register:** `docs/ALANDI_MASTER_PLAN_RU.md` · **Evidence:** `ACCEPTANCE.md` · **Sources:** `INTEL.md` · **Owner gates:** `OWNER.md`

## Mission and priority chronology
**Owner override 2026-12-21:** third-party provider integrations, BYOK routes, catalogue refresh and multi-provider lifecycle are not Stage 1 priorities or release blockers. Keep the aLandi Gateway primary model route and Direct Chat reliable; defer the rest. No additional provider accounts, keys or live provider smoke are required for Landing Core.
RADICAL LANDING DELIVERY remains active. P0–P8/V1/V2 remain contextual sources for relevant requirements, decisions, research and reusable foundations; do not reread the whole archive each session. Resume from the Stage 1 execution map and this checkpoint; inspect only the active implementation slice. Priority: root UX → Direct Chat/models/search/real controls → bounded chat-native worker → scoped context/memory/projects → File Library/portable backup → practical voice → server handoff. Implement E1.1–E1.29 first; defer broad test matrices and consolidated E1.30 verification until the implementation pass is complete. Full coding sandbox is E2.1; Offline Core is a separate Stage 2 product. Deep RAG, advanced multi-agent and full-duplex audio do not delay launch.

## Latest implementation
- Fixed a real Stage 1 welcome-flow bug: the delegated click guard inside `#chatBox` previously rejected the welcome screen's `new-chat` action. The guard now explicitly allows only the dedicated `.chat-welcome-new-chat` control; ordinary message-action restrictions remain.
- Stage 1 Chromium gate no longer includes the deferred shared Notebook/Coding mode suite. The dedicated Stage 2 workspace coverage remains in the repository and is not deleted.
- Corrected the bounded AgentRun E2E contract to assert the actual tool result payload returned by its mocked worker, rather than the obsolete admission string.
- Theme contrast test now reads design tokens from the root token scope consistently with its background/surface measurements.
- Latest exact-SHA candidate `654dede` has root smoke SUCCESS (25/25) and all non-browser Quality sentinels SUCCESS; the full Stage 1 Chromium regression remains IN_PROGRESS. No full Chromium PASS is claimed until that job completes.
- Mobile header overflow fixed; chat action panels anchored in sidebar; toolbar disclosure panels hidden when closed and viewport-capped when open.
- Empty-chat welcome has separate RU/EN New chat action; welcome prompt focuses composer.
- Service Worker update lifecycle waits for explicit RU/EN Update action; no forced reload during active work.
- Local directory v2 chronological tree and stable-ID indexes cover Chats, Projects, Library, Exports and Backups; importer remains backward compatible with v1.
- Export includes local attachment bytes and explicitly exported Gateway Project Source original/derived artifacts. Declared size and SHA-256 are verified; unavailable/over-limit items are recorded as skipped. Import restores validated bytes as local-only copies and never silently re-uploads them.
- Chat/project/message timestamps survive load, export/import and project bundles. Stable project IDs are preserved on portable restore when conflict-free.
- Local File Library renderer restored; local attachments and project-scoped remote Project Sources are presented in one view.
- E1.12 Skills boundary aligned to the explicit Pages security sentinel: only Research and Multimodal are public Stage 1 Skills. Planning, Code Review, Data Analysis and Agent Systems are disabled/Planned (Stage 2); their files, coder and specialist assets remain excluded. Legacy/private selections fail closed; agent-system requests use public Research. E2E checks HTTP 200 for two public files, 404 for private paths, disabled UI, Research prompt injection and Internet Off/no web tools; exact-SHA CI pending.
- E1.14 AgentRun lifecycle now has E2E coverage for restored in-flight chat runs, event-cursor resume, terminal-result recovery, and cancellation confirmed by the Gateway; live owner-Gateway runtime acceptance remains pending.
- E1.27 browser/Gateway half-duplex voice loop is E2E-covered (capture → ASR → model → TTS → next listen → stop); real microphone permissions, iOS Safari and owner-Gateway checks remain owner-gated. Full-duplex/offline speech is not claimed.
- Voice capture failures now have RU/EN copy for unsupported browsers and denied microphone permission; E2E covers supported recording, editable transcript, unsupported MediaRecorder, denied microphone, unsupported SpeechRecognition and recognition error cleanup. Browser dictation/read-aloud and Gateway half-duplex flow are implemented; physical mic and real ASR/TTS remain owner/device checks.

## Published Pages and exact-SHA workflow ladder
- **Live Pages verified:** fresh live scrape returned HTTP 200; HTML meta `alandi-build-revision=9adeaf69d4e4a91624f4703f5d6444ebd98752ab`. This published revision includes the app-code candidate `c0368358` and current Stage 1 event-guard fix; later source commits are test/docs-only.
- **Server Release Pack 50811843782:** **SUCCESS** on exact source SHA `9adeaf69d4e4a91624f4703f5d6444ebd98752ab`; artifact `alandi-server-release-9adeaf69d4e4a91624f4703f5d6444ebd98752ab`, ID `17440634743`, 2,522,368 bytes, SHA-256 `bbbbc57d2e378716e0a355bdd8b193555a67829b475851e62977391f7eea110d`.
- **Independent Quality Sentinels 50811843648:** **IN PROGRESS** on exact source SHA `9adeaf69`. Integrity, Security, Context, Jekyll build, published Pages contract and Server Release Pack are SUCCESS. Root smoke: 26 PASS / 1 FAIL due to a test reading lazy-loaded Offline Core cache status before opening that panel; test fix is in PR #215 and awaiting checks. Full Chromium remains in progress.
- **Pages build/deploy:** live revision above is verified from the published document metadata; the current release gate is exact-SHA Quality/Chromium, responsive/Lighthouse and owner runtime acceptance.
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