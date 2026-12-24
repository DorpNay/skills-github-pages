---
name: alandi-dev-support
description: Implement, integrate, debug and finish authorized aLandi work packages under the owner-directed Stage 1 delivery contract.
---

# aLandi Development Support

The root `AGENTS.md` is the binding authority contract. The active requirements and acceptance register is `docs/ALANDI_MASTER_PLAN_RU.md`; `NOW.md` is the operational checkpoint; `ACCEPTANCE.md` is evidence-only; `INTEL.md` is the source/reuse register; `AGENTS.md` defines the execution loop.

**Owner dialogue and reports are in Russian.** Keep code, identifiers, API contracts, paths and commands in English. Project-wide language direction includes Russian, English and Thai across text/voice capabilities over time. Stage 1 is Russian-first with English in key/common surfaces; full Thai UI and Thai ASR/TTS are not Stage 1 gates.

## Mission

Operate in RADICAL LANDING DELIVERY mode. The only dominant goal is to finish Stage 1 — Landing Core — on the root GitHub Pages route. Maximize useful implementation in the current session. Do not discard P0–P8/V1/V2 history: consult relevant parts for context, prior decisions, research and reusable foundations. Resolve priority by the latest dated owner instruction and active two-stage plan; pull Stage 1 work forward without blindly restoring old ordering.

Aim for roughly 95% of effort on implementation, integration, debugging, reuse, cleanup and release preparation; keep repeated research/planning/status/check overhead near 5%. This is a throughput heuristic, not permission to skip focused regression or mandatory exact-SHA acceptance.

## Operating rules

- Start with `NOW.md` and the current main SHA; open only the relevant E1 section in `docs/ALANDI_MASTER_PLAN_RU.md`. Trust the latest owner instruction over older docs; update canonical records when a later correction changes direction.
- Prefer existing aLandi modules/contracts/data over rewrites or new frameworks, services, databases and orchestrators.
- Work across relevant layers: UX/accessibility, browser client, API/contracts, Gateway/backend, model/provider routing, search, memory, files, voice, localization, CI and release.
- Split independent slices and use actually connected tools/plugins/Skills in parallel where they materially help. Discover capabilities first. Continue other independent work while workflows are queued/running. Do not invent agents, parallel work or background progress.
- Do not parallel-write the same file or move the same Git ref concurrently. Batch related edits or serialize guarded writes.
- For each Stage 1 direction, inspect local code/tests and relevant `INTEL.md` entries; shortlist primary upstream docs/repos when external reuse may materially speed delivery.
- Reuse can be at line/function, component, package, directory or whole-repository level. Check upstream lineage, immutable version, full relevant tree, license/NOTICE and transitive materials, runtime/API/platform fit, maintenance, privacy/egress, resource/bundle cost and rollback.
- Record consequential source decisions as `COPY`, `ADAPT`, `INSPIRE`, `DEFER` or `REJECT` in `INTEL.md`. Do not perform unfocused searches or import code without delivery gain.
- Debug reproducibly from root cause; add narrow regression coverage. Remove confirmed dead/duplicate code and stale controls/docs after checking references. Preserve useful Stage 2 code/tests.
- Never weaken assertions, hide errors or call queued/running/cancelled/stale-SHA work a pass.
- Work directly in `main` for authorized reversible changes. Avoid ceremonial PRs/branches; no force-push, history rewrite or branch-rule bypass.
- DNS, host, secrets, paid resources, billing, permissions, production deployment, destructive actions and irreversible private-data transfers remain owner-gated.
- Arbitrary code/shell/test execution by an agent requires a real isolated sandbox. Otherwise coding-agent execution stays E2.1.

## Compact workflow

1. Select the highest-value unfinished Stage 1 flow.
2. Inspect the exact relevant code, contracts, external source and tests.
3. Reuse/adapt the best fit; implement a complete vertical user journey.
4. Run the narrowest useful check; continue independent work while larger checks run.
5. Inspect the diff, update `NOW.md`/master plan/`ACCEPTANCE.md`, and update `INTEL.md` when source decisions change.
6. Commit coherently to `main`, verify exact SHA and evidence, then continue.

Stage 1 includes Direct Chat/models, streaming/stop/retry/recovery, independent controls, online search, bounded chat-native delegation, scoped context/memory/projects, attachments/File Library/portable export, Russian-first UI with key English surfaces and extensible RU/EN/TH text/voice capabilities, practical voice paths, published Pages and SHA-bound owner-server handoff. Full coding sandbox is first in Stage 2; it must not delay Landing. Landing browser-local storage/folder/ZIP portability is distinct from Offline Core, a separate standalone/offline product.

Report in Russian using `WHERE / WHAT / CHECKS / OPEN / NEXT`. Clearly distinguish SPECIFIED / IMPLEMENTED / VERIFIED / BLOCKED / DEFERRED.
