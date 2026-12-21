# aLandi — NOW

**Reconciled:** 2026-12-21 · **Repository:** DorpNay/skills-github-pages · **Branch:** main
**Latest full-browser acceptance candidate:** current `[full-chromium]` main revision (documentation-only over app/runtime `bdd9b416dd300a69b61cec9371c6dbdb5b23174e`)
**Latest app/runtime SHA:** bdd9b416dd300a69b61cec9371c6dbdb5b23174e
**Latest welcome E2E SHA:** 443674de7a36704f98d6761c79f081a001fdfbac
**Latest SHA-bound server pack:** bdd9b416dd300a69b61cec9371c6dbdb5b23174e
**Active register:** docs/ALANDI_MASTER_PLAN_RU.md · **External provenance:** INTEL.md · **Owner gates:** OWNER.md

## Mission and priority chronology
RADICAL LANDING DELIVERY remains active. Stage 1 only, in this order: root app + responsive UI/performance → main chat/models/real search and independent controls → bounded chat-native delegation → context/memory/projects → unified File Library and portable chronological backup → voice → SHA-bound release/owner handoff → consolidated E1.30. Full coding sandbox is E2.1 after Stage 1; Offline Core, deep RAG, multi-agent and full-duplex audio do not delay launch.

## Latest implementation on main
- Mobile header overflow fixed by removing mobile brand filter and hiding wordmark at <=360px; chat action panels are anchored inside the sidebar; closed toolbar disclosure panels are explicitly hidden and open panels are viewport-capped.
- Root smoke on app SHA af7362d passed, including responsive acceptance matrix. Search Browser Regression on the new app SHA `bdd9b41` passed.
- Empty-chat welcome now has a separate RU/EN New chat action; the existing welcome prompt still focuses the composer. Exact-SHA full Chromium regression is queued on the current `[full-chromium]` revision.
- Service Worker update lifecycle waits for an explicit RU/EN Update action; only then sends ALANDI_APPLY_UPDATE, activates and reloads once. No forced reload during active work.
- Local directory v2 chronological tree and stable-ID indexes cover Chats, Projects, Library, Exports and Backups; importer remains backward compatible with v1.
- Export includes local attachment bytes and explicitly exported Gateway Project Source original/derived artifacts. Declared size and SHA-256 are verified; unavailable/over-limit items are recorded as skipped. Import restores validated bytes as local-only copies and never silently re-uploads them.
- Chat/project/message timestamps survive load, export/import and project bundles. Stable project IDs are preserved on portable restore when conflict-free.
- Local File Library renderer restored; local attachments and project-scoped remote Project Sources are presented in one view.
- Browser dictation/read-aloud and Gateway half-duplex flow are implemented; actual ASR/TTS capability and physical microphone remain owner/device checks.

## Exact-SHA workflow ladder
- [Root smoke + Quality Sentinels 50753193014](https://github.com/DorpNay/skills-github-pages/actions/runs/50753193014): **SUCCESS** on app SHA af7362d.
- [Search Browser Regression 50755111296](https://github.com/DorpNay/skills-github-pages/actions/runs/50755111296): **SUCCESS** on app SHA `bdd9b41`.
- [Pages deployment 50754306729](https://github.com/DorpNay/skills-github-pages/actions/runs/50754306729): **SUCCESS** on docs-only SHA `5ec93cb`; deployment of the newer app SHA `bdd9b41` remains to be confirmed.
- Exact-SHA Quality / full Chromium: **QUEUED** on the current `[full-chromium]` main revision; previous run `50753690403` remains incomplete on the superseded `0482dea` candidate and is not counted as acceptance.
- [Server Release Pack 50755111386](https://github.com/DorpNay/skills-github-pages/actions/runs/50755111386): **SUCCESS**. Artifact `alandi-server-release-bdd9b416dd300a69b61cec9371c6dbdb5b23174e`, ID `17417594902`, 2,278,028 bytes, SHA-256 `ac9e93062ca86d75bbf8cd960f8562d99dc9f974292c30aa4570baa4198f2902`.
- [Lite Gateway Tests 50751801500](https://github.com/DorpNay/skills-github-pages/actions/runs/50751801500): **SUCCESS**; Gateway runtime unchanged since.

## Product status
- **IMPLEMENTED / exact-SHA acceptance pending:** Direct Chat streaming/stop/retry/recovery, model/provider selection, Fast/Thorough, independent Internet gate, Gateway web search, bounded chat-native delegation, scoped memory/projects, unified File Library, v2 directory/ZIP with local and explicitly exported remote artifact bytes, browser dictation/read-aloud, SW cache/update/repair.
- **OWNER-GATED:** authenticated live model completion, live search, one bounded worker task, host installation/model route, local ASR/TTS activation, physical microphone/TTS and iOS Safari.
- **OPEN:** full Chromium/published-site acceptance (queued on the current revision), responsive/Lighthouse final gate, native iOS/physical voice, owner Gateway live smoke and consolidated E1.30.
- **DEFERRED:** arbitrary code execution without genuine isolated sandbox, Offline Core, deep RAG/Source Vault, full multi-agent, full-duplex voice.

## Release and owner boundaries
No DNS/Tunnel, host, paid resources, secrets, destructive operations or production deployment performed. Owner target remains GCP e2-standard-4 / Ubuntu 24.04 / 16 GB RAM; selected primary model huihui_ai/qwen3.5-abliterated:4B, 4096 context, one inference at a time; optional OpenRouter key owner-managed and budget-capped. GCP free trial is not activated and no VM/model has been installed. A green Pages build or prepared pack does not mean live Gateway completion.