# aLandi — NOW

**Reconciled:** 2026-12-21 · **Repository:** `DorpNay/skills-github-pages` · **Branch:** `main`
**Main/runtime SHA:** `dd967a8bbf6679f2ce2b08495ee19d036a6330dc`
**Active register:** `docs/ALANDI_MASTER_PLAN_RU.md` · **External provenance:** `INTEL.md` · **Owner gates:** `OWNER.md`

## Mission and priority chronology
RADICAL LANDING DELIVERY remains active. Stage 1 only, in this order: published root app + UI/performance → main chat/models/real search and independent controls → bounded chat-native delegation → context/memory/projects → unified files and portable chronological backup → voice → SHA-bound release and owner first-run → consolidated E1.30. Full coding sandbox is E2.1 after Stage 1; Offline Core, advanced RAG, multi-agent and full-duplex voice do not delay launch.

## Latest implementation on main
- Mobile header title lane tightened, chat action menu anchor constrained, project/chat create controls given 45px targets.
- Service Worker update lifecycle now keeps the new worker waiting until an explicit RU/EN “Update” action; only then sends `ALANDI_APPLY_UPDATE`, activates and reloads once. No forced reload during active work.
- Existing shell cache retains previous version for recovery and exposes explicit status/repair.
- Local directory v2 chronological tree and stable-ID indexes cover Chats, Projects, Library, Exports, Backups; importer remains backward compatible with v1.
- Export now includes available local attachment bytes and explicitly exported Gateway Project Source original/derived artifacts. It checks declared size and SHA-256; missing/over-limit/unavailable artifacts are recorded as skipped. Import restores validated bytes as local-only copies and never silently re-uploads them.
- Chat/project/message timestamps survive load, export/import and project bundles. Stable project IDs are preserved on portable restore when conflict-free.
- Local File Library renderer restored and combines local attachment copies with project-scoped remote source records.
- Browser dictation and read-aloud fallbacks plus conditional Gateway half-duplex flow remain; live ASR/TTS requires actual owner-host capabilities.

## Exact-SHA workflow ladder
- [Pages deployment 50751795342](https://github.com/DorpNay/skills-github-pages/actions/runs/50751795342): **SUCCESS**, published HEAD `dd967a8`.
- [Search Browser Regression 50751801395](https://github.com/DorpNay/skills-github-pages/actions/runs/50751801395): **SUCCESS**.
- [Server Release Pack 50751801371](https://github.com/DorpNay/skills-github-pages/actions/runs/50751801371): **SUCCESS**. Artifact `alandi-server-release-dd967a8bbf6679f2ce2b08495ee19d036a6330dc`, 2,276,619 bytes, SHA-256 `665c316ca62be1ea3dafea31cbdf04b8724de2e255ee72aa0db89159b0da355a`.
- [Lite Gateway Tests 50751801500](https://github.com/DorpNay/skills-github-pages/actions/runs/50751801500): **SUCCESS**.
- [Independent Quality Sentinels 50751801348](https://github.com/DorpNay/skills-github-pages/actions/runs/50751801348): **IN_PROGRESS**; root smoke currently running. Previous SHA `bb44a49` root smoke had two reproducible mobile failures (header overflow and 320px menu overflow); current `dd967a8` includes a fix but is not yet accepted.

## Product status
- **IMPLEMENTED / exact-SHA acceptance pending:** Direct Chat streaming/stop/retry/recovery, model/provider selection, Fast/Thorough, independent Internet gate, Gateway web search, bounded chat-native delegation, scoped memory/projects, unified File Library, v2 directory/ZIP with local and explicitly exported remote artifact bytes, browser dictation/read-aloud, SW cache/update/repair.
- **OWNER-GATED:** live authenticated model completion, live search, one bounded worker task, actual host install and model route, local ASR/TTS capability activation, physical mic/TTS and iOS Safari.
- **OPEN:** current Quality/root smoke, full Chromium, responsive/Lighthouse, clean-profile import/export round-trip and consolidated E1.30.
- **DEFERRED:** arbitrary code execution without real isolated sandbox, Offline Core, deep RAG/Source Vault, full multi-agent, full-duplex voice.

## Release and owner boundaries
No DNS/Tunnel, host, paid resources, secrets, destructive operations or production deployment performed. Owner target remains GCP e2-standard-4 / Ubuntu 24.04 / 16 GB RAM; selected primary model remains `huihui_ai/qwen3.5-abliterated:4B`, 4096 context, one inference at a time; optional OpenRouter key is owner-managed and budget-capped. The GCP free trial is not activated and no VM/model has been installed. A green Pages build or prepared pack does not mean live Gateway completion.
