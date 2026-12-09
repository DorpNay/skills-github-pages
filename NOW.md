# aLandi — NOW / live checkpoint

## Repository
- Repository: DorpNay/skills-github-pages, branch main.
- Current live HEAD before this checkpoint: 7351b24118d3caf5b158c29ceffb163885fccd94.
- Open PRs: 0. Open Issues: #111, #197, #198.
- Canonical records: AGENTS.md; docs/ALANDI_MASTER_PLAN_RU.md; INTEL.md; docs/ENGINEERING_PLAYBOOK.md.

## Owner-directed UI correction — IMPLEMENTED, exact-head browser pending
- AgentRun observer is a small translucent floating popover at the lower-left edge, outside the header, opening upward.
- Established header hierarchy remains intact: project/chat title lane, anchored clock, brand, theme, locale and settings.
- Header controls reduced to 30px visual boxes; message actions reduced to 24px icon-only controls with expanded pointer hit regions.
- Project Settings order: Profile → Project Memory → Sources → Data → Chat/Project Context. Context is collapsed and no longer near the top.
- Project Settings headings, spacing, disclosure rows, inputs and actions compacted; existing IDs, data bindings and handlers preserved.
- Legacy parallel two-answer toolbar remains hidden. P2.22 sequential user-conducted model dialogue remains SPECIFIED, not implemented.
- Regression tests cover floating dock placement, settings order/collapse, compact controls and accessible message actions.

## Verification
- Exact-head Quality Sentinels/Chromium and Pages push workflow must complete before browser/publication claims.
- Earlier SHA results are not evidence for this UI commit.
- Open PRs: 0; PR-triggered workflows must be checked separately from push-triggered runs.

## Acceptance
- P0.1/P0.4/P0.5: visual implementation present; exact-head responsive Chromium, keyboard/focus, accessibility and published-site checks pending.
- P2.22: SPECIFIED; sequential transcript/runtime, per-turn route attribution, conductor controls, consent, pause/stop/retry and bounded rounds remain open.
- No P0–P8 phase is declared complete. Other unfinished acceptance remains in docs/ALANDI_MASTER_PLAN_RU.md.

## Next
1. Implement the real P2.22 sequential model-dialogue runtime against existing provider/server contracts; do not revive parallel dual-response execution.
