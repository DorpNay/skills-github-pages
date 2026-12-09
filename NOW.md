# aLandi — NOW / live checkpoint

## Repository and authority
- Live repository: DorpNay/skills-github-pages, branch main.
- Current main before this documentation checkpoint: 98c0908e0a80cb3d643ef6e0aef836d93817b0b3.
- Latest UI code/test SHA: 98c0908e0a80cb3d643ef6e0aef836d93817b0b3; implementation commits: 8848c545, f914877c, 508ffcd4, 98c0908e.
- Canonical authority: root AGENTS.md; sole P0–P8 registry docs/ALANDI_MASTER_PLAN_RU.md; upstream provenance INTEL.md.
- Open PRs: 0. Open Issues: #111, #197, #198.
- Owner gates unchanged: production host/VPS/SSH, DNS/Tunnel/Access, firewall, secrets/permissions, billing, primary-model download, manual deployment and Pages workflow/settings.

## Current UI slice — IMPLEMENTED, exact-head browser verification pending
- Header: AgentRun observer moved out of the header into a translucent fixed icon dock below it; header retains project/chat title, anchored clock, brand, theme, locale and settings.
- Density: smaller header/control visuals; message action buttons are compact icon-only controls with accessible names and tooltips. Coarse-pointer hit-area expansion is retained.
- Project Settings: chat/project context moved below profile and collapsed by default; group spacing and control presentation tightened without changing state bindings or data contracts.
- Legacy two-independent-answer control hidden, and old chat.twoModelMode no longer routes sends into parallel dual-response execution. P2.22 is specified as a sequential, user-conducted model dialogue; this new orchestration is not implemented yet.
- Regression coverage updated in tests/e2e/landing.spec.mjs for header placement, preference count, context order/default collapse, compact message-action geometry and hidden legacy comparison control.

## Exact-head checks for UI code SHA
- Pages build/deploy #48258318306: SUCCESS (existing push-triggered workflow; automatic publication).
- Graphify #48258320007: SUCCESS.
- Server Release Pack #48258320063: SUCCESS.
- Quality Sentinels #48258320040: PENDING at last observation; no Chromium pass claimed.
- PR-triggered workflow list for this SHA: empty. Open PRs remain 0.

## Acceptance status
- P0.1/P0.4/P0.5 and P2.18: this visual slice IMPLEMENTED; responsive Chromium, published-site independent browser, keyboard/screen-reader and native-device verification remain open.
- P2.22: SPECIFIED as owner-directed sequential model dialogue with user steering/interjection, pause/stop, critique/rebuttal/synthesis and explicit route/privacy boundaries. Legacy parallel comparison is hidden. Implementation remains open.
- All other P0–P8 open items remain as recorded in the Master Plan; no phase is declared complete.

## Next
1. Resolve Quality Sentinels on exact UI SHA and implement the P2.22 sequential dialogue runtime/transcript and conductor controls.
