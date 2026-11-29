# aLandi — NOW / checkpoint для немедленного продолжения

Срез: 2026-11-29 · repo `DorpNay/skills-github-pages` · branch `main`
Последний code-bearing SHA: `848d39db543235ae5e4512db1b1300f28907fb43` (support-assets contract/checker/workflow; product mini-edition remains SPECIFIED).
Перед правками подтвердить live `main`, exact checks, PR/issues; этот checkpoint может быть впереди отдельным docs-only commit.
Canon: AGENTS.md v4.0 · P0–P8: `docs/ALANDI_MASTER_PLAN_RU.md` · источники/лицензии: `INTEL.md`.

## Owner gates и инварианты
- Main-first, exact parent + CAS fast-forward; без force-push/rebase/reset.
- Без отдельного узкого approval: не merge/close PR, destructive delete/branch, deploy/manual Pages deploy, Pages workflow/settings, DNS/Tunnel/host/firewall/secrets/permissions, billing.
- Pages auto-publish защищён; обычный main commit может вызвать штатный build.
- Direct chat — default; нет silent provider/model fallback, private prompt/file/voice transfer или hidden-reasoning storage.
- Самую большую основную чат-модель предоставляет владелец; не скачивать. Не хранить private/heavy/unlicensed weights в Git/Pages.
- VERIFIED только на exact SHA + named environment; CI, Pages, live browser, server/model и device — разные факты.

## Реализация и приоритеты
- P0/P1: root UI и RU/EN продолжаются; aCodingi partial, aNoteBooki можно удерживать на стабильном полезном основании.
- P2/P7: direct chat, scope safeguards и явное per-request consent для альтернативного маршрута сохранены.
- P3 PARTIAL: AgentRun journal/tasks и RU/EN accessible progress meter показывают persisted states; replay/resume cursor across tabs, graph, durable approvals, sandbox и независимые production subagents остаются открытыми. Следующий P3 срез — replay/reconnect поверх существующего event journal; не строить второй event store.
- P4 PARTIAL: Project Source Vault поддерживает tab-memory staging, explicit confirmation, SHA-256 Artifact IDs и typed derivation lineage. LibreOffice Office→PDF остаётся default-off. На code SHA выше: Gateway принимает и валидирует ArtifactRecord, хранит оригинал/производный файл в приватном sidecar `<ALANDI_RAG_PATH>.artifacts/`, SQLite остаётся scope/metadata/lineage index. Authenticated scoped PUT/GET проверяют SHA-256; каталог показывает реальные копии; reingest с изменившейся lineage и delete документа удаляют связанные файлы. UI сохраняет исходный Office File и PDF, карточка предлагает скачать каждую копию, upload failure компенсируется удалением новой записи. Backend tests покрывают source + converted round-trip, scope, integrity и cleanup; E2E утверждает отправку обоих файлов. Это не durable conversion queue, не multi-hop universal converter, не полная File Library version history и не Word/Excel/WOPI editor.
- P4 OPEN: дополнительные форматы/OCR/URL capture, ingestion hardening golden eval, RAG hybrid, Notebook lifecycle/restore, backup retention и deletion policy, unified ArtifactRecord для chat/Notebook/AgentRun outputs.
- P5 SPECIFIED/PARTIAL: решение владельца 2026-11-29: Offline Core — компактная автономная mini-редакция aLandi (локальный чат, research agents из чата, базовый coder, voice/audio, минимальные локальные базы/индексы), **не** установочная/исполняемая основа полного aLandi. Online/Core делят локальную model-neutral память и данные; модели различаются через adapters, schema/version/IDs/conflict rules. Раздельные хранилища согласуются только через owner-controlled server/LAN или encrypted export/import; offline changes ждут reconnect, сторонний cloud sync запрещён. Обе редакции используют cacheable browser shell и local persistence; Settings — один компактный archive, saved/changeable location, auto-attach при offline если архив уже доступен, предупреждение/cancel для активной вкладки и atomic recovery. Полная переносимость всего aLandi между GitHub/другим Git host/компьютером/собственным сервером — отдельное требование. Текущие три Actions-архива (около 14.15 GB по manifest) — только auxiliary support-assets, не mini-edition и не полный installer; сохранить и не дублировать. Issue #197.
- P6 EXPERIMENTAL: Qwen3-TTS 0.6B Base pinned as voice-cloning candidate; voice-profile UI/storage, cloning API, RU/EN/TH and device-latency proof remain open. LFM3-Omni — dialog runtime candidate, not clone model.
- P8 OWNER GATE: live host, DNS/Tunnel, secrets, billing, permissions and manual deployment untouched.

## Source verdicts
- `INTEL.md` содержит версии/лицензии/риски для LifeOS, herdr, Freebuff, Maxun, LibreOffice/Collabora, Coolify, Zoetrope, WanGP, LFM3-Omni, Chatterbox и Qwen3-TTS.
- LifeOS/herdr/Zoetrope: INSPIRE; Freebuff: INSPIRE без передачи private data; Maxun AGPL: no core embed; LibreOffice: local conversion ADAPT, full WOPI DEFER; Coolify: INSPIRE ops; WanGP hosted/paid embed REJECT; Chatterbox DEFER; Qwen3-TTS ADAPT evaluation.
- SQLite official docs reviewed; verdict ADAPT: existing scoped SQLite index + private file sidecar for large binaries. No second DB/service. Backup must include DB + sidecar; app deletion is not forensic erase. Target VPS benchmark remains open.
- Qwen speech tokenizer already exists in pinned model snapshot; do not download a duplicate tokenizer repository.

## Очереди и проверки
- Open PR #195, PR #187, issue #111 and new owner task issue #197 remain open/untouched.
- Docs/contract changes through `50fb3aa3189dd17e94632532394770f045b75de1`; support-assets contract/checker/workflow changes through `848d39db543235ae5e4512db1b1300f28907fb43`. Combined-status API returned no checks for the changed commit chain; exact-head CI/Actions are not VERIFIED.
- Lite Gateway run `46241995584` on `2d411d42`: Python 3.12 and 3.14 SUCCESS; Python 3.13 IN_PROGRESS at snapshot.
- Pages run `46241995133` on `2d411d42`: IN_PROGRESS at snapshot.
- Graphify run `46241995612` on `2d411d42`: IN_PROGRESS at snapshot.
- Independent Quality run `46241935651` on prior E2E SHA `4627b28`: Security, Integrity, Context sentinels SUCCESS; Chromium, root-app smoke and Jekyll IN_PROGRESS. Not exact latest SHA; browser VERIFIED not claimed.
- The initial binary-storage CI exposed a corrupted regex, catalog connection lifetime and v2 schema expectation; they were corrected by subsequent forward commits, and schema regression now expects v4. Do not infer green on the latest SHA until current matrix completes.
- Agent Relay inbox/search found no shared session; no parallel agent work claimed.

## Следующий ход
1. Obtain exact-head Actions evidence for the support-assets workflow/manifest checker changes; connector currently reports no combined statuses, so do not claim VERIFIED.
2. Continue P3 event replay/reconnect over the current journal and P4 source lifecycle/retention/shared ArtifactRecord.
3. Implement issue #197 in order: mini-edition contract/model selection → compact single-archive Settings lifecycle → model-neutral local memory continuity → separate full-aLandi portability. Keep Pages auto-publish and owner-only infrastructure gates untouched.
