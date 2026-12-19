# aLandi — NOW

**Reconciled:** 2026-12-19  
**Repository:** `DorpNay/skills-github-pages` · **Branch:** `main`  
**Latest app-code SHA:** `78ab8434b5d21642a77e5a579b9201da926cf9ce`  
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

## Exact-SHA evidence — app-code SHA `78ab8434b5d21642a77e5a579b9201da926cf9ce`
- [Pages build/deploy 50432184375](https://github.com/DorpNay/skills-github-pages/actions/runs/50432184375): **SUCCESS**.
- [Graphify 50432185710](https://github.com/DorpNay/skills-github-pages/actions/runs/50432185710): **SUCCESS**.
- [Server Release Pack 50432185723](https://github.com/DorpNay/skills-github-pages/actions/runs/50432185723): **SUCCESS**. Artifact ID `17287250359`, size 2,245,771 bytes, SHA-256 `9587e913879286bf9db759a6f270324b9bf17ea30e9f9ddffd4ee88dd6059f36`.
- [Independent Quality Sentinels 50432185714](https://github.com/DorpNay/skills-github-pages/actions/runs/50432185714): **PENDING** at last read.
- Older Quality run [50431349944](https://github.com/DorpNay/skills-github-pages/actions/runs/50431349944) on SHA `a243ab4` recorded root-menu failures and a stale xAI integrity assertion; its full Chromium job was still running. The menu and provider-contract corrections are in `78ab843`; the current exact-SHA run remains pending and is the acceptance gate.

## Product status
- **IMPLEMENTED / acceptance pending:** Direct Chat, streaming/stop/retry, Fast/Thorough, per-chat Internet gate, project/chat navigation, memory scopes, Provider Hub, local attachment library, directory writer, ZIP import/export, browser dictation/read-aloud, and bounded internal AgentRun delegation.
- **PARTIAL:** online search live attribution, minimum real tool/skill walk-through, live delegated worker task, unified local/remote Project Sources library, clean-profile chronological workspace round-trip, iOS Safari storage/ZIP/voice acceptance.
- **OWNER-GATED:** real Gateway/model completion, external provider smoke, local ASR/TTS enablement, host first-run and published-client-to-owner-Gateway smoke.
- **DEFERRED:** full coding agent with genuine isolated sandbox (E2.1), Offline Core and advanced multi-agent/research.

## Current order
1. Let exact-SHA Quality/root smoke/Chromium and published-client checks finish; fix genuine failures without weakening assertions.
2. Finish search/context/memory and File Library round-trip; keep unavailable capabilities explicit.
3. Complete one consolidated desktop/mobile RU/EN/Lighthouse pass and iOS fallback review.
4. Hand the owner the concise host checklist; do not deploy or configure DNS/secrets/paid services.

## Release boundaries
No real secrets, paid inference, owner-host installation, DNS/Tunnel, destructive data operation or manual production deployment was performed. A successful Pages build or pack build alone is not Stage 1 completion. Never mark VERIFIED without exact-SHA evidence and the relevant environment check.
