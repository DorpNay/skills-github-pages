# aLandi — NOW / live checkpoint

## Repository
- Repository: DorpNay/skills-github-pages, branch main.
- Current live HEAD before this checkpoint: e935f87a46939577cdb06a946c2f5b2373c03414.
- Latest UI implementation commits: 714b9a1c (compact shell/navigation), d89ed46f (RU/EN labels and header regression contract).
- Open PRs: 0. Open Issues: #111, #197, #198.
- Canonical records: AGENTS.md; docs/ALANDI_MASTER_PLAN_RU.md; INTEL.md; docs/ENGINEERING_PLAYBOOK.md.

## Current owner-directed UI slice
- aNoteBooki duplicate sidebar entry removed; Notebook remains available through the shared mode selector.
- Composer attachment control is a single paperclip entry point for the existing media/file picker.
- Per-request context popover is shorter; last-request provenance/details are collapsed by default.
- AgentRun observer remains outside the header and opens as a compact translucent adaptive popover; no new runtime capability is implied.
- Header title no longer uses ellipsis; full title is horizontally scrollable in its lane. Clock position remains flex-bounded; responsive geometry still requires browser verification.
- Project Settings, composer controls, function panels and message actions use a denser visual scale; coarse-pointer hit areas remain enlarged.
- Old parallel two-answer UI remains hidden. P2.22 sequential user-conducted model dialogue is SPECIFIED, not implemented.
- Prompt-path inspection: fast Direct + Auto skill preset adds no task skill; global memory is opt-in, query-relevance filtered and project-scope gated; personal memory is query-relevance filtered and only included on the private aLandi route; extra project contexts require explicit per-request selection; chat history is bounded by selected-model context metadata. Project-memory facts still need stronger relevance/size caps before prompt efficiency is complete.

## Verification — UI code HEAD d89ed46f
- Pages build/deploy #48260268885: SUCCESS (automatic push publication).
- Independent Quality Sentinels #48260269414: PENDING at last observation; no Chromium pass claimed.
- Server Release Pack #48260269133 and Graphify #48260269147: RUNNING at last observation.
- PR-triggered runs for the UI SHA: none; open PRs: 0.
- No published-site browser, native iOS/Android, screen-reader or real-device verification claimed.

## Acceptance status
- P0.34.4, P0.35.5 and P0.35.7: PARTIAL IMPLEMENTED; exact-head browser/accessibility matrix remains open.
- P2.22: SPECIFIED; sequential dialogue runtime, transcript and conductor controls remain unimplemented.
- No P0–P8 phase is declared complete. Remaining acceptance stays in the Master Plan.

## Next
1. Add relevance/size limits for active-project memory and explicitly selected project context, with request-level regression coverage; then verify the UI and prompt changes on exact HEAD.
