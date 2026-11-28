# aLandi — NOW / checkpoint для немедленного продолжения

Ключ продолжения: `oledue` (регистр не важен). Не проси повторять контекст и не пересказывай ориентировку.
Новая сессия: прочитать только NOW.md, строки 1–100; одним batch проверить live main SHA, open PR/issues и Actions exact HEAD; затем читать только owning docs/code/tests следующего шага.

Срез: 2026-11-28 · repo `DorpNay/skills-github-pages` · branch `main`
HEAD перед этим docs-only checkpoint: `b13938aaa73a6051c6359572d1ba688c0f508914`.
Последний code commit: `bf8429c9242569e000f7e067aef4ce47e6187bf1`.
Последний static-guard alignment commit: `b13938aaa73a6051c6359572d1ba688c0f508914`.
Canon: AGENTS.md v4.0 · P0–P8 registry: `docs/ALANDI_MASTER_PLAN_RU.md` · source/license ledger: `INTEL.md`.

## Инварианты и owner gates
- Main-first, exact parent + CAS fast-forward. Без force-push/rebase/reset.
- Никаких merge/close PR, destructive delete, manual/modified Pages deploy/workflow/settings, DNS/Tunnel/host/firewall/secrets/permissions, paid resources или private-data transfer без отдельного узкого approval.
- Pages auto-publish protected; обычный main commit может запускать штатный workflow.
- Direct chat — default; никакого silent model/provider switch, hidden reasoning storage или private prompt/file transfer без per-request approval.
- Every alternate model/provider POST needs a fresh Yes/No before sending. VERIFIED требует exact SHA + environment.

## Состояние продукта
- P0.35.1 mode-selector/Coding sidebar fix реализован в `5c7e50b`; Chromium acceptance ещё не подтверждена.
- P0.35.2 Graphite + Tiffany dark / Pearl + Deep Teal light tokens exist; emblem hue и full visual/WCAG/device acceptance open.
- P1 aCodingi PARTIAL: browser-local folder/file editor, project chat, diff/approval/recovery metadata exist; sandbox, shell and arbitrary command execution unavailable. aNoteBooki stable useful base; expansion frozen.
- P2 direct chat: createChat() defaults to offline/direct. Commit `bf8429c` added request-payload regression: no web_search/read_webpage schemas until explicit web opt-in. CI pending.
- P3 PARTIAL: AgentRun storage/events/migrations exist; generated typed client, replay/reconnect UI, approvals, independent production subagents/isolation open.
- P4 PARTIAL: extraction registry exists; pre-upload conversion staging, durable jobs, unified File Library and Artifact lineage UI open.
- P5 PARTIAL: Service Worker pinned shell cache + storage diagnostics exist. Commit `bf8429c` adds worker cache-status response and UI cached/required/partial state; this is not full Offline Core, dependency closure or network-denied proof.
- P6 EXPERIMENTAL: Whisper/Piper prototypes; personal voice profile/cloning not implemented.
- P7: commit `bf8429c` adds per-failure Yes/No for alternate model/provider routes, typed provider_unavailable, and at most one same-route retry for explicit HTTP 429 with readable Retry-After ≤10 s. Ambiguous chat POST network/5xx errors are not automatically replayed (RFC 9110 rationale in INTEL).
- P8 OWNER GATE: hosting/commercial policy, account/billing, DNS/Tunnel/host changes not authorized.

## GitHub queues
- Open PR #195 (Chromium release gate/provider safety), PR #187 (provider diagnostics/i18n), issue #111 (free-first release gates). Do not merge/close without explicit approval.

## Exact-SHA evidence at checkpoint
- Quality run `#46158510159` on code SHA `bf8429c`: Integrity failed only because the static sentinel still expected the old blanket no-fallback guard; inline JS parse passed. Root-app and Chromium jobs were in progress at last poll.
- Guard updated in `b13938aaa73a6051c6359572d1ba688c0f508914`; new Quality run `#46158698832` targets exact `b13938aaa73a6051c6359572d1ba688c0f508914`. Last poll: Integrity, root-app and Chromium jobs in progress; no conclusion yet.
- Pages run `#46158698308` and Graphify run `#46158698836` target `b13938aaa73a6051c6359572d1ba688c0f508914`; both in progress at last poll.
- get_commit_combined_status returned no standalone statuses; Actions are the evidence source. Do not claim the code slice VERIFIED until exact-head Quality/Chromium completes.
- Earlier Pages/Graphify successes on `5c7e50b` do not verify this newer code.

## Next step
Poll only Quality run `#46158698832` for exact SHA `b13938aaa73a6051c6359572d1ba688c0f508914`. Fix actual failures without weakening tests; preserve the current focused Chromium checks. Then continue P4 pre-upload conversion staging and P5 portability work, not another broad audit.

## Task-oriented reading map
- P2/P7: Master Plan P2/P7, INTEL.md, current provider routing in index.md, tests/e2e/app.spec.mjs.
- P5: Master Plan P5, INTEL.md, sw.js, assets/js/offline-core-ui.js, tests/e2e/offline-shell.spec.mjs.
- P4: Master Plan P4, docs/LOCAL_SOURCE_VAULT_AND_MULTIMODAL_CONVERSION_RU.md, parser/converter source register in INTEL.md.
- P1/P3: owning Master Plan section + docs/AGENT_WORKER_CAPABILITY_AND_SKILL_SAFETY_RU.md + affected runtime/tests.
- P6: Master Plan P6 + voice specs + exact model artifact/license records. P8: Master Plan P8 and INTEL hosting sources.
