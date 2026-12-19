## Latest implementation slices — Provider Hub and local files

- Provider Hub: explicit tab-scoped Disconnect for Managed/Hugging Face, six-hour catalogue TTL, RU/EN tests for disconnect/cancel/key isolation/cache reuse.
- Local files: sent attachments are promoted in the existing IndexedDB v1 store; they are excluded from composer draft restoration and retained after chat send.
- Existing `assets/js/local-directory.js` now offers local download/delete with 44px action targets; ZIP export/import carries available attachment bytes, restores library items even when their originating chat is absent, and skips existing keys instead of overwriting local copies.
- Video preview frames are exported/restored as a JSON frame bundle, not as the original video.
- **Implementation commits:** Provider Hub `439a64d`–`a389c95`; local-file workflow `0f96a49`, `3d7601b`, `7332feb`, `c654d87`, `aee8a8b`, `62c9322`, `8dac44f`.
- **Status:** IMPLEMENTED; exact-SHA browser acceptance pending. Static parse of all 12 inline scripts, local-directory module and affected E2E spec passed; no Chromium E2E pass is claimed.

# aLandi — NOW / live checkpoint

**Last reconciled:** 2026-12-19  
**Repository:** `DorpNay/skills-github-pages`  
**Branch:** `main`  
**Latest implementation SHA:** `8dac44f148e86b5c13ea625c424f099036b31acf`  
**Latest checkpoint/docs SHA:** updated in this checkpoint commit  
**Active design system:** `docs/ALANDI_DESIGN_SYSTEM_RU.md`  
**Active acceptance register:** `docs/ALANDI_MASTER_PLAN_RU.md`

## Mission

RADICAL LANDING DELIVERY remains active. Stage 1 Landing Core is the only dominant priority. Stage 2 work must not delay Landing. The root HTML/CSS/JS + GitHub Pages stack remains the delivery path.

## Latest implementation batch

**IMPLEMENTED on main:**
- Chat-first navigation and toolbar refinements remain integrated: Projects/Chats outrank Workspace; Workspace has its own bounded scroll area; global memory lives in aLandi Settings and project memory stays in Project Settings; project title disclosure is keyboard/pointer operable.
- Provider Hub backend/UI integration is now present (details below).
- The local attachment library retains sent files in the existing IndexedDB v1 attachment store, excludes promoted items from composer restoration, and reuses the same store for portable ZIP export/import.
- Motion polish adds restrained tactile press/glide, click-origin toolbar menus, one-shot connected-state pulse, 44 × 44 px close hit areas, and progressive theme wipe.
- New Playwright coverage was added for motion/reduced-motion behavior, click-origin menus, managed provider routing, provider-card status and session-only credential behavior.

## Exact-SHA workflow evidence

For latest implementation SHA `8dac44f148e86b5c13ea625c424f099036b31acf`:
- Pages build/deploy [50426296172](https://github.com/DorpNay/skills-github-pages/actions/runs/50426296172): **IN PROGRESS** at last read.
- Independent Quality Sentinels [50426297117](https://github.com/DorpNay/skills-github-pages/actions/runs/50426297117): **PENDING** at last read.
- Graphify [50426297167](https://github.com/DorpNay/skills-github-pages/actions/runs/50426297167): **IN PROGRESS** at last read.
- The Server Release Pack passed on the immediately preceding code SHA `3e57524` [50426274256](https://github.com/DorpNay/skills-github-pages/actions/runs/50426274256); do not transfer that result to `8dac44f`.
- Pages build is not full Stage 1 acceptance. Real-device iOS Safari, VoiceOver and owner-host live provider/voice acceptance remain unverified.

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
3. Verify the local attachment library, IndexedDB v1 compatibility, non-overwriting ZIP restore and round-trip.
4. Continue Stage 1 chat, online search, context/memory, file round-trip and voice owner-host acceptance.
5. Run one bounded desktop/mobile visual pass and real iOS Safari/VoiceOver acceptance before declaring E1.2 complete.

## Release safety

- No API keys in Pages bundle, Git, localStorage or profile/export.
- No secrets, owner-host install, DNS, paid resources, destructive operations or production deployment performed.
- Full coding sandbox and advanced multi-agent remain Stage 2.
- Never mark DONE/VERIFIED without exact-SHA evidence; a green Pages build or release-pack build alone is not Stage 1 completion.
