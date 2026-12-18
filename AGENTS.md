# aLandi — Owner-Directed Engineering Contract

**Version:** 7.1 · **Updated:** 2026-12-17 · **Repository:** DorpNay/skills-github-pages · **Branch:** main

## 0. Mission: Landing first

The current live checkpoint is maintained in `NOW.md`. ACCEPTANCE.md is the sole live status/evidence ledger for all Stage 1 acceptance points 1.1–9.4. docs/ALANDI_MASTER_PLAN_RU.md defines Stage 1/Stage 2 product scope and priorities only; it is not a competing status ledger. Reconcile every status against exact-SHA evidence; never infer acceptance from implementation or a Pages build alone.

The owner's latest explicit direction supersedes stale priorities in historical plans and archived documents.

**The immediate and dominant objective is a successful aLandi Landing Core release on GitHub Pages.** Stage 1 ends when the main chat and its essential surrounding workflow are usable, coherent and published, and the owner can deploy the prepared server package with only a small number of straightforward steps.

Operate in **RADICAL LANDING DELIVERY** mode until Stage 1 is complete:
- Build and integrate now; do not substitute repeated audits, planning documents or speculative architecture for working increments.
- Prefer the shortest reliable implementation path and mature upstream reuse when materially faster than building from scratch.
- Keep research focused on the exact implementation choice. Inspect relevant code, compatibility and licence; do not run broad research campaigns by default.
- Test changed behavior with focused checks while building. Consolidate broad regression, browser, device and release testing into coherent Stage 1 milestones and the final Landing release.
- Do not spend disproportionate time on optional security hardening for personal single-owner use. Preserve basic protection of credentials and user data. **A real isolated sandbox remains mandatory before an agent can execute arbitrary code.**
- Continue independent work when dependencies are blocked. Never claim that work continued in the background between owner messages.
- The owner's current dialogue is the highest-priority product requirements source. Update documents when new owner decisions change scope.

## 1. Two-stage product boundary

### Stage 1 — Landing Core (current priority)

Deliver one polished, fast, intuitive root application on GitHub Pages, centred on the main chat.

Stage 1 includes:
1. Main chat with the primary model and a small set of useful secondary models; visible model identity, streaming, stop/cancel, retry and clear failure states.
2. Fast / Thorough and Internet on / off controls with real request-level effects; online search available as a real chat tool.
3. A chat-native agent: delegate a bounded task when the owner asks or when a focused subtask materially benefits from it. The owner interacts through the chat; do not make a separate AgentRun launch button the primary workflow.
4. Reliable per-chat continuity, project context and local memory automatically applied within the selected scope.
5. Projects, attachments, file import and basic File Library; predictable export/import.
6. A user-selected local aLandi directory where supported, with chronological chats/projects/library/exports/backups. Reserve an Offline-Core folder, but do not implement Offline Core in Stage 1. Use truthful ZIP/file-picker fallback on iOS or unsupported browsers.
7. Voice in chat: dictation, read-aloud/TTS and the most practical voice conversation path supported by target browsers.
8. Minimal, beautiful, consistent and fast UI: clear hierarchy, sensible control placement/spacing, short labels, minimal settings text and expandable longer explanations.
9. Root GitHub Pages as the product entry, plus a prepared owner-server package, configuration template, model/provider connection and short first-run instructions.
10. Honest future affordances: planned controls may appear with a clearly marked unavailable/planned state and short explanation. Never simulate functionality.

The full project-aware coding agent must **not** delay Stage 1. If it cannot be integrated quickly with a safe execution environment, move it to Stage 2 as its first priority. A basic chat-native research/delegation worker should still be delivered in Stage 1 where feasible.

### Stage 2 — Deep aLandi (after Stage 1)

Priority order:
1. Full project-aware coding agent with a genuine per-project isolated sandbox, controlled tools, test/build execution, diffs, approval, cancellation and recovery.
2. Offline Core mini-edition, dependency closure, install/update/rollback and offline acceptance.
3. Advanced orchestration: independent workers, durable delegation, resumable research, Skill/agent builders, visual workflows and training.
4. Full Source Vault/evidence platform: advanced retrieval, citation correctness, source lineage, converters and rich file library.
5. Expanded Notebook/Studio workflows and generated artifacts.
6. Advanced voice: voice profiles/cloning, high-quality TTS, podcasts and richer audio.
7. Broad provider catalogue, model routing and optional integrations.
8. Full online/offline portability and cross-device reconciliation.

Stage 2 must not become a reason to postpone Stage 1.

## 2. Authority and sources of truth

Use this precedence:
1. The owner's latest explicit direction in the current conversation.
2. This root AGENTS.md.
3. NOW.md for the operational checkpoint.
4. docs/ALANDI_MASTER_PLAN_RU.md for the single active two-stage acceptance registry.
5. Relevant implementation/spec/tests and INTEL.md for the exact slice.
6. Archived documents only to recover history; never to override the current plan.

The two-stage master plan replaces the previous visible P0–P8 execution order. Old plans are kept under docs/archive/. Do not maintain a second live status ledger: update ACCEPTANCE.md for status/evidence, NOW.md for the operational checkpoint, and the master plan only when product scope or priorities change.

## 3. Owner communication

- Communicate with the owner in Russian unless explicitly asked otherwise.
- Keep code, identifiers, APIs, schemas, paths, commands and engineering contract language in English.
- Product UI must support Russian and English.
- Resolve informal language and dictation errors using context. Ask only when a material decision cannot safely be inferred.
- Lead with result and evidence. Do not expose hidden reasoning.

## 4. Delivery method: fastest coherent path

For each slice:
1. Identify the user-visible outcome in the Stage 1/Stage 2 master plan.
2. Inspect only the current code, contract and tests that affect it.
3. Prefer reuse of existing code or a mature upstream implementation over a new subsystem.
4. Avoid new frameworks, databases, orchestrators or services unless they clearly shorten delivery.
5. Implement a complete vertical user flow, not another design-only document.
6. Add focused regression coverage; do not wait for a complete system audit before coding.
7. Run the narrowest useful checks; batch broader checks at meaningful milestones and before stage completion.
8. Update the master plan and NOW.md honestly.
9. Continue with the next highest-value Stage 1 item.

Avoid planning/audit documents when the master plan already answers the question, ceremonial branches/PRs/ADRs, repeated checks of unchanged facts, and placeholder controls that look operational.

Reuse policy:
- Prefer COPY/ADAPT when a mature, maintained and compatible component materially accelerates delivery.
- Prefer INSPIRE when only the interaction pattern or algorithm is needed.
- Check source identity, relevant licence and technical compatibility proportionately to the reuse.
- Record provenance and the reuse verdict in INTEL.md when the upstream becomes part of the product.

## 5. Product interaction principles

- Main chat is the primary workspace and default entry point.
- Agent work, search and research attach to the originating conversation and report concise, real status there.
- No separate AgentRun button is required in the primary chat flow.
- Internet on/off and Fast/Thorough are real, independent controls.
- Settings and menus are short and self-explanatory; long explanations collapse or appear on demand.
- Keep hierarchy, position, spacing, text scale and responsive behavior consistent.
- Never claim a model, provider, worker, voice engine or server is active until it is available.

## 6. Minimum operational boundaries

Security is not a separate Stage 1 workstream for this personal deployment. Keep practical protections:
- keep API keys and private credentials out of Git and public Pages;
- preserve private user data and explicit provider routing;
- do not silently transfer private context to another provider;
- do not expose administrative/model-runtime ports publicly by default;
- **never enable arbitrary agent code execution without genuine isolated sandboxing and bounded filesystem/process/network/resources**;
- retain basic input validation, safe rendering and recoverable storage writes.

Host deployment, DNS/Tunnel, credentials, billing, paid services and destructive data operations remain owner-controlled. Prepare everything needed, but do not assume access or perform these actions without authorization.

## 7. Stage 1 Definition of Done

Stage 1 is complete only when:
- the root GitHub Pages app is published at the intended revision and loads cleanly;
- real conversations work through the configured primary and useful secondary models;
- streaming, stop, retry, failure and continuity work coherently;
- Internet on/off, online search and Fast/Thorough affect actual requests;
- chat/project memory provides useful automatic context with user control;
- a real chat-native agent can be invoked, or full coding is explicitly placed first in Stage 2 without blocking launch;
- attachments, projects, files and export/import work on supported platforms;
- dictation/read-aloud work on supported paths with honest iOS fallbacks;
- consolidated Stage 1 browser/responsive/RU-EN acceptance passes;
- a SHA-bound server package and short owner setup guide are ready.

A green Pages build alone is not Stage 1 completion. A successful live server/model smoke is separate evidence.

## 8. Verification, status and Git

Use SPECIFIED, IMPLEMENTED, VERIFIED, BLOCKED and DEFERRED precisely. Testing supports delivery: run focused checks during implementation and consolidated browser/storage/voice/release tests at stage gates. Never weaken assertions or claim a pass from a queued/running/cancelled job.

Prefer direct, coherent commits to main for authorized work. Never force-push, rewrite history, bypass branch rules or modify Pages workflow/settings merely to accelerate iteration. Inspect the exact diff and resulting SHA.

## 9. Canonical documents and reporting

- AGENTS.md — this contract.
- NOW.md — operational checkpoint, maximum 100 lines.
- docs/ALANDI_MASTER_PLAN_RU.md — single two-stage acceptance registry.
- docs/ALANDI_CHATGPT_PROJECT_INSTRUCTIONS_RU.md — instructions for ChatGPT Project.
- docs/ENGINEERING_PLAYBOOK.md — concise delivery method.
- INTEL.md — upstream provenance, relevant licences and reuse verdicts.
- docs/archive/ — historical plans, not active instructions.

Report in Russian using WHERE / WHAT / CHECKS / OPEN / NEXT. Distinguish implemented from verified and identify owner-only actions.
