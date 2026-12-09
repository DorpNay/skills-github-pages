# aLandi — NOW / live checkpoint

## Repository
- Repository: DorpNay/skills-github-pages; branch main.
- Live main HEAD at checkpoint authoring (before this documentation-only update): 9f13567c03c8a48664e64a405ec813cde9b8e651.
- Functional slices on main: P2.22 dialogue code 32483d538c168ce33a62d284337414c4a30f78a5; P1.5 workspace/provider/store/UI db729228baef121ceb3bd180ae0d1c2b56d44874; P5.7 offline-cache regression + INTEL dd757e9e1fa01b2b2208c2d701666d41c91368b3; P0 compact shell/header keyboard 1680ae8caf862ab59ae9628369765ba9232232c2.
- Latest regression SHA: 9f13567c03c8a48664e64a405ec813cde9b8e651.
- Open PRs: 0. PRs #201/#202/#203 closed as superseded after useful code/tests/research were ported to main. No branches deleted.
- Open Issues: #111, #197, #198.
- Canonical records: AGENTS.md; docs/ALANDI_MASTER_PLAN_RU.md; INTEL.md; docs/ENGINEERING_PLAYBOOK.md.

## P0 — compact ergonomic shell; IMPLEMENTED, browser/device acceptance pending
- Header: project title first, fixed clock next; chat title begins at the same x-coordinate and crosses the transparent clock face using difference blending; digital digits/hands remain above. Full title is keyboard-scrollable with ArrowLeft/ArrowRight/Home/End.
- Global compact scale now covers header/clock, message actions, composer, menus, model toolbar, settings, dialogs and AgentRun dock; coarse-pointer hit regions remain enlarged.
- Sidebar Projects/Chats uses content sizing; expanded Chats receives remaining height. Settings prioritizes layout and system prompt; advanced sections stay collapsed.
- Long explanations use short RU/EN disclosures, initially collapsed. Unified attachment entry retains separate media and arbitrary-file picker paths because native picker behavior differs.
- Browser checks cover header overlay, responsive geometry, touch affordances, sidebar allocation, settings/disclosures, modes and voice popover; exact-head Quality Sentinels remains pending.

## P2.22 — sequential two-model conductor dialogue IMPLEMENTED; runtime/browser verification pending
- Main path: model A streams first, pauses, and owner can continue or provide direction; model B receives bounded attributed transcript only after fresh request-scoped consent. Same provider; text/history only; private/project/shared memory, attachments, AgentRun, search/research and tool scope fail closed; no fallback.
- RU/EN Continue/Critique/Rebuttal/Refine/Synthesis controls, persisted attribution, single-column transcript, cancellation, partial-output retention, retry fingerprint and reload continuity reuse existing Direct Chat runtime and cross-tab lock.
- Tests: sequential order/direction, no-send when shared memory is enabled, false-positive scope terms, retry after reload, and model-B partial-stream cancellation/AbortSignal/reload preservation.
- Code SHA 32483d538c168ce33a62d284337414c4a30f78a5; latest P2 regression SHA 7f1f7c4e39b922a59bf6f184ff0c71a437c3bd0b; consolidated regression HEAD 9f13567c03c8a48664e64a405ec813cde9b8e651.

## P1.5 — browser-local Coding Workspace file operations IMPLEMENTED; exact-head browser verification pending
- Searchable hierarchical tree; staged create/rename/delete; exact diff review; explicit approval; recovery snapshot, rollback, deleted/created-file restore and stale-source/hash checks.
- Protected secret/system/VCS/dependency paths excluded; directory deletion and host shell/command execution not exposed. No network/provider transfer.
- Code/tests commit db729228baef121ceb3bd180ae0d1c2b56d44874. Remaining: IDE/completion, Git branches/worktrees, task chat/agent tools, build/test/debug execution, isolated runner, cross-browser permission re-grant and run/approval lifecycle.

## P5.7 — offline shell continuity PARTIAL; full Offline Core remains open
- Added worker-upgrade regression: current+previous cache retention and old-shell asset served after network disabled.
- Workbox 7.4.1 DEFERRED due open upstream issue #3599 (glob/minimatch/deepmerge advisories); Cloudflare Workers migration DEFERRED as a hosting/control-plane change. No dependency installed, no Pages workflow/settings/DNS/Cloudflare deployment changed.
- Regression/research commit dd757e9e1fa01b2b2208c2d701666d41c91368b3. Still open: eviction/quota, backup/restore, dependency closure, network-denied tasks, atomic offline transition and stale-client rollback.

## Checks and blockers
- Quality Sentinels #48308464092: PENDING on exact regression SHA 9f13567c03c8a48664e64a405ec813cde9b8e651.
- Graphify #48308464036: SUCCESS on the same exact SHA.
- Server Release Pack #48308242116: PENDING on preceding functional/documentation SHA 1e546918b08a95f9374c7dcebaf506dff28a4f31; not an exact-HEAD pass.
- No exact-head Chromium/published-site, owner-server/provider, iOS/iPadOS or native-device acceptance claimed.
- Owner/environment gates remain: branch ruleset configuration, VPS credentials/hardware, real device audio, production deployment/Pages settings/DNS/secrets/permissions and paid resources.

## Next
1. Continue main-first with remaining P0 acceptance and P1.6 coding tools/curated knowledge; then proceed through P2–P8 without creating new PRs.
