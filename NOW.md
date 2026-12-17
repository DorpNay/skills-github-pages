# aLandi — NOW / live checkpoint

**Last reconciled:** 2026-12-17  
**Repository:** DorpNay/skills-github-pages  
**Main HEAD:** c1d5a3f8691eb12a1afe41eb26cbca05f99dbeb2  
**Active implementation branch:** work/landing-provider-hub  
**Code checkpoint:** 9b8f4aa647740428ff0b6503663c144621dca918 (later commits update acceptance docs only)  
**Base:** main at c1d5a3f8691eb12a1afe41eb26cbca05f99dbeb2

## Mission

RADICAL LANDING DELIVERY remains active. Stage 1 Landing Core is the only dominant priority. The single active requirements and acceptance register is docs/ALANDI_MASTER_PLAN_RU.md. Full coding sandbox remains E2.1.

## Main baseline evidence

On exact main SHA c1d5a3f8691eb12a1afe41eb26cbca05f99dbeb2, retrieved push workflow results:
- aLandi Server Release Pack: SUCCESS.
- Graphify Code-Only Architecture Pilot: SUCCESS.
- Independent Quality Sentinels: CANCELLED.
- No Pages run was present in the retrieved push-run list. Do not infer Pages acceptance from the other workflows.

Main has not been modified by this work. No merge or production deployment has been performed.

## Active implementation slice — Provider Hub and Landing UX

Implemented on work/landing-provider-hub:
- Six provider cards: Google AI Studio, Groq, OpenRouter, Hugging Face, Kilo AI Gateway and NVIDIA NIM. Google is first.
- Reuses existing per-provider key storage/replacement, clipboard paste, auto-connect, model catalog and real completion probe. Kilo AI Gateway and NVIDIA NIM require manually supplied API keys; the first four key-based routes restore their saved keys automatically.
- Replaces the visible manual probe action with Connect/Disconnect; Disconnect switches back to aLandi Server while retaining the saved API key. Hides manual model-catalog refresh and refreshes catalogs when the provider panel opens. Status cards reflect connected/pending/error states from the existing provider lamp/connection marker.
- Adds server/third-party route tabs; active route changes require confirmation. Credentials remain stored locally but the inactive route is not selected for new requests.
- Restores the thin-line aLandi/aCodingi/aNotebooki switcher with three horizontal choices and selected-mode accent. Fixes the header on the aLandi wordmark variant, places the clock left of it, and adds an expandable full-project-name popover; long chat titles flow beneath the translucent clock face.
- Functions menu uses two-column action tiles. Fast/Thorough, Web, model picker and compact live status are repositioned.
- Core settings and Appearance/Accessibility are mutually exclusive horizontal panels. Language and theme controls are vertically stacked rectangular buttons.
- Personal/shared memory panel moved from sidebar into Settings; project-current-chat selector/status are hidden while chat-row ⋯ retains move/add/remove project action. The welcome prompt creates a new chat; quick actions are a compact collapsed list and secondary welcome cards are hidden on mobile.
- Composer focus/viewport guard preserves chat scroll position during viewport resize. Workspace no longer shrinks the project/chat region; its animated edge glow is clipped to the button outline.
- Light theme uses pearl/sea-glass surfaces and deep teal text; dark theme uses graphite surfaces and Tiffany accent.

## Verification status

- JavaScript syntax parsing: PASS for index.md inline provider script and assets/js/shared-modes.js (code checkpoint 9b8f4aa647740428ff0b6503663c144621dca918).
- E2E source syntax parsing: PASS for tests/e2e/app.spec.mjs, tests/e2e/provider-hub.spec.mjs, tests/e2e/alandi-provider.spec.mjs and tests/e2e/brand-identity.spec.mjs; quality-agents.mjs source parsing: PASS.
- New Playwright coverage authored for provider cards, route switching, settings panels, mode switcher, fixed wordmark, welcome actions, memory placement and composer scroll preservation.
- Browser E2E: NOT_RUN.
- Quality/Chromium, Pages and Lighthouse on branch SHA: NOT_RUN.
- Live provider completion, real API-key refresh, iOS Safari and microphone: NOT_RUN.
- Therefore this slice is IMPLEMENTED, not VERIFIED.

## Next

1. Run the focused Playwright/provider tests on the exact branch SHA; fix product defects, not assertions.
2. Run the consolidated Quality/Chromium and Pages gates on one final SHA; inspect all results together.
3. Complete remaining UI requirements from docs/ALANDI_MASTER_PLAN_RU.md without delaying core chat delivery.
4. Keep the branch isolated until owner-authorized integration; do not trigger production deployment.
5. Owner-gated: live provider credentials/completion, iOS Safari, microphone and device acceptance.

## Operational boundaries

- Do not place API keys or tokens in Git, Pages or chat.
- Do not claim provider availability from a model catalogue alone.
- No host/DNS/paid-resource/secrets/destructive operation or production deployment without separate direct owner authorization.
- Never mark NOT_RUN work as VERIFIED.
