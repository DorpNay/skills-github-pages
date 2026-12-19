## Latest implementation slice — Provider Hub lifecycle

- Added an explicit Disconnect action for the selected Managed provider or Hugging Face BYOK, with a native confirmation step.
- Managed disconnect deselects the route in this browser tab; the Gateway server-side provider key is not changed. Hugging Face disconnect removes only its tab-scoped BYOK key.
- Provider Hub now honors the six-hour model-catalog TTL when settings open instead of forcing a network refresh every time. Manual refresh remains explicit.
- Added RU/EN Playwright coverage for managed/BYOK disconnect, cancellation without mutation, Gateway-key isolation and fresh-catalog cache reuse.
- **Implementation commits:** `439a64d`, `b4a85e3`, `8ec8c97`, `4a232fd`, `a389c95`.
- **Status:** IMPLEMENTED; exact-SHA browser/Quality acceptance pending. Static parse of all 12 inline script blocks passed; this is not a substitute for Chromium E2E.

# aLandi — NOW / live checkpoint

**Last reconciled:** 2026-12-19  
**Repository:** `DorpNay/skills-github-pages`  
**Branch:** `main`  
**Latest implementation SHA:** `2dcba4dbb940a64349da389c713bd9cc266c09b0`  
**Latest checkpoint/docs SHA:** `5511864c965f8966199d9468a0216f2aa39c598b` (previous checkpoint; this update follows)  
**Active design system:** `docs/ALANDI_DESIGN_SYSTEM_RU.md`  
**Active acceptance register:** `docs/ALANDI_MASTER_PLAN_RU.md`

## Mission

RADICAL LANDING DELIVERY remains active. Stage 1 Landing Core is the only dominant priority. Stage 2 work must not delay Landing. The root HTML/CSS/JS + GitHub Pages stack remains the delivery path.

## Latest implementation batch

**IMPLEMENTED on main:**
- Chat-first navigation and toolbar refinements remain integrated: Projects/Chats outrank Workspace; Workspace has its own bounded scroll area; global memory lives in aLandi Settings and project memory stays in Project Settings; project title disclosure is keyboard/pointer operable.
- Provider Hub backend/UI integration is now present (details below).
- The local attachment library now retains sent files in the existing IndexedDB v1 attachment store, with download/delete actions; portable ZIP export/import reuses the same store.
- Motion polish adds restrained tactile press/glide, click-origin toolbar menus, one-shot connected-state pulse, 44 × 44 px close hit areas, and progressive theme wipe.
- New Playwright coverage was added for motion/reduced-motion behavior, click-origin menus, managed provider routing, provider-card status and session-only credential behavior.

## Exact-SHA workflow evidence

For latest implementation SHA `a389c95d22a295de99d4bb965896e2ace8711760`:
- Pages build/deploy [50424480511](https://github.com/DorpNay/skills-github-pages/actions/runs/50424480511): **PENDING** at last read.
- Independent Quality Sentinels [50424480787](https://github.com/DorpNay/skills-github-pages/actions/runs/50424480787): **PENDING** at last read.
- The immediately preceding `2578bc4` Pages build and Server Release Pack succeeded, but its Quality run was cancelled by a newer push. Do not transfer those results to `a389c95`.
- A successful Pages workflow confirms the published Pages build/deploy job, not full Stage 1 acceptance. Real-device iOS Safari, VoiceOver and owner-host live provider/voice acceptance remain unverified.

## Provider Hub — partial implementation

**IMPLEMENTED:**
- Gateway fixed allowlist for OpenRouter, Kilo, Groq and Google AI Studio/Gemini; authenticated provider registry, model catalogue and chat-completions proxy.
- Provider keys are read only from Gateway environment variables: `ALANDI_PROVIDER_OPENROUTER_API_KEY`, `ALANDI_PROVIDER_KILO_API_KEY`, `ALANDI_PROVIDER_GROQ_API_KEY`, `ALANDI_PROVIDER_GEMINI_API_KEY`. No provider key is committed or configured in this repository.
- Landing has four Managed cards, selectable Hugging Face BYOK, and a disabled Anthropic BYOK card until its native Messages API adapter is ready.
- BYOK and Gateway auth tokens are tab-session scoped, not persisted in localStorage or settings exports. Gateway base URL is non-secret configuration.
- Managed routes are fixed server-side routes; selected-provider fallback remains isolated. The UI surfaces configured/connected/failed states and refreshes the selected catalogue through the Gateway.

**PARTIAL / NOT VERIFIED:**
- Exact-SHA Quality/Chromium acceptance of the Provider Hub and credential migration is pending.
- Anthropic Messages API adapter is not implemented; its card remains disabled.
- Disconnect lifecycle is implemented for Managed/Hugging Face, and the selected catalogue now honors TTL; exact-SHA E2E is pending. Automatic capability sync and removal of redundant manual controls remain open.
- No live provider keys, paid inference calls, owner-host secrets or production Gateway deployment were used.

## Motion system — implemented, acceptance pending

- **Adopted:** toggle squash, tap-pill glide, click-origin toolbar menus, one-shot success pulse, accessible close targets and progressive theme wipe.
- New effects are suppressed by system reduced motion, in-app Motion = Reduced and Motion = Off. Theme wipe falls back to an ordinary theme change when View Transitions are unavailable.
- **Deliberately deferred:** pointer-only hold-to-confirm; JS rubber-band, magnetic hover, velocity tilt and gesture-only swipe; animation around streamed output; staged/text-decode/odometer effects; toast-stack contract changes; content-visibility without measured long-list need.
- Rationale and acceptance constraints are recorded in `docs/ALANDI_DESIGN_SYSTEM_RU.md`; E1.2 scope is updated in the master plan.
- Playwright tests for the new interactions are added but not yet marked VERIFIED pending the current Quality run.

## Unified design direction

- aLandi retains its Tiffany identity and chat-first information architecture.
- Impeccable + Anthropic frontend-design inform the primary design-review method; Taste/Hallmark inform art direction; Stop-Slop informs copy quality; OpenUI remains prototype-only; Magnitude remains Stage 2.
- Breeze TTS 2 weights remain research-only due separate non-commercial weight/output terms. Stage 1 keeps browser speech fallbacks and the current Gateway voice contract.
- ORCA and Strata remain ambiguous; no guessed project was adopted.
- Root repository LICENSE remains MIT. No project-wide relicensing was performed.

## Current order

1. Continue independent Stage 1 implementation while exact-SHA Quality/Chromium and Server Release Pack checks run; fix any failures before acceptance.
2. Complete Provider Hub acceptance and the remaining real connection lifecycle without weakening provider isolation.
3. Verify the local attachment library, IndexedDB v1 compatibility and ZIP backup/import round-trip.
4. Continue Stage 1 chat, online search, context/memory, file round-trip and voice owner-host acceptance.
5. Run one bounded desktop/mobile visual pass and real iOS Safari/VoiceOver acceptance before declaring E1.2 complete.

## Release safety

- No API keys in Pages bundle, Git, localStorage or profile/export.
- No secrets, owner-host install, DNS, paid resources, destructive operations or production deployment performed.
- Full coding sandbox and advanced multi-agent remain Stage 2.
- Never mark DONE/VERIFIED without exact-SHA evidence; a green Pages build or release-pack build alone is not Stage 1 completion.
