# aLandi Engineering Playbook

**Version:** 3.0 · **Updated:** 2026-12-21  
**Authority:** operational companion to root `AGENTS.md`; the two-stage master plan is the only active acceptance register.

## 1. Delivery target

Landing Core means the online-first root GitHub Pages application. Offline Core is a separate future standalone/offline product. Local browser persistence, selected-folder access and ZIP backup/import/export are Landing capabilities, not Offline Core.

P0–P8/V1/V2 documents remain contextual engineering history: consult relevant requirements, decisions, source research and reusable work. Do not discard them or mechanically restore their old priority order. Resolve conflicts using the latest dated owner instruction and the active two-stage master plan.

Ship Stage 1 — Landing Core — as a coherent product on the root GitHub Pages route. Optimize for working user journeys and release readiness, not paperwork or checkbox count.

Priority order:
1. Root Pages → responsive UI → main chat and model response.
2. Real Fast/Thorough, Internet On/Off, online search and provider routing.
3. Bounded chat-native delegation and automatic scoped context/memory.
4. Projects, attachments, File Library and reliable chronological import/export.
5. Russian-first UI with key English surfaces; keep RU/EN/TH text and voice capability extensible; dictation/read-aloud and practical voice chat.
6. SHA-bound server pack, owner setup and consolidated E1.30 acceptance.

Full coding sandbox is E2.1. Offline Core is a separate standalone/offline product, not Landing's local directory or ZIP portability. Deep RAG, full multi-agent and full-duplex voice do not block Stage 1.

## 2. Work budget and cadence

Use approximately **95% of available effort for implementation/integration/debugging/cleanup/release preparation** and **5% for repeated planning, broad discovery, redundant checks and status overhead**. The current owner instruction is implementation-first: do not run broad test matrices or repeat audits between slices; defer consolidated checks until E1.1–E1.29 implementation is complete. A tiny sanity check is allowed only when necessary to avoid compounding an obvious break; final acceptance remains mandatory.

Compact loop:
1. Read `NOW.md`, active acceptance IDs and exact current `main` SHA once.
2. Inspect the narrowest relevant implementation/contracts/tests.
3. Check the corresponding `INTEL.md` sources and viable upstream reuse.
4. Implement the highest-value complete user flow.
5. Keep or add focused regression coverage where useful, but do not make running tests a per-slice gate.
6. Continue directly to the next independent implementation slice; defer broad checks until the Stage 1 implementation pass is complete.
7. Debug root causes; clean confirmed dead/duplicate code and stale docs.
8. Update operational/evidence docs and continue to the next Stage 1 item.

Do not wait for unrelated workflows. Do not repeatedly run unchanged suites. Do not create planning/audit files when canonical docs already answer the question.

## 3. Source-first reuse across every direction

At the start of each Stage 1 workstream, inspect relevant internal code and `INTEL.md`; shortlist the best external upstream(s) for that need. Prefer official docs/specifications and primary maintained repositories. A reusable upstream may be a line, function, component, package, directory or whole repository.

Compare COPY/ADAPT/INSPIRE with native implementation. Check exact upstream identity and immutable version/commit, API/runtime and browser compatibility, maintenance, full relevant dependency tree, license/NOTICE including transitive code/assets, privacy/data egress, security advisories, resource/bundle impact, data contract, test quality and rollback. Record consequential verdicts in `INTEL.md`. Research must resolve an implementation decision, not become a general survey.

## 4. Parallel execution

Use actual connected plugins, connectors, repository tools and installed Skills where they fit. Discover operations and scopes first. Run independent reads, source fetches, diagnostics, builds and tests concurrently when safe; split work into independent slices (client, Gateway, memory/files, voice/localization, release/docs).

Never parallel-write the same path, make competing commits to `main`, or update one Git ref from multiple workers. Batch file changes into one coherent commit or serialize guarded writes. Use real agents only if a working agent tool is connected and reports a real result. Never fabricate concurrency or background progress.

## 5. Debugging and technical debt

- Reproduce the defect on the smallest path; inspect exact logs, failing assertions, request/response payloads, state transitions and commit.
- Trace to the root cause. Fix the contract/owner, not just the visible symptom. Preserve useful failure states, cancellation, retry and recovery.
- Add narrowly scoped regression coverage.
- Remove dead code, duplicated handlers, stale UI, unused dependencies, contradictory instructions and obsolete task lists only after checking references and active acceptance.
- Keep Stage 2 code/tests where they preserve reusable work; do not broaden Landing scope to polish a deferred subsystem.
- Do not weaken assertions, suppress errors or delete coverage just to obtain green CI.

## 6. Product integration rules

- Direct Chat is the default and primary workspace. Search, bounded worker tasks and results attach to the originating chat.
- Fast/Thorough and Internet On/Off are independent, real request-level controls.
- Memory scopes stay distinct: user, project and chat.
- Directory access is user-selected; ZIP/download + file-picker is the truthful constrained-browser fallback.
- Stage 1 UI is Russian-first with English in key/common surfaces. Keep replaceable language/voice adapters and data contracts extensible for future Russian, English and Thai text/voice capability; do not require full Thai UI or Thai ASR/TTS in Stage 1.
- Planned capabilities are clearly marked, never simulated.
- Do not add a new runtime/framework/database/orchestrator unless it shortens delivery with a measurable benefit.

## 7. Verification gates

During implementation, prioritize code and integration. Do not launch broad browser/Gateway/release suites between slices; keep existing tests and add/update targeted regression coverage without waiting on it. After E1.1–E1.29 are implemented, run the consolidated exact-SHA matrix: Pages root/revision, Chromium user journeys, responsive/performance, Russian-first UI plus key English surfaces, model/search and actual request gates, memory/project scoping, attachments/files/portable restore, voice capability/error states, cancellation/retry/recovery and server package.

Keep CI, published Pages, live owner-server/model and native-device evidence separate. Queued/running/cancelled/skipped or stale-SHA workflows are not PASS. A green Pages build alone does not complete E1.30.

## 8. Git, safety and handoff

Work directly in `main` for authorized, reversible changes; avoid ceremonial PRs and unnecessary branches. Never force-push, rewrite history or bypass branch protection. Keep secrets and private data out of Git/public Pages. Genuine isolated sandboxing is mandatory before arbitrary agent code execution.

DNS/Tunnel, host/server operations, paid resources, secrets, billing, permission changes, production deployment, destructive actions and irreversible private-data transfers require separate direct owner approval.

## 9. Reporting

Report in Russian with **WHERE / WHAT / CHECKS / OPEN / NEXT**. Include exact repo/branch/SHA, user-visible changes, narrow checks and exact gate evidence. Separate IMPLEMENTED from VERIFIED and identify owner-only actions.
