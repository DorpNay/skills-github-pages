# aLandi — NOW

**Delivery operating mode refresh:** 2026-12-21 · RADICAL LANDING DELIVERY · implementation first; defer broad checks until Stage 1 implementation is complete. Keep only essential sanity checks during coding; run the consolidated acceptance pass afterward.
**Repository main HEAD before this documentation refresh:** `1f628a8ad6b5c756ca92081ac46ae58f803c1166`.

**Reconciled:** 2026-12-21 · **Repository:** `DorpNay/skills-github-pages` · **Branch:** `main`
**Exact-SHA Stage 1 Quality status:** run `50799865023` CANCELLED on earlier candidate `e160037`; no green full Chromium result for runtime candidate `c0368358`
**Latest runtime/app-code SHA:** `c0368358a21ab382129ad90f11d5f821e4e7d823`
**Latest SHA-bound server pack:** `alandi-server-release-6c0c0cfa93fda32f7269f4ab21818cb203c582a1` (source SHA `6c0c0cfa`; artifact ID `17437397569`; 2,521,615 bytes; SHA-256 `80f02080f3805f60be1a2ee132134bbfad8fc7bf9809ae42ceaa81fc190dbc39`)
**Session map:** `docs/STAGE1_EXECUTION_MAP_RU.md` (read this + NOW; open only the active slice) · **Active register:** `docs/ALANDI_MASTER_PLAN_RU.md` · **Evidence:** `ACCEPTANCE.md` · **Sources:** `INTEL.md` · **Owner gates:** `OWNER.md`

## Mission and priority chronology
**Owner override 2026-12-21:** third-party provider integrations, BYOK routes, catalogue refresh and multi-provider lifecycle are not Stage 1 priorities or release blockers. Keep the aLandi Gateway primary model route and Direct Chat reliable; defer the rest. No additional provider accounts, keys or live provider smoke are required for Landing Core.
RADICAL LANDING DELIVERY remains active. P0–P8/V1/V2 remain contextual sources for relevant requirements, decisions, research and reusable foundations; do not reread the whole archive each session. Resume from the Stage 1 execution map and this checkpoint; inspect only the active implementation slice. Priority: root UX → Direct Chat/models/search/real controls → bounded chat-native worker → scoped context/memory/projects → File Library/portable backup → practical voice → server handoff. Implement E1.1–E1.29 first; defer broad test matrices and consolidated E1.30 verification until the implementation pass is complete. Full coding sandbox is E2.1; Offline Core is a separate Stage 2 product. Deep RAG, advanced multi-agent and full-duplex audio do not delay launch.

## Latest implementation
- Fixed a real Stage 1 welcome-flow bug: the delegated click guard inside `#chatBox` previously rejected the welcome screen's `new-chat` action. The guard now explicitly allows only the dedicated `.chat-welcome-new-chat` control; ordinary message-action restrictions remain.
- Stage 1 Chromium gate no longer includes the deferred shared Notebook/Coding mode suite. The dedicated Stage 2 workspace coverage remains in the repository and is not deleted.
- Corrected the bounded AgentRun E2E contract to assert the actual tool result payload returned by its mocked worker, rather than the obsolete admission string.
- Theme contrast test now reads design tokens from the root token scope consistently with its background/surface measurements.
- Previous broad Chromium run exposed 88 failures / 81 passes on an earlier test head; root causes are being separated from Stage 2 coverage. No PASS is claimed for current HEAD. Run `50799865023` was still in progress on earlier SHA `e160037`; current HEAD exact-SHA Quality/Pages/Chromium and server pack must be refreshed.
- Mobile header overflow fixed; chat action panels anchored in sidebar; toolbar disclosure panels hidden when closed and viewport-capped when open.
- Empty-chat welcome has separate RU/EN New chat action; welcome prompt focuses composer.
- Service Worker update lifecycle waits for explicit RU/EN Update action; no forced reload during active work.
- Local directory v2 chronological tree and stable-ID indexes cover Chats, Projects, Library, Exports and Backups; importer remains backward compatible with v1.
- Export includes local attachment bytes and explicitly exported Gateway Project Source original/derived artifacts. Declared size and SHA-256 are verified; unavailable/over-limit items are recorded as skipped. Import restores validated bytes as local-only copies and never silently re-uploads them.
- Chat/project/message timestamps survive load, export/import and project bundles. Stable project IDs are preserved on portable restore when conflict-free.
- Local File Library renderer restored; local attachments and project-scoped remote Project Sources are presented in one view.
- Voice capture failures now have RU/EN copy for unsupported browsers and denied microphone permission; E2E covers supported recording, editable transcript, unsupported MediaRecorder, denied microphone, unsupported SpeechRecognition and recognition error cleanup. Browser dictation/read-aloud and Gateway half-duplex flow are implemented; physical mic and real ASR/TTS remain owner/device checks.

## Published Pages and exact-SHA workflow ladder
- **Live Pages verified:** fresh live scrape returned HTTP 200; HTML meta `alandi-build-revision=94d11a9b198d387fe82faf6a37c362b174626743`. This published revision includes the app-code candidate `c0368358` and current Stage 1 event-guard fix; later source commits are test/docs-only.
- **Server Release Pack 50801092673:** **SUCCESS** on exact source SHA `6c0c0cfa93fda32f7269f4ab21818cb203c582a1`; artifact `alandi-server-release-6c0c0cfa93fda32f7269f4ab21818cb203c582a1`, ID `17437397569`, 2,521,615 bytes, SHA-256 `80f02080f3805f60be1a2ee132134bbfad8fc7bf9809ae42ceaa81fc190dbc39`.
- **Independent Quality Sentinels 50799865023:** **CANCELLED** on earlier SHA `e160037`; no exact-current-SHA full Chromium PASS. The previous broad Chromium run reported 88 failed / 81 passed on an earlier test head; identified causes have been corrected/scoped, but must be re-run on the published candidate.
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