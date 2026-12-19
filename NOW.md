## Latest implementation slice — interaction polish

- Added shared CSS motion tokens and consistent press/hover/focus behavior, restrained spring transitions, toast entrance and success pulse.
- Added 44px minimum close-control targets and explicit system `prefers-reduced-motion` suppression.
- Added Playwright coverage for motion tokens, reduced-motion behavior and close-target sizing.
- **Commit:** `ed49891b8cd2cba42761a4bba70926644f11531f` (includes UI commit `b6f75182c86295f8879e001667d81bce85d18271`).
- **Status:** IMPLEMENTED; exact-SHA CI/E2E NOT VERIFIED. Runs were queued/pending when recorded; no green result is claimed.

# aLandi — NOW / live checkpoint

**Last reconciled:** 2026-12-19  
**Repository:** `DorpNay/skills-github-pages`  
**Branch:** `main`  
**Latest implementation SHA:** `24ed399342d58655a3c9be1488903bef54c77028`  
**Latest checkpoint/docs SHA:** `fd1fe509ebe98282d83f547443b4a75215d0c0e1`  
**Active design system:** `docs/ALANDI_DESIGN_SYSTEM_RU.md`  
**Active acceptance register:** `docs/ALANDI_MASTER_PLAN_RU.md`

## Mission

RADICAL LANDING DELIVERY remains active. Stage 1 Landing Core is the only dominant priority. Stage 2 work must not delay Landing. The root HTML/CSS/JS + GitHub Pages stack remains the delivery path.

## Latest implementation batch

**IMPLEMENTED on main:**
- Chat-first navigation and toolbar refinements remain integrated: Projects/Chats outrank Workspace; Workspace has its own bounded scroll area; global memory lives in aLandi Settings and project memory stays in Project Settings; project title disclosure is keyboard/pointer operable.
- Provider Hub backend/UI integration is now present (details below).
- Motion polish adds restrained tactile press/glide, click-origin toolbar menus, one-shot connected-state pulse, 44 × 44 px close hit areas, and progressive theme wipe.
- New Playwright coverage was added for motion/reduced-motion behavior, click-origin menus, managed provider routing, provider-card status and session-only credential behavior.

## Exact-SHA workflow evidence

For current main SHA `24ed399342d58655a3c9be1488903bef54c77028`:
- Pages build/deploy [50414200221](https://github.com/DorpNay/skills-github-pages/actions/runs/50414200221): **SUCCESS**.
- Graphify Code-Only Architecture Pilot [50414201421](https://github.com/DorpNay/skills-github-pages/actions/runs/50414201421): **SUCCESS**.
- Server Release Pack [50414201475](https://github.com/DorpNay/skills-github-pages/actions/runs/50414201475): **IN PROGRESS** at last read.
- Independent Quality Sentinels [50414201398](https://github.com/DorpNay/skills-github-pages/actions/runs/50414201398): **PENDING** at last read; no E2E/quality pass inferred.

A successful Pages workflow confirms the published Pages build/deploy job, not full Stage 1 acceptance. Real-device iOS Safari, VoiceOver and owner-host live provider/voice acceptance remain unverified.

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
- Complete Connect/Disconnect UX, automatic capability/TTL synchronization and final removal of redundant manual provider controls remain open.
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

1. Finish exact-SHA Quality/Chromium and Server Release Pack checks for current main; resolve failures before adding more polish.
2. Complete Provider Hub acceptance and the remaining real connection lifecycle without weakening provider isolation.
3. Continue Stage 1 chat, online search, context/memory, file round-trip and voice owner-host acceptance.
4. Run one bounded desktop/mobile visual pass and real iOS Safari/VoiceOver acceptance before declaring E1.2 complete.

## Release safety

- No API keys in Pages bundle, Git, localStorage or profile/export.
- No secrets, owner-host install, DNS, paid resources, destructive operations or production deployment performed.
- Full coding sandbox and advanced multi-agent remain Stage 2.
- Never mark DONE/VERIFIED without exact-SHA evidence; a green Pages build or release-pack build alone is not Stage 1 completion.
