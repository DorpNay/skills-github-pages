# aLandi — NOW

**Reconciled:** 2026-12-19  
**Repository:** `DorpNay/skills-github-pages` · **Branch:** `main`  
**Latest app-code SHA:** `6d2a0ca8dc3cc5453f947471f14d7e57c075eabc`
**Latest repository SHA:** `6d2a0ca8dc3cc5453f947471f14d7e57c075eabc`  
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

## Exact-SHA evidence — app-code SHA `6d2a0ca8dc3cc5453f947471f14d7e57c075eabc`
- [Pages build/deploy 50492092394](https://github.com/DorpNay/skills-github-pages/actions/runs/50492092394): **SUCCESS** on this SHA.
- [Graphify 50492093514](https://github.com/DorpNay/skills-github-pages/actions/runs/50492093514): **SUCCESS** on this SHA.
- [Server Release Pack 50492093466](https://github.com/DorpNay/skills-github-pages/actions/runs/50492093466): **SUCCESS** on this SHA. Artifact ID `17311801061`, size 2,260,007 bytes; archive SHA-256 `222990e6669549fd08ce4a3cc0347931c297518d19b014dc3622763a63c3c88e`.
- [Lite Gateway Tests 50491589341](https://github.com/DorpNay/skills-github-pages/actions/runs/50491589341): **SUCCESS** on backend SHA `7051da919e102e4db774021bf8114f992e03011b` (Python 3.12/3.13/3.14); Gateway code is unchanged in `6d2a0ca`.
- [ARM64 model and Gateway smoke 50491589343](https://github.com/DorpNay/skills-github-pages/actions/runs/50491589343): **SUCCESS** on SHA `7051da9`; real `qwen3.5-abliterated:4B` inference returned a final answer. The workflow/backend is unchanged in `6d2a0ca`.
- [Independent Quality Sentinels 50492093387](https://github.com/DorpNay/skills-github-pages/actions/runs/50492093387): **PENDING** on this SHA; this is the browser-E2E acceptance gate. The older run [50488943324](https://github.com/DorpNay/skills-github-pages/actions/runs/50488943324) on `52e66` remains in progress and has an integrity-sentinel failure for the missing legacy-key migration rationale; the rationale comment is present in `6d2a0ca`. Do not count the older run as a pass.
- Owner Gateway authenticated completion / live Tavily-or-SearXNG request: **NOT_RUN / OWNER-GATED**.
- iOS Safari / physical microphone and TTS: **NOT_RUN**.
- Consolidated E1.30 acceptance: **OPEN**.

## Product status
- **IMPLEMENTED / acceptance pending:** Direct Chat, streaming/stop/retry, Fast/Thorough, per-chat Internet gate, project/chat navigation, memory scopes, Provider Hub, local attachment library, directory writer, ZIP import/export, browser dictation/read-aloud, and bounded internal AgentRun delegation.
- **IMPLEMENTED / VERIFICATION PENDING:** online search tool, private SearXNG priority, keyless Tavily Gateway fallback, Fast/Thorough search depth, ordinary-chat source attribution. Mocked browser/Gateway contracts are implemented; exact-SHA browser run and live owner Gateway request remain.
- **PARTIAL:** minimum real tool/skill walk-through, live delegated worker task, unified local/remote Project Sources library, clean-profile chronological workspace round-trip, iOS Safari storage/ZIP/voice acceptance.
- **OWNER-GATED:** real Gateway/model completion, external provider smoke, local ASR/TTS enablement, host first-run and published-client-to-owner-Gateway smoke.
- **DEFERRED:** full coding agent with genuine isolated sandbox (E2.1), Offline Core and advanced multi-agent/research.

## Current order
1. Let exact-SHA Quality/Chromium run finish and verify the new Gateway keyless-search browser scenario; then perform one authenticated live search when the owner Gateway is available.
2. Finish context/memory and File Library round-trip; keep unavailable capabilities explicit.
3. Complete one consolidated desktop/mobile RU/EN/Lighthouse pass and iOS fallback review.
4. Hand the owner the concise host checklist; do not deploy or configure DNS/secrets/paid services.

## Release boundaries
No real secrets, paid inference, owner-host installation, DNS/Tunnel, destructive data operation or manual production deployment was performed. A successful Pages build or pack build alone is not Stage 1 completion. Never mark VERIFIED without exact-SHA evidence and the relevant environment check.
