# aLandi — NOW

**Reconciled:** 2026-12-21 · **Repository:** `DorpNay/skills-github-pages` · **Branch:** `main`
**Current main HEAD:** `54be68649a7349acb5304ae8a99938d86026c1e5` (explicit full-Chromium trigger; test/docs-only over runtime)
**Latest runtime/app-code SHA:** `bdd9b416dd300a69b61cec9371c6dbdb5b23174e`
**Latest SHA-bound server pack:** `alandi-server-release-bdd9b416dd300a69b61cec9371c6dbdb5b23174e`
**Active register:** `docs/ALANDI_MASTER_PLAN_RU.md` · **External provenance:** `INTEL.md` · **Owner gates:** `OWNER.md`

## Mission and priority chronology
RADICAL LANDING DELIVERY remains active. Stage 1 only, in this order: root app + responsive UI/performance → main chat/models/real search and independent controls → bounded chat-native delegation → context/memory/projects → unified File Library and portable chronological backup → voice → SHA-bound release/owner handoff → consolidated E1.30. Full coding sandbox is E2.1 after Stage 1; Offline Core, deep RAG, multi-agent and full-duplex audio do not delay launch.

## Latest implementation
- Mobile header overflow fixed; chat action panels anchored in sidebar; toolbar disclosure panels hidden when closed and viewport-capped when open.
- Root smoke on prior runtime `af7362d` passed, including responsive matrix; current exact-candidate root smoke also passed.
- Empty-chat welcome has separate RU/EN New chat action; welcome prompt focuses composer. Explicit full-Chromium trigger is current main HEAD `54be686`.
- Service Worker update lifecycle waits for explicit RU/EN Update action; no forced reload during active work.
- Local directory v2 chronological tree and stable-ID indexes cover Chats, Projects, Library, Exports and Backups; importer remains backward compatible with v1.
- Export includes local attachment bytes and explicitly exported Gateway Project Source original/derived artifacts. Declared size and SHA-256 are verified; unavailable/over-limit items are recorded as skipped. Import restores validated bytes as local-only copies and never silently re-uploads them.
- Chat/project/message timestamps survive load, export/import and project bundles. Stable project IDs are preserved on portable restore when conflict-free.
- Local File Library renderer restored; local attachments and project-scoped remote Project Sources are presented in one view.
- Browser dictation/read-aloud and Gateway half-duplex flow are implemented; actual ASR/TTS capability and physical microphone remain owner/device checks.

## Exact-SHA workflow ladder
- [Independent Quality Sentinels 50755490367](https://github.com/DorpNay/skills-github-pages/actions/runs/50755490367): **IN_PROGRESS** on full-browser candidate `54be686`; root smoke PASS, integrity/security/context/Jekyll/published release contract PASS; full Chromium running.
- [Search Browser Regression 50755111296](https://github.com/DorpNay/skills-github-pages/actions/runs/50755111296): **SUCCESS** on runtime SHA `bdd9b41`.
- [Pages deployment 50755488199](https://github.com/DorpNay/skills-github-pages/actions/runs/50755488199): **SUCCESS** on full-browser candidate `54be686` (runtime `bdd9b41`).
- [Server Release Pack 50755111386](https://github.com/DorpNay/skills-github-pages/actions/runs/50755111386): **SUCCESS**. Artifact `alandi-server-release-bdd9b416dd300a69b61cec9371c6dbdb5b23174e`, ID `17417594902`, 2,278,028 bytes, SHA-256 `ac9e93062ca86d75bbf8cd960f8562d99dc9f974292c30aa4570baa4198f2902`.
- [Lite Gateway Tests 50751801500](https://github.com/DorpNay/skills-github-pages/actions/runs/50751801500): **SUCCESS**; Gateway runtime unchanged since.
- Optional Graphify architecture pilot currently fails at code-graph extraction on symbol `setCloudFieldError`; it is advisory and not a release gate. Do not spend Stage 1 time on it unless it reveals a real source defect.

## Product status
- **IMPLEMENTED / exact-SHA acceptance pending:** Direct Chat streaming/stop/retry/recovery, model/provider selection, Fast/Thorough, independent Internet gate, Gateway web search, bounded chat-native delegation, scoped memory/projects, unified File Library, v2 directory/ZIP with local and explicitly exported remote artifact bytes, browser dictation/read-aloud, SW cache/update/repair.
- **OWNER-GATED:** authenticated live model completion, live search, one bounded worker task, host installation/model route, local ASR/TTS activation, physical microphone/TTS and iOS Safari.
- **OPEN:** full Chromium on exact current candidate, responsive/Lighthouse final gate, native iOS/physical voice, owner Gateway live smoke and consolidated E1.30.
- **DEFERRED:** arbitrary code execution without genuine isolated sandbox, Offline Core, deep RAG/Source Vault, full multi-agent, full-duplex voice.

## Release and owner boundaries
No DNS/Tunnel, host, paid resources, secrets, destructive operations or production deployment performed. Owner target remains GCP e2-standard-4 / Ubuntu 24.04 / 16 GB RAM; selected primary model `huihui_ai/qwen3.5-abliterated:4B`, 4096 context, one inference at a time; optional OpenRouter key owner-managed and budget-capped. GCP free trial is not activated and no VM/model has been installed. A green Pages build or prepared pack does not mean live Gateway completion.