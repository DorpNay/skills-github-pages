# aLandi — NOW / live checkpoint

**Last reconciled:** 2026-12-19  
**Repository:** `DorpNay/skills-github-pages`  
**Branch:** `main`  
**Latest UI integration SHA:** `97ebc7887f5541c0145c13797336e917a1cb68ba`  
**Latest research/docs SHA:** `236e20063f1352c526a2f309bbe1edd4ed764855`

## Mission

RADICAL LANDING DELIVERY remains active. Stage 1 Landing Core is the only dominant priority. `docs/ALANDI_MASTER_PLAN_RU.md` is the sole active acceptance register. Stage 2 work must not delay Landing.

## Current integrated UI batch

**IMPLEMENTED on main at UI integration SHA `97ebc7887f5541c0145c13797336e917a1cb68ba`:**
- Workspace remains after Projects/Chats; expanded Workspace content is bounded by its own scroll area.
- Project and chat navigation retain higher visual/order priority than Workspace.
- Global memory controls are outside the general sidebar and live in aLandi Settings; project-specific memory remains in Project Settings.
- Header project title expands with pointer or keyboard, exposes `aria-expanded`, and closes on outside interaction or Escape.
- Main toolbar uses a three-column layout: Fast, Thorough and Web on the first control row; model picker and Functions on the next row. Request behavior is unchanged.
- Earlier integrated fixes remain: Functions submenu Back navigation, collapsed welcome quick actions, and chat scroll-anchor preservation across visual viewport resize.

## Exact-SHA workflow evidence

For UI integration SHA `97ebc7887f5541c0145c13797336e917a1cb68ba`:
- Pages build/deploy run [50404394838](https://github.com/DorpNay/skills-github-pages/actions/runs/50404394838): **CANCELLED** after a subsequent documentation-only push; no deployment of this final UI SHA is claimed.
- Server Release Pack run [50404394350](https://github.com/DorpNay/skills-github-pages/actions/runs/50404394350): **IN PROGRESS** at last read.
- Independent Quality Sentinels run [50404394241](https://github.com/DorpNay/skills-github-pages/actions/runs/50404394241): **PENDING** at last read; no pass inferred.
- Graphify run [50404394353](https://github.com/DorpNay/skills-github-pages/actions/runs/50404394353): **SUCCESS**.

**NOT VERIFIED:** new Playwright scenarios for toolbar geometry, project-title disclosure and Workspace containment; full Chromium/quality suite; live owner Gateway completion/search; full memory/file ZIP round-trip; real iOS Safari and voice acceptance.

## Provider architecture boundary

The six-provider Hub is **NOT IMPLEMENTED**. Current third-party provider settings still use the legacy browser-side credential flow and manual catalog/test controls. The current public Gateway does not yet provide the managed provider-key vault/connection API required for the proposed managed routes. Do not replace this with visual-only cards or claim safe managed credentials. Implement the Gateway credential boundary and provider contract before presenting the new Hub as operational.

## Latest research/docs commit evidence

For docs/research SHA `236e20063f1352c526a2f309bbe1edd4ed764855`:
- Lite Gateway Tests [50408689133](https://github.com/DorpNay/skills-github-pages/actions/runs/50408689133): **IN PROGRESS** at last read.
- Server Release Pack [50408689238](https://github.com/DorpNay/skills-github-pages/actions/runs/50408689238): **IN PROGRESS** at last read.
- Pages [50408687534](https://github.com/DorpNay/skills-github-pages/actions/runs/50408687534): **QUEUED** at last read.

## Unified design direction

- Added `docs/ALANDI_DESIGN_SYSTEM_RU.md`: aLandi retains Tiffany identity and chat-first hierarchy; Impeccable + Anthropic frontend-design are the primary design-method references; Taste/Hallmark are inspiration; Stop-Slop is an editorial checklist; OpenUI is prototype-only; Magnitude remains Stage 2.
- Breeze TTS 2 is research-only for self-hosted weights: its code is Apache-2.0 but model weights and self-hosted outputs are non-commercial. No TTS model or upstream installer was added.
- ORCA and Strata remain ambiguous; no guessed project was adopted.
- Root repository LICENSE remains MIT; no relicensing performed.

## Current order

1. Complete exact-SHA quality/E2E verification for the UI integration.
2. Implement provider managed/BYOK routing only with a real server-side credential boundary and explicit provider isolation.
3. Continue remaining Stage 1 chat, search, memory, files, voice and owner Gateway acceptance.

## Release safety

- No API keys in Pages bundle, Git, browser localStorage or exports.
- No secrets, owner host install, DNS, paid resources or production deployment performed.
- Full coding sandbox and advanced multi-agent remain Stage 2.
- Never mark DONE/VERIFIED without exact-SHA evidence; a green Pages build or release-pack build alone is not Stage 1 completion.
