# aLandi — NOW / live checkpoint

## Repository and authority
- Live repository: DorpNay/skills-github-pages, branch main.
- Current main: `f914877ca6e6db19c2eb251cdd3ab78e1073e391`.
- Latest UI implementation/test SHA: `f914877ca6e6db19c2eb251cdd3ab78e1073e391` (commits `8848c545`, `f914877c`).
- Canonical authority: root AGENTS.md; sole P0–P8 registry docs/ALANDI_MASTER_PLAN_RU.md; upstream provenance INTEL.md.
- Open PRs: 0. Open Issues: #111, #197, #198.
- Owner gates unchanged: production host/VPS/SSH, DNS/Tunnel/Access, firewall, secrets/permissions, billing, primary-model download, manual deployment and Pages workflow/settings.

## Current UI slice — IMPLEMENTED, exact-head browser verification pending
- Header: AgentRun observer moved out of the header into a translucent fixed icon dock below it; header retains project/chat title, anchored clock, brand, theme, locale and settings.
- Density: smaller header/control visuals; message action buttons are compact icon-only controls with accessible names and tooltips. Touch hit-area expansion is retained for coarse pointers.
- Project Settings: chat/project context moved below profile and collapsed by default; settings groups and controls tightened without changing state handlers or data contracts.
- Legacy two-independent-answer control hidden. Owner's clarified P2.22 is now a sequential, user-conducted two-model dialogue with interjection/direction/pause/stop/critique/rebuttal/synthesis; no implementation claim yet.
- Regression tests added/updated in tests/e2e/landing.spec.mjs for header placement, preference count, context order/default collapse, compact message action geometry and hidden legacy comparison control.

## Exact-head checks
- Quality Sentinels #48257898077: pending at last observation.
- Graphify #48257898105: in progress.
- Server Release Pack #48257898014: in progress.
- Push-triggered runs are associated with exact SHA above; PR-triggered run list was empty. Pages dynamic deployment result not yet observed. No browser pass claimed.

## Acceptance status
- P0.1/P0.4/P0.5: this visual slice IMPLEMENTED; responsive Chromium, published-site, keyboard/screen-reader and native-device verification remain open.
- P2.18: message-action and shared-shell visual changes IMPLEMENTED; full RU/EN responsive/accessibility matrix remains open.
- P2.22: SPECIFIED as owner-directed sequential model dialogue; BLOCKED for implementation pending orchestration and transcript UI work. Legacy parallel comparison is hidden to avoid presenting it as the intended feature.
- All other P0–P8 open items remain as recorded in the Master Plan; no phase is declared complete.

## Next
1. Complete the exact-head Quality Sentinels Chromium run, fix any first causal failure, then implement P2.22 sequential dialogue orchestration and conductor controls.
