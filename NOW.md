# aLandi — NOW / checkpoint для немедленного продолжения

Срез: 2026-11-29 · repo `DorpNay/skills-github-pages` · branch `main`
Последний code-bearing SHA: `2d411d42a754a567b7c1a24a5ec6ce4099912453`.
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
- P5 PARTIAL: Offline Core pack workflow уже формирует bootstrap, helpers/server-runtime и runtime/speech наборы. Пользовательский запрос уточнён: к финалу собрать **всё нужное для полного развёртывания и работы** в понятные скачиваемые пакеты из собственного репозитория, включая инфраструктуру/runtime/helpers/voice assets/installer/config samples/docs/checksums/licenses; исключение — крупнейшая основная модель, которую предоставляет владелец. Существующие архивы старые и не считать финальным комплектом; загрузка ≠ offline closure/установка/host readiness. Нужна короткая последовательная инструкция владельцу.
- P6 EXPERIMENTAL: Qwen3-TTS 0.6B Base pinned as voice-cloning candidate; voice-profile UI/storage, cloning API, RU/EN/TH and device-latency proof remain open. LFM3-Omni — dialog runtime candidate, not clone model.
- P8 OWNER GATE: live host, DNS/Tunnel, secrets, billing, permissions and manual deployment untouched.

## Source verdicts
- `INTEL.md` содержит версии/лицензии/риски для LifeOS, herdr, Freebuff, Maxun, LibreOffice/Collabora, Coolify, Zoetrope, WanGP, LFM3-Omni, Chatterbox и Qwen3-TTS.
- LifeOS/herdr/Zoetrope: INSPIRE; Freebuff: INSPIRE без передачи private data; Maxun AGPL: no core embed; LibreOffice: local conversion ADAPT, full WOPI DEFER; Coolify: INSPIRE ops; WanGP hosted/paid embed REJECT; Chatterbox DEFER; Qwen3-TTS ADAPT evaluation.
- SQLite official docs reviewed; verdict ADAPT: existing scoped SQLite index + private file sidecar for large binaries. No second DB/service. Backup must include DB + sidecar; app deletion is not forensic erase. Target VPS benchmark remains open.
- Qwen speech tokenizer already exists in pinned model snapshot; do not download a duplicate tokenizer repository.

## Очереди и проверки
- Open PR #195, PR #187 and issue #111 remain untouched.
- Lite Gateway run `46241995584` on `2d411d42`: Python 3.12 and 3.14 SUCCESS; Python 3.13 IN_PROGRESS at snapshot.
- Pages run `46241995133` on `2d411d42`: IN_PROGRESS at snapshot.
- Graphify run `46241995612` on `2d411d42`: IN_PROGRESS at snapshot.
- Independent Quality run `46241935651` on prior E2E SHA `4627b28`: Security, Integrity, Context sentinels SUCCESS; Chromium, root-app smoke and Jekyll IN_PROGRESS. Not exact latest SHA; browser VERIFIED not claimed.
- The initial binary-storage CI exposed a corrupted regex, catalog connection lifetime and v2 schema expectation; they were corrected by subsequent forward commits, and schema regression now expects v4. Do not infer green on the latest SHA until current matrix completes.
- Agent Relay inbox/search found no shared session; no parallel agent work claimed.

## Следующий ход
1. Close latest exact-SHA Gateway/Pages/Graphify/Quality checks and fix only real failures; then update this checkpoint.
2. Continue P3 event replay/reconnect over current journal.
3. Complete P4 source lifecycle/retention and shared ArtifactRecord; then assemble the complete owner-downloadable P5 deployment pack and exact deployment runbook. No manual deploy.
