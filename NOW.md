# aLandi — NOW / live checkpoint

## Repository
- Repository: DorpNay/skills-github-pages, branch main.
- Main HEAD before this checkpoint refresh: 809bfccd7812123add382c7524f2a2464a77eb30.
- Functional code SHA: 890844299d4060d7dbe93fec774603e69ba8fab2.
- Regression-test SHA: 8940d7ff12a920414955b6d96695aed7739e5a82.
- Open PRs: #201 (P0 shell + P2.22 dialogue), #202 (P1.5 local workspace), #203 (P5.7 offline-shell regression). Legacy candidates target the old 327cca207e28a8770712d52b725c1e8e47240af4 base; reconcile their unique changes against current main. Do not create additional PRs.
- Open Issues: #111, #197, #198.
- Canonical records: AGENTS.md; docs/ALANDI_MASTER_PLAN_RU.md; INTEL.md; docs/ENGINEERING_PLAYBOOK.md.

## P0 ergonomic shell — IMPLEMENTED; browser acceptance pending
- Header hierarchy: project title first, fixed clock next; chat title begins at the same x-coordinate and crosses the transparent clock face with difference blending; clock hands/digital digits remain above; redundant wordmark hidden.
- Compact visual controls cover navigation, menus, composer, message actions, settings and dialogs; mobile hit areas remain accessible.
- Project/Chat sidebar is content-sized; expanded Chats receives remaining height; collapsed sections reserve no blank space; selected states and keyboard focus remain visible.
- Settings opens on layout/features and system prompt. Offline Core, privacy, transfer, aServi, third-party providers and appearance/accessibility are collapsed; appearance is last.
- Long explanations use short RU/EN native disclosures, initially collapsed. Live status and safety-critical warnings remain visible.
- Voice popover scrim blocks background touch gestures; Escape/scrim dismissal restores focus. RU/EN tests cover external-provider reset when opening aServi.
- Focused Playwright regressions cover header geometry/layering, sidebar sizing, compact controls, disclosure localization, settings order/state and voice/provider transitions.

## Verification
- Quality Sentinels #48305238118: pending on exact code/test SHA 8940d7ff12a920414955b6d96695aed7739e5a82.
- Graphify #48305237928: SUCCESS on exact code/test SHA 8940d7ff12a920414955b6d96695aed7739e5a82.
- Pages #48305237178: build SUCCESS; deploy cancelled when the run was superseded. New Pages run on the documentation checkpoint is pending.
- Server Release Pack on current documentation checkpoint is queued.
- No exact-head Chromium pass; no P0–P8 phase is declared complete. No manual deployment or Pages workflow/settings change was performed.

## Other open implementation
- P2.22 sequential conductor-led two-model dialogue remains on PR #201 candidate, not accepted on main.
- P1.5 local Coding Workspace remains on PR #202 candidate.
- P5.7 offline-shell regression remains on PR #203 candidate.
- No PR was created during this continuation; changes were committed directly to main.

## Next
1. Resolve exact-head Quality/Chromium and Pages checks; fix only evidenced failures.
2. Continue remaining P0.35 acceptance, then proceed through the next unfinished P0–P8 implementation slice directly on main.
3. Reconcile PR #201–#203 without losing unique work; merge only after exact-head checks and repository protections pass.
