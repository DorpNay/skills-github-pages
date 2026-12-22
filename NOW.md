# aLandi — NOW

**Delivery operating mode refresh:** 2026-12-22 · RADICAL LANDING DELIVERY · practical 95/5; ship the highest-value unblocked vertical slice, keep checks focused, and defer broad matrices to consolidated acceptance. Session boot: read NOW + STAGE1_EXECUTION_MAP once.
**Current app/test SHA:** `6d5c6bec0befac945565ec406d70f28029cc4c79`; main also contains documentation reconciliation commits after that SHA. The runtime SHA `ab01ddd5` has a successful Search Browser Regression and Server Release Pack; the exact-SHA Quality run was cancelled before checking the new module-bootstrap contract.

**Reconciled:** 2026-12-22 · **Repository:** `DorpNay/skills-github-pages` · **Branch:** `main`
**Latest completed Quality evidence:** run `51011097313` checked the previous app/test SHA `0d6bf5a8`: root smoke, Jekyll/Lighthouse build, context, security, integrity and published Pages contract passed; full Chromium was running at last inspection. Run `51013020909` for the next SHA was cancelled; it does NOT verify the newer native-module bootstrap contract. Previous run `50811843648` failed on `9adeaf69` (74 failed / 47 passed). Do not repeat broad checks during implementation; include the current SHA in the consolidated gate.
**Latest runtime/app-code SHA:** `ab01ddd5b501351b5c49d951281873c5b15a5882` (main bootstrap now uses a native deferred module; test contract added in `6d5c6bec`).
**Latest SHA-bound server pack:** `alandi-server-release-ab01ddd5b501351b5c49d951281873c5b15a5882` (source SHA `ab01ddd5`; artifact ID `17527032790`; 2,523,137 bytes; GitHub artifact SHA-256 `0a3f7c97175e4057b8d3aad48a7aad546850d63cd60a3e3fc6023ad08f3b5f06`). Pack includes the native deferred module bootstrap; it is prepared, not installed.
**Session map:** `docs/STAGE1_EXECUTION_MAP_RU.md` (read this + NOW; open only the active slice) · **Active register:** `docs/ALANDI_MASTER_PLAN_RU.md` · **Evidence:** `ACCEPTANCE.md` · **Sources:** `INTEL.md` · **Owner gates:** `OWNER.md`

## Mission and priority chronology
**Owner override 2026-12-21:** third-party provider integrations, BYOK routes, catalogue refresh and multi-provider lifecycle are not Stage 1 priorities or release blockers. Keep the aLandi Gateway primary model route and Direct Chat reliable; defer the rest. No additional provider accounts, keys or live provider smoke are required for Landing Core.
RADICAL LANDING DELIVERY remains active. P0–P8/V1/V2 remain contextual sources for relevant requirements, decisions, research and reusable foundations; do not reread the whole archive each session. Resume from the Stage 1 execution map and this checkpoint; inspect only the active implementation slice. Priority refreshed 2026-12-22: root startup/UX/performance → Direct Chat/real controls/search → scoped context/memory/projects/continuity → File Library/portable backup. Voice and bounded chat-native worker are independent secondary integration streams; take whichever is unblocked and can deliver a real result. Consolidated E1.30 and release handoff stay last. Implement E1.1–E1.29 first; defer broad test matrices and consolidated E1.30 verification until the implementation pass is complete. Full coding sandbox is E2.1; Offline Core is a separate Stage 2 product. Deep RAG, advanced multi-agent and full-duplex audio do not delay launch.

## Latest implementation
- Fixed a real Stage 1 welcome-flow bug: the delegated click guard inside `#chatBox` previously rejected the welcome screen's `new-chat` action. The guard now explicitly allows only the dedicated `.chat-welcome-new-chat` control; ordinary message-action restrictions remain.
- Stage 1 Chromium gate no longer includes the deferred shared Notebook/Coding mode suite. The dedicated Stage 2 workspace coverage remains in the repository and is not deleted.
- Corrected the bounded AgentRun E2E contract to assert the actual AgentRun admission result in the tool message; the completed worker output remains a separate assistant message in the same chat.
- Fixed the aServi E2E setup helper to open the parent `#aserviSettingsGroup` before filling the nested server fields.
- Scoped the root offline-shell smoke to Landing Core; it no longer asserts a lazily loaded Stage 2 Offline Core panel or navigates the Notebook/Coding workspaces.
- Theme contrast test now reads design tokens from the root token scope consistently with its background/surface measurements.
- Fixed the Landing bootstrap's parser-blocking execution: the 942,578-character inline app script is now `type="module"`, so the browser defers its execution until HTML parsing completes without adding a dependency or request. Focused E2E contract asserts the module bootstrap. Source evidence and decision are recorded in `INTEL.md`. Commits: `ab01ddd5` (runtime) and `6d5c6be` (focused browser contract). This is IMPLEMENTED, not yet VERIFIED on its own SHA.
- Mobile header overflow fixed; chat action panels anchored in sidebar; toolbar disclosure panels hidden when closed and viewport-capped when open.
- Empty-chat welcome has separate RU/EN New chat action; welcome prompt focuses composer.
- Service Worker update lifecycle waits for explicit RU/EN Update action; no forced reload during active work.
- Local directory v2 chronological tree and stable-ID indexes cover Chats, Projects, Library, Exports and Backups; importer remains backward compatible with v1.
- Export includes local attachment bytes and explicitly exported Gateway Project Source original/derived artifacts. Declared size and SHA-256 are verified; unavailable/over-limit items are recorded as skipped. Import restores validated bytes as local-only copies and never silently re-uploads them.
- Chat/project/message timestamps survive load, export/import and project bundles. Stable project IDs are preserved on portable restore when conflict-free.
- Local File Library renderer restored; local attachments and project-scoped remote Project Sources are presented in one view.
- Voice capture failures now have RU/EN copy for unsupported browsers and denied microphone permission; E2E covers supported recording, editable transcript, unsupported MediaRecorder, denied microphone, unsupported SpeechRecognition and recognition error cleanup. Browser dictation/read-aloud and Gateway half-duplex flow are implemented; physical mic and real ASR/TTS remain owner/device checks.

## Published Pages and exact-SHA workflow ladder

**Release freshness:** the currently published Pages revision and SHA-bound server pack predate the module-bootstrap runtime change. Refresh both only after remaining Stage 1 implementation is complete; do not deploy to an owner-managed host without explicit approval.
- **Live Pages verified:** Quality run `51011097313` confirmed both cache-busted and canonical root URLs serve exact build revision `0d6bf5a8f05cf05c65b8c86ab419485b9ff290e8`. It contains runtime candidate `c0368358`; later main commits are documentation-only.
- **Server Release Pack 51013021078:** **SUCCESS** on source SHA `ab01ddd5b501351b5c49d951281873c5b15a5882`; artifact `alandi-server-release-ab01ddd5b501351b5c49d951281873c5b15a5882`, ID `17527032790`, 2,523,137 bytes, GitHub artifact SHA-256 `0a3f7c97175e4057b8d3aad48a7aad546850d63cd60a3e3fc6023ad08f3b5f06`.
- **Independent Quality Sentinels 51011097313:** **IN PROGRESS** on SHA `0d6bf5a8`; all completed sentinels and root smoke are SUCCESS, Chromium remains RUNNING. The prior `50811843648` failure on `9adeaf69` remains historical evidence, not the result for this corrected SHA.
- **Previous Pages/Lighthouse evidence:** run `51011097313` verified live revision `0d6bf5a8` on both cache-busted and canonical URLs. Baseline: Performance 69, Accessibility 100, Best Practices 92, SEO 100; median LCP 6,306 ms, CLS 0.032, TBT 292 ms, FCP 2,256 ms. The module-bootstrap change is intended to remove parser blocking; its actual LCP effect must be measured only in the final consolidated run.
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