# aLandi — NOW / checkpoint

## Current main checkpoint — Direct Chat / audit repair
- **Current main HEAD before this checkpoint:** `4e1bd95bc447235748d7ec2fc171095a526011bc`; latest commit recorded both owner audits and their dispositions. This NOW correction is documentation-only.
- **P2.13/P2.14:** ordinary no-tools Direct Chat uses durable Gateway turns: stable chat/turn IDs, idempotency, one active turn per chat, encrypted prompt/output payloads, content-free sequenced event journal, SSE replay, cancel, restart fencing and browser reload recovery. Persistent client replay cursor and multi-tab coordination remain open.
- **P2.15 partial:** local per-chat metadata manifest records source IDs/types/scopes/inclusion reasons/offsets/character counts/digests; no prompt, memory text or image data URL is persisted. RU/EN meter remains approximate; Source Vault/Notebook BlockRefs, stale-source invalidation, server manifest contract and precise provider tokenizer remain open.
- **P3 AgentRun partial:** token-budget guard preserves trusted system instructions and task head/tail; selected coder Skills come only from the fixed allowlist; Ollama finish/token/timing metrics are captured as safe metadata; synthesis uses water-filled character budgets and head/tail clipping. Metadata is not yet projected in chat UI; worker remains single-slot and tools disabled.
- **P0/site/security audit slice IMPLEMENTED:** Jekyll excludes internal/backend/model/research sources from Pages; SQLite runtime files are ignored; authorized GETs bypass SW cache; missing build revision disables shell caching; SW updates wait for active clients; Gateway rejects known example keys and /readyz caches upstream health without exposing auth configuration.
- **CI hygiene IMPLEMENTED:** committed uv.lock is checked without regeneration; root tests are included in pytest/CI; Python gates use 3.13; Quality Sentinels cover JS/SW/Notebook/Workspace on PRs.
- **Audit sources:** owner-provided stack audit (30 findings) and model/agents audit (16 findings), dated 2026-11-30. INTEL.md records ADAPT/DEFER decisions; no third-party framework, dependency, model, voice, dataset or binary was copied.
- **Exact-head evidence on prior code SHA a87798e:** Gateway workflow #46331963956 FAILED in repository-level test collection on all Python 3.12/3.13/3.14 because scripts/graphify_ui_surface.py imports tinycss2, absent from the locked project environment. Gateway suite itself passed 338 tests on each runtime. Pages #46331963634 SUCCESS; Graphify #46331963938 SUCCESS.
- **Exact current SHA 4e1bd95:** Pages build/deploy #46332107354 SUCCESS. No Gateway, Quality Sentinels/Chromium or Graphify run is recorded against this documentation commit. Do not promote prior-SHA checks to current-HEAD VERIFIED.
- **Known limits:** token sizing is heuristic (not exact tokenizer); no local model benchmark, host hardware/KV measurements, real Ollama/VPS or native-device verification. No published-browser RU/EN/Chromium acceptance on exact current HEAD.
- **Open technical blocker:** add the CI-only tinycss2 dependency to the reproducible locked dev environment (or otherwise remove the undeclared runtime dependency without weakening tests), then rerun the exact-head Gateway matrix. Do not skip the root test or mask the import failure.
- **Other open:** Chromium RU/EN and published-site verification; service-worker update prompt UX; P2.15 Source Vault/Notebook source blocks; P2.16 drafts/attachments/version lifecycle; P2.17 model/route telemetry UI; P3.6 durable reconnect/approvals; owner Gateway/Ollama and native-device checks.
- **Gateway configuration:** ALANDI_CHAT_TURNS_ENABLED=true and a valid owner-generated ALANDI_API_KEY (32+ chars, not an example value). No owner server/infra configuration changed.

## Priorities and queues
- Owner priority: P2 Direct Chat 2.0 plus P0 visual/UI/site/shell/interaction/controllability. Issue #198; preserve all P0 release blockers.
- P2.13/P2.14 incremental and durable turns: partially implemented; exact browser acceptance and owner-server checks remain open.
- P2.15 context assembly/provenance: partial, with local metadata manifest and Gateway-side AgentRun budget guard; Source Vault/Notebook references and exact tokenizer accounting remain open.
- P2.16–P2.20: drafts/attachments/versions, route/model observability, interaction system, shared chat surface and failure/recovery matrix.
- P3 AgentRun store/worker partial; no second event DB or arbitrary tools. P4 Source Vault partial. P5 Offline Core mini-edition specified but not implemented; full portability separate; issue #197. P6 voice candidates not production-ready.
- Open PRs #195 (Chromium release gate/provider safety) and #187 (provider diagnostics localization). Both report mergeability=false and are based on older main SHAs; inspect and reconcile against current main before any merge. Owner authorized merging in this task, but no PR is merge-ready based on current evidence.
- Open issues #198, #197, #111. Support-assets archive (~14.15 GB) is auxiliary only, not Offline Core or full installer; do not duplicate/download the main model.

## Invariants and owner gates
- Direct Chat default; no silent provider/model fallback. Private prompts/files/voice never sent externally without explicit consent.
- No private/heavy/unlicensed assets in public repo/Pages. Largest main chat model is owner-supplied.
- No manual Pages deploy/workflow/settings changes, destructive/branch deletion, DNS/Tunnel/host/firewall/secrets/permissions, billing or external private-data transfer without separate precise authorization.
- Pages auto-publish untouched; ordinary main commits may trigger standard publication.
- VERIFIED means exact SHA + named environment. CI, Pages, published browser, owner server/model and native device are separate evidence.
- Canon: AGENTS.md v4.0; P0–P8 acceptance in docs/ALANDI_MASTER_PLAN_RU.md; sources/licenses/verdicts in INTEL.md. Project Sources are manually synchronized.
