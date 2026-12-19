# aLandi — NOW / live checkpoint

**Reconciled:** 2026-12-19  
**Repository:** `DorpNay/skills-github-pages` · **Branch:** `main`  
**Latest app-code SHA:** `3d6828cc71cdf0bf7e53e6450cc734937eb41406`  
**Latest docs/release checkpoint:** `ba76a74c1b32822190749f9051bcba896c14ead2` (no app-code changes since the app-code SHA)  
**Active requirement register:** `docs/ALANDI_MASTER_PLAN_RU.md`  
**Evidence ledger:** `ACCEPTANCE.md` · **Owner gates:** `OWNER.md`

## Mission
RADICAL LANDING DELIVERY remains active. Stage 1 Landing Core on GitHub Pages is the only dominant priority. Stage 2 coding sandbox is E2.1 and must not delay Landing.

## Latest implementation slices
- Composer focus paths use `preventScroll` with a guarded fallback; source-contract Playwright coverage is present.
- Provider routing keeps direct aLandi and managed aliases on one provider. Cross-provider fallback excludes aLandi and managed aliases and remains behind request-scope checks and one-request consent.
- ZIP attachment restore deduplicates repeated `chatId:id` index entries before IndexedDB writes; existing local copies remain non-overwritten.
- Sidebar row menus now layer above their dismiss scrim. First outside tap still dismisses an open chat menu; a second tap opens the other menu. Memory tests expand Additional Settings before asserting relocated memory controls.
- Voice browser tests cover editable dictation and browser SpeechSynthesis fallback/stop. These are mocked API tests, not physical-device or owner-Gateway verification.

## Exact-SHA evidence — app-code SHA `3d6828cc71cdf0bf7e53e6450cc734937eb41406`
- [Pages build/deploy 50428842887](https://github.com/DorpNay/skills-github-pages/actions/runs/50428842887): **SUCCESS**.
- [Graphify 50428844202](https://github.com/DorpNay/skills-github-pages/actions/runs/50428844202): **SUCCESS**.
- [Independent Quality Sentinels 50429307023](https://github.com/DorpNay/skills-github-pages/actions/runs/50429307023): **PENDING** on docs/release checkpoint SHA `ba76a74c1b32822190749f9051bcba896c14ead2`; queued behind an older long-running Chromium run.
- Server Release Pack [50429307022](https://github.com/DorpNay/skills-github-pages/actions/runs/50429307022): **IN_PROGRESS** on docs/release checkpoint SHA `ba76a74c1b32822190749f9051bcba896c14ead2`; artifact/checksums pending.
- Older Quality run [50427503185](https://github.com/DorpNay/skills-github-pages/actions/runs/50427503185) on `1f0e4edad814aeebfd971327dcfa485ec9888ae4` exposed a stale provider assertion plus four sidebar/menu E2E failures. Corrections are in later commits; current exact-SHA rerun remains pending.

## Product status
- **IMPLEMENTED / acceptance pending:** Direct Chat, streaming/stop/retry, Fast/Thorough, per-chat Internet gate, project/chat navigation, memory scopes, Provider Hub, local attachment library, directory writer, ZIP import/export, browser dictation and read-aloud.
- **PARTIAL:** online search live attribution, minimum tool/skill walk-through, chat-native worker live task, complete File Library unification, clean-profile chronological round-trip, iOS Safari storage/ZIP/voice acceptance.
- **OWNER-GATED:** real Gateway/model completion, external provider smoke, local ASR/TTS enablement, host first-run and published-client-to-owner-Gateway smoke.
- **DEFERRED:** full coding agent with genuine isolated sandbox (E2.1), Offline Core and advanced multi-agent/research.

## Current order
1. Let exact-SHA Quality/root smoke/Chromium finish; fix genuine failures without weakening assertions.
2. Run the SHA-bound Server Release Pack on the final checkpoint SHA and verify its artifact/checksums.
3. Finish search/context/memory and File Library round-trip; keep unavailable capabilities explicit.
4. Complete one consolidated desktop/mobile RU/EN/Lighthouse pass and iOS fallback review.
5. Hand the owner the concise host checklist; do not deploy or configure DNS/secrets/paid services.

## Release boundaries
No real secrets, paid inference, owner-host installation, DNS/Tunnel, destructive data operation or manual production deployment was performed. A successful Pages build or pack build alone is not Stage 1 completion. Never mark VERIFIED without exact-SHA evidence and the relevant environment check.
