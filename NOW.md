# aLandi — NOW / live checkpoint

## Repository
- Repository: DorpNay/skills-github-pages, branch main.
- Current live HEAD before this checkpoint: ee143177a527ba898ca59100f10a7d6c72841c60.
- Latest UI commit: ee143177 (Research/Agent panel IA and layout regression).
- Related UI commits: 714b9a1c, d89ed46f, 2e2656c4.
- Prompt memory cap: 51bd2b1d (8 facts, 220 chars/fact, 1,800 fact chars).
- Open PRs: 0. Open Issues: #111, #197, #198.
- Canonical records: AGENTS.md; docs/ALANDI_MASTER_PLAN_RU.md; INTEL.md; docs/ENGINEERING_PLAYBOOK.md.

## Implemented UI slices — browser verification pending
- aNoteBooki duplicate sidebar entry removed; Notebook remains available through the shared mode selector.
- One paperclip entry point opens the existing media/file picker.
- Request-context popover is concise; last-request provenance/details are collapsed by default.
- AgentRun observer is outside the header in a translucent adaptive popover; no new runtime capability is implied.
- Header title no longer uses ellipsis; full title is horizontally scrollable in its flex-bounded lane. Fixed-clock geometry and responsive matrix remain unverified.
- Project Settings, composer controls, function panels and message actions use a denser visual scale; coarse-pointer hit areas remain enlarged.
- Research panel shows the actual sequential evidence workflow as four stages and a separate planned-method catalogue.
- Agents panel separates actual AgentRun status/controls, saved role blueprint and planned topologies. Host runtime remains feature-gated; no independent agent capability is claimed.
- Legacy parallel two-answer UI remains hidden. P2.22 sequential user-conducted two-model dialogue is SPECIFIED, not implemented.

## Prompt/context review
- Fast Direct + Auto skill preset adds no task skill.
- Global memory is opt-in, query-relevance filtered and project-scope gated.
- Personal memory is query-relevance filtered and only included on the private aLandi route.
- Additional project contexts require explicit per-request selection.
- Active project memory is opt-in and capped at 8 facts × 220 characters, 1,800 fact characters total.
- Chat history is bounded against selected-model context metadata. Full P2.15 token-budget/relevance/source-freshness/prompt-injection acceptance remains open.

## Verification — code/test SHA ee143177
- Pages build/deploy #48261308736: IN_PROGRESS at last observation.
- Independent Quality Sentinels #48261310240: PENDING; no Chromium pass claimed.
- Server Release Pack #48261310076: PENDING.
- Graphify #48261310159: PENDING.
- PR-triggered runs for this SHA: none; open PRs: 0.
- No published-site browser, native device, screen-reader or owner-host verification claimed.

## Acceptance status
- P0.34.4, P0.34.14, P0.35.5, P0.35.7: PARTIAL IMPLEMENTED; exact browser/accessibility matrix remains open.
- P2.15: active project-memory bound IMPLEMENTED; exact-head regression pending; broader context engineering remains open.
- P2.18: visual interaction slice IMPLEMENTED; browser verification pending.
- P2.22: SPECIFIED; sequential dialogue runtime, transcript and conductor controls remain unimplemented.
- No P0–P8 phase is declared complete. Other open items remain in the Master Plan.

## Next
1. Resolve exact-head Quality/Chromium on the current UI SHA, fix any regressions, then implement P2.22 conductor-driven sequential dialogue.
