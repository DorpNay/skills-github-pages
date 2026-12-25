# aLandi — NOW

**Repository:** DorpNay/skills-github-pages · **Branch:** main
**Current app/test SHA:** `112ae8e2e9cce113b835e6050dd07ff8c969e944`
**Runtime UI fix SHA:** `99f43b199222f6992aca51ec17894980c20169de`
**PR #218:** merged to main as `d63a26dc87a8117fd4722933cf31b0d058d93df4`.
**Status:** Stage 1 implementation substantially present; exact-SHA browser acceptance, server pack refresh and owner/device gates remain. **E1.30 OPEN.**

## Current Landing Core implementation
- Root route is authored in `index.md`; active app module is `assets/js/landing-app.js`; visual system is `assets/css/landing-app.css`. `assets/js/app.js` is not the root runtime.
- Provider Hub: six approved providers + Custom; 4 Managed through aLandi Gateway, 2 tab-scoped BYOK. aServi and external-provider modes are mutually exclusive in UI and route selection. Cross-provider fallback requires explicit per-failure consent. Catalog refresh/status lifecycle is implemented; real owner credentials, token refresh and provider-by-provider live availability are not VERIFIED.
- Header controls use a compact vertical language/theme stack with expanded touch hit areas. Project title is constrained before the clock; chat title overlaps only the lower clock region. Clock hands now render above the chat title with white difference-blended strokes, so the hands invert the title beneath them.
- Settings hierarchy, provider switch colors/slide, compact readability controls, toolbar submenus, modal scrims, reduced-motion behavior, portal row menus, fixed composer and unified attachment menu are implemented in the root UI.
- PR #218 corrected the header preference stack cascade, portal z-index/scrollability, settings pointer interaction and 44px composer controls; added settings/provider and project/chat menu regressions.
- Latest interaction regression also checks mobile clock/title overlap, hand z-order/blending, immediate attachment-menu opening, viewport visibility and horizontal overflow. It is included in the full-Chromium release gate.
- Direct Chat has streaming/stop/retry/history/drafts/recovery, scoped context, memory/projects, File Library and portable export/import.
- Internet Off is request-scoped and fail-closed for web/search/fetch tools; it does not claim zero network while remote model inference is active.
- Voice paths include browser dictation/read-aloud and Gateway ASR/TTS fallbacks. Browser speech is not claimed to be on-device/offline.
- Bounded `delegate_agent_task` worker is text-only and has no tools/web/shell/filesystem/network. Full coding agent remains Stage 2 pending genuine isolated per-project sandbox.
- Offline Core remains a separate Stage 2 product; it is not a Landing synonym or release blocker.

## Existing evidence (older runtime SHA; do not transfer to latest SHA)
- Pages build/deploy PASS: run `51683664037`.
- Native ARM64 Gateway + model smoke PASS: run `51683666247`; 602 Gateway tests + 54 repo tests; pinned Qwen 3.5 4B inference completed on CI host.
- Search Browser Regression PASS: run `51683666181`, 5 tests.
- Lite Gateway Tests PASS: run `51683666105`, Python 3.12/3.13/3.14.
- Server Release Pack PASS: run `51683666167`, artifact `17807798837`, SHA-256 `598b9e30dc2a53cc4b13ed5df8d8f25c9af377dabb07210c5a27910b74be9315`.
- Graphify PASS (advisory): run `51683666102`.

## Current exact-SHA workflow
- Full-Chromium Quality run was requested by commit marker `[full-chromium]` on app/test SHA `112ae8e`; read its terminal result before claiming VERIFIED.
- The previous exact UI Quality run `51813469189` on `0288295` had root/integrity/security/context checks running or passing, but Chromium was skipped because that commit did not carry the full-Chromium marker.
- Server Release Pack must be refreshed on the latest app SHA after the implementation pass; the workflow is source-only and never deploys to an owner host.
- The root Pages live revision, Lighthouse, responsive viewport matrix, authenticated owner Gateway/model/search/worker, clean-profile transfer/recovery and physical iOS/Safari/voice remain open until evidence exists.

## Owner/environment gates
- Owner-host installation and authenticated owner Gateway/model/search/worker smoke.
- Clean-profile transfer/recovery and cross-project isolation.
- Physical iOS/Safari, Files round-trip, real microphone, speech and device viewport/keyboard.
- DNS/Tunnel, production host, secrets, billing and paid resources were not changed.

**Next action:** finish exact-SHA full Chromium and Pages/Lighthouse evidence; refresh SHA-bound Server Pack; then complete only the owner/device gates that can actually be exercised with explicit host/credential access.
