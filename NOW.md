# aLandi — NOW / live checkpoint

## Repository
- Repository: DorpNay/skills-github-pages, branch main.
- Current live HEAD before this checkpoint: 95d894b0c3658b4f27d484124580936b01983a70.
- Latest UI commits: 714b9a1c (compact shell/navigation), d89ed46f (RU/EN UI regression), e4e13fc9 (acceptance/checkpoint update).
- Latest prompt-scope commits: 56ce8e9f and 51bd2b1d (opted-in project-memory size bound + regression).
- Open PRs: 0. Open Issues: #111, #197, #198.
- Canonical records: AGENTS.md; docs/ALANDI_MASTER_PLAN_RU.md; INTEL.md; docs/ENGINEERING_PLAYBOOK.md.

## Implemented UI slice — exact browser verification pending
- aNoteBooki duplicate sidebar entry removed; Notebook remains in the shared mode selector.
- Composer has one paperclip entry point for the existing media/file picker.
- Request-context popover is shorter; last-request provenance/details are collapsed by default.
- AgentRun observer is outside the header in a compact translucent adaptive popover; this is a status observer, not a new runtime capability.
- Header title has no ellipsis and remains reachable by horizontal scrolling; flex layout bounds the title lane so long names should not move the clock. Full geometry/accessibility matrix is pending.
- Project Settings, composer, function panels and message actions have a denser visual scale; coarse-pointer hit areas remain enlarged.
- Legacy parallel two-answer UI remains hidden. P2.22 sequential user-conducted two-model dialogue is SPECIFIED, not implemented.

## Prompt/context review
- Fast Direct + Auto skill preset adds no task skill.
- Global memory is opt-in, query-relevance filtered and project-scope gated.
- Personal memory is query-relevance filtered and only included on the private aLandi route.
- Additional project contexts require explicit per-request selection.
- Active project memory remains opt-in and is now capped at 8 facts × 220 characters, with 1,800 fact characters maximum.
- Chat history is bounded against selected-model context metadata. Full P2.15 context-budget/relevance/injection acceptance remains open.

## Verification — exact code/test HEAD 51bd2b1d
- Pages build/deploy #48260793177: QUEUED at last observation.
- Independent Quality Sentinels #48260792956: PENDING; no Chromium pass claimed.
- Server Release Pack #48260793072: PENDING.
- Graphify #48260793330: RUNNING.
- PR-triggered workflow list for this SHA: empty; open PRs: 0.
- No published-site browser, native device, screen-reader or owner-host verification claimed.

## Acceptance status
- P0.34.4, P0.35.5, P0.35.7: PARTIAL IMPLEMENTED; exact browser/accessibility matrix remains open.
- P2.15: active project-memory cap IMPLEMENTED; exact-head regression pending; broader context engineering remains open.
- P2.22: SPECIFIED; sequential dialogue runtime, transcript and conductor controls remain unimplemented.
- No P0–P8 phase is declared complete. Other open items remain in the Master Plan.

## Next
1. Resolve exact-head Quality/Chromium on 51bd2b1d and correct any regressions; then implement the P2.22 conductor-driven sequential dialogue.
