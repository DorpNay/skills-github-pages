# aLandi — NOW / live checkpoint

## Repository
- Repository: DorpNay/skills-github-pages; branch main.
- Live HEAD at checkpoint authoring (before this documentation-only commit): 1bec979e8114d1876c6589224f18e1db57847a85.
- Open PRs: 0. PRs #201/#202/#203 were closed as superseded after useful implementation, tests and research were ported to main. No branches were deleted.
- Open Issues: #111, #197, #198.
- Canonical records: AGENTS.md; docs/ALANDI_MASTER_PLAN_RU.md; INTEL.md; docs/ENGINEERING_PLAYBOOK.md.

## P0 — compact ergonomic shell; IMPLEMENTED, exact browser/device acceptance pending
- Header: project title first, fixed clock next; chat title starts at the same x-coordinate and crosses the transparent clock face with difference blending; digits/hands remain above. Full title supports ArrowLeft/ArrowRight/Home/End.
- Global compact scale covers header/clock, message actions, composer, menus, model toolbar, settings, dialogs and AgentRun dock; coarse-pointer hit regions remain enlarged.
- Sidebar Projects/Chats uses content sizing; expanded Chats receives remaining height. Settings prioritizes layout/system prompt; advanced sections start collapsed.
- Long explanations use compact RU/EN disclosures, initially collapsed. Unified attachment entry retains separate media and arbitrary-file picker paths because native picker semantics differ.
- P0.35.11 AgentRun status is PARTIAL IMPLEMENTED: typed server states, durable event-sequence replay/dedup, reconnect observation, cancellation/error states, truthful task-count progress and explicit idle/no-event state. No-event/idle regression added.
- Exact browser/device, RU/EN, responsive and accessibility acceptance remains open.

## P1.5 — browser-local Coding Workspace IMPLEMENTED; exact-head browser verification pending
- Searchable tree; staged create/rename/delete; diff review; explicit approval; local recovery/rollback/restore; stale-source/hash checks; protected secret/system/VCS/dependency paths excluded. No directory deletion or host shell.
- Ace 1.45.2 vendored locally (BSD-3-Clause) with 15 syntax modes and local basic completion; workers disabled, module paths same-origin, no CDN/LSP/code execution. Existing textarea is fallback.
- File operations SHA db729228baef121ceb3bd180ae0d1c2b56d44874; Ace editor code/test SHA 7b4a666643e4aa9e9891793c189e0ff7e191cd5b. Source commit c9ea63c0a0a436fbb477c918d6736644f77cab9 is recorded in INTEL.md.
- Still open: advanced LSP/diagnostics, project-wide symbols, Git branches/worktrees, task chat/agent tools, build/test/debug execution, isolated runner, cross-browser permission re-grant and run/approval lifecycle.

## P1.6 — first-party starter catalog IMPLEMENTED; external registries remain open
- Versioned dependency-free Static Web, Python stdlib and Go stdlib starters. Templates stage only in memory, validate collisions/protected paths/size, record metadata only, and require diff review, recovery consent and final approval before disk writes.
- Collapsed capability summary distinguishes available inspect/search/edit/review/recover/export from unavailable run/build/debug, Git, LSP and external connectors.
- Starter implementation SHA 6d9b10c9ee5f6d243fb8ee538297f7b5c015f98a; regression correction SHA 8a21109ba354357dc6c79f7371b5258320488bf3.
- Next P1.6 slice: pinned reference-repository catalog and evaluated tool/Skill/model/connector registry; no imported code auto-execution.

## P2.22 — sequential two-model conductor dialogue IMPLEMENTED; runtime/browser verification pending
- Model A streams first; user can continue or direct model B. Same provider and fresh request-scoped consent; bounded attributed text/history only. Project/shared memory, attachments, AgentRun, search/research, tools and provider fallback fail closed.
- RU/EN direction controls, transcript attribution, cancellation, partial-output retention, retry fingerprint and reload continuity. Tests cover sequence, scope/consent, retry and model-B abort/reload preservation.
- Code SHA 32483d538c168ce33a62d284337414c4a30f78a5; regression SHA 7f1f7c4e39b922a59bf6f184ff0c71a437c3bd0b.

## P5.7 — offline shell continuity PARTIAL
- Worker-upgrade regression covers previous/current cache retention and shell availability after network denial. Workbox 7.4.1 DEFERRED due open issue #3599 dependency advisories; Cloudflare migration DEFERRED as a hosting/control-plane change. Neither installed or deployed.
- Regression/research SHA dd757e9e1fa01b2b2208c2d701666d41c91368b3. Full Offline Core remains open.

## Checks and blockers
- Exact current HEAD at authoring: aLandi Server Release Pack #48311169208 IN_PROGRESS on 1bec979e8114d1876c6589224f18e1db57847a85.
- Latest confirmed Graphify success #48308464036 and Quality Sentinels pending #48308464092 are on earlier regression SHA 9f13567c03c8a48664e64a405ec813cde9b8e651; neither proves the current head.
- No exact-head Chromium/published-site, owner VPS/provider, iOS/iPadOS or native-device acceptance claimed.
- Owner/environment gates: production deployment/Pages settings/DNS/secrets/permissions, paid resources, VPS credentials/hardware and real-device audio.

## Next
1. Continue main-first with the pinned P1.6 reference-repository and capability registry; then proceed through remaining P0–P8 slices without creating new PRs.
