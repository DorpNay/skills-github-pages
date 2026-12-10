# aLandi — NOW / live checkpoint

## Repository
- Repository: DorpNay/skills-github-pages; branch main.
- Live main HEAD at checkpoint refresh: 2c72987a7cf51f7fa1f147196d69ff9daffa4303 (this checkpoint update will be its direct documentation child). Last functional UI/test commit: ef41fef61b983cc9034683e8ae478b95c94ef0d2.
- Open PRs: 0. PRs #201/#202/#203 were closed as superseded after useful implementation, tests and research were ported to main. No branches were deleted.
- Open Issues: #111, #197, #198.
- Canonical records: AGENTS.md; docs/ALANDI_MASTER_PLAN_RU.md; INTEL.md; docs/ENGINEERING_PLAYBOOK.md.

## P0 — compact ergonomic shell; IMPLEMENTED, exact browser/device acceptance pending
- Header composition: project title first, fixed clock next; chat title shares the project title's left edge and crosses the transparent clock face with difference blending; digits/hands remain above. Full title supports ArrowLeft/ArrowRight/Home/End.
- Compact visual scale covers header/clock, message actions, composer, menus, model toolbar, settings, dialogs and AgentRun dock; coarse-pointer hit regions remain enlarged and editable text stays readable. 2026-12-10: attachment, request-context, voice and toolbar submenu options use the shared compact scale; the strengthened regression now measures rendered option geometry and requires a ≥44px pseudo-element hit region (test commit `ef41fef61b983cc9034683e8ae478b95c94ef0d2`).
- Projects/Chats sidebar allocation, settings IA, collapsed RU/EN long explanations and unified attachment entry are implemented.
- P0.35.11 AgentRun status is PARTIAL: typed server states, durable event-sequence replay/dedup, reconnect observation, cancellation/error states, truthful task-count progress and explicit idle/no-event state.
- Exact browser/device, RU/EN, responsive and accessibility acceptance remains open.

## P1.5 — browser-local Coding Workspace IMPLEMENTED; exact-head browser verification pending
- Searchable tree; staged create/rename/delete; diff review; explicit approval; local recovery/rollback/restore; stale-source/hash checks; protected secret/system/VCS/dependency paths excluded. No directory deletion or host shell.
- Ace 1.45.2 vendored locally (BSD-3-Clause), 15 syntax modes and local basic completion; workers disabled, same-origin modules, no CDN/LSP/code execution. Textarea fallback retained.
- File operations SHA db729228baef121ceb3bd180ae0d1c2b56d44874; Ace code/test SHA 7b4a666643e4aa9e9891793c189e0ff7e191cd5b.
- Still open: advanced LSP/diagnostics, project-wide symbols, Git branches/worktrees, task chat/agent tools, build/test/debug execution, isolated runner, cross-browser permission re-grant and run/approval lifecycle.

## P1.6 — starter catalog and capability registry IMPLEMENTED; external registries/execution open
- Versioned dependency-free Static Web, Python stdlib and Go stdlib starters stage in memory and require diff review, recovery consent and final approval before writes.
- Collapsed bilingual capability registry exposes 11 entries with source/version/license/verdict; Ace=ADAPT, Workbox and Cloudflare migration=DEFER, execution/Git/LSP/external connectors=UNAVAILABLE.
- Registry code/test SHA 9e894642fcd78716faaf6eb9b8469a0f3f90362f.
- Next: pinned reference-repository catalog and evaluated Skill/model/connector registry; no imported code auto-execution.

## P2.22 — sequential two-model conductor dialogue IMPLEMENTED; runtime/browser verification pending
- Model A streams first; owner continues or directs model B. Same provider and fresh request-scoped consent; bounded attributed text/history only. Project/shared memory, attachments, AgentRun, search/research, tools and provider fallback fail closed.
- RU/EN direction controls, transcript attribution, cancellation, partial-output retention, retry fingerprint and reload continuity. Exact regression SHA 7f1f7c4e39b922a59bf6f184ff0c71a437c3bd0b; browser/runtime/provider acceptance remains open.

## P5.7 — offline shell continuity PARTIAL
- Worker-upgrade regression covers previous/current cache retention and shell availability after network denial. Workbox 7.4.1 DEFERRED due upstream dependency advisories; Cloudflare migration DEFERRED as hosting/control-plane change. Neither installed or deployed.
- Regression/research SHA dd757e9e1fa01b2b2208c2d701666d41c91368b3. Full Offline Core remains open.

## Checks and blockers
- On prior exact HEAD 9e894642fcd78716faaf6eb9b8469a0f3f90362f, Quality Sentinels #48311616944 failed only the root app smoke: 27 passed, 1 failed. Failure was test sequencing: mobile drawer intentionally covered the header mode selector. Regression now closes the drawer before reusing the header control.
- Earlier fix commit/test SHA: `b7c3d32b669916b49049b6e579ee171e06edc3ea`. Compact-menu implementation SHA: `944c060d4ccbd54661f5381c8630b54289145e4c`. Latest regression test SHA: `ef41fef61b983cc9034683e8ae478b95c94ef0d2`; Pages build/deploy succeeded on that exact SHA (workflow #48519156535). Quality Sentinels #48519158946 is queued; Graphify #48519158788 is in progress. Commit status is pending until remaining checks finish. No workflow settings were changed and no manual deployment was performed.
- No exact-head browser result yet. No published-site, owner VPS/provider, iOS/iPadOS or native-device acceptance claimed.
- Owner/environment gates: production settings/DNS/secrets/permissions, paid resources, VPS credentials/hardware and real-device audio.

## Next
1. Resolve Quality Sentinels #48519158946 for exact test SHA `ef41fef61b983cc9034683e8ae478b95c94ef0d2`; if green, continue P0.35 acceptance and the next unfinished P1/P2 vertical slice. P1–P8 remain substantially incomplete/partial as recorded in the canonical master plan.
