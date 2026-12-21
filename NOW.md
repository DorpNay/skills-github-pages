# aLandi — NOW

**Reconciled:** 2026-12-21 · **Repository:** DorpNay/skills-github-pages · **Branch:** main
**Latest full-browser acceptance candidate:** 0482deaeed85f585a8d17e55fb6baae1d15d6e7c
**Latest app/runtime SHA:** af7362da69ae979f487f0e85548799f0e686fa47
**Latest SHA-bound server pack:** 5ec93cb23a2490094af0a34c2fe744e52016ca79
**Active register:** docs/ALANDI_MASTER_PLAN_RU.md · **External provenance:** INTEL.md · **Owner gates:** OWNER.md

## Mission and priority chronology
RADICAL LANDING DELIVERY remains active. Stage 1 only, in this order: root app + responsive UI/performance → main chat/models/real search and independent controls → bounded chat-native delegation → context/memory/projects → unified File Library and portable chronological backup → voice → SHA-bound release/owner handoff → consolidated E1.30. Full coding sandbox is E2.1 after Stage 1; Offline Core, deep RAG, multi-agent and full-duplex audio do not delay launch.

## Latest implementation on main
- Mobile header overflow fixed by removing mobile brand filter and hiding wordmark at <=360px; chat action panels are anchored inside the sidebar; closed toolbar disclosure panels are explicitly hidden and open panels are viewport-capped.
- Root smoke on app SHA af7362d passes, including responsive acceptance matrix. Search Browser Regression also passes.
- Service Worker update lifecycle waits for an explicit RU/EN Update action; only then sends ALANDI_APPLY_UPDATE, activates and reloads once. No forced reload during active work.
- Local directory v2 chronological tree and stable-ID indexes cover Chats, Projects, Library, Exports and Backups; importer remains backward compatible with v1.
- Export includes local attachment bytes and explicitly exported Gateway Project Source original/derived artifacts. Declared size and SHA-256 are verified; unavailable/over-limit items are recorded as skipped. Import restores validated bytes as local-only copies and never silently re-uploads them.
- Chat/project/message timestamps survive load, export/import and project bundles. Stable project IDs are preserved on portable restore when conflict-free.
- Local File Library renderer restored; local attachments and project-scoped remote Project Sources are presented in one view.
- Browser dictation/read-aloud and Gateway half-duplex flow are implemented; actual ASR/TTS capability and physical microphone remain owner/device checks.

## Exact-SHA workflow ladder
- [Root smoke + Quality Sentinels 50753193014](https://github.com/DorpNay/skills-github-pages/actions/runs/50753193014): **SUCCESS** on app SHA af7362d.
- [Search Browser Regression 50753193012](https://github.com/DorpNay/skills-github-pages/actions/runs/50753193012): **SUCCESS** on af7362d.
- [Pages deployment 50753687438](https://github.com/DorpNay/skills-github-pages/actions/runs/50753687438): **SUCCESS** on acceptance candidate 0482dea.
- [Final Quality / full Chromium 50753690403](https://github.com/DorpNay/skills-github-pages/actions/runs/50753690403): **IN_PROGRESS** on 0482dea; root smoke, integrity, context, security and published-release contract PASS; complete Playwright + published-site Chromium is running.
- [Server Release Pack 50754308270](https://github.com/DorpNay/skills-github-pages/actions/runs/50754308270): **SUCCESS**. Artifact alandi-server-release-5ec93cb23a2490094af0a34c2fe744e52016ca79, 2,276,910 bytes, SHA-256 87ac4a0a4d15c515cf95907f5bca47dcb1009979da608061af18fdd53f3a4c1a.
- [Lite Gateway Tests 50751801500](https://github.com/DorpNay/skills-github-pages/actions/runs/50751801500): **SUCCESS**; Gateway runtime unchanged since.

## Product status
- **IMPLEMENTED / exact-SHA acceptance pending:** Direct Chat streaming/stop/retry/recovery, model/provider selection, Fast/Thorough, independent Internet gate, Gateway web search, bounded chat-native delegation, scoped memory/projects, unified File Library, v2 directory/ZIP with local and explicitly exported remote artifact bytes, browser dictation/read-aloud, SW cache/update/repair.
- **OWNER-GATED:** authenticated live model completion, live search, one bounded worker task, host installation/model route, local ASR/TTS activation, physical microphone/TTS and iOS Safari.
- **OPEN:** full Chromium/published-site acceptance (in progress), responsive/Lighthouse final gate, native iOS/physical voice, owner Gateway live smoke and consolidated E1.30.
- **DEFERRED:** arbitrary code execution without genuine isolated sandbox, Offline Core, deep RAG/Source Vault, full multi-agent, full-duplex voice.

## Release and owner boundaries
No DNS/Tunnel, host, paid resources, secrets, destructive operations or production deployment performed. Owner target remains GCP e2-standard-4 / Ubuntu 24.04 / 16 GB RAM; selected primary model huihui_ai/qwen3.5-abliterated:4B, 4096 context, one inference at a time; optional OpenRouter key owner-managed and budget-capped. GCP free trial is not activated and no VM/model has been installed. A green Pages build or prepared pack does not mean live Gateway completion.