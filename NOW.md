# aLandi — NOW

**Reconciled:** 2026-12-20  
**Repository:** `DorpNay/skills-github-pages` · **Branch:** `main`  
**Latest app-code SHA:** `f79a7f1c569ca69a0541159008a1176d698dd0ba`  
**Active requirement register:** `docs/ALANDI_MASTER_PLAN_RU.md`  
**Evidence ledger:** `ACCEPTANCE.md` · **Owner gates:** `OWNER.md`

## Mission
RADICAL LANDING DELIVERY remains active. Stage 1 Landing Core on GitHub Pages is the only dominant priority. Stage 2 coding sandbox is E2.1 and must not delay Landing.

## Latest implementation slices
- Composer focus paths use `preventScroll` with a guarded fallback; source-contract Playwright coverage is present.
- Direct Chat can expose internal `delegate_agent_task` in Thorough mode or on explicit delegation request, only when aLandi is the selected provider and the Gateway reports the safe single-worker capability. No cross-provider fallback; worker has no tools, web, shell, filesystem or network. Its result is appended to the same chat. Mocked E2E coverage is present; live owner Gateway task remains unverified.
- Sidebar menu dismissal now uses a true first-tap dismissal (the underlying action requires a second tap); the sidebar scrim no longer intercepts project-menu triggers. An open project menu raises its panel above the chat-scope controls.
- ZIP transfer tests now include actual IndexedDB attachment Blob bytes, clean-profile restore and idempotent re-import.
- Unsupported `showDirectoryPicker` now has an E2E test requiring a real downloadable aLandi ZIP fallback.
- Voice browser tests cover editable dictation and browser SpeechSynthesis fallback/stop. These are mocked API tests, not physical-device or owner-Gateway verification.
- Online search now runs through the authenticated Gateway: configured private SearXNG first, then Tavily keyless Search when SearXNG is not configured. Fast/Thorough pass basic/advanced depth; ordinary chat appends up to five normalized source links and provider attribution. The UI discloses the external Tavily fallback and shared rate limits. No API key or SDK dependency added.
- Server release pack now includes the Direct-IP Caddy template that its verifier requires; the fixture asserts the Ollama loopback URL. ARM64 model smoke uses Ollama /api/chat with think=false and has passed a real Qwen3.5 inference.
- Unified File Library now combines local IndexedDB chat attachments with project-scoped aServi source catalogs and original/derived artifacts. Authenticated download, confirmed remote deletion, filename handling and the local-ZIP exclusion boundary are implemented; exact-SHA Chromium acceptance remains pending.

## Exact-SHA evidence — app-code SHA `f79a7f1c569ca69a0541159008a1176d698dd0ba`
- [Pages build/deploy 50547256659](https://github.com/DorpNay/skills-github-pages/actions/runs/50547256659): **SUCCESS** on this SHA.
- [Graphify 50547257812](https://github.com/DorpNay/skills-github-pages/actions/runs/50547257812): **SUCCESS** on this SHA.
- [Server Release Pack 50547257823](https://github.com/DorpNay/skills-github-pages/actions/runs/50547257823): **SUCCESS** on this SHA.
- [Lite Gateway Tests 50546999304](https://github.com/DorpNay/skills-github-pages/actions/runs/50546999304): **SUCCESS** on ancestor backend SHA `dc265227e` (Python 3.12/3.13/3.14).
- [Search Browser Regression 50546999362](https://github.com/DorpNay/skills-github-pages/actions/runs/50546999362): **SUCCESS** on ancestor SHA `dc265227e`.
- [ARM64 model and Gateway smoke 50546999289](https://github.com/DorpNay/skills-github-pages/actions/runs/50546999289): **SUCCESS** on ancestor SHA `dc265227e`; real Qwen3.5 4B inference and Gateway smoke passed.
- [Independent Quality Sentinels 50547257895](https://github.com/DorpNay/skills-github-pages/actions/runs/50547257895): **PENDING** on this exact app-code SHA. The queue is behind an older Chromium run. A superseded pre-fix run on `fbcb7253f` caught a JavaScript module syntax error in the new Library module; the orphaned legacy renderer was removed in `293277849`, and exact-SHA Chromium must pass before acceptance is VERIFIED.
- Owner Gateway authenticated completion / live attributed search: **NOT_RUN / OWNER-GATED**.
- iOS Safari / physical microphone and TTS: **NOT_RUN**.
- Consolidated E1.30 acceptance: **OPEN**.

## Product status
- **IMPLEMENTED / acceptance pending:** Direct Chat, streaming/stop/retry, Fast/Thorough, per-chat Internet gate, project/chat navigation, memory scopes, Provider Hub, local attachment library, directory writer, ZIP import/export, browser dictation/read-aloud, and bounded internal AgentRun delegation.
- **IMPLEMENTED / VERIFICATION PENDING:** online search tool, private SearXNG priority, keyless Tavily Gateway fallback, Fast/Thorough search depth, ordinary-chat source attribution. Mocked browser/Gateway contracts are implemented; exact-SHA browser run and live owner Gateway request remain.
- **IMPLEMENTED / exact-SHA acceptance pending:** unified File Library view for local chat attachments plus project-scoped aServi Project Sources and original/derived artifacts; downloads and confirmed deletion; explicit remote-vs-local ZIP boundary. New Chromium scenario covers listing, scoped download and delete. Exact-SHA Quality run remains pending.
- **PARTIAL:** minimum real tool/skill walk-through, live delegated worker task, clean-profile chronological workspace round-trip, iOS Safari storage/ZIP/voice acceptance.
- **OWNER-GATED:** real Gateway/model completion, external provider smoke, local ASR/TTS enablement, host first-run and published-client-to-owner-Gateway smoke.
- **DEFERRED:** full coding agent with genuine isolated sandbox (E2.1), Offline Core and advanced multi-agent/research.

## Current order
1. Let exact-SHA Quality/Chromium run finish and verify the new Gateway keyless-search browser scenario; then perform one authenticated live search when the owner Gateway is available.
2. Finish clean-profile workspace/file round-trip and owner-visible portability boundary; the unified local/remote File Library implementation is in place, awaiting exact-SHA Chromium acceptance.
3. Complete one consolidated desktop/mobile RU/EN/Lighthouse pass and iOS fallback review.
4. Hand the owner the concise host checklist; do not deploy or configure DNS/secrets/paid services.

## Release boundaries
No real secrets, paid inference, owner-host installation, DNS/Tunnel, destructive data operation or manual production deployment was performed. A successful Pages build or pack build alone is not Stage 1 completion. Never mark VERIFIED without exact-SHA evidence and the relevant environment check.
