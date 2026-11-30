# aLandi — NOW / checkpoint

## Current main checkpoint — Direct Chat / audit repair
- **Current main HEAD:** \`a87798ef21828704c09989ce80d5b85fe998b8ff\`; bounded stack/model audit repair is in main, with a follow-up test-contract commit.
- **P2.13/P2.14:** ordinary no-tools Direct Chat uses durable Gateway turns: stable chat/turn IDs, idempotency, one active turn per chat, encrypted prompt/output payloads, content-free sequenced event journal, SSE replay, cancel, restart fencing and browser reload recovery. Persistent client replay cursor and multi-tab coordination remain open.
- **P2.15 partial:** local per-chat metadata manifest records source IDs/types/scopes/inclusion reasons/offsets/character counts/digests; no prompt, memory text or image data URL is persisted. RU/EN meter remains approximate; Source Vault/Notebook BlockRefs, stale-source invalidation, server manifest contract and precise provider tokenizer remain open.
- **P3 AgentRun slice:** token-budget guard preserves trusted system instructions and task head/tail; selected coder Skills come only from the fixed allowlist; Ollama done_reason, prompt/completion counts, load/prefill/decode timing and estimated throughput are captured in encrypted output and exposed as safe run metadata; synthesis uses water-filled character budgets and head/tail clipping. Metadata is not yet projected in the chat UI.
- **P0/site/security slice:** Jekyll now explicitly excludes internal/backend/model/research sources from Pages; SQLite runtime files are ignored; authorized GETs bypass SW cache; missing build revision disables shell caching; SW updates wait instead of forcing takeover of open clients; Gateway rejects known example keys and /readyz caches upstream health for 5 seconds without exposing auth configuration.
- **CI hygiene:** committed uv.lock is checked without regeneration; root tests are included in pytest and CI; Python gates use 3.13; Quality Sentinels cover JS/SW/Notebook/Workspace on PRs.
- **Audit sources:** owner-provided stack audit (30 findings) and model/agents audit (16 findings), both dated 2026-11-30 and based on read-only code inspection. INTEL.md contains adopted/deferred verdicts; proposals were not applied blindly.
- **Checks:** prior Gateway run #46331805043 on 22ecfc3 had 335 passed / 3 failed only because legacy assertions still expected public auth_configured; assertions updated. New Gateway run #46331963956, Pages #46331963634 and Graphify #46331963938 are against exact current SHA and were queued/in progress at checkpoint. Pages #46331885522 succeeded on 0e14e61; Graphify #46331885827 succeeded on same SHA.
- **Known limits:** token sizing is heuristic (not exact tokenizer); no local model benchmark, no host hardware/KV measurements, no real Ollama/VPS/native-device verification. AgentRun still runs one bounded worker/inference slot and tools remain disabled.
- **Deferred audit items:** Node lock/Ruff supply-chain lane; dependency cooldown override/version audit; CSP/inline-JS extraction/SRI; repository history cleanup/license decision; model-context autosizing, sampling, keep_alive/residency, CPU tuning, KV/PSI monitor and morphology/RAG tuning pending evidence.
- **Open:** Chromium RU/EN and published-site verification on the latest exact SHA; service-worker update prompt UX; P2.15 Source Vault/Notebook source blocks; P2.16 drafts/attachments/version lifecycle; P2.17 model/route telemetry UI; P3.6 durable reconnect/approvals; live owner Gateway/Ollama and native-device checks.
- **Gateway configuration:** ALANDI_CHAT_TURNS_ENABLED=true and a valid owner-generated ALANDI_API_KEY (32+ chars, not an example value). No owner server/infra configuration changed.

## Priorities and queues
- Owner priority: P2 Direct Chat 2.0 plus P0 visual/UI/site/shell/interaction/controllability. Issue #198; preserve all P0 release blockers.
- P2.13/P2.14 incremental and durable turns: partially implemented; exact browser acceptance and owner-server checks remain open.
- P2.15 context assembly/provenance: partial, with local metadata manifest and Gateway-side AgentRun budget guard; Source Vault/Notebook references and exact tokenizer accounting remain open.
- P2.16–P2.20: drafts/attachments/versions, route/model observability, interaction system, shared chat surface and failure/recovery matrix.
- P3 AgentRun store/worker partial; no second event DB or arbitrary tools. P4 Source Vault partial. P5 Offline Core mini-edition specified but not implemented; full portability separate; issue #197. P6 voice candidates not production-ready.
- Open PRs #195 (Chromium release gate/provider safety), #187 (provider diagnostics localization). Open issues #198, #197, #111. No PR merged/closed.
- Support-assets archive (~14.15 GB) is auxiliary only, not Offline Core or full installer; do not duplicate/download the main model.

## Invariants and owner gates
- Direct Chat default; no silent provider/model fallback. Private prompts/files/voice never sent externally without explicit consent.
- No private/heavy/unlicensed assets in public repo/Pages. Largest main chat model is owner-supplied.
- No manual Pages deploy/workflow/settings changes, merge/close PR, destructive/branch deletion, DNS/Tunnel/host/firewall/secrets/permissions, billing or external private-data transfer without separate precise authorization.
- Pages auto-publish untouched; ordinary main commits may trigger standard publication.
- VERIFIED means exact SHA + named environment. CI, Pages, published browser, owner server/model and native device are separate evidence.
- Canon: AGENTS.md v4.0; P0–P8 acceptance in docs/ALANDI_MASTER_PLAN_RU.md; sources/licenses/verdicts in INTEL.md. Project Sources are manually synchronized.
