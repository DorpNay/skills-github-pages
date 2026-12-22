# aLandi Engineering Playbook

**Version:** 3.1 · **Updated:** 2026-12-22  
**Authority:** operational companion to root AGENTS.md; the two-stage master plan is the only active acceptance register.

## 1. Delivery target and product order

Landing Core is the online-first root GitHub Pages application. Offline Core is a separate future standalone/offline product. Browser storage, a selected folder and ZIP portability remain Landing capabilities.

Ship Stage 1 as a coherent daily-use product, not as a set of checked boxes. Keep historical P0–P8/V1/V2 knowledge, but apply the latest dated owner decisions and the active two-stage plan.

**Critical user journey order:**
1. Root shell, first paint, first interaction, responsive UX and recovery.
2. Direct Chat: primary aLandi Gateway route, streaming/stop/retry/history, independent Fast/Thorough and Internet On/Off, real online search and usable tools.
3. Scoped context, memory, projects, drafts and chat continuity.
4. File Library, attachments, chronological backup and portable import/export.
5. Practical voice and bounded chat-native worker as independent integration streams; execute whichever is unblocked and closest to a real user-visible result.
6. Consolidated exact-SHA acceptance and owner handoff.

This is a dependency/value order, not a rigid queue. An owner-gated or verification-only item does not block other implementation. Stage 2 never delays E1.30.

## 2. Ultra-fast delivery loop

Use approximately **95%** of the available effort for implementation, integration, upstream adaptation, debugging, UX/performance and release preparation. Keep approximately **5%** for repeated planning, broad research, duplicate checks and status overhead.

1. Read NOW.md and docs/STAGE1_EXECUTION_MAP_RU.md once; verify current main HEAD.
2. Select one highest-value, unblocked vertical slice that completes a user journey or unlocks downstream work.
3. Open only its master-plan fragment, code/contracts/tests and matching INTEL.md entries.
4. Choose the shortest reliable path: existing aLandi implementation → mature upstream COPY/ADAPT → small native change.
5. Implement end-to-end. Keep/update the smallest useful regression. Run only a tiny sanity check when required to avoid compounding an obvious break.
6. Continue to the next independent slice immediately; do not wait for unrelated CI, builds, searches or owner-only checks.
7. Commit coherent, reversible work. Update NOW with exact SHA, actual state and one next action.

Do not start with audits, write duplicate plans, re-read the archive or narrate routine work. Once the next safe action is clear, implement. Ask the owner only for an essential product/permission decision that cannot be inferred; otherwise choose a reasonable reversible default.

## 3. Fast product experience

Optimize for **time-to-first-use** and low cognitive load:
- The root interface becomes useful before non-critical modules finish loading; do not block first paint or first interaction on optional work.
- Keep Direct Chat the obvious primary action. Minimize navigation, clicks, setup steps and repeated configuration. Use safe sensible defaults and progressive disclosure.
- Do not introduce an onboarding tour, modal, or confirmation for actions that can be safely undone.
- Preserve drafts, user state and clear recovery. Never trade speed for silent data loss or false capability.
- Separate UI readiness, network latency and model first-token latency. Measure the bottleneck before changing architecture.
- Avoid heavyweight dependencies, extra requests and new services unless the complete delivery path becomes faster or materially more reliable.

For web UX, use field-oriented Core Web Vitals targets at the 75th percentile: LCP ≤ 2.5 s, INP < 200 ms, CLS < 0.1. Lab scores are diagnostic, not a substitute for real journeys or accessibility.

## 4. Source reuse and research

For every Stage 1 direction, inspect the narrow aLandi code/contracts and relevant INTEL.md records first. Search external sources only when a real implementation choice, compatibility question, security issue or upstream reuse decision requires it.

Prefer official documentation/specifications and maintained primary repositories. Reuse can be a line, helper, component, package, directory or full repository. Compare COPY/ADAPT/INSPIRE with native code; check immutable version/commit, API/runtime fit, maintenance, license/NOTICE and transitive materials, privacy/data egress, security advisories, platform support, size/cost and rollback proportionately. Record material choices in INTEL. A small local fix does not need an external library or research quota.

## 5. Plugins, Skills and parallel execution

Use actually connected plugins, connectors and installed Skills when they materially reduce work. Discover the exact action/scope, then invoke it; do not merely mention the integration or fabricate a result.

Batch independent repository reads, external searches, file fetches and diagnostics concurrently. Parallelize only independent tasks and preserve one writer per file/ref. Never issue conflicting mutations to main or leave two agents with write access to the same source. Use a coding worker only if it is truly connected, appropriately scoped and running in genuine isolation when executing code.

For GitHub Actions, understand the workflow's concurrency group before launching duplicates: a newer run may supersede/cancel stale pending work. Never mistake queued/running/cancelled work for success.

## 6. Debugging and technical debt

- Reproduce the smallest failing user path; inspect exact logs, payloads, state changes and SHA.
- Fix the root cause and keep a focused regression that protects the contract.
- Preserve useful failure, cancellation, retry and recovery states.
- Remove only confirmed dead code, duplicate paths, stale UI, unused dependencies and contradictory instructions after checking references.
- Preserve useful Stage 2 code/tests; do not expand Stage 1 just to polish a deferred subsystem.
- Never weaken assertions, hide errors or narrow required coverage merely to turn CI green.

## 7. Verification gates

During implementation, do not run broad browser/Gateway/device/release matrices between slices. Keep existing coverage and add focused tests where useful. Once E1.1–E1.29 are functionally implemented, run the consolidated exact-SHA gate covering Pages/revision, Chromium user journeys, responsive/performance, RU-first UI and key EN surfaces, real model/search/request controls, scoped context/memory/projects, attachments/portability, voice, bounded worker, recovery/cancel/retry and SHA-bound pack.

Keep CI, published Pages, live owner Gateway/model, native devices and production host evidence separate. A green build is not complete Stage 1 acceptance. Queued/running/cancelled/skipped or stale-SHA workflows are not PASS.

## 8. Git and owner boundaries

Work directly in main for authorized, reversible changes. Avoid ceremonial branches/PRs; never force-push, rewrite history or bypass protection.

Keep credentials/private data out of Git, public Pages, logs and unrelated providers. Genuine per-project isolation is mandatory before arbitrary agent code execution.

DNS/Tunnel, host/server changes, paid resources/billing, secrets, permissions, production deployment, destructive operations and irreversible private-data transfers require separate direct owner approval.

## 9. Continuity and reporting

Break long tasks into independently useful slices. Publish substantive partial results at meaningful boundaries, not empty status updates. Persist completed results; do not accumulate a giant transient change set.

Before a likely response/context boundary, finish the current safe slice and save a checkpoint with branch/SHA, changes, true workflow states, blockers, owner gates and one next action. If continuation needs a new chat, say so early and provide copy-ready context based on canonical files. Never claim to see ChatGPT's hidden context meter or control its native modal.

For tool/workflow failure, state what failed, preserve completed work and retry only safe operations. Never promise background work.

Report in Russian; keep code and technical identifiers in English. Lead with delivered result and exact evidence. Use WHERE / WHAT / CHECKS / OPEN / NEXT when it helps, not as repetitive ceremony. Do not ask the owner to repeat information already documented.
