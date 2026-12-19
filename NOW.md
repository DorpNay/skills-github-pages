## Latest implementation slice — Composer viewport stability

- Composer focus paths now request `preventScroll`, with a guarded fallback for older browsers, so focusing after attachment handling or completed turns does not intentionally jump the document to the top.
- Exact-SHA browser regression coverage remains pending; no browser pass is claimed until its run completes.

## Latest implementation slice — Provider Hub connection lifecycle

- Six primary cards: Managed OpenRouter, Kilo, Groq and Google AI Studio; BYOK Hugging Face and xAI.
- Managed card selection only chooses the route. The separate Connect action runs the live model probe; provider API keys remain on Gateway environment variables.
- Hugging Face/xAI keys remain tab-session scoped; key input triggers catalogue refresh and the bounded provider/model probe. Disconnect removes only that tab key and returns the active route to aLandi.
- Opening Settings refreshes configured Managed and saved BYOK catalogues, with at most two concurrent requests and the existing six-hour TTL.
- Primary Hub routes hide duplicate provider selection and manual Test/Refresh/Clear controls; advanced legacy provider settings remain available separately.
- Provider cards use consistent two-column sizing, Tiffany hover/press/selected states, animated connection indicators and reduced-motion fallback.
- **Status:** IMPLEMENTED in source and covered by new RU/EN Playwright assertions; exact-SHA Quality/Chromium acceptance and real external-provider smoke are NOT_RUN for this checkpoint.

## Latest local-files implementation

- Sent attachments are retained in the existing IndexedDB v1 attachment store and excluded from composer draft restoration.
- ZIP export/import carries available attachment bytes, restores library items after their chat is absent, and skips existing keys rather than overwriting local copies.
- Video preview frames are exported/restored as a JSON frame bundle, not as the original video.

# aLandi — NOW / live checkpoint

**Last reconciled:** 2026-12-19  
**Repository:** `DorpNay/skills-github-pages`  
**Branch:** `main`  
**Latest implementation SHA:** current main checkpoint (GitHub assigns the SHA to this commit).  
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

## Previous exact-SHA workflow evidence (not transferable to this checkpoint)

For previous implementation SHA `8dac44f148e86b5c13ea625c424f099036b31acf` only:
- Independent Quality Sentinels [50426297117](https://github.com/DorpNay/skills-github-pages/actions/runs/50426297117): **PENDING** at latest read for that previous SHA.
- Graphify [50426297167](https://github.com/DorpNay/skills-github-pages/actions/runs/50426297167): **SUCCESS** for that previous SHA only.
- The previous Pages build was not included in the latest push-run lookup; no Pages pass is asserted here.
- None of these results transfers to the current main commit. Check its own Actions runs.

## Provider Hub — current implementation

**IMPLEMENTED:**
- Four server-managed routes: OpenRouter, Kilo, Groq and Google AI Studio/Gemini. Provider API keys remain in Gateway environment variables and are not inserted into the Pages client.
- Hugging Face and xAI are the two primary BYOK routes; keys remain tab-session scoped.
- Managed selection and connection are separate; the explicit Connect action verifies a real model response. Green status is reserved for a successful probe.
- Settings-open catalogue sync covers configured Managed and saved BYOK routes, uses the existing six-hour cache and max-two concurrency.
- BYOK key input triggers the existing bounded model-catalog and model-probe flow. Disconnect removes only the tab-scoped BYOK key and returns the selected route to aLandi.
- Main Hub routes hide duplicate provider selection and manual model Test/Refresh/Clear controls; advanced legacy provider settings remain available.

**NOT_VERIFIED / OWNER-GATED:**
- Exact-SHA Quality/Chromium and Pages workflows for this commit must reach terminal states before browser acceptance is VERIFIED.
- No real provider secrets, paid inference calls, owner-host configuration or production Gateway deployment were used. Live provider smoke remains owner-gated.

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
