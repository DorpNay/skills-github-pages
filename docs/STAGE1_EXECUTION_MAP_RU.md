# aLandi — Stage 1 Execution Map

**Назначение:** открыть текущую рабочую точку за минуты, не перечитывая историю и весь backlog.  
**Область:** Stage 1 — Landing Core.  
**Это навигация, не второй backlog:** единственные active requirements/acceptance IDs находятся в [ALANDI_MASTER_PLAN_RU.md](ALANDI_MASTER_PLAN_RU.md); фактическое состояние — в [NOW.md](../NOW.md), evidence — в [ACCEPTANCE.md](../ACCEPTANCE.md).

## Быстрый старт каждой сессии

1. Прочитать только [NOW.md](../NOW.md) и этот файл; сверить актуальный HEAD main.
2. Выбрать следующий незавершённый, разблокированный implementation slice по приоритету ниже. Не начинать с аудита.
3. Открыть только соответствующий фрагмент [master plan](ALANDI_MASTER_PLAN_RU.md), entry points/tests и относящиеся к задаче записи [INTEL.md](../INTEL.md).
4. Сразу реализовать целый пользовательский путь. Добавить небольшую адресную регрессию, но не ждать её или несвязанный CI перед следующим независимым срезом.
5. Зафиксировать точный результат и одно следующее действие в NOW. Проверки широкого охвата оставить на общий Stage 1 acceptance.

Не перечитывать архивы, master plan целиком или уже проверенные source notes без конкретной причины.

## Приоритет — критический пользовательский путь

Порядок отражает ценность и зависимости, а не жёсткую нумерацию. Внутри группы бери самый короткий unblocked путь, который даёт видимый результат или снимает блокировку следующих работ.

| Приоритет | Acceptance IDs | Результат | Основные точки входа |
|---|---|---|---|
| 1. Root experience, startup and speed | E1.1–E1.5 | Понятный root Landing, non-blocking startup, responsive UI, русский-first путь и честные Planned states. Сначала убрать задержки первого экрана/первого действия; не добавлять тяжёлые библиотеки без измеримого выигрыша. | index.md, assets/js/app.js, assets/css/, sw.js, docs/ALANDI_DESIGN_SYSTEM_RU.md; tests/e2e/landing.spec.mjs, tests/e2e/theme-contrast.spec.mjs |
| 2. Direct Chat, real controls and search | E1.6, E1.8–E1.12 | Надёжный путь: новый чат → сообщение → streaming → Stop/Retry/Continue → recovery/history. Fast/Thorough и Internet On/Off реально независимы; модель может вызвать online search с атрибуцией; только подключённые tools/Skills. E1.7 provider/BYOK lifecycle исключён из Stage 1 release gate owner override от 2026-12-21. | assets/js/app.js, gateway/app.py, gateway/providers.py, gateway/routing.py, gateway/contracts/; tests/e2e/app.spec.mjs, tests/e2e/context-budget.spec.mjs, gateway/tests/test_app.py |
| 3. Context, memory, projects and continuity | E1.16–E1.20 | Автоматический контекст с изоляцией user/project/chat; память и project instructions; корректная смена scope; история, drafts, reload/recovery и проекты без потери данных. | gateway/memory/, gateway/agent_runtime/context.py, assets/js/app.js; tests/e2e/privacy-memory.spec.mjs, tests/e2e/memory-portability.spec.mjs, tests/e2e/context-budget.spec.mjs |
| 4. File Library and portable data | E1.21–E1.24 | Единая Library, вложения, стабильные IDs, chronological directory/ZIP export-import, backup/restore. На iOS/unsupported browsers — честный ZIP/file-picker fallback, не обещание доступа к внешней папке. | assets/js/local-directory.js, assets/js/portable-archive.mjs, gateway/app.py, gateway/contracts/; tests/e2e/local-directory.spec.mjs, tests/e2e/document-attachments.spec.mjs, tests/portable-archive.test.mjs |

## Независимые интеграционные потоки после стабилизации ядра

Эти потоки не нужно выполнять строго друг за другом. Выбирай первым тот, у которого уже есть необходимые зависимости и который можно довести до реального результата без ожидания owner-only действий.

| Поток | Acceptance IDs | Результат | Основные точки входа |
|---|---|---|---|
| Practical voice | E1.25–E1.27 | Dictation с редактированием, read-aloud/stop, реальный half-duplex flow только при доступной ASR/TTS capability. Честно показывать browser-managed/remote recognition и локальные ограничения. Full duplex/AEC/barge-in не блокирует Stage 1. | assets/js/app.js, gateway/voice/, gateway/tests/test_audio_speech.py, gateway/tests/test_audio_transcription.py, tests/e2e/audio-transcription.spec.mjs |
| Bounded chat-native worker | E1.13–E1.15 | Делегация из активного чата, один ограниченный worker, настоящие статусы/cancel/reconnect, результат в исходном transcript. Полноценный coding agent с arbitrary execution — E2.1. | gateway/agent_runtime/, gateway/contracts/agent_runtime_v1.py, assets/js/app.js, tests/e2e/agent-chat-delegation.spec.mjs, gateway/tests/test_agent_run_worker.py |

## Финальный этап

| Приоритет | Acceptance IDs | Результат | Основные точки входа |
|---|---|---|---|
| Final. Owner handoff and release | E1.28–E1.30 | Актуальный SHA-bound server pack, first-run guide, exact-SHA consolidated acceptance. Host/DNS/secrets/billing/production deployment остаются owner-gated. | .github/workflows/server-release-pack.yml, gateway/, docs/OWNER_QUICKSTART_RU.md, docs/OWNER_DEPLOYMENT_RUNBOOK_RU.md, OWNER.md, ACCEPTANCE.md |

## Скорость и критерий готовности каждого среза

- Для обычного сценария: минимум кликов/переходов, одна очевидная primary action, короткие labels, sensible defaults, progressive disclosure; никакого искусственного onboarding/confirmations для безопасных и обратимых действий.
- Для root UX ориентир хорошего field UX: Core Web Vitals на p75 — LCP ≤ 2.5 s, INP < 200 ms, CLS < 0.1. Это целевые уровни, не статус текущей реализации и не повод гнаться за score ценой реального UX.
- Сначала измерить самую большую фактическую задержку и убрать её причину. Разделять startup/first interaction, network latency и model first-token latency; не считать ожидание модели причиной медленного UI.
- Предпочитать встроенные browser APIs и существующую архитектуру. Новый framework/dependency/service добавлять только при доказуемом сокращении полного времени доставки или повышении надёжности.
- Срез готов, когда пользовательский путь действительно работает, состояние/ошибки понятны, данные не теряются, а незавершённое имеет ясный статус. Не выдавать mock за live capability.

## Правила параллельной работы и 95/5

- Около 95% усилий — реализация, интеграция, reuse, debugging, performance, UX и release preparation; около 5% — планирование, research, повторные проверки и status overhead.
- Независимые reads, web/source fetches и диагностические действия объединять в параллельные tool batches. Реальные независимые voice/worker/release slices можно вести параллельно.
- Один writer на один путь и один Git ref. Не запускать конкурирующие commits/push/update main; при общем ref сериализовать запись.
- Не ждать queued/running/owner-gated проверок для продолжения независимой разработки. Не запускать полный browser/device/performance matrix до завершения implementation pass E1.1–E1.29.
- Не повторять найденные факты и unchanged test suites. Маленькая focused regression — по делу; общий E1.30 — в конце.

## Что не входит в Stage 1 critical path

- Full coding agent with genuine isolated sandbox — E2.1, первый приоритет Stage 2.
- Offline Core — отдельный standalone/offline продукт; Landing local storage/folder/ZIP portability не является Offline Core.
- Advanced multi-agent orchestration, deep RAG/Source Vault, Notebook Studio, model training, full-duplex audio, full Thai UI/ASR/TTS.
- Полная RU/EN/TH UI parity не нужна для Stage 1: русский-first + English in key/common surfaces.

## Источники истины

- Требования и acceptance IDs: [двухэтапный master plan](ALANDI_MASTER_PLAN_RU.md).
- Состояние и следующее действие: [NOW](../NOW.md).
- Evidence ledger: [ACCEPTANCE](../ACCEPTANCE.md).
- Upstream/source provenance: [INTEL](../INTEL.md).
- Owner-only actions: [OWNER](../OWNER.md).
- Исторические P0–P8/V1/V2: [archive](archive/) — только релевантный фрагмент.
