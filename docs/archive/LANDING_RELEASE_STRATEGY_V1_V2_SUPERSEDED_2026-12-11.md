# Архив: Старая стратегия Landing V1/V2

> Сохранено без потери исходного содержания при переходе aLandi на двухэтапный план 2026-12-11.
> Этот файл — исторический материал, не активный backlog и не инструкция к исполнению.
> Текущий план: [docs/ALANDI_MASTER_PLAN_RU.md](../ALANDI_MASTER_PLAN_RU.md).
> Исходный путь: docs/LANDING_RELEASE_STRATEGY_RU.md.

---

# Landing V1 stability and V2 promotion plan

> **Статус на 2026-11-15 — SUPERSEDED:** отдельный публичный `/landing/` выведен из продукта по актуальному контракту владельца. Единственная публичная точка входа — корневое приложение `index.md`; исторические записи ниже сохраняются как архив решений и доказательств, а не как текущая инструкция по публикации. CI и Pages должны проверять только корневой клиент.\n\n
**Created:** 2026-11-04  
**Owner direction:** keep the public main branch as the stable, observable Landing 1.0 baseline while allowing carefully selected quality improvements; develop the substantial Landing 2.0 package in PR #131 and promote only independently verified slices.  
**Status:** IN PROGRESS — V1 baseline preserved; independent V1 landing, orientation, N₂O knowledge, source triage, model artifact and Python reliability slices are merged. Landing 2.0 audit and repository hygiene remain active; each further promotion still requires evidence and an explicit recorded decision.

## Product and branch policy

- `main` is the stable Landing 1.0 line. It is not frozen against improvements to orientation, documentation, accessibility, reliability, performance, security, maintainability or owner convenience when those changes preserve the V1 product boundary.
- Landing 1.0 means the currently approved product surface and behavior, not a ban on local modernization. Do not silently introduce V2 product scope, new runtime capabilities, paid services, new dependencies or infrastructure changes into V1.
- PR #131 is the primary Landing 2.0 development workbench. Do not merge the PR wholesale. Extract coherent, independently useful slices; decide each slice on its own merits.
- Preserve the ability to reproduce the V1 baseline before substantial promotion: record the exact main SHA and create a durable Git reference (tag or archival branch) only after verifying the desired baseline and checking repository naming conventions. Do not create the reference prematurely or rewrite history.
- Prefer a small number of coherent promotion batches over a proliferation of tiny PRs. A batch may contain several related, separately gated improvements. Keep owner review, exact-head CI and rollback clear.
- Research branches remain isolated until their work is either accepted into the V2 workbench, promoted as a verified V1-compatible slice, or explicitly rejected/deferred.
- Repository cleanup is a final evidence-based phase, not a reason to delete useful history or unresolved work.

## Execution order

### 1. Establish the stable V1 baseline and repair orientation

**Goal:** make main a trustworthy starting point for every future session and let the owner observe safe improvements on GitHub Pages.

Tasks:
1. Keep `NOW.md` as the only first-read checkpoint and append-only owner-request/action journal; reconcile its live SHA/queue against GitHub in one batch.
2. Do not maintain separate OLEDUE/ORIENTER/FILE_ORIENTER handoffs or read a bundle of state files at startup.
3. Batch independent GitHub reads: current main SHA, open PR/issue IDs, selected PR base/head/diff and exact-HEAD checks. Do not poll the same state repeatedly.
4. Read detailed orientation, full project state and historical log only when a conflict, missing fact, system-wide task or history-dependent decision requires them.
5. Keep one canonical task registry for Landing V1/V2 promotion; do not create a parallel backlog.
6. Distinguish main SHA, PR HEAD, code/test HEAD and tested CI SHA; refresh queue snapshots only after live changes.
7. Record the original V1 baseline and preserve it through a verified Git reference when the planned promotion stage reaches that gate.
8. Run applicable exact-head documentation gates; do not require unrelated Gateway/device checks for a docs-only slice unless repository policy requires them.

**Acceptance:** a normal continuation uses `OLEDUE.md`, one batched live-state read and one task-specific canonical document; detailed orientation/state/history are opened on demand. The selected branch, PR, tested SHA and next action are recovered without asking the owner to repeat context.  
**Maturity:** IMPLEMENTED IN MAIN at PR #140 merge SHA fe43d7fbd04dd4da7b557a3dd3f6c7f3ef6a924b. Exact PR-head Quality/Freshness/Provenance and post-merge main Quality/Freshness/Provenance/Pages passed. A fresh independent-session handoff observation remains pending.

### 2. Audit PR #131 and build a promotion candidate register

**Goal:** find the small set of V2 work that is already complete, internally coherent and safe/useful on the V1 line.

For each candidate, record:
- stable capability/change ID and user-visible outcome;
- exact files and code path;
- current implementation state (IMPLEMENTED / PROTOTYPE / SPECIFIED / DEFERRED);
- deterministic tests and exact tested commit SHA;
- dependency, runtime, data migration and compatibility impact;
- security/privacy/accessibility/performance implications;
- V1 scope compatibility and whether the change is useful without the rest of V2;
- rollback path and measurable acceptance criteria;
- decision: PROMOTE, KEEP IN V2, NEEDS WORK, DEFER or REJECT.

**Promotion gate (all required):**
1. The change is bounded and independently useful.
2. It preserves the V1 product boundary and current user-data contracts.
3. It has no hidden dependency on unfinished V2 architecture or another unmerged branch.
4. Tests cover the behavior and important failure paths; test assertions alone are not a pass.
5. Exact-head Quality/Chromium and applicable Gateway/Jekyll/Integrity/Security/Context/Freshness/Provenance checks pass.
6. Accessibility and responsive behavior are checked at the relevant breakpoints; device-only claims remain explicitly unverified until tested on a real device.
7. A rollback/revert is straightforward and no irreversible migration is required.
8. The candidate is documented in this register with evidence and a reasoned decision.

**Do not promote:** roadmap-only cards, mock controls, speculative runtime, unfinished agent orchestration, unsupported source CRUD, experimental server-memory graph functionality, unverified model integrations, or UI that implies a capability not implemented.

### 3. Promote accepted V1-compatible improvements to main

**Goal:** improve the live V1 site incrementally without absorbing the whole V2 branch.

- Group accepted candidates into coherent promotion batches.
- Preserve existing contracts and avoid broad refactors.
- Run exact-head checks for each batch; inspect the final diff and published Pages result.
- Update the candidate register with merged SHA, test run IDs and residual limits.
- Keep V2-only work in PR #131.
- Do not merge PR #131 as a whole as a shortcut.

**Acceptance:** every promoted slice has a traceable decision, exact-head verification, merge SHA and rollback route; the public site reflects only accepted changes.

### 4. Preserve V1 baseline and consolidate development topology

**Goal:** leave a simple, understandable repository structure after the V1 promotion tranche.

- Record the chosen stable V1 baseline SHA and create a recoverable tag or archival branch after verification.
- Keep `main` as the current improved V1 line.
- Keep PR #131 as the single primary Landing 2.0 integration workbench.
- Keep only genuinely independent research workstreams as separate branches/PRs; otherwise consolidate their findings into #131 or the canonical research register.
- Audit every open PR and branch by ancestry, unique commits, linked issue, owner intent and reusable evidence before closing or deleting anything.
- Never delete a diverged branch, draft/hold research, or a branch with unique work merely because it is old.
- Preserve only the small number of useful humanitarian/administrative PRs the owner wants to retain; merge or close others only after their content and purpose are reconciled.

**Acceptance:** main, #131 and the explicitly retained research/humanitarian PRs have distinct purposes; no unique work is lost.

### 5. Acquire and package approved technologies, open-source code and small models

**Timing:** the owner explicitly authorized acquisition and repository storage on 2026-11-05. Acquisition may proceed alongside the V2 audit when the artifact is concrete and needed for evaluation, with exact source/revision, separate code/model license review, checksum, size, provenance and rollback. Keep candidates disabled until same-fixture target evaluation and owner acceptance. Do not bulk-copy entire inspiration repositories, datasets or unselected weights.

For each selected artifact:
1. Identify the exact upstream repository, release/commit and canonical model card.
2. Verify code license and model/weights/dataset/voice license separately; check commercial-use terms, attribution, redistribution and NOTICE requirements.
3. Record immutable source URL, revision, SHA-256, size, format, architecture, language coverage, runtime, dependencies, hardware/RAM/CPU/GPU needs and known limitations.
4. Compare against the current baseline using the same fixtures and target hardware. No adoption based on leaderboard claims alone.
5. Decide whether to vendor, download at setup time, or fetch onto the future server. Do not commit large binaries by default; repository size, Git history, Git LFS, licensing and reproducible setup must be considered.
6. If vendoring is justified, include license notices, artifact manifest, verification script, tests, version pin and rollback/removal procedure.
7. Keep models disabled until quality, resource, security and product acceptance gates pass. A model file in the repository is not an enabled capability.

Initial research leads already present in `INTEL.md`, `docs/OPEN_SOURCE_TRIAGE_RU.md` and `docs/TECHNIQUE_REGISTER_RU.md` include Harness², ECC, Agent Skills, Moonshine, Silero VAD, Vosk, llama.cpp, ONNX and document extraction candidates. Re-audit their current upstream state before any adoption. Treat user-supplied external repositories as first-class research seeds; extract specific implementation patterns rather than importing entire applications.

### 6. Repository, PR, branch and issue hygiene

**Goal:** leave no orphaned work, duplicate backlog or misleading open issue, while preserving valuable research.

- Reconcile each open PR with its actual current branch HEAD, base, diff, CI and linked issue.
- Merge only accepted work; close obsolete or superseded PRs with a concise reason and preserve reusable findings in the canonical destination.
- Delete branches only after proving their unique commits are merged or safely archived, checking references and recording the recoverable SHA.
- Keep owner/environment release gates open while they remain real blockers. In particular, issue #111 must not be closed until its owner-only deployment, hardware, security and evaluation evidence is actually supplied.
- Every remaining issue must have an owner, a concrete next action and a reason to remain open. Close only completed, obsolete or explicitly superseded issues; do not close issues merely to reach zero.
- Re-run branch/PR/issue inventory after cleanup and update orientation/state records.

**Acceptance:** every remaining branch, PR and issue has a documented purpose; no unique changes or unresolved owner gates are lost.

## Current live baseline (verified 2026-11-05)

- `main` HEAD: `2e11849d409a51009693af95ac3ecbf1f057a3fc` (PR #139 squash-merged). Original V1 baseline before code promotion: `9b746f7bbb1a12b482bd6f0a7cefd62b3cb454af`.
- PR #139 exact-head gates: Quality #41966180071, Freshness #41966180096, Provenance #41966180157 and Graphify #41966180042 PASS on exact PR HEAD `d76be1d59ed832fa638e419b542151dba277c143`. Post-merge main Quality #41967234442, Pages deployment #41967233832, Freshness #41967234558, Provenance #41967234535 and Graphify #41967234708 all PASS on exact merge SHA.
- Production delivery: the CSS asset at `https://dorpnay.github.io/skills-github-pages/assets/css/landing.css` and published `/landing/` HTML were fetched successfully; this does not replace native device review.
- PR #131 is open, branch `feat/landing-v1-accessibility-responsive-20261031`, HEAD `597536924ce37b17f8832aa36ea5b928f5584230`, base `e78a73b25725bfa63370d9946887cbbacbf51b82`. Current main compare is diverged 1,094 ahead / 9 behind, 57 changed files, mergeable=false. Earlier Quality #41787658241 and Provenance #41787658226 passed on that head; exact current Freshness/Graphify are not established and published Pages smoke was skipped. Do not merge whole PR or sync without separate owner approval.
- Open PRs at this checkpoint: #124–#134 (11). Open issue #111 is the owner/environment release gate; keep it open until evidence is complete.
- PR #139 decision: **PROMOTE / IMPLEMENTED / VERIFIED** — three-file public Landing V1 accessibility/responsive slice merged; native iPhone/VoiceOver remains unverified.
- PR #131 Graphify UI Surface bridge: **NEEDS WORK** as candidate; inferred DOM/CSS/JS relationships and approximate JS owner mapping require explicit confidence/ambiguity handling and stronger tests before the graph is treated as authoritative.
- PR #134 AgentRun lifecycle store: isolated SQLite prototype, exact-head review #5779912938 COMMENT. Raw goal persistence, denylist-only metadata and terminal run/task fencing gaps remain; keep Draft/HOLD until those gates are resolved. No API, auth or worker integration.
- **Artifact acquisition:** owner authorized downloads on 2026-11-05. First artifact `vosk-model-small-ru-0.22.zip` was downloaded through GitHub Actions run #41968439622 (artifact #13389210196), size 46,236,750 bytes, SHA-256 `961d5ff98a17f4aa6de69864d0aa71fa5bac682301d2b5d17a3f24c5c99a46d4`; runner and independent local ZIP integrity/path checks passed. Apache-2.0 per official catalog. It remains evaluation-only (`ship=false`): no runtime install, target hardware eval or RU golden-set bake-off. Draft PR #141 adds the reproducible acquisition workflow. Qwen3-ASR-0.6B RU/TH (Apache-2.0, 1.88 GB BF16) remains research-only and not downloaded.
- Exact-main Quality, Pages, Provenance, Freshness and Graphify prove the merge SHA only; they do not validate PR #131 or target hardware.

## First promotion candidates to inspect

These are audit targets, not pre-approved promotions:

1. OLEDUE/orientation and project-state reconciliation — documentation/coordination, low product risk; check for duplication and freshness.
2. Accessibility and responsive interaction fixes — inspect actual UI diff and test coverage; preserve only independently useful changes.
3. Navigation/history, modal lifecycle, focus restoration and keyboard behavior — inspect for existing main equivalents before deciding.
4. Toast/operation status behavior — promote only if the behavior is complete, tested and not dependent on V2 operation IDs/state infrastructure.
5. Context handoff and project/chat scope — high sensitivity; require explicit scope tests and exact-head regression.
6. Agent/Skills/Research menus and roadmap disclosures — likely V2 product surface; do not promote roadmap-only UI into V1 without a deliberate product decision.
7. Gateway/model/runtime changes — evaluate separately; do not bundle with UI promotion.

## Decision log

| Candidate | Evidence / exact HEAD | Decision | Rationale / next gate |
|---|---|---|---|
| OLEDUE/orientation and release-plan docs | PR #138 head `2462a783`; Quality #41797778925, Freshness #41797779149, Provenance #41797779027 passed; merged at `a7915291` | IMPLEMENTED / CI VERIFIED | Main orientation now points to the V1/V2 plan; fresh-session behavioral handoff test remains separate.
| PR #131 wholesale merge | Current live compare: 57 files; 1,094 ahead / 9 behind; mergeable=false. Exact HEAD `597536924ce37b17f8832aa36ea5b928f5584230`; Quality #41787658241 and Provenance #41787658226 passed on this SHA, but exact-head Freshness/Graphify absent. | REJECT AS A MERGE UNIT | Extract bounded candidates only; do not sync or merge the whole branch without separate owner approval. |
| Public Landing V1 candidate / PR #139 | Exact PR HEAD `d76be1d59ed832fa638e419b542151dba277c143`: Quality #41966180071, Freshness #41966180096, Provenance #41966180157 and Graphify #41966180042 PASS. Squash-merged at `2e11849d409a51009693af95ac3ecbf1f057a3fc`; exact-main Quality #41967234442, Pages #41967233832, Freshness #41967234558, Provenance #41967234535 and Graphify #41967234708 PASS; production CSS/landing HTML fetched. | IMPLEMENTED / MERGED / VERIFIED | Native iPhone/VoiceOver and physical-device review remain unverified. |

### Follow-up review — PR #134 AgentRun prototype (2026-11-05)

PR #134 exact HEAD `519973c793a1c998b43c60dedfe55a02b74a26a9` received COMMENT review #5779912938. Findings: raw `goal` text is persisted; denylist-only metadata allows arbitrary short strings in innocuous keys; terminal run transitions can leave active task leases unfenced; `TERMINAL_RUN_STATES` is unused. Keep Draft/HOLD before API/runtime integration; require goal classification/retention, allowlisted metadata schemas, atomic terminal-task fencing and race regressions. No routes, auth, workers or deployment added.

## Change record

| Date | Branch / PR | Change | Verification |
|---|---|---|---|
| 2026-11-04 | Documentation plan branch from `9b746f7` | Initial owner-directed execution order and promotion gates | Pending exact-head CI |
| 2026-11-05 | PR #140 | Replace mandatory bulk orientation reads with OLEDUE Session Sync Capsule; detailed index/state/history become on-demand | Exact PR HEAD `829d1eca4c3b0841d9f42a5da21ac3d5184b29fb`: Quality #41978711897, Freshness #41978711986, Provenance #41978711895 PASS; merged at `fe43d7fbd04dd4da7b557a3dd3f6c7f3ef6a924b`; post-merge Quality/Freshness/Provenance/Pages passed. |
| 2026-11-05 | PR #142 | Integrate owner-provided N₂O Core, Knowledge Loop, Project Sources and ChatGPT instructions | Quality #41980415506 PASS; merged at `c307b7e3940e9051843befd5f77acfeaef66c91d`; three source docs byte-matched to uploads. |
| 2026-11-05 | PR #144 | Refresh upstream architecture inspiration, license/revision triage and adoption criteria | Quality #41980666509 PASS; merged at `99c5d673cf239a1cd86b67aca101a3c0773f3761`; no new dependencies or runtime adoption. |
| 2026-11-05 | PR #143 | Store Vosk Small Russian 0.22 as a reproducible evaluation artifact | Quality #41981477468 PASS; acquisition run #41980925294 verified size/SHA/ZIP safety; archive 46,236,750 bytes stored in `models/vosk/`; merged at `12ce75cdd6e14ae7752643bb20fc5421b177c26e`; `ship=false`. |
| 2026-11-05 | PR #145 | Add universal Python lock, current pins, Python matrix and off-event-loop document parsing | Quality #41981377808, Gateway #41981377700 (3.12/3.13/3.14), Graphify #41981377789, Provenance #41981377775, Dead Code #41981377752 PASS; merged at `88d230fc92fef5b884af699345fd010291107693`. |


## Initial PR #131 source audit — 2026-11-04

**Audit basis:** live PR #131 compare and current branch source at reported HEAD `597536924ce37b17f8832aa36ea5b928f5584230`; implementation ledger, canonical §8.0 checklist, source files and Playwright tests were inspected. This is a bounded first pass, not a full line-by-line security or UX sign-off.

### Current exact-head evidence for PR #131

- Quality run `41787658241` PASS on exact HEAD `597536924ce37b17f8832aa36ea5b928f5584230`: 4/4 real Chromium shards, Jekyll, Integrity, Security, Context and static analysis passed. Published GitHub Pages smoke was skipped by the workflow condition.
- Provenance run `41787658226` PASS on the same exact HEAD.
- No Freshness or Graphify run was found for that exact SHA in the live Actions lookup.
- Native iPhone Safari, VoiceOver, physical keyboard/long-press and full component-level contrast review are not covered by these CI results.
- Therefore this is strong desktop-browser and provenance evidence, but not a full release acceptance result. Do not transfer older Quality #1359/#1250 evidence from earlier SHAs as proof for this current HEAD.

### Candidate classification

| Workstream | Observed evidence | Initial decision | Remaining gate |
|---|---|---|---|
| 8.1–8.11 and 8.14–8.17: responsive/accessibility/navigation/control consistency | Implementation ledger records source and regression work; current Quality #41787658241 passed all 4 Chromium shards and Jekyll. Checklist still marks these items [~]; visual/manual/device checks remain. | **KEEP IN V2; V1-compatible in principle.** Do not promote as one block while the UI refactor is entangled. | Extract a bounded patch with no unfinished dependency; exact-head visual, accessibility and regression review. |
| Public Landing page accessibility/responsive slice | `landing/index.html`, `assets/css/landing.css`, `tests/e2e/landing.spec.mjs`; five original E2E tests preserved, three accessibility/responsive tests added, plus CSS HTTP 200 / `text/css` and browser stylesheet-load assertions. Exact PR #139 HEAD `d76be1d59ed832fa638e419b542151dba277c143`: Quality #41966180071, Freshness #41966180096, Provenance #41966180157 and Graphify #41966180042 all PASS. Squash-merged at `2e11849d409a51009693af95ac3ecbf1f057a3fc`; exact-main Quality #41967234442, Pages #41967233832, Freshness #41967234558, Provenance #41967234535 and Graphify #41967234708 all PASS; production CSS and landing HTML fetched. | **IMPLEMENTED / MERGED / VERIFIED.** Bounded public-site improvement independent of root AI client and Gateway; V1 product boundary preserved. | Native-device visual/assistive-technology checks remain unverified. Do not include root `index.md`, Gateway or broader app refactor. |
| 8.12: retire experimental server-memory graph UI/API | **Owner decision D-021 (2026-11-07) explicitly reverses the earlier V1 freeze.** PR #169 removes graph routes/flags/store/schema, graph-only temporal/conflict modules, browser bridge and per-chat server-memory state. Browser-local notes, conversation delta sync and independent scoped RAG remain. Existing server DB/WAL/backups are not deleted; VPS was not inspected. | **OWNER-AUTHORIZED REMOVAL — IMPLEMENTED IN PR #169 BRANCH; exact-head CI pending.** Earlier prohibition in this document is superseded by D-021 and must not be treated as current policy. | Finish exact-head Gateway/Quality+Chromium/Freshness/Graphify/Provenance checks; merge to main only after green required checks; verify Pages on exact merge SHA. Do not inspect, enable or delete live server DB/flags without a separate owner-approved data-retention action. |
| 8.13: explicit project-context handoff to an existing chat | Current E2E test verifies selected existing chat, no chat creation/membership mutation/current-chat movement, sessionStorage restore across reload, one-shot consumption and absence of project instructions/memory on the next request. The current exact-head Quality run passed all four Chromium shards. | **KEEP IN V2 for now.** Implemented and desktop-browser verified, but it adds a new context-transfer capability with privacy/scope implications outside the frozen V1 baseline. | Keep explicit opt-in, session-only scope and one-shot behavior; perform a focused privacy review and request a separate V1 product decision before promotion. |
| 8.19 notifications / operation state | Ledger documents an accessible FIFO toast and persistent acknowledged errors, but durable operation IDs, pending-to-result updates and inline recovery remain open. | **KEEP IN V2; partial implementation only.** | Finish operation lifecycle contract and failure/recovery tests; no fake progress. |
| Functions / Agents / Skills / Research menu | Exact PR #131 HEAD `597536924ce37b17f8832aa36ea5b928f5584230`: four menu groups; two real function-panel entries (Agents/Skills), connectors status, five roadmap-only cards with read-only Details. Agent panel exposes real sequential workflow + local Team Blueprint controls, and four native future-capability disclosures; copy explicitly says one selected model runs the four-stage pipeline and no independent agents/queue/AgentRun UI exists. Exact Quality #41787658241 (4/4 Chromium + Jekyll) and Provenance #41787658226 passed; published Pages smoke skipped, Freshness/Graphify absent. | **KEEP IN V2; desktop UI-integrity VERIFIED.** No V1 promotion of roadmap cards or fake launch controls. | Native iPhone/VoiceOver/physical keyboard and published-site smoke remain gates. Promote only a real independently scoped capability after contract/runtime and tests exist, if ever. |
| Root client extraction (`index.md` → `assets/js/app.js` + `assets/css/app.css`) | Large structural refactor: root page changes from 5,228 to 597 lines; new JS asset is 5,348 lines and CSS asset 743 lines. It also changes behavior, naming, providers, settings and tests. | **KEEP IN V2; not a standalone V1 promotion.** | Complete structural/behavioral diff audit, verify asset loading/baseurl, regression and performance; split pure extraction from behavioral changes if promotion is later justified. |
| Graphify UI surface enrichment | New `scripts/graphify_ui_surface.py` and tests link CSS/DOM/JS selector relationships; workflow changes are in the PR. | **TOOLING CANDIDATE; NOT YET ACCEPTED.** | Exact-head Graphify workflow/artifact review, source coverage and false-positive assessment; keep dev-only, never a runtime dependency. |
| Repository hygiene and open-source reference docs | `docs/REPOSITORY_HYGIENE_RU.md`, `docs/OPEN_SOURCE_TRIAGE_RU.md` and `docs/TECHNIQUE_REGISTER_RU.md` are expanded on #131. Some inventory snapshots date from Nov 2 and are stale relative to current queue. | **DOCUMENTATION CANDIDATES AFTER REVALIDATION.** | Refresh live branch/PR/issue/ruleset facts; re-check external links, upstream revisions and license claims; avoid duplicating the new promotion plan. |

### First decisions

1. **First V1 code candidate is promoted:** isolated public Landing page accessibility/responsive slice PR #139 squash-merged at `2e11849d409a51009693af95ac3ecbf1f057a3fc`; exact PR-head and exact-main Quality/Freshness/Provenance/Graphify plus Pages deployment passed, and production CSS/HTML were fetched. Native iPhone/VoiceOver review remains open.
2. **No whole-PR merge.** The root UI refactor and feature additions are coupled across 57 changed files.
3. **Do not promote 8.12's removal.** It conflicts with accepted main behavior and owner checklist; keep the opt-in feature intact unless the owner explicitly chooses retirement.
4. **Keep 8.13 and all new agent/menu/runtime capabilities in V2 for now.** Their implementation/test status is not permission to widen V1 scope.
5. **Treat the root app's accessibility/navigation improvements as candidates, not accepted releases.** Desktop Chromium success is not native-device acceptance; the ledger's [~] statuses remain open.
6. **Re-audit the docs-only candidates and research sources before promotion.** Their existence on #131 does not make their inventory or external claims current.




The first-pass upstream research findings are recorded in [INTEL.md — External-source first-pass](../INTEL.md#external-source-first-pass--2026-11-04). **Artifact acquisition update (2026-11-05):** Vosk small RU weights were downloaded and hash/ZIP-verified (SHA-256 `961d5ff98a17f4aa6de69864d0aa71fa5bac682301d2b5d17a3f24c5c99a46d4`, 46,236,750 bytes, Apache-2.0 per official catalog); they remain evaluation-only with `ship=false`. No model runtime was installed or activated.
| 2026-11-05 | PR #139 `feat/v1-public-landing-a11y-20261104` | Promote the isolated V1-compatible public landing improvement; three functional files plus six orientation/state files | Exact PR HEAD `d76be1d59ed832fa638e419b542151dba277c143`: Quality #41966180071, Freshness #41966180096, Provenance #41966180157 and Graphify #41966180042 PASS. Squash-merged at `2e11849d409a51009693af95ac3ecbf1f057a3fc`; exact-main gates and Pages deployment passed; production CSS/HTML fetched. Native iPhone/VoiceOver remains open. |
## Owner publication correction — 2026-11-07

### What is actually publishing the site

- **FACT:** current Pages source is GitHub's branch-based publishing path. GitHub runs the managed dynamic/pages/pages-build-deployment workflow for pushes to main; the repository does not contain a custom Pages deployment function.
- **FACT:** the upstream skills/github-pages repository used as the tutorial/source reference contains no .github/workflows deployment workflow and no reusable publish/deploy function to copy. It relies on the GitHub Pages product configuration.
- **FACT:** this repository's own workflows already use actions/upload-artifact@v7.0.2; the Node.js 20 deprecation warning for actions/upload-artifact@v4 comes from the GitHub-managed Pages build workflow, not from the repository's Quality workflow. It is a compatibility warning, not evidence that the deployed site is stale or incomplete.
- **PROPOSAL:** eliminating that platform warning requires changing Pages source to GitHub Actions in repository Settings and then using the official actions/upload-pages-artifact + actions/deploy-pages actions. This is a repository setting change; do not silently switch the publication mechanism. The current branch-based publisher is verified and should remain until the owner approves that migration.

### Actual release acceptance (not a no-op)

- live-site-smoke is now an actual main-push release contract gate, not an echo of the prerequisite browser job.
- It polls both a cache-busted URL and the canonical public URL until alandi-build-revision equals the exact pushed GITHUB_SHA.
- It then checks the published aServi / third-party / additional-settings groups, header language control, memory/sidebar ordering and recovery action; it rejects the retired Functions menu, Research Studio entrypoint, alandi provider option, duplicate sidebar theme footer and red stop-button styling.
- A PR branch is not the live site. It becomes publishable only after its exact-head tests pass and the owner-authorized merge triggers a new Pages deployment; the live gate must then verify the merge SHA and actual UI contract.

### Current verified checkpoint before PR #169

- **main:** c4f23e03f563d03213eb87002863da630fc8b833.
- **Pages:** deployment #42372745873 SUCCESS on exact main SHA.
- **Quality:** #42372746360 confirmed the deployed alandi-build-revision equals that exact main SHA.
- **UI:** §8.17 is already merged and published. The new owner corrections in PR #169 are not yet live until that PR is merged and the new release gate passes.
- **PR #154:** stale V2 workbench, conflicted against current main and with an earlier failing Chromium run; use only as a source for selectively audited ideas, never merge wholesale.
- **PR #168:** documentation checkpoint was prepared against an older PR queue; refresh or supersede it after the current UI batch rather than treating its snapshot as live.

