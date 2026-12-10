# aLandi — NOW / live checkpoint
- 2026-12-10 header stacking correction: removed the nested stacking contexts that prevented the chat title from crossing the clock while keeping digital digits, hands and center pin above it; the hands use difference blending so crossing glyphs invert. Commit `2c12c116f74c396d37e61beeaf02f228316ec9a5`. Visual browser confirmation remains unrun.
- Follow-up P3.4: each of the eight profiles now has a bounded bilingual purpose description in the strict v1 Gateway catalogue; the UI displays it inline in the role selector. Regression asserts required descriptions. Commits: `5b9133fb161596574b52acf6922d623546374612`, `ed03712f8ac7e3defb34d4722fd8a24aec3ffd72`, `1cdac8d1347d007f772a90ad34dd38a9e33eed21`, `8ba79b2b80fd331d54b64e936e2ec26364aa7ccf`, `0d2f8c3934b317bd26f53f34fabc0b4cb23284c4`, plan update `d7826da7a78e70dec1214ca7a4eca058fab8ad32`.
- 2026-12-10 P3.4 implementation: expanded the fixed AgentRun profile catalogue from four to eight prompt-only roles (general, coder, reviewer, researcher, analyst, test_engineer, security_auditor, source_curator). Worker prompts and bilingual labels are role-specific; all profiles explicitly expose zero tools/filesystem/network/independent-process capability. Python contract allowlist and regression fixtures updated. Commits: `1780a9911f4abefd01bb58d2fe70e6b3c2baf474`, `eeec73aa05eba49d82e9cca991ffeb8ba1aea804`, `e1b93e38554d2ae79f7d5458ac3b195246d0774e`, `5ecc3daa05135c60741eb6b9fe285e523bc6cdb5`, plan update `281f1cb847bf5b5ff4a36851ff0b97167e124352`. Tests were added but not run in this continuation; no VERIFIED claim.
- Repository: `DorpNay/skills-github-pages`, branch `main`.
- Live main HEAD at the start of the 2026-12-10 continuation: `fb9db6f839efbe0a09200b3708f30c02ca79c0f8`; current continuation commits are listed below.
- Last UI implementation/test SHA: `5ab561bfffc460c2269bc429c3d081566e8de4dc`; browser verification has not been run on it.
- Open PRs: 0. Open Issues: #111 (release gates), #197 (Offline Core/portability), #198 (Direct Chat 2.0).
- This session: compact header/control refinement, clock/title stacking correction, collapsed-by-default function-panel descriptions, RU/EN regression assertions; details are in the P0.35 section of `docs/ALANDI_MASTER_PLAN_RU.md`.
- Exact-head Actions at `4ccfd166f2e2e8105d01d612a1631e0e25caa9a9`: push workflow `aLandi Server Release Pack` #48523694537 SUCCESS; no PR-triggered runs; no combined status contexts. This is not evidence for later SHAs.
- No deployment, Pages workflow/settings change, DNS/host/secrets/permissions change, external private-data transfer or paid resource activation was performed.
- Status: latest UI refinements IMPLEMENTED; no new VERIFIED claim. P0–P8 remain partially implemented; do not describe the product as finalized.
- Next: continue direct-main implementation of the remaining accepted P0–P8 requirements, starting with the largest user-visible P2/P3/P5 gaps; keep one consolidated status in this file and the master plan.

## P0 — compact ergonomic shell; IMPLEMENTED, exact browser/device acceptance pending
- Header composition: project title first, fixed clock next; chat title shares the project title's left edge and crosses the transparent clock face with difference blending; digits/hands remain above. Full title supports ArrowLeft/ArrowRight/Home/End.
- Compact visual scale covers header/clock, message actions, composer, menus, model toolbar, settings, dialogs and AgentRun dock; coarse-pointer hit regions remain enlarged and editable text stays readable. 2026-12-10: attachment, request-context, voice and toolbar submenu options use the shared compact scale; regression measures rendered geometry and a ≥44px hit region (test SHA `ef41fef61b983cc9034683e8ae478b95c94ef0d2`). A separate Notebook/Coding pointer-event defect was fixed in `263d8a529cd1aacfcb905c696085e1ec64177542`, with E2E assertions in `f817d9a1df19c32aefa70bb5666fc5b4b589a676`.
- Projects/Chats sidebar allocation, settings IA, collapsed RU/EN long explanations and unified attachment entry are implemented.
- P0.35.11 AgentRun status is PARTIAL: typed server states, durable event-sequence replay/dedup, reconnect observation, cancellation/error states, truthful task-count progress and explicit idle/no-event state.
- Exact browser/device, RU/EN, responsive and accessibility acceptance remains open.
- 2026-12-10: P0.35.4 dual aLandi logo directions are now implemented as original SVG symbols in `assets/brand/alandi-logos.svg`; header exposes a persistent RU/EN accessible variant switch plus double-click/touch double-tap shortcuts. Implementation SHA `ef7c4cec05037c59c04177ecab3446900d0acfe6`; SVG blob SHA `3774afc60277fb699bad421580e5a4eae980712d`. Visual/device review remains open.
- 2026-12-10: P4.6 extended local extraction with bounded PPTX/ODP slide text (≤80 slides) and ODT paragraph/heading text using the existing standard-library ZIP/XML preflight; no new dependency or host activation. Gateway commits: `b0b2bca9d6d6802fb3b494ea5a18fd3264d05a4c` (PPTX), `8efe387e7274742456b09a6cc94634448109e447` (ODT), `14e3836ed80915ec688d83fe29e8b83858ab9188` (ODP); Project Sources picker/staging accepts all three at `438897d50749dd079797d98600a2d28fd6241516` and `f71cee586a8825f1af9d1cb7eaf5781064cf08fc`. Runtime extraction remains controlled by the default-off Gateway flag; no host activation or test run.
- 2026-12-10: Project Sources staging now edits destination base names, preserves original-name provenance, offers PDF conversion only when the Gateway capability is available, displays fidelity/unavailable reasons, and blocks unsupported legacy Office entries until converted. Frontend commits `6db38db04f000482a329b48d0bfe3f30036566ae`, `7ed38827442a8bb52edf35290a08e6b865bf697c`, `23208afde7224c82b40bfc7dd5d1b5a42cbea95b`. ODS parser now also reads typed number/string/date/time/boolean cell attributes (`35d931e621cff28b1bc5e03cd5a122cb581323b4`). ODS cell typed-value support and fail-closed Office import queue are implemented; runtime execution/target-host acceptance remains pending. No CI/test suite was run per owner instruction.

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
- Earlier fix commit/test SHA: `b7c3d32b669916b49049b6e579ee171e06edc3ea`. Compact-menu regression SHA: `ef41fef61b983cc9034683e8ae478b95c94ef0d2` (Pages build/deploy SUCCESS #48519156535; Graphify SUCCESS #48519158788; Quality #48519158946 was cancelled while queued behind the older full Chromium run). Shared-mode CSS fix SHA: `263d8a529cd1aacfcb905c696085e1ec64177542`; E2E test SHA: `f817d9a1df19c32aefa70bb5666fc5b4b589a676`. Latest exact-SHA Quality #48519588482 is queued behind run #48517150841; Pages and Graphify for `f817d9a` are in progress. No workflow settings were changed and no manual deployment was performed.
- No exact-head browser result yet. No published-site, owner VPS/provider, iOS/iPadOS or native-device acceptance claimed.
- Owner/environment gates: production settings/DNS/secrets/permissions, paid resources, VPS credentials/hardware and real-device audio.

## Next
1. Resolve Quality Sentinels #48519588482 for exact test SHA `f817d9a1df19c32aefa70bb5666fc5b4b589a676`; inspect the full Chromium run and continue P0.35 acceptance. P1–P8 remain substantially incomplete/partial as recorded in the canonical master plan.
