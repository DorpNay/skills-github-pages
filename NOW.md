# aLandi — NOW

**Repository:** DorpNay/skills-github-pages · **Branch:** main
**Current HEAD:** `609310fd6232ab751168b19118ec677493171bc0`
**Latest application/runtime change:** `c4be4d640d6992b396e68ea5c059868371262273`
**Runtime source of truth:** `index.md`, `assets/js/landing-app.js`, `assets/css/landing-app.css`.
**Status:** Landing Core implementation is substantially present; exact-SHA Chromium is in progress; server/Gateway owner-host and physical-device acceptance remain. **E1.30 OPEN.**

## This implementation pass
- Fixed Managed Provider Hub status: connection `marker` is now scoped across status rendering, avoiding a ReferenceError and false Gateway error state.
- Root HTML carries a visible Direct Chat boot shell before the main module executes; main module preload priority is lower.
- Mobile empty-chat landing retains the hero, Direct Chat action and compact New Chat CTA; secondary cards are hidden. Stage 1 browser regression verifies 320×740 and 390×844 viewports, no horizontal/vertical page overflow, and New Chat/composer within the first screen.
- Settings and Function panels use clear parent-summary versus nested-disclosure typography hierarchy.
- Removed generic Tiffany hover bloom on ordinary buttons and moving gradient orbit on project Create/Save. Focus-visible remains; real Provider Hub and AgentRun status indicators retain meaningful live-state pulses.
- Removed dead CSS selectors for a Workspace coding CTA. No standalone iCodingi button is present; the three-way mode rail remains. E2E asserts Workspace does not contain `.coding-workspace-link`.
- Quality workflow now includes `assets/css/**` in push/PR path filters, so visual CSS-only changes cannot bypass the Stage 1 browser gate.
- PR #218 remains merged as `d63a26dc87a8117fd4722933cf31b0d058d93df4`.

## Architecture and capability boundaries
- Landing Core is the live online product and self-hosted Gateway integration. Offline Core is separate Stage 2; never treat the two as synonyms.
- Provider Hub is four Managed routes + Hugging Face BYOK + Anthropic disabled BYOK + Custom. xAI remains hidden legacy compatibility, not an approved visible card. No automatic key rotation or cross-provider fallback is claimed; fallback requires per-request user consent.
- aServi and third-party provider routing are mutually exclusive; project/chat context and local memory remain scoped.
- Internet Off blocks browser/Gateway web/search/fetch tools, not the network transport needed for remote model inference.
- Gateway AgentRun is a bounded worker, not a full isolated coding agent. Full per-project coding sandbox remains Stage 2.
- Root route source of truth is `index.md`; do not edit obsolete app entrypoints as substitutes.

## External source adaptations recorded in INTEL.md
- Chrome Modern Web Guidance: critical rendering path, content-first responsive navigation, menus/dialogs and natural interactions.
- web.dev: LCP and CLS optimisation.
- Impeccable and Anthropic frontend-design: concrete component critique, fresh-context interaction review, anti-pattern removal and robust states.
- Taste Skill, Hallmark and OpenUI were evaluated as inspiration/prototyping only; no redundant runtime, framework or dependency was added.
- Native popover/CSS anchor/focusgroup migration is deferred until real iOS/Safari keyboard/focus acceptance.

## Current verification
- Full Quality Sentinels run `51932620874` is running on verification SHA `609310fd6232ab751168b19118ec677493171bc0`. This verification commit adds the CSS path trigger and browser regression only; runtime source files are unchanged from `c4be4d640d6992b396e68ea5c059868371262273`.
- On run `51932620874`: Jekyll, Integrity, Security, Context and Published Pages release contract have passed; root boot smoke and full Chromium were still running at the last read. Lightpanda and full static analysis are optional/skipped, not PASS.
- Pages deployment PASS: run `51932619227`, SHA `609310fd6232ab751168b19118ec677493171bc0`.
- Server Release Pack PASS on runtime SHA `c4be4d640d6992b396e68ea5c059868371262273`: run `51932389612`, artifact `17906490308`, 2,544,388 bytes, SHA-256 `47eb37dddc71d36bf7ec068c5001d74221e498690d9676eef5159f08bb26e4d7`. ZIP and internal `SHA256SUMS` verified. It is a source package, not an installed Gateway.
- Gateway Lite PASS on runtime SHA `c4be4d64...`: run `51932389630`.
- Graphify PASS (advisory) on verification SHA `609310fd...`: run `51932620830`.
- Historical CI model evidence: earlier ARM64 Gateway/model smoke on CI host passed (run `51683666247`); it does not verify the owner VM.
- Earlier Lighthouse lab snapshot: Performance 61, Accessibility 100, Best Practices 92, SEO 100; median LCP 6.46 s, CLS 0.309, TBT 110 ms. This is old lab evidence, not field p75. Re-measure after first-screen changes.

## Environment and owner/device gates
- Cloudflare read-only inventory: 0 Pages projects, 0 Workers scripts and 0 Tunnels in the connected account; no Cloudflare resources were changed. Current architecture remains GitHub Pages + owner-hosted Gateway.
- Base44 account has 0 apps; no parallel frontend was created.
- Hostinger connection has no VPS. Agent Relay roster/spawn target discovery returned upstream 500; no agent launched. No Google Cloud/SSH connection is exposed in this session.
- Owner-host installation, real credentials, Ollama/model weights, live Gateway/model/search/worker round-trip, clean-profile recovery/project isolation, physical iOS/Safari, Files transfer and real microphone/speech remain BLOCKED on host/device access.
- No production host, DNS/Tunnel, secrets, paid resources or billing were changed.

**Next action:** finish the exact-SHA Chromium run; refresh the Server Release Pack at the final release SHA; then complete owner-host and physical-device gates through authorized connections.
