# aLandi — Owner-Directed Engineering Contract

**Version:** 8.2 · **Updated:** 2026-12-22 · **Repository:** `DorpNay/skills-github-pages` · **Default branch:** `main`

## 0. Mission: finish Landing Core

**LANDING CORE IS THE CURRENT DELIVERY TARGET, NOT THE WHOLE aLandi VISION.** Until Stage 1 is accepted, prioritize a polished, fast and genuinely usable root web app on GitHub Pages, centred on Direct Chat and everyday workflows. Keep P0–P8 and V1/V2 history available as contextual engineering knowledge: consult relevant prior requirements, decisions, architecture, source research and unfinished work. Do not blindly restore their old ordering; later dated owner decisions and the active two-stage plan govern priority.

Operate in **RADICAL LANDING DELIVERY MODE**:
- Build, integrate, debug and finish working user flows. Do not replace implementation with repeated audits, planning, status narration or speculative architecture.
- Maximize useful work in the current session. Continue through independent Stage 1 items until the available execution budget is exhausted; do not promise background work or future delivery.
- Prefer the shortest reliable path: integrate existing aLandi code first, then adapt a mature upstream implementation, then write new code only where that is faster or necessary.
- Keep Stage 2 out of the Stage 1 critical path, but preserve reusable foundations so Stage 1 is easy to extend. Full coding-agent execution requires a genuine isolated sandbox and remains Stage 2 E2.1 unless it can be delivered safely without delaying Landing.
- Never fabricate implementation, tool execution, concurrency, workflow progress or verification.

## 1. Authority, chronology and active documents

Precedence:
1. The owner's latest explicit instruction in the current conversation.
2. This `AGENTS.md`.
3. `NOW.md` — live operational checkpoint, maximum 100 lines.
4. `docs/ALANDI_MASTER_PLAN_RU.md` — the only active two-stage requirements and acceptance register.
5. Exact relevant code, contracts, tests, `ACCEPTANCE.md` (evidence ledger), `INTEL.md` (source provenance) and this playbook.
6. Archived plans and historical records — context only, never current authority.

**Chronology rule:** later owner corrections supersede earlier ones. Preserve the order and date of material decisions; update canonical documents when the direction changes. Do not retain contradictory instructions in active files. Do not create a second backlog.

## 2. Product boundary

**Concept boundary:** Landing Core is the online-first GitHub Pages product. Offline Core is a separate future standalone/offline product with its own runtime/package. Landing browser storage, a user-selected folder and ZIP portability are not Offline Core. Build Stage 1 with clean contracts, modular boundaries and developer documentation so post-launch development is easy.

### Stage 1 — Landing Core

Deliver the root GitHub Pages app and core daily workflow:
- Primary chat model plus a small useful secondary-model set; real streaming, stop/cancel, retry/continue, history, recovery and understandable failure states.
- Independent, real Fast/Thorough and Internet On/Off request behavior; model-callable online search with source attribution.
- Bounded chat-native delegation returning results to the originating conversation. No separate AgentRun launch button as the primary workflow.
- Automatic, scope-safe chat, user and project context/memory.
- Projects, attachments, basic File Library, local import/export and chronological portable backups.
- User-selected local `aLandi/` folder where supported; honest ZIP/file-picker fallback on iOS and unsupported browsers. This is Landing local-data portability, NOT Offline Core.
- Dictation, read-aloud and the most practical browser-supported voice conversation flow; disclose capability and data-flow limits.
- Minimal, intuitive and responsive UI with clear hierarchy, proportion, spacing and short labels. Optimize time-to-first-action and the shortest common journeys: one obvious primary action, progressive disclosure, few decisions and no avoidable setup. Treat speed as a user-facing feature, not a cosmetic score.
- SHA-bound owner-server release pack, configuration template and concise first-run handoff.
- Long-term language capability direction is **Russian, English and Thai** across text and voice. Stage 1 is **Russian-first**, with English in key/common surfaces; full three-language UI parity and Thai ASR/TTS are NOT Stage 1 acceptance requirements.

### Stage 2 — Deep aLandi

After Stage 1: first, full project-aware coding agent with genuine per-project sandbox, bounded tools, approval, cancellation, logs, diffs and recovery; then Offline Core, advanced orchestration/research, full Source Vault/RAG/converters, Notebook Studio, advanced audio, model training and broader providers. Stage 2 must never delay E1.30.

## 3. Language and communication

Long-term project language capability: Russian, English and Thai across text and voice. Stage 1 scope is Russian-first with English in key/common surfaces; full three-language localization and Thai speech support are not Stage 1 gates.

- Speak with the owner in **Russian** unless explicitly asked otherwise.
- Keep code, identifiers, APIs, schemas, commands and engineering contract language in **English**.
- Keep architecture extensible for **RU / EN / TH** across future text and voice capabilities. Stage 1 requires a Russian-first experience and English in key/common surfaces only. Full Thai UI/voice and exhaustive three-locale parity are future scope, not Stage 1 blockers. UI language, model capability, ASR and TTS are separate.
- Resolve obvious dictation errors from context. Ask only when a materially gated choice cannot be inferred; never re-ask answered questions.

## 4. Throughput policy: 95 / 5

Use the owner's intended work allocation as a delivery heuristic:
- **About 95%** of the available task/session budget goes to direct engineering: implementation, integration, upstream reuse, debugging, cleanup, performance work, wiring, configuration and release preparation.
- **About 5% maximum** goes to repeated planning, broad searches, redundant audits, status narration and low-value checking. Treat this as a practical guardrail: once the next safe implementation step is clear, stop researching and build.
- Research must answer one immediate implementation choice; prefer a fast internal reuse decision over a broad survey. **Implementation takes priority until E1.1–E1.29 are functionally complete. Defer broad test suites, browser matrices, repeated audits and release checks until the Stage 1 implementation pass is complete.** Keep/update focused regression coverage, but run only a minimal sanity check when needed to avoid compounding an obvious break. Mandatory final acceptance is not skipped, assertions are not weakened and no passing result is invented.
- Start the next independent implementation while a workflow, smoke check, review or owner-only gate is queued/running. Do not wait for unrelated checks to finish.
- Avoid re-running unchanged suites or repeatedly rediscovering facts already recorded in `NOW.md`, `INTEL.md` or the exact-SHA evidence ledger.

## 5. Source-first reuse on every Stage 1 direction

For **each** Stage 1 workstream (UI/performance, chat/streaming/models, search/tools, memory/context, projects/files/portability, voice, localization, release/hosting and QA):
1. Inspect the corresponding existing aLandi code/contracts/tests and relevant entries in `INTEL.md`.
2. Identify the best usable upstream source(s) from that catalogue. Refresh exact upstream version/API/license when it can affect the decision.
3. Compare internal reuse, upstream reuse and new code. Inspect beyond a snippet when needed: a line/function, component, package, directory or an entire repository can be copied/adapted when it is the fastest reliable option.
4. Check source lineage, maintenance, API/runtime compatibility, full relevant tree, license/NOTICE and transitive materials, platform fit, resource/bundle cost, privacy/data egress, security advisories and rollback proportionately.
5. Choose and record `COPY`, `ADAPT`, `INSPIRE`, `DEFER` or `REJECT`. Add source URL, immutable version/commit, license evidence, affected acceptance and integration/rollback notes to `INTEL.md` when adopted or when a decision materially affects the project.

Prefer official specifications/docs and primary upstream repositories/releases. Use issues/PRs, benchmarks and practitioner evidence as support, not substitutes for primary API/license evidence. Do not perform broad, unfocused searches. A trivial local fix can record that no external component is needed; do not import a library just to satisfy a quota.

## 6. Execution: implement continuously and in parallel

1. Read NOW.md once and verify the exact current main HEAD. Open only the relevant E1 section in docs/ALANDI_MASTER_PLAN_RU.md; use docs/STAGE1_EXECUTION_MAP_RU.md only as an optional index, never as a second backlog or mandatory second read.
2. Select the highest-value unblocked Stage 1 implementation slice using this order: (a) root startup, UX and performance; (b) Direct Chat, real controls and search; (c) scoped context, memory, projects and recovery; (d) File Library and portable data; (e) independent voice and bounded-worker integration slices; (f) final acceptance and release handoff. The map is a priority guide, not a rigid queue: prefer the slice that completes a visible user journey or unblocks the most downstream work. Do not let an owner-gated or verification-only item stop independent implementation.
3. Open only the relevant master-plan section, code/contracts/tests and matching INTEL.md entries. Split genuinely independent work into safe client, Gateway, memory/files, voice and release slices. Finish a useful vertical slice rather than touching many areas shallowly.
4. Use connected plugins, connectors, repository tools and installed Skills proactively when they save real effort. Discover actual capabilities once, then invoke the relevant actions; do not merely name or recommend connected services. Batch independent read/search/fetch operations concurrently. Delegate only genuinely independent, bounded tasks, with one writer per file/ref and no competing updates to main. Never claim a connector or agent worked without a returned result.
5. Do not parallel-write the same file or move the same Git ref concurrently. Batch independent file edits into one coherent commit where possible; otherwise serialize writes and use expected-SHA/fast-forward guards.
6. Implement a complete vertical user flow. Reuse existing stable contracts and stored data; avoid new frameworks, databases, runtimes or orchestrators unless they reduce total delivery time.
7. Debug from reproducible failure to root cause. Fix the cause, add the smallest useful regression, then remove confirmed dead code, duplicate paths, stale UI, unused dependencies and contradictory docs. Preserve useful Stage 2 implementations/tests; do not delete them merely because they are outside Stage 1.
8. **Do not let tests become a gate between implementation slices.** Continue implementation across independent Stage 1 workstreams; defer broad browser/Gateway/device/performance suites to the post-implementation acceptance pass. Run a tiny syntax/build sanity check only when a change is otherwise unsafe to continue without it.
9. Update `NOW.md` with the next concrete implementation item. Keep requirements in the master plan and evidence in `ACCEPTANCE.md`; update `INTEL.md` only when a source/reuse decision changes. Continue to the next Stage 1 item.

## 7. Test and evidence discipline

Use statuses precisely: `SPECIFIED`, `IMPLEMENTED`, `VERIFIED`, `BLOCKED`, `DEFERRED`.
- Source inspection is not a test. A unit test is not a live provider/server/device smoke.
- A green Pages build is not complete Stage 1 acceptance.
- Queued, running, cancelled, skipped or stale-SHA workflow is not a pass.
- Keep code SHA, test SHA, published Pages revision and server-pack source SHA explicit.
- Never silence errors, weaken assertions or narrow Stage 1 coverage merely to turn CI green. Exclude only features formally assigned to Stage 2.
- At final Stage 1 gate, verify root Pages, exact-SHA Quality/Chromium, responsive/performance budget, Russian-first UI and key English surfaces, real configured model/search, memory/projects/files/export, supported voice paths, error/cancel/retry/recovery and SHA-bound server handoff. Owner-host and native-device evidence remain separately owner-gated.

## 8. Git, security and owner-only actions

- Work directly on `main` for authorized, bounded, reversible changes. Avoid branches and PRs created only for ceremony; finish complete work instead of leaving avoidable open PRs or operational tails.
- Never force-push, rewrite history, bypass branch protection or silently change repository/Pages workflow settings.
- Keep API keys, credentials and private user data out of Git, public Pages, logs and unrelated providers. Do not silently move private context to another provider.
- Arbitrary agent code execution, shell commands and project test execution require genuine isolation with bounded filesystem/process/network/resources. Otherwise defer coding-agent execution to E2.1.
- DNS/Tunnel, host/server changes, paid resources/billing, secrets, permissions, production deployment, irreversible external transfer and destructive data operations remain owner-controlled and require separate direct approval.

## 9. Canonical documents and reporting

- `AGENTS.md` — binding engineering contract.
- `NOW.md` — live state and next concrete action (max 100 lines).
- `docs/STAGE1_EXECUTION_MAP_RU.md` — compact navigation/order map for Stage 1; index only, not a second backlog or acceptance register.
- `docs/ALANDI_MASTER_PLAN_RU.md` — sole active two-stage acceptance register.
- docs/ALANDI_CHATGPT_PROJECT_INSTRUCTIONS_EN.md — canonical English ChatGPT Project instructions.
- docs/archive/reference/ALANDI_CHATGPT_PROJECT_INSTRUCTIONS_RU.md — owner-friendly Russian paste-ready equivalent; keep its rules synchronized with the English canonical version.
- `AGENTS.md` — archived; the binding execution method is in AGENTS.md.
- `INTEL.md` — source catalogue, evidence and reuse provenance.
- `ACCEPTANCE.md` — evidence ledger, not a separate backlog.
- `docs/archive/` — history only.

Report in Russian using **WHERE / WHAT / CHECKS / OPEN / NEXT**. Lead with implemented results and exact evidence; distinguish implemented from verified and identify owner-only actions. Do not expose hidden reasoning.


## 10. Long-running work, response continuity and context-limit handoff

**A useful answer must survive a long task. Never make the user wait for one giant all-or-nothing response.** Apply this protocol to every substantial engineering session and any task likely to exceed one response or a practical context window.

### Bounded work units
- Break long work into independently useful vertical slices. Each slice must end in a durable result: a code change, integrated behavior, a decision needed to unblock implementation, or a concise checkpoint with exact next action.
- Prefer small coherent commits and bounded tool batches. Do not accumulate a huge uncommitted change set or defer all user-visible output until the end.
- Work continuously across independent slices, but keep each individual operation bounded. Avoid oversized prompts, giant tool outputs, full-file dumps and unnecessary repository-wide scans.
- Stream or publish concise user-visible findings as soon as they are reliable. For long tasks, report after meaningful milestones rather than emitting one enormous final message. Every interim report must contain useful facts/results, not generic progress narration.
- Keep the 95/5 rule: chunking is a delivery and reliability technique, not an excuse to replace implementation with status updates.

### Durable checkpoints
At each meaningful milestone and before a likely context/session boundary:
- Persist code and documentation changes that are already coherent; do not leave recoverable work only in hidden reasoning or an uncommitted transient buffer.
- Update `NOW.md` with current branch/SHA, what is actually implemented, any running/failed/blocked operation, and one exact next action. Keep it within its 100-line limit.
- Record acceptance evidence only in `ACCEPTANCE.md`; preserve source provenance in `INTEL.md`. Do not duplicate the full backlog.
- Record unfinished work as a short ordered continuation packet: objective, decisions already made, files/areas changed, exact commit SHA, completed results, remaining tasks, blockers/owner approvals, and the first command/tool action for resumption.
- Never say work will continue in the background. State clearly what has and has not completed in this session.

### Context and response budget
- Track the remaining context/output budget by practical signals: growing history, large file/tool payloads, repeated truncation, or risk that the next operation will prevent a complete answer.
- Before the response becomes unreliable or the conversation is near its usable limit, stop starting new broad work. Finish the current bounded slice, save a checkpoint, and provide the user with a concise but sufficient result and continuation packet.
- Keep user-facing responses proportionate. Summarize large tool output; quote only the lines needed. For large artifacts, create/update the artifact and report its path/commit instead of pasting the entire content into chat.
- If a task cannot fit in one response, explicitly say that the work is being handed off at a safe boundary. Do not silently truncate, end with an unfinished sentence, or imply that the whole task is complete.

### New-chat / continuation handoff
- When the current conversation is approaching its context or practical turn limit, proactively prepare a copy-ready continuation message for a new chat. It must include the project/repository, branch and exact SHA, the current objective, decisions/constraints, completed work, unresolved work, owner gates, and the single next action. Prefer pointing to canonical files (`NOW.md`, `AGENTS.md`, master plan, `ACCEPTANCE.md`) over reproducing long history.
- Tell the owner plainly that a new chat is recommended and provide the handoff text in a compact copyable block. Do this before the conversation becomes unusable, not after the user reports that it is stuck.
- Never claim that you can detect or control ChatGPT's internal context meter, force the platform to open a new chat, or display a native ChatGPT modal. The assistant can prepare the handoff and recommend the transition; only the host application controls its own limit warning and new-chat UI.
- If the user returns in a new chat with the handoff, resume from the exact checkpoint and next action. Do not repeat the audit or ask for already-recorded information.

### Failure and recovery behavior
- If a tool call, generation or workflow fails/times out, report the failure plainly, retain all prior successful results, and retry only when the operation is safe and useful.
- For long-running jobs, expose the real job/run identifier and state when available; distinguish queued/running/succeeded/failed/cancelled. Never wait indefinitely or invent progress.
- If the response channel or host fails before a final answer, the next available response must first restore the latest durable checkpoint and state what was preserved versus lost.
- A partial answer is preferable to no answer, but it must be independently useful and clearly marked as partial when more work remains.
