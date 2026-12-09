# aLandi — NOW / live checkpoint

## Repository
- Repository: DorpNay/skills-github-pages, branch main.
- Current live HEAD before this checkpoint: 758f72df7ad8c7835b3a8226115e56544b843ee5.
- Open PRs: 0. Open Issues: #111, #197, #198.
- Canonical records: AGENTS.md; docs/ALANDI_MASTER_PLAN_RU.md; INTEL.md; docs/ENGINEERING_PLAYBOOK.md.

## P0 owner-directed compact UI — IMPLEMENTED; exact-head browser acceptance pending
- Functional UI commit: a4595aba1060d41460e9325f437ac9b0ffd19c3f.
- AgentRun observer moved to a compact translucent floating popover at the lower-left edge, outside the header, opening upward.
- Header visual controls are 30px; message action icons are 24px with expanded pointer hit regions. Existing header hierarchy and keyboard-focusable chat title remain.
- Project Settings order: Profile → Project Memory → Sources → Data → Chat/Project Context. Context remains collapsed.
- Project Settings, mode toolbar and composer controls compacted; mobile touch targets remain usable.
- Regression tests cover dock position, settings order/collapse, compact action geometry, header overflow and keyboard title access.
- Superseded PR #200 closed after verifying its useful changes were represented on main. No branch deleted.

## P2.22 — SPECIFIED; implementation OPEN
- Added a test-first Playwright acceptance for sequential model dialogue, conductor input, per-turn transcript context, same-provider route and responsive transcript on 2026-12-09 (commit 758f72df7ad8c7835b3a8226115e56544b843ee5).
- Existing comparison implementation still uses parallel Promise.all and is not an acceptable dialogue implementation. Do not expose it as a completed feature.
- Required next slice: sequential turns, one speaker at a time, conductor Continue/Critique/Refine/Synthesis controls, transcript continuity, request-scoped second-model consent, pause/stop/retry, bounded turns and exact route attribution.
- No claim of P2.22 implementation or verification.

## Verification
- Pages build/deployment: SUCCESS on 758f72df7ad8c7835b3a8226115e56544b843ee5 (run 48263304775).
- Graphify Code-Only Architecture Pilot: SUCCESS on 758f72df7ad8c7835b3a8226115e56544b843ee5 (run 48263305191).
- Independent Quality Sentinels: PENDING on 758f72df7ad8c7835b3a8226115e56544b843ee5 (run 48263305279). Earlier UI Quality run 48262037097 targets a4595aba... and is not exact-head evidence.
- Server Release Pack: SUCCESS on functional UI SHA a4595aba1060d41460e9325f437ac9b0ffd19c3f (run 48262037036).
- Open PRs: 0. Push and PR workflows are distinct; no PR checks are currently required.

## Acceptance
- P0.1/P0.4/P0.5: IMPLEMENTED; exact-head Chromium/browser, accessibility and full responsive verification pending.
- P2.22: SPECIFIED; test added, implementation and verification open.
- No P0–P8 phase is declared complete. Remaining acceptance is tracked only in docs/ALANDI_MASTER_PLAN_RU.md.

## Next
1. Implement the P2.22 sequential conductor-led dialogue in the existing Direct Chat route; replace the parallel comparison path without introducing a second chat runtime.
