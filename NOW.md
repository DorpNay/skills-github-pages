# aLandi — NOW

**Repository:** DorpNay/skills-github-pages · **Branch:** main
**Previous exact base SHA:** `6ec8f3c0d47dc70847e2f8e80b8e7a42fc05af4a`
**Current work:** Provider Hub marker-scope fix + pre-module Direct Chat shell + one-screen mobile welcome with compact New Chat action + settings/function-panel hierarchy + decorative hover-glow removal. Workspace has no separate iCodingi shortcut; the three-mode toolbar stays.
**PR #218:** merged to main as `d63a26dc87a8117fd4722933cf31b0d058d93df4`.
**Status:** Stage 1 implementation continues; final exact-SHA browser acceptance, current server pack and owner/device gates remain. **E1.30 OPEN.**

## Landing Core implementation and source of truth
- Root route: `index.md`; active runtime: `assets/js/landing-app.js`; visual system: `assets/css/landing-app.css`. `assets/js/app.js` is not the root runtime.
- Direct Chat, Gateway streaming/stop/retry/history/drafts/recovery, projects, scoped memory/context, File Library, import/export, web search attribution and request-scoped Internet Off are implemented in the landing runtime. Internet Off gates browser/Gateway web/search/fetch tools, not network inference to a remote model.
- aServi and external model providers are mutually exclusive in UI and routing. Provider Hub exposes the six approved providers plus Custom, with Managed Gateway routes and tab-scoped BYOK; live provider credentials, token refresh and exhaustive model availability remain owner-credential dependent. Do not claim OmniRoute-style key rotation or a durable provider health state machine.
- Header preference controls are visually compact with separate touch targets. Project title ends before the clock; chat title can overlap the lower clock region; clock hands render over text with difference blending.
- Toolbar mode hint already overlays the toolbar whitespace; composer controls use consistent 44px touch targets; attachment opens a unified menu; menus are portaled/viewport-bounded; readability settings are compact.
- Latest implementation adds static HTML Direct Chat boot content before the module executes, lowers the modulepreload fetch priority, and constrains the mobile empty-chat hero to one viewport while retaining Direct Chat as the primary path.
- Function-panel card primitives exist for Agents/Research; major settings groups and nested disclosures now have distinct typography/height tiers.
- Provider Hub contained a real scope bug: Managed connection `marker` was declared inside a block and read outside it while rendering provider status. The latest fix lifts it to the loop scope so a verified model catalog can keep its connected status instead of falling through to the Gateway error handler.
- Offline Core is a separate Stage 2 product, not part of the Landing Core name or its release criteria. Full isolated coding agents also remain Stage 2.

## External source adaptations used
- **ADAPT:** Chrome Modern Web Guidance critical rendering path: HTML/CSS carries a useful above-the-fold chat shell before heavy app JS; module preload is not promoted above primary rendering resources.
- **ADAPT:** Chrome content-first guidance: compact mobile hero, hide secondary welcome cards below the fold, keep persistent UI compact, do not insert late content above the viewport.
- **ADAPT:** web.dev LCP/CLS guidance: critical content exists in server-rendered HTML, reserve a predictable surface and avoid JS-only LCP.
- **ADAPT:** Chrome popup menu / dialog / natural-interaction guidance: brief transform/opacity only, visible focus and clear active states, bounded surfaces and scrim; preserve existing portal/dialog lifecycle.
- **DEFER:** native popover, CSS anchor positioning, focusgroup and native dialog migration until a real Safari/iOS viewport and focus regression matrix is available.
- **REJECT:** replacing the Jekyll/vanilla root with a second React/Base44 frontend; it duplicates the runtime and does not improve first interaction.

## Existing evidence (older SHAs; do not transfer to current app SHA)
- Pages build, ARM64 Gateway/model smoke, Gateway test suites, Search Browser Regression and old Server Release Pack passed on earlier SHAs (recorded in prior ACCEPTANCE history). Re-run the required gates on the final exact SHA before carrying these statuses forward.
- Lighthouse lab snapshot on an earlier runtime: Performance 61, Accessibility 100, Best Practices 92, SEO 100; median lab LCP 6.46s, CLS 0.309, TBT 110ms. This is not field p75. Repeat after first-screen changes.

## Current verification / environment
- Exact-SHA quality run `51930390463` is the current full-Chromium release gate for base SHA `6ec8f3c`; Jekyll, published Pages contract, security, root boot, integrity and context jobs have passed; Chromium is still in progress at the last read. Do not claim it passed before its terminal result.
- Cloudflare account read-only inventory: 0 Pages projects, 0 Workers scripts, 0 Cloudflare Tunnels, and 0 zones. No Cloudflare host/tunnel was deployed or changed. The current architecture remains GitHub Pages + owner-hosted Gateway.
- Base44 workspace currently has 0 apps; no parallel Base44 copy was created.
- Agent Relay live roster / Codex spawn discovery returned upstream 500 errors twice; no agent was started.
- Google Cloud / owner-host SSH access is not exposed in the current tool connection. Host installation, credentials, live Gateway/model/search/worker smoke, clean-profile transfer, physical iOS/Safari, Files round-trip and microphone/speech remain owner/environment gates.
- DNS, production host, secrets, paid resources and billing were not modified.

**Next action:** verify the exact-SHA Chromium run; refresh Server Release Pack after this code commit; complete owner-host installation and live end-to-end Gateway/model/search/worker checks through an authorized host connection.
