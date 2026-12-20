# aLandi — NOW

**Reconciled:** 2026-12-20 · **Repository:** `DorpNay/skills-github-pages` · **Branch:** `main`
**Main HEAD:** `7c02ba920db9a7f20e742e6fa0a35195f92b8c16`
**Latest runtime/app-code SHA:** `13899b2148c5f32e3ea4f5578c3382fcaea74106`
**Active register:** `docs/ALANDI_MASTER_PLAN_RU.md` · **Evidence:** `ACCEPTANCE.md` · **Owner gates:** `OWNER.md`

## Mission and order
RADICAL LANDING DELIVERY remains active. Finish Stage 1 Landing Core only. Main path: published root app → main chat/models/search → memory/projects → portable files → voice → exact-SHA acceptance and owner quickstart. Stage 2 coding sandbox is E2.1 first after Stage 1; Offline Core, deep RAG, multi-agent and full-duplex audio do not delay launch.

## Latest implementation
- Horizontal compact mode rail for aLandi/aCodingi/aNoteBooki; Web control is alongside Fast/Thorough; mode choice collapses and active state is highlighted.
- Responsive chat-row menu clamping and 44px voice action target.
- Local directory v2: chronological YYYY/MM folders and stable-ID indexes for Chats, Projects, Library, Exports and Backups; stable root aliases retained.
- ZIP importer accepts v1 and v2 manifests/indexes and restores both legacy and chronological attachment paths.
- Chat timestamps now survive load, workspace export, direct chat import and project-bundle import. New chats receive creation/update timestamps; message activity updates chat chronology without rewriting imported dates.
- Local File Library renderer restored; local attachments and project-scoped remote Project Sources remain in one view. Remote source bytes remain Gateway-owned and are not silently bulk-copied into local ZIP.
- Owner quickstart added at `docs/OWNER_QUICKSTART_RU.md`; detailed runbook retained at `docs/OWNER_DEPLOYMENT_RUNBOOK_RU.md`.

## Current exact-SHA workflow ladder
- [Independent Quality Sentinels 50582615837](https://github.com/DorpNay/skills-github-pages/actions/runs/50582615837): **QUEUED** on test HEAD `7c02ba9`; root smoke includes ZIP restore and local File Library.
- [Search Browser Regression 50582589646](https://github.com/DorpNay/skills-github-pages/actions/runs/50582589646): **IN_PROGRESS** on app SHA `13899b2`.
- [Pages build/deploy 50582588578](https://github.com/DorpNay/skills-github-pages/actions/runs/50582588578): **IN_PROGRESS** on app SHA `13899b2`.
- [Server Release Pack 50582589691](https://github.com/DorpNay/skills-github-pages/actions/runs/50582589691): **IN_PROGRESS** on app SHA `13899b2`.
- [Lite Gateway Tests 50581746831](https://github.com/DorpNay/skills-github-pages/actions/runs/50581746831): **SUCCESS** on `3f848af`; Gateway runtime code unchanged since.
- Previous root-smoke run [50582059620](https://github.com/DorpNay/skills-github-pages/actions/runs/50582059620) failed one ZIP chronology assertion: chat loader/import sanitizer stripped timestamps. The implementation now preserves them; the next exact-SHA run is pending. The earlier transfer-panel fixture issue is isolated from product behavior and fixed in the test setup.

## Product status
- **IMPLEMENTED / exact-SHA acceptance pending:** Direct Chat streaming/stop/retry/recovery, Fast/Thorough, independent Internet gate, authenticated web-search tool, Provider Hub, chat-native bounded delegation, scoped memory/projects, local/remote File Library, chronological v2 directory/ZIP import/export, browser dictation and read-aloud.
- **OWNER-GATED:** authenticated live Gateway/model completion, live search, one real bounded worker task, external provider smoke, host installation and model route, local ASR/TTS activation, physical microphone/TTS and iOS Safari acceptance.
- **OPEN:** current Quality/root smoke, full Chromium/mobile/Lighthouse acceptance, live owner Gateway, consolidated E1.30.
- **DEFERRED:** arbitrary code execution/coding sandbox without a real isolated runtime; Offline Core and advanced research remain Stage 2.

## Release and owner boundaries
No DNS/Tunnel, host, paid resources, credentials/secrets, destructive data operations or production deployment performed. Previous SHA-bound pack for `f46112c` is superseded by the current app-code SHA; wait for run 50582589691 and refresh the quickstart artifact reference before owner handoff. A green Pages build or pack alone is not Stage 1 completion.
