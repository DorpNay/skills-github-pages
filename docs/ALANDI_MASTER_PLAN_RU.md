# aLandi — единый план разработки в два этапа

**Дата решения владельца:** 2026-12-11  
**Статус:** ACTIVE OWNER DIRECTION · единственный актуальный реестр требований и приёмки  
**Главный принцип:** сначала успешный Landing Core на GitHub Pages; только после его завершения — глубокие дополнительные функции aLandi.

> **LANDING IS THE PROJECT.** Сейчас мы собираем в единый продукт уже существующие компоненты, быстро доводим основной пользовательский путь и выпускаем работоспособный Landing Core с полноценным главным чатом.

## 0. Обязательные правила

1. Последнее прямое указание владельца важнее устаревших формулировок в исторических документах.
2. Все активные задачи относятся только к Этапу 1 или Этапу 2.
3. Нельзя задерживать Этап 1 ради глубокой функции, если её можно перенести.
4. Переиспользовать зрелые внешние решения и библиотеки, когда это сокращает время разработки. Не переписывать работающие компоненты без причины.
5. Сначала собирать вертикальные пользовательские сценарии. Не превращать разработку в бесконечный аудит или исследование.
6. Целевые проверки проводить по ходу, полную приёмку — на завершении крупных пакетов и перед выпуском.
7. Безопасность не является самостоятельным центром работ для личного развертывания. Сохраняются базовая защита ключей и данных. **Изолированная песочница для выполнения кода агентом обязательна.**
8. Корневое приложение GitHub Pages — единственная публичная точка входа.
9. Будущие функции можно показывать как Planned/Запланировано с коротким объяснением по нажатию. Нельзя изображать их работающими.
10. Различать SPECIFIED / IMPLEMENTED / VERIFIED / BLOCKED / DEFERRED.

## 1. Этап 1 — Landing Core (текущий абсолютный приоритет)

**Цель:** опубликованное приложение aLandi, в котором основной чат и ежедневные сопутствующие функции работают вместе. Интерфейс простой, быстрый, эстетичный и интуитивный.

### 1.1 Интерфейс и Pages

- [ ] **E1.1 — Корневой Landing и публикация Pages.** *PARTIAL:* Pages build/deploy успешны на `4f53ebdf78cbcad6c812746e3103cb861eb4e138`; root app smoke падает на двух локализованных UI проверках, а live release-contract check был skipped. Нужны зелёный root smoke, полный Chromium и проверка опубликованной версии.
- [ ] **E1.2 — Эргономика и визуальная система.** *IMPLEMENTED; acceptance pending:* общая система карточек, типографики, spacing, двух тем, keyboard focus и touch targets уже в коде и покрыта тестами. Осталось пройти полный Chromium/Lighthouse и ручную проверку desktop/mobile, включая крайние ширины и RU/EN.
- [ ] **E1.3 — Микрокопирайтинг.** Короткие, естественные, точные RU/EN подписи. Минимум описаний в настройках. Длинный текст сворачивается или показывается по запросу.
- [ ] **E1.4 — Planned affordances.** Будущие кнопки допустимы с явным состоянием «Запланировано» и коротким объяснением. Недоступная функция не должна имитировать работу.
- [ ] **E1.5 — Быстродействие Pages.** Быстрая загрузка, компактные ресурсы, корректный cache/update, отсутствие ошибок корневого приложения и нормальная работа на узких экранах.

### 1.1-A Обязательное уточнение UX владельца — 2026-12-17

Эта спецификация относится к Stage 1 и уточняет E1.2/E1.3/E1.7/E1.20. Она не расширяет границу Stage 1 и не переносит выпуск ради необязательных функций.

- **Функции и подменю:** большие интерактивные карточки в сетке из двух колонок; вложенные панели в том же окне; короткие подписи, явный возврат/закрытие, длинные объяснения — сворачиваемые.
- **Переключатель режима:** тонкая линия с эмблемой aLandi; по нажатию раскрывает три горизонтальные кнопки aLandi/aCodingi/aNotebooki. Активный режим выделен собственным цветом; после выбора меню сворачивается.
- **Панель чата:** Fast/Thorough остаются независимыми; Web расположен рядом с ними; выбор модели находится в компактной верхней строке и показывает только каталог активного провайдера; статус Web/Direct/Auto остаётся читаемым, но компактным. Composer не должен менять scroll position чата при фокусе или resize клавиатуры.
- **Настройки:** две верхние кнопки маршрута — aLandi aServi и сторонние провайдеры; фактическое переключение активного маршрута требует подтверждения и отключает предыдущий маршрут для новых запросов. «Отключить» возвращает на сервер, но сохраняет введённый ключ. Основные настройки и «Внешний вид и доступность» — две горизонтальные взаимно сворачивающиеся панели.
- **Provider Hub:** шесть видимых маршрутов в порядке Google AI Studio, Groq, OpenRouter, Hugging Face, Kilo, NVIDIA NIM. Google — первый внешний кандидат. Сохранять отдельные ключи провайдеров, возможность замены, вставку из буфера, автоматическое восстановление сохранённого ключа, обновление каталога при открытии меню и проверку реального completion. «Подключить» и «Отключить» заменяют ручные «Проверить соединение» и «Обновить модели». Зелёный статус допустим только после успешной проверки выбранной модели. Первые четыре key-based маршрута автоматически восстанавливают сохранённые ключи и поддерживают вставку из буфера; Kilo AI Gateway и NVIDIA NIM — два маршрута с ручным API-ключом. Никаких секретов из публичного Git-репозитория не извлекать.
- **Память и проекты:** личная/общая память доступна из настроек aLandi, память проекта — из настроек проекта. Убрать ручной селектор «Проект текущего чата»; перенос/добавление/извлечение чата выполнять через меню ⋯ конкретного чата. В приветствии основная кнопка создаёт новый чат; быстрые действия — компактный список в закрываемом disclosure, четыре стартовые карточки скрыты на мобильном.
- **Эргономика:** язык и тема — компактные прямоугольные кнопки друг над другом; иконки одного размера; быстрые действия свернуты; на мобильном скрыты второстепенные стартовые карточки. В шапке закреплён wordmark aLandi с часами слева; длинное имя проекта раскрывается по нажатию, длинное имя чата может заходить под clock. Workspace не должен сжимать панель проектов/чатов; вращающийся glow ограничен контуром кнопки.
- **Визуальная система:** светлая тема — pearl/sea-glass поверхности с глубоким teal текстом и Tiffany акцентом; тёмная — graphite поверхности, светлый текст и Tiffany акцент. Контраст текста важнее декоративного свечения; анимации уважают prefers-reduced-motion.
- **Граница агентов:** coding agent с исполнением кода остаётся E2.1; в Stage 1 агент запускается внутри обычного чата по просьбе владельца или обоснованному решению модели.

**Текущий статус среза:** IMPLEMENTED на ветке work/landing-provider-hub (UI и provider hub); JavaScript/E2E source parse checks пройдены. Браузерный E2E, полные Quality/Pages gates, live provider smoke и iOS ещё NOT_RUN. Это не VERIFIED и не опубликованный релиз.

### 1.2 Главный чат и модели

- [ ] **E1.6 — Основной чат с главной моделью.** Реальные запросы/ответы, видимые модель/маршрут, потоковая выдача, Stop/Cancel, понятные ошибки и повтор.
- [ ] **E1.7 — Набор небольших моделей.** Несколько полезных малых моделей для быстрых вспомогательных задач; без одновременной загрузки всех моделей и ложной доступности.
- [ ] **E1.8 — Базис Direct Chat.** Отправка/streaming, остановка и частичный результат, продолжение/восстановление, черновик, вложения, история, копирование/экспорт, ошибка, контекст и переключение модели.
- [ ] **E1.9 — Fast / Thorough.** Оба режима реально влияют на глубину/бюджет обработки, сохраняя обычный прямой чат и не включая ненужный pipeline.
- [ ] **E1.10 — Internet On / Off.** Настройка чата реально включает/отключает online-инструменты и отражается в запросе; это не декоративный переключатель.
- [ ] **E1.11 — Online Search.** Модель вызывает поисковый инструмент, когда он включён и полезен; использует результаты и показывает атрибуцию. При выключенном интернете внешние инструменты не вызываются.
- [ ] **E1.12 — Базовые tools и Skills.** Минимальный полезный набор: поиск, чтение файлов, базовая обработка и вызов внутренних операций.

### 1.3 Агент внутри чата

- [ ] **E1.13 — Chat-native agent.** Нет отдельной обязательной кнопки AgentRun. Worker подключается к разговору по просьбе владельца или обоснованному решению модели. Результат возвращается в исходный чат.
- [ ] **E1.14 — Базовая делегация.** Один реальный ограниченный worker/профиль с полезным результатом; никакой фиктивной параллельности.
- [x] **E1.15 — Кодинг-агент: граница этапов.** *DECISION ACCEPTED / DEFERRED:* полноценный coding agent с выполнением кода переносится в **E2.1** и становится первой задачей Этапа 2. Stage 1 не ждёт sandbox. Никакого произвольного исполнения кода без настоящей изолированной песочницы.

### 1.4 Память, контекст и проекты

- [ ] **E1.16 — Автоматическая контекстность.** Релевантные сообщения, настройки чата, активный проект и разрешённые сведения памяти автоматически попадают в контекст без ручного повторения. Не смешивать проекты и чаты.
- [ ] **E1.17 — Локальная память пользователя.** Надёжное чтение/запись, исправление/удаление, понятный scope и устойчивость к перезагрузке. Отдельно проверить desktop и iOS Safari; при ограничениях дать экспорт/импорт fallback.
- [ ] **E1.18 — Память проектов.** У каждого проекта собственные инструкции и факты; активный проект автоматически учитывается, переключение не переносит память в другой проект.
- [ ] **E1.19 — Память чата.** Сохранять настройки, цель и непрерывность разговора, не смешивая их с глобальной памятью.
- [ ] **E1.20 — Проекты и чаты.** Создание, переименование, перемещение, выбор проекта, export/import и восстановление без потери черновиков, вложений и модели.

### 1.5 Файлы, локальная директория и экспорт

- [ ] **E1.21 — Базовая File Library.** *IMPLEMENTED / UNVERIFIED на PR-кандидате 66f3fa01f09a9252ef78fcc364f28cc07bec3909:* единый интерфейс показывает локальные вложения, удалённые Project Sources и локальные копии, восстановленные из ZIP; отображает проект-владелец, source name, размер/дату/chunk count и доступные original/derived artifacts; поддерживает download и подтверждённое удаление серверного документа. Остались exact-SHA browser acceptance, chronological navigation и device checks.
- [ ] **E1.22 — Создание aLandi directory.** Пользователь создаёт локальную структуру из приложения:
  ~~~text
  aLandi/
    Chats/
    Projects/
    Library/
    Exports/
    Backups/
    Offline-Core/   # reserved for Stage 2
  ~~~
- [ ] **E1.23 — Хронологический export/import.** *PARTIAL; Project Sources transfer IMPLEMENTED / UNVERIFIED на 66f3fa01f09a9252ef78fcc364f28cc07bec3909:* ZIP/directory export включает доступные оригиналы и производные артефакты Project Sources с project/document/artifact IDs, role, SHA-256 и bytesIncluded; import проверяет digest и восстанавливает файлы как локальные IndexedDB-копии без автоматической загрузки обратно на Gateway и без перезаписи конфликтов. Остались хронологическая структура папок/имён, полный round-trip на чистом профиле, миграции и device acceptance.
- [ ] **E1.24 — Desktop/iOS fallback.** Desktop folder permission — только после выбора владельца. iOS/unsupported browsers — ZIP/download + file-picker import; не обещать постоянный доступ к папкам.

### 1.6 Голос и подготовка сервера

- [ ] **E1.25 — Диктовка.** Распознавание в composer с редактированием до отправки; показывать реальную доступность ASR.
- [ ] **E1.26 — Произношение текста.** Read-aloud для ответа или выбранного текста, очередь/остановка там, где поддерживается.
- [ ] **E1.27 — Голосовое общение.** *PARTIAL:* в клиенте есть half-duplex диалог «запись реплики → локальная ASR → ответ → локальная TTS», который включается только при подтверждённых ASR/TTS capabilities собственного Gateway. Осталось включить и проверить реальные локальные ASR/TTS на owner host, пройти end-to-end цикл и сценарии cancel/error/reconnect. Full duplex/AEC/barge-in не входит в Stage 1.
- [x] **E1.28 — Готовность сервера.** *VERIFIED: package build gate passed* на SHA `4f53ebdf78cbcad6c812746e3103cb861eb4e138`; Server Release Pack run `49848416893` SUCCESS, artifact `alandi-server-release-4f53ebdf78cbcad6c812746e3103cb861eb4e138` существует (2,223,241 bytes, SHA-256 digest опубликован GitHub). В пакет входят Gateway, locked dependencies, config template, service, health checks, installer, backup/rollback и checksums. Это подготовленный пакет, не работающий VPS.
- [ ] **E1.29 — Owner first-run guide.** *PARTIAL:* `docs/OWNER_DEPLOYMENT_RUNBOOK_RU.md` уже входит в SHA-bound pack и объясняет проверку checksum/SHA, dry-run, локальное создание API key/env, установку, health checks и rollback. Осталось сократить путь до ясных owner actions, согласовать с целевой ОС/архитектурой/моделью и проверить команды на реальном owner host. Никакой host deployment/DNS не выполнялся.
- [ ] **E1.30 — Приёмка Landing Core.** *NOT STARTED AS A COMPLETE GATE:* выполнить один consolidated acceptance на актуальном SHA: зелёные Quality/root smoke/Chromium/Lighthouse, live Pages revision, работающий owner Gateway и authenticated model completion, RU/EN desktop/mobile, chat/search/toggles/memory/projects/files/export/voice, stop/error/retry/recovery. Отдельно подтвердить owner first-run. Код и один зелёный Pages build не закрывают этап.

## 1.7 Срез готовности Stage 1 и подробный остаток работ — 2026-12-18

### Последний PR-кандидат — 2026-12-18

**Кандидат:** 66f3fa01f09a9252ef78fcc364f28cc07bec3909 в PR #214.  
**Изменения:** Provider Hub/Landing UX плюс единая File Library и перенос доступных Project Source artifacts.  
**Статическая проверка:** PASS — V8 parse для изменённых inline scripts, local-directory.js и нового E2E source.  
**Exact-SHA CI:** проверки Quality на текущем PR head ожидаются; смотри активный run в PR Checks. Предыдущий run на code SHA 66f3fa01f09a9252ef78fcc364f28cc07bec3909 был cancelled после docs-only commit; это не PASS.  
**Live Pages:** не выполнялся на PR-кандидате; merge/deploy не разрешены.  
**Live Gateway, real provider completion, iOS Safari, microphone/ASR/TTS:** NOT_RUN.

Предыдущий кандидат 53e995b270109102fb9dada2e26c70a81d744008 имел успешные Integrity/Security/Context, Tailwind/Jekyll, SHA artifact и inline AST checks, но root smoke был cancelled, а Chromium не завершился до замены кандидата. Это не полный PASS.

### Исторический аудит main SHA 4f53ebdf78cbcad6c812746e3103cb861eb4e138

### Статус по точному SHA

**Аудит выполнен по `main` SHA `4f53ebdf78cbcad6c812746e3103cb861eb4e138`.** После аудита устранён неоднозначный Agents selector; затем обнаружено, что второй root-smoke failure проверял accessible name кнопки внутри корректно скрытого mobile sidebar. E2E теперь повторно открывает sidebar перед вычислением имени. Это исправление тестового состояния, а не дефект локализации приложения; VERIFIED будет только после прогона на новом SHA.

| Проверка | Факт на audit SHA | Вывод |
|---|---|---|
| GitHub Pages build/deploy, run `49848412829` | SUCCESS: build, deploy, report-build-status | Публикация работает |
| Server Release Pack, run `49848416893` | SUCCESS; exact-SHA artifact существует | Пакет собран, не установлен на VPS |
| Graphify, run `49848416616` | SUCCESS | Архитектурный отчёт построен |
| Independent Quality, run `49848416840` | **FAILURE** | Release acceptance не пройдена |
| Root app smoke | 22 passed, 2 failed | 2 локализованные accessibility/test-selector ошибки |
| Chromium full regression | CANCELLED после root-smoke failure | Полный браузерный прогон отсутствует |
| Published Pages release-contract job | SKIPPED | Live опубликованная версия на этом прогоне не проверена |
| Static analysis | SKIPPED по конфигурации запуска | Не трактовать как pass |

**Две найденные root-smoke ошибки:**
1. Кнопка создания проекта теряла accessible name после переключения RU → EN. Исправление добавляет явное локализованное имя в `applyUiLanguage`.
2. E2E тест Agents использовал глобальный selector, который находил четыре законных entry points. Исправление ограничило selector меню Functions. Оставшийся root-smoke сбой оказался тестовой последовательностью: после перехода на mobile sidebar корректно закрыт и помечен aria-hidden/inert, но тест пытался вычислить accessible name скрытой кнопки. Исправление повторно открывает sidebar перед этой проверкой; UI label не нужно дублировать отдельным setter.

**Статусные определения:** `VERIFIED` — успешное подтверждение нужного сценария на указанном SHA; `IMPLEMENTED` — код существует, но приёмка не пройдена; `PARTIAL` — часть сценария работает, есть явные пробелы; `BLOCKED` — нужен недоступный runtime/решение владельца; `DEFERRED` — сознательно перенесено за границу Stage 1.

### Краткая матрица готовности всех E1 пунктов

| ID | Статус | Что это означает на сегодня |
|---|---|---|
| E1.1 | PARTIAL | Pages deployed; root smoke has 2 failures, live release contract skipped |
| E1.2 | IMPLEMENTED / UNVERIFIED | Design system in code; full Chromium and device acceptance pending |
| E1.3 | PARTIAL | RU/EN copy broadly implemented; locale/accessibility regression remains |
| E1.4 | PARTIAL | Planned/disabled capability states exist; inventory and verify every affordance |
| E1.5 | PARTIAL | Pages build works; final performance/Lighthouse/browser gate not passed |
| E1.6 | PARTIAL | Direct Chat implemented; actual owner Gateway/model completion not verified |
| E1.7 | PARTIAL | Provider/model catalogs work; final curated helper-model set and real route checks remain |
| E1.8 | IMPLEMENTED / UNVERIFIED | Streaming, Stop, partial output, Retry, branches, drafts and recovery have code/tests; exact-SHA browser run remains |
| E1.9 | IMPLEMENTED / UNVERIFIED | Fast/Thorough request-level behavior and regression tests exist; live route acceptance remains |
| E1.10 | IMPLEMENTED / UNVERIFIED | Per-chat Internet preference and tool gating exist; live network-off/on smoke remains |
| E1.11 | PARTIAL | Search routes/fallback and URL-oriented tests exist; live source attribution smoke remains |
| E1.12 | PARTIAL | Skills/tools framework exists; final user-facing minimum tool set needs a live chat walk-through |
| E1.13 | PARTIAL | Chat-native AgentRun path exists; actual enabled worker on owner Gateway not verified |
| E1.14 | PARTIAL | Bounded worker lifecycle/reconnect/cancel implemented; one real delegated task remains to verify |
| E1.15 | DEFERRED / RESOLVED | Full coding sandbox moved to E2.1; not a Stage 1 blocker |
| E1.16 | PARTIAL | Context selection/manifest tests exist; verify actual model payload and project switching on live route |
| E1.17 | PARTIAL | Personal/shared memory CRUD and portable bundles exist; desktop/iOS persistence and quota acceptance remain |
| E1.18 | PARTIAL | Project-specific instructions/memory scopes tested; live cross-project isolation acceptance remains |
| E1.19 | PARTIAL | Per-chat settings/drafts/history continuity implemented; full reload/recovery acceptance remains |
| E1.20 | PARTIAL | Project/chat CRUD, navigation and recovery paths exist; integrated full round-trip remains |
| E1.21 | IMPLEMENTED / UNVERIFIED | Unified local/remote/local-copy File Library with Project Sources metadata, artifact download/delete; exact-SHA browser acceptance pending |
| E1.22 | IMPLEMENTED / UNVERIFIED | User-selected directory tree and ZIP fallback are implemented and E2E-covered; exact-SHA/device acceptance remains |
| E1.23 | PARTIAL / IMPLEMENTED | ZIP/directory now exports available remote Project Source artifact bytes and restores verified local copies; chronology and full round-trip acceptance remain |
| E1.24 | PARTIAL | Browser capability fallback exists; real iOS Safari and supported desktop permission lifecycle remain |
| E1.25 | IMPLEMENTED / UNVERIFIED | Browser dictation and Gateway recording/transcription path exist; browser/device acceptance and permission/error checks remain |
| E1.26 | IMPLEMENTED / UNVERIFIED | Browser SpeechSynthesis and Gateway TTS fallback exist; stop/error/language/device acceptance remains |
| E1.27 | PARTIAL / RUNTIME-DEPENDENT | Half-duplex client flow exists; local Gateway ASR/TTS are disabled by default and live cycle is unverified |
| E1.28 | VERIFIED — PACK ONLY | Exact-SHA Server Release Pack artifact built and CI-tested; no VPS deployment implied |
| E1.29 | PARTIAL | Owner runbook is packaged; target OS/host commands not validated on owner machine |
| E1.30 | OPEN | Consolidated Stage 1 release acceptance has not passed |

### A. Корневой продукт, интерфейс и публикация — E1.1–E1.5

**Осталось сделать:**
- [ ] Получить зелёный root app smoke на одном актуальном SHA: boot, binding delegated controls, primary navigation, отсутствие runtime errors.
- [ ] Получить полный Chromium прогон, включая действительную опубликованную Pages версию; текущий полный Chromium был cancelled.
- [ ] Пройти Lighthouse/performance budget на актуальном артефакте: LCP/CLS, общий размер/запросы, отсутствие блокирующих ресурсов и regressions.
- [ ] Проверить responsive сетку на ширинах 320/360/390/768/1024/1440 px, длинные имена, длинные сообщения, клавиатуру, safe areas и touch targets.
- [ ] Довести RU/EN не только для основных label, но и для accessible names, title, placeholder, dialog/status/error/empty/recovery copy; исправить найденную потерю имени кнопки проекта и подтвердить round-trip RU → EN → RU.
- [ ] Инвентаризировать все Planned/disabled controls: у каждого должно быть честное «Запланировано/Недоступно» и объяснение; не должно оставаться кликабельных имитаций неподключённых возможностей.
- [ ] Повторить опубликованный revision/cache/service-worker smoke после последнего коммита; проверить первый визит, reload и обновление клиента.

**Что уже есть:** Pages реально собирается и публикуется; визуальная система, compact controls, responsive/touch/focus, RU/EN, root bindings покрываются большим набором E2E. Это пока не закрывает группу целиком из-за текущего Quality failure и отсутствия полного Chromium/live-contract прохода.

### B. Основной чат, модели, режимы и поиск — E1.6–E1.12

**Осталось сделать:**
- [ ] Подтвердить один реальный authenticated chat completion через тот Gateway/model route, который владелец будет использовать; mock E2E и зелёный Pages этого не доказывают.
- [ ] Зафиксировать рекомендуемый Stage 1 набор primary + small helper models: exact model IDs, provider, context size, необходимые ресурсы и fallback; оставить недоступные модели явно отключёнными.
- [ ] Пройти полный пользовательский цикл: новый чат → выбрать модель → отправить → увидеть streaming/route → Stop с сохранением partial answer → Retry/Continue → reload/recovery → история/ветвление.
- [ ] Проверить ошибки: 401 не запускает fallback, явный 429 Retry-After повторяется ограниченно, неоднозначный 503 не дублирует POST, same-provider/cross-provider fallback требует предусмотренное подтверждение.
- [ ] Подтвердить, что Fast и Thorough действительно меняют budget/effort на Gateway, но не превращают стандартный Direct Chat в ненужный multi-stage pipeline.
- [ ] Подтвердить, что Internet On/Off хранится отдельно на чат; при Off ни один online tool не вызывается, при On модель может вызвать web_search.
- [ ] Выполнить живой online search smoke на реальном источнике: запрос → найденные результаты → ответ с атрибуцией/URL; отдельно проверить fallback без Tavily и запрет сетевого вызова при Internet Off.
- [ ] Свести небольшой базовый набор tools/Skills, реально вызываемых в чате: web search, чтение пользовательских вложений, project sources/context, ограниченная внутренняя операция. Удалить/пометить Planned всё, что пока не подключено к чату.

**Что уже есть:** Direct Chat SSE streaming, Stop/partial output, Retry/regenerate/edit branching, duplicate-turn protection, chat-scoped drafts/attachments, модельный каталог, отдельные Fast/Thorough и web settings, поисковые fallback и E2E проверки. Основной пробел — live owner Gateway/model/search smoke и успешный consolidated browser run.

### C. Chat-native agent и делегация — E1.13–E1.15

**Осталось сделать:**
- [ ] На живом Gateway подтвердить один bounded worker run, который запускается из запроса в текущем чате и возвращает реальный результат в тот же transcript.
- [ ] Проверить явный owner request и justified delegation: понятное задание, ограниченный контекст, видимые реальные статусы, cancel, reconnect/resume, bounded output и отсутствие выдуманного прогресса.
- [ ] Убедиться, что при disabled/missing/unknown capability UI честно сообщает недоступность и не предлагает фиктивный запуск.
- [x] Граница coding agent решена: arbitrary code execution и полноценный project coding sandbox перенесены в E2.1. Это не блокер Landing Core.

### D. Контекст, пользовательская память, память проектов и чаты — E1.16–E1.20

**Осталось сделать:**
- [ ] Провести живой контекстный сценарий: активный чат + выбранный проект + только разрешённые факты памяти → проверить manifest и фактический payload запроса. Подтвердить, что project context не перезаписывает активную принадлежность чата.
- [ ] Проверить смену проекта/чата в середине работы: старый контекст прекращает подмешиваться, черновик/модель/настройки остаются у своего чата.
- [ ] На desktop и iOS Safari проверить чтение/создание/правку/удаление personal и shared memory, подтверждение scope, восстановление после reload и ошибки quota/storage.
- [ ] Проверить проектную память и инструкции на двух разных проектах: факты и system instructions не пересекаются; удаление/переключение не удаляет чужие данные.
- [ ] Проверить Chat Memory отдельно: цель/настройки/последняя continuity хранятся в своём chat scope, не становятся global memory без явного действия.
- [ ] Пройти end-to-end проекты и чаты: create/rename/edit, filter/select, move/detach/delete, clone, per-chat settings, project bundle export/import, восстановление и backup при частичной порче данных.
- [ ] Прогнать quota/corrupt-storage/recovery сценарии на чистом профиле и подтвердить, что исходные пользовательские данные не теряются при отказе записи.

**Что уже есть:** scoped context, memory scopes/provenance, project memory/instructions, per-chat web preference, project/chat navigation and CRUD, portable memory bundles, recovery backups и широкие регрессионные тесты. Нужна единая приёмка целостности на desktop/mobile и фактическом Gateway payload.

### E. File Library, вложения, aLandi directory и переносимость — E1.21–E1.24

**Осталось сделать:**
- [ ] Завершить хронологическую организацию: папки/имена/индексы с датами и устойчивыми IDs, навигация по периодам, отсутствие коллизий имён.
- [ ] Завершить round-trip на чистом профиле: export JSON/ZIP/directory → import → восстановить проекты, чаты, memory, drafts, локальные вложения и Project Source copies; отдельно подтвердить повторный импорт и конфликтные записи.
- [ ] Подтвердить фактические ZIP limits: до 32 MiB на файл и 64 MiB общий архив; отсутствующие/слишком большие байты явно отмечаются в index и не выдаются за сохранённые.
- [ ] Проверить Desktop File System Access на поддерживаемом Chromium: permission request/re-check/revoke, частичный write failure, повторный export и поведение при уже существующей папке.
- [ ] Проверить iOS Safari на реальном устройстве: ZIP download, Files app save/share, file-picker import и предупреждения о best-effort browser storage. Не обещать внешнюю папку через showDirectoryPicker.
- [ ] Пройти backup после persistent-storage grant/deny и storage quota warning; объяснить пользователю, что persist не заменяет резервную копию.
- [ ] Если владелец хочет вернуть импортированную локальную копию в другой Gateway, сделать это отдельным явным действием с подтверждением; текущий import не загружает файлы на сервер автоматически.

**Что уже есть:** единый File Library показывает local chat attachments, удалённые Project Sources и восстановленные local source copies; Project Source documents можно скачать по artifact role и удалить на aServi с подтверждением. ZIP/directory export включает доступные original/derived bytes в Library/project-sources/ и сохраняет project/document/artifact IDs, SHA-256, role, archivePath и bytesIncluded; import проверяет digest и сохраняет копии в отдельной IndexedDB без overwrite конфликтов. Local attachments по-прежнему экспортируются/восстанавливаются в Library/attachments/.

### F. Диктовка, озвучивание и голосовой диалог — E1.25–E1.27

**Осталось сделать:**
- [ ] Добавить/пройти явные E2E тесты browser dictation: permission denied, unsupported browser, partial/final result, stop, редактирование до отправки, RU/EN.
- [ ] Пройти TTS: Gateway audio и browser SpeechSynthesis fallback, stop/cancel, длинный текст/ошибка/отсутствие voice pack, RU/EN.
- [ ] На owner Gateway включить только реально установленные local ASR/TTS runtimes; проверить capability endpoint и отсутствие зелёного статуса до фактического ответа.
- [ ] Пройти half-duplex voice loop: record → stop → transcription → edit/confirm → model answer → local TTS → next utterance; проверить cancel, смену чата/маршрута, timeout и ошибку модели.
- [ ] Ясно описать границы браузерной диктовки: SpeechRecognition может использовать browser-managed/remote recognition service; это не on-device/offline гарантия.
- [ ] Не развивать full-duplex/AEC/barge-in на Stage 1; это остаётся дальнейшим улучшением, если надёжный half-duplex не требует дополнительных обязательных шагов.

**Что уже есть:** browser SpeechRecognition dictation fallback, browser/OS SpeechSynthesis fallback, Gateway ASR/TTS path и half-duplex conversation code. Локальные Gateway ASR/TTS выключены по умолчанию; live runtime и browser/device acceptance ещё не пройдены.

### G. Серверный пакет, инструкция и финальный выпуск — E1.28–E1.30

**Осталось сделать:**
- [x] SHA-bound Server Release Pack собран и проверен CI на audit SHA; artifact не истёк. Секреты и веса моделей в него не включены.
- [ ] Упростить owner runbook до короткого и точного списка owner действий для выбранного Linux/Python/Gateway/model route; оставить подробные команды в раскрываемом/дополнительном разделе.
- [ ] Подтвердить runbook на target OS/architecture и зафиксировать требуемые Python, disk/RAM, модельный тег, env variables, service start, liveness/readiness и authenticated model smoke. Это пока не сделано на сервере владельца.
- [ ] После отдельного разрешения владельца выполнить его host actions: скачать exact artifact, проверить checksums/SHA, dry-run, настроить секреты локально, установить, проверить service/health и одну модель. DNS/host/TLS/paid resources не входят в текущую работу без отдельного прямого разрешения.
- [ ] Выполнить consolidated release acceptance: Pages current revision + Quality + Chromium + Lighthouse + real Gateway/model/search + memory/projects/files/voice + first-run guide. Только этот gate закрывает E1.30.

### Приоритет выполнения (порядок, а не новый backlog)

1. Починить два root-smoke сбоя и добиться зелёного Quality + полного Chromium.
2. Провести main chat + real search + Fast/Thorough + Internet on/off на живом owner Gateway/model.
3. Пройти memory/project scope и полный portable export/import round-trip.
4. Пройти dictation/TTS/half-duplex после подтверждения доступных ASR/TTS capabilities.
5. Свести owner runbook и провести единый Stage 1 release acceptance.

**Не блокируют Stage 1:** full coding sandbox (E2.1), Offline Core, advanced RAG/Source Vault, Notebook Studio, full-duplex audio, model training и широкая система провайдеров.

## 2. Этап 2 — Deep aLandi (после Этапа 1)

Эти задачи не блокируют Landing Core. Planned-карточки допустимы, если не перегружают интерфейс.

### 2.1 Первый приоритет Этапа 2

- [ ] **E2.1 — Полноценный coding agent с sandbox.** Проектный агент создаёт/изменяет файлы, строит проект, запускает тесты/команды, анализирует ошибки и показывает diff. Нужна реальная per-project изоляция, ограничения файлов/процессов/сети/ресурсов, cancel, approval, журнал и recovery.

### 2.2 Offline Core и автономность

- [ ] **E2.2 — Offline Core mini-edition.** Компактная автономная редакция с локальным чатом, малыми моделями, базовым исследованием/кодингом/голосом и индексами. Это отдельный продуктовый пакет, не установщик полного aLandi.
- [ ] **E2.3 — Установка Offline Core.** Один архив на платформу, точные состав/размер/licence/hash, install/activate/update/rollback/remove, offline first run.
- [ ] **E2.4 — Общие online/offline данные.** Совместимые схемы чатов, проектов, памяти, источников/артефактов, import/export, миграции и разрешение конфликтов.
- [ ] **E2.5 — Полная переносимость aLandi.** Перенос репозитория, Pages/static client, Gateway и runtime между Git-хостингом, компьютером и собственным сервером.

### 2.3 Агенты и исследования

- [ ] **E2.6 — Advanced orchestration.** Независимые workers, делегация, очередь, durable DAG, статусы, replay, pause/resume, retry и approval.
- [ ] **E2.7 — Agent/Skill Library.** Создание, импорт, версии, review, права и rollback.
- [ ] **E2.8 — Advanced Deep Research.** Resumable pipeline, анализ пробелов/противоречий, проверка claims и источников.
- [ ] **E2.9 — Training/model adaptation.** Отдельные процессы обучения весов, датасеты, held-out evals, checkpoints и model registry.

### 2.4 Знания, Notebook и артефакты

- [ ] **E2.10 — Полный Source Vault/File Library.** Версии, lineage, BlockRefs, provenance, retention и backup/restore.
- [ ] **E2.11 — Продвинутый multilingual RAG.** Embeddings, reranker, retrieval evaluation и цитаты к конкретным фрагментам EN/RU/TH.
- [ ] **E2.12 — Universal converters/durable jobs.** PDF/Office/EPUB/HTML/media, fidelity warnings, очереди, cancel/retry и validation результатов.
- [ ] **E2.13 — Notebook Studio.** Source-grounded chat, отчёты, слайды, диаграммы, flashcards и другие реальные artifacts.

### 2.5 Аудио и интеграции

- [ ] **E2.14 — Voice profiles/cloning.** После выбора моделей/лицензий и проверки качества.
- [ ] **E2.15 — Podcast/audio studio.** Сценарий, сегменты, TTS, дорожки, transcript, timestamps и источники.
- [ ] **E2.16 — Provider/model hub.** Дополнительные провайдеры, динамические каталоги и совместимость.
- [ ] **E2.17 — Advanced integrations/workflows.** Коннекторы и workflow canvas, если они закрывают реальную потребность.

## 3. Принцип реализации

### 3.1 Сначала соединить, затем расширять

В репозитории уже есть части чата, моделей, streaming, durable turns, AgentRun, памяти, Projects, IndexedDB, Source Vault, экспорта, voice UI и release tooling. Сначала интегрировать минимальные рабочие сценарии, а не переписывать всё.

### 3.2 Скорость без ложной готовности

- Сравнивать reuse существующего компонента, адаптацию upstream и собственную разработку.
- Зрелое внешнее решение выбирать, когда оно быстрее и подходит по лицензии/API/платформе.
- Сохранять пригодные модели данных, API и пользовательские данные.
- Не задерживать реализацию необязательным глубоким исследованием.
- Не выдавать mock, заглушку или кнопку за реальную функциональность.

### 3.3 Модели и качество диалога

На Этапе 1 нужны основной маршрут, несколько малых моделей, управление контекстом/бюджетом, история, Fast/Thorough, online search и минимальный набор реальных tools. Не активировать непроверенные веса автоматически.

### 3.4 Local-first память

Локальные данные браузера и серверное хранилище — разные контуры. Экспорт должен давать владельцу понятную копию данных и файлов. IndexedDB не является постоянной файловой папкой на iOS; нужен рабочий fallback.

## 4. Текущая отправная точка

- Audit baseline: `main` SHA `4f53ebdf78cbcad6c812746e3103cb861eb4e138` (2026-12-17).
- Pages build/deploy run `49848412829`: SUCCESS на точном SHA.
- Server Release Pack run `49848416893`: SUCCESS на точном SHA; artifact `alandi-server-release-4f53ebdf78cbcad6c812746e3103cb861eb4e138` существует.
- Graphify run `49848416616`: SUCCESS.
- Quality run `49848416840`: FAILURE. Security, Context, Integrity and Jekyll sentinels succeeded; root smoke had 22 passed / 2 failed; Chromium was cancelled; Published Pages release-contract was skipped.
- Exact failing conditions and detailed open tasks are recorded in section 1.7 above.
- Do not treat this SHA or this state as a completed Stage 1 release. Do not run owner host/DNS/deployment actions without explicit permission.

## 5. Единственные активные ориентиры

- [AGENTS.md](../AGENTS.md) — обязательный инженерный контракт.
- [NOW.md](../NOW.md) — операционная точка.
- [Инструкция ChatGPT Project](ALANDI_CHATGPT_PROJECT_INSTRUCTIONS_RU.md).
- [Engineering Playbook](ENGINEERING_PLAYBOOK.md).
- [INTEL.md](../INTEL.md) — внешние компоненты, источники, лицензии и reuse verdicts.
- [Архив](archive/) — история, не активный backlog.

Прежний P0–P8 мастер-план сохранён в docs/archive/ALANDI_MASTER_PLAN_P0_P8_SUPERSEDED_2026-12-11.md. Он больше не задаёт приоритеты.
