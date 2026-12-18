# aLandi Engineering Playbook

**Version:** 2.0 · **Updated:** 2026-12-11  
**Authority:** operational companion to root AGENTS.md. ACCEPTANCE.md is the sole live status/evidence ledger (1.1–9.4); the two-stage master plan defines scope and priorities only.

## 1. Default mode: RADICAL LANDING DELIVERY

Ship Stage 1 — Landing Core — as a coherent, useful application on the root GitHub Pages route. Do not optimize for the number of completed checkboxes or the depth of architectural paperwork.

Prioritize user-visible outcomes:
1. Main chat works with the configured primary model.
2. Useful small models, Fast/Thorough and Internet on/off work in real request behavior.
3. Chat and project memory provide natural continuity.
4. A chat-native agent handles bounded delegated tasks without a separate AgentRun launch button.
5. Files, projects, voice and local export support normal daily use.
6. The interface is minimal, quick, polished and intuitive.
7. The owner receives a prepared, SHA-bound server package and short first-run procedure.

## 2. Slice selection

Order:
1. Blockers in the main Pages → chat → response path.
2. Chat controls, search and model routing.
3. Chat/project memory and continuity.
4. Chat-native agent delegation.
5. File/attachment handling and export/import.
6. Dictation, read-aloud and practical voice conversation.
7. Visual/ergonomic improvements to the main experience.
8. Server release packaging and first-run setup.
9. Stage 2 features only after the Stage 1 path is healthy.

Stage 2 may be implemented early only when it is a direct dependency of Stage 1 and clearly reduces total work.

## 3. Fast implementation and upstream reuse

For each requirement:
1. Inspect the smallest relevant area of the current implementation.
2. Identify whether an in-repo component already does most of the work.
3. Search for a mature external implementation only when reuse can shorten delivery or materially improve behavior.
4. Prefer a small adapter or direct reuse over a new framework, service, database or orchestrator.
5. Check upstream identity, relevant licence, compatibility, maintenance and integration cost proportionately to the reuse.
6. Implement a complete user-visible flow, including a meaningful unavailable/error state.
7. Record provenance and COPY / ADAPT / INSPIRE / DEFER / REJECT in INTEL.md when a source becomes part of the product.

Do not perform broad, open-ended source sweeps by default. Research must answer a concrete implementation question.

## 4. Integration rules

- Main chat stays the user's primary workspace.
- The model may request a bounded worker when explicitly asked or when a subtask clearly benefits from delegation. The result returns to the originating chat.
- Internet access, online search and Fast/Thorough are independent controls with real request-level effects.
- Memory scopes remain intelligible: chat, project and user memory are not interchangeable.
- Local export is understandable and chronological. Use a folder permission where supported; fall back to ZIP/download + file picker on constrained browsers such as iOS Safari.
- The Offline-Core folder may be reserved in Stage 1. The Offline Core runtime/product is Stage 2.
- Planned features may use a short tooltip or popover. They must not fake a connection, running state or output.

## 5. UI ergonomics

Prefer one obvious primary action per surface; compact labels and menus; clear heading/subheading/body hierarchy; stable placement of frequent chat controls; expandable explanations instead of long settings paragraphs; sensible whitespace/proportions; consistent keyboard, touch and responsive behavior; short, natural RU/EN copy.

Do not expose internal module names or orchestration detail unless it helps the user make a decision.

## 6. Testing without blocking delivery

Testing is part of implementation, but exhaustive checking must not become a reason to postpone building the main product.

During implementation:
- run the narrowest useful test for changed behavior;
- smoke-check the affected path after meaningful integration;
- preserve assertions and do not fabricate passes;
- avoid rerunning unchanged, expensive suites after every minor edit.

At milestones:
- run consolidated Gateway/API and browser checks for affected features;
- cover RU/EN, mobile/desktop, memory persistence, cancellation/retry and real request payloads where relevant;
- run the full Stage 1 release matrix once the product path is assembled.

At release, verify exact code SHA, Pages build/published route and the prepared server release package. Keep live owner-server/model and native-device evidence separate from CI evidence.

## 7. Security and operational boundaries

Security is not the central Stage 1 workstream for this personal deployment. Keep practical protections: do not commit secrets, expose credentials or silently move private context to a different provider. Do not expand security scope unless a concrete defect blocks delivery.

The exception is agent code execution: a real isolated sandbox is mandatory before arbitrary code, shell commands or project test execution are exposed to an agent.

Credentials, paid resources, host/DNS/Tunnel changes, account permissions and production operations remain owner-controlled. Prepare the package and instructions; do not assume owner access.

## 8. Reporting

Report in Russian:
- WHERE — repository, branch, SHA and surface.
- WHAT — user-visible change and Stage 1/Stage 2 acceptance IDs.
- CHECKS — exact relevant evidence.
- OPEN — unverified behavior and owner dependencies.
- NEXT — one concrete implementation action.
