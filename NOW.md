# aLandi — NOW

**Reconciled:** 2026-12-21 · **Repository:** `DorpNay/skills-github-pages` · **Branch:** `main`
**Exact-SHA Stage 1 Quality candidate:** `e16003782923a0b0b42d5e6d15ea73932a47832a` (app/test tree; later commits are documentation-only)
**Latest runtime/app-code SHA:** `c0368358a21ab382129ad90f11d5f821e4e7d823`
**Latest SHA-bound server pack:** `alandi-server-release-7c5b73ebbf1de7d60617156410abeb711d447e13` (runtime SHA `7c5b73e`; rebuild required for current app SHA)
**Active register:** `docs/ALANDI_MASTER_PLAN_RU.md` · **External provenance:** `INTEL.md` · **Owner gates:** `OWNER.md`

## Mission and priority chronology
RADICAL LANDING DELIVERY remains active. Stage 1 only, in this order: root app + responsive UI/performance → main chat/models/real search and independent controls → bounded chat-native delegation → context/memory/projects → unified File Library and portable chronological backup → voice → SHA-bound release/owner handoff → consolidated E1.30. Full coding sandbox is E2.1 after Stage 1; Offline Core, deep RAG, multi-agent and full-duplex audio do not delay launch.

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

## Exact-SHA workflow ladder
- [Independent Quality Sentinels 50799865023](https://github.com/DorpNay/skills-github-pages/actions/runs/50799865023): **QUEUED** on exact main HEAD `e160037`; the gate now excludes Stage 2 Browser Local/Coding Workspace and Offline Core suites, while retaining Stage 1 chat, search, memory, project, file portability, voice and responsive UI coverage.
- [Independent Quality Sentinels 50799198215](https://github.com/DorpNay/skills-github-pages/actions/runs/50799198215): **CANCELLED / SUPERSEDED** after the Stage 1-only gate correction; root boot, integrity, context, security, Jekyll and published-release sentinels had passed before cancellation.
- [Search Browser Regression 50765000954](https://github.com/DorpNay/skills-github-pages/actions/runs/50765000954): **SUCCESS** on app-code SHA `4971a1f`.
- [Server Release Pack 50800080792](https://github.com/DorpNay/skills-github-pages/actions/runs/50800080792): **SUCCESS** on documentation checkpoint SHA `7a8bea1` (same runtime/app-code SHA `4971a1f`). Artifact ID `17437321444`, 2,522,180 bytes, SHA-256 `d31bbb0375efafe6105eec261b164eab46b7f8e9837c1ff70f267f465c85b0ee`.
- [Graphify Code-Only Architecture Pilot 50799198122](https://github.com/DorpNay/skills-github-pages/actions/runs/50799198122): **ADVISORY FAILURE**; not a Stage 1 release gate.
- The full Chromium run exposed test selector ambiguity and a stale delegation fixture. Nine Settings locators now target the header control; the AgentRun fixture now exercises explicit delegation. The final Stage 1-focused exact-SHA Quality run is still pending.

## Product status
- **IMPLEMENTED / exact-SHA acceptance pending:** Direct Chat streaming/stop/retry/recovery, model/provider selection, Fast/Thorough, independent Internet gate, Gateway web search, bounded chat-native delegation, scoped memory/projects, unified File Library, v2 directory/ZIP with local and explicitly exported remote artifact bytes, browser dictation/read-aloud, SW cache/update/repair, RU/EN voice capture failure states.
- **OWNER-GATED:** authenticated live model completion, live search, one bounded worker task, host installation/model route, local ASR/TTS activation, physical microphone/TTS and iOS Safari.
- **OPEN:** exact-SHA full Chromium, responsive/Lighthouse final gate, native iOS/physical voice, owner Gateway live smoke and consolidated E1.30.
- **DEFERRED:** arbitrary code execution without genuine isolated sandbox, Offline Core, deep RAG/Source Vault, full multi-agent, full-duplex voice.

## Release and owner boundaries
No DNS/Tunnel, host, paid resources, secrets, destructive operations or production deployment performed. Owner target remains GCP e2-standard-4 / Ubuntu 24.04 / 16 GB RAM; selected primary model `huihui_ai/qwen3.5-abliterated:4B`, 4096 context, one inference at a time; optional OpenRouter key owner-managed and budget-capped. GCP free trial is not activated and no VM/model has been installed. A green Pages build or prepared pack does not mean live Gateway completion.