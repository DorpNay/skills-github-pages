# aLandi — NOW / checkpoint для немедленного продолжения

Срез: 2026-11-29 · repo `DorpNay/skills-github-pages` · branch `main`
Code HEAD на момент snapshot: `69890ce1a71d0b747dfbe3965c950a2ffd3d1851`
NOW обновляется отдельным docs-only commit; перед любыми изменениями всегда получить точный live `main`.
Canon: AGENTS.md v4.0 · P0–P8: `docs/ALANDI_MASTER_PLAN_RU.md` · внешние источники/лицензии: `INTEL.md`.

## Owner gates и инварианты
- Main-first, exact parent + CAS fast-forward; без force-push/rebase/reset.
- Не merge/close PR, не делать destructive delete, не deploy/manual deploy Pages, не менять Pages workflow/settings, DNS/Tunnel/host/firewall/secrets/permissions, billing без отдельного узкого approval.
- Pages auto-publish защищён; обычный main commit может запустить штатный build.
- Direct chat — default. Нет silent provider/model fallback, private prompt/file/voice transfer или hidden-reasoning storage.
- Самую большую основную чат-модель предоставляет владелец; не скачивать. Никакие тяжёлые/private/unlicensed веса не хранить в Git/Pages.
- VERIFIED только по exact SHA + environment; CI, Pages, server/model и device — разные среды.

## Срез реализации
- P0/P1: root UI и RU/EN продолжают развиваться; aCodingi partial, aNoteBooki удерживается на полезном стабильном базисе.
- P2/P7: direct chat и per-request alternate-route consent/retry safeguards сохранены.
- P3 PARTIAL: AgentRun journal/tasks существуют. Commit `ae28138e` добавил RU/EN accessible progress meter из persisted Gateway states (settled/leased/queued/failed/cancelled/unknown); не использует model-generated percentages. Replay across tabs, graph view, durable approvals, sandboxed execution и независимые production subagents остаются открытыми.
- P4 PARTIAL: Source Vault staged scoped import и SHA-256 существуют. Commit `ec94523b` добавил default-off local LibreOffice Office-to-PDF endpoint + explicit pre-upload UI action; `78edd832` выровнял capability test. Commit `69890ce1` добавил content-addressed Artifact ID, schema v1, kind/timestamp, parent Artifact ID и typed derivation metadata для Office→PDF; Source Vault показывает lineage. Durable jobs, original-byte retention, unified Library/versioning и Collabora/WOPI editor открыты.
- P5 PARTIAL: `docs/ALANDI_OFFLINE_CORE_PACK_RU.md` и Actions builder формируют bootstrap, helpers/server-runtime и runtime/speech. Загрузка и checksum ≠ установка, offline closure, parity или host readiness.
- P6 EXPERIMENTAL: Qwen3-TTS 0.6B Base pinned in `models/artifacts.manifest.json` as a voice-cloning candidate. No aLandi voice-profile UI/storage, cloning API, RU/EN/TH/device latency proof or barge-in acceptance. Qwen lists RU but not TH; LFM3-Omni is a dialog-runtime candidate, not the clone model.
- P8 OWNER GATE: production host, DNS/Tunnel, secrets, billing, permissions and manual deployment untouched.

## Source decisions
- `INTEL.md` has current upstream/license/verdict notes for LifeOS, herdr, Freebuff, Maxun, LibreOffice/Collabora, Coolify, Zoetrope, WanGP, LFM3-Omni, Chatterbox and Qwen3-TTS.
- LifeOS/herdr/Zoetrope: INSPIRE; Freebuff: INSPIRE only, no private data; Maxun AGPL: no core embed; LibreOffice: local PDF conversion ADAPT, full WOPI editor DEFER; Coolify: INSPIRE ops; WanGP paid/hosted embed: REJECT; Chatterbox archived: DEFER; Qwen3-TTS: ADAPT evaluation.
- Qwen speech tokenizer is already in the pinned model snapshot; do not download a duplicate tokenizer repository.

## Exact queues and checks
- Open PR #195, PR #187 and issue #111 remain untouched.
- Gateway Lite run `46239439809` on `78edd832`: Python 3.12/3.13/3.14 all SUCCESS.
- Pages run `46239673805` on `ae28138e`: SUCCESS.
- Graphify run `46239674203` on `ae28138e`: SUCCESS.
- Independent Quality run `46239674282` on `ae28138e`: Security, Context and Integrity sentinels SUCCESS; Chromium, root-app smoke and Jekyll were IN_PROGRESS at last poll. Do not claim browser VERIFIED until final result.
- New Offline Core pack run `46239515766` on `9c1d9b1`: resolver and bootstrap/manifest job SUCCESS; bootstrap artifact 87 KB and helpers/server-runtime artifact 5.12 GB are ready; ASR/TTS/voice artifact still IN_PROGRESS at last poll.
- Previous pack run `46239022113` completed three artifacts (bootstrap 84 KB, helpers 5.12 GB, runtime/speech 8.57 GB); its bootstrap predates the Office addition. Both pack runs have artifacts with 90-day expiry.
- Agent Relay manual inbox/search found no shared session; no parallel agent work was claimed.

## Latest implementation
- `69890ce1`: Project Source Vault now records stable content-addressed Artifact IDs and typed parent/derivation metadata for converted documents; regression asserts source/output hash linkage. Exact-head Actions are running/queued. This is metadata provenance, not durable original-binary storage.

## Next
Continue P4 immutable original/derived binary persistence with scope-aware retention/deletion, then wire the shared ArtifactRecord into chat/Notebook/AgentRun outputs. Continue P3 replay/reconnect UI over the existing AgentRun event journal; do not introduce a second event store. Keep the three-part Offline Core acquisition set as the single owner download handoff; it is split because a single artifact would exceed practical GitHub artifact limits.
