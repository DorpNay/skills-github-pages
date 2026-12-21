# aLandi — NOW

**Reconciled:** 2026-12-21 · **Repository:** `DorpNay/skills-github-pages` · **Branch:** `main`
**Current main HEAD:** `e681446f35e080243803e90ede1121fb861c4ab8` (voice E2E-only over app/runtime)
**Latest runtime/app-code SHA:** `7c5b73ebbf1de7d60617156410abeb711d447e13`
**Latest SHA-bound server pack:** `alandi-server-release-7c5b73ebbf1de7d60617156410abeb711d447e13`
**Active register:** `docs/ALANDI_MASTER_PLAN_RU.md` · **External provenance:** `INTEL.md` · **Owner gates:** `OWNER.md`

## Mission and priority chronology
RADICAL LANDING DELIVERY remains active. Stage 1 only, in this order: root app + responsive UI/performance → main chat/models/real search and independent controls → bounded chat-native delegation → context/memory/projects → unified File Library and portable chronological backup → voice → SHA-bound release/owner handoff → consolidated E1.30. Full coding sandbox is E2.1 after Stage 1; Offline Core, deep RAG, multi-agent and full-duplex audio do not delay launch.

## Latest implementation
- Mobile header overflow fixed; chat action panels anchored in sidebar; toolbar disclosure panels hidden when closed and viewport-capped when open.
- Empty-chat welcome has separate RU/EN New chat action; welcome prompt focuses composer.
- Service Worker update lifecycle waits for explicit RU/EN Update action; no forced reload during active work.
- Local directory v2 chronological tree and stable-ID indexes cover Chats, Projects, Library, Exports and Backups; importer remains backward compatible with v1.
- Export includes local attachment bytes and explicitly exported Gateway Project Source original/derived artifacts. Declared size and SHA-256 are verified; unavailable/over-limit items are recorded as skipped. Import restores validated bytes as local-only copies and never silently re-uploads them.
- Chat/project/message timestamps survive load, export/import and project bundles. Stable project IDs are preserved on portable restore when conflict-free.
- Local File Library renderer restored; local attachments and project-scoped remote Project Sources are presented in one view.
- Voice capture failures now have RU/EN copy for unsupported browsers and denied microphone permission; E2E covers supported recording, editable transcript, unsupported MediaRecorder, denied microphone and unsupported SpeechRecognition. Browser dictation/read-aloud and Gateway half-duplex flow are implemented; physical mic and real ASR/TTS remain owner/device checks.

## Exact-SHA workflow ladder
- [Independent Quality Sentinels 50756449737](https://github.com/DorpNay/skills-github-pages/actions/runs/50756449737): **PENDING** on current HEAD `e681446`; exact voice fallback tests are included.
- [Pages deployment 50756293627](https://github.com/DorpNay/skills-github-pages/actions/runs/50756293627): **SUCCESS** on app/runtime `7c5b73e`.
- [Server Release Pack 50756295570](https://github.com/DorpNay/skills-github-pages/actions/runs/50756295570): **SUCCESS**. Artifact `alandi-server-release-7c5b73ebbf1de7d60617156410abeb711d447e13`, ID `17418487159`, 2,520,450 bytes, SHA-256 `9f51cb831778a31d370ae75968633670433244e34f22adab30d8bca59bf5842d`.
- [Search Browser Regression 50755111296](https://github.com/DorpNay/skills-github-pages/actions/runs/50755111296): **SUCCESS** on previous runtime `bdd9b41`; current voice additions are checked by Quality.
- Optional Graphify architecture pilot is advisory; its code-graph extraction currently fails on `setCloudFieldError`, not a release gate.

## Product status
- **IMPLEMENTED / exact-SHA acceptance pending:** Direct Chat streaming/stop/retry/recovery, model/provider selection, Fast/Thorough, independent Internet gate, Gateway web search, bounded chat-native delegation, scoped memory/projects, unified File Library, v2 directory/ZIP with local and explicitly exported remote artifact bytes, browser dictation/read-aloud, SW cache/update/repair, RU/EN voice capture failure states.
- **OWNER-GATED:** authenticated live model completion, live search, one bounded worker task, host installation/model route, local ASR/TTS activation, physical microphone/TTS and iOS Safari.
- **OPEN:** exact-SHA full Chromium (to be explicitly triggered), responsive/Lighthouse final gate, native iOS/physical voice, owner Gateway live smoke and consolidated E1.30.
- **DEFERRED:** arbitrary code execution without genuine isolated sandbox, Offline Core, deep RAG/Source Vault, full multi-agent, full-duplex voice.

## Release and owner boundaries
No DNS/Tunnel, host, paid resources, secrets, destructive operations or production deployment performed. Owner target remains GCP e2-standard-4 / Ubuntu 24.04 / 16 GB RAM; selected primary model `huihui_ai/qwen3.5-abliterated:4B`, 4096 context, one inference at a time; optional OpenRouter key owner-managed and budget-capped. GCP free trial is not activated and no VM/model has been installed. A green Pages build or prepared pack does not mean live Gateway completion.