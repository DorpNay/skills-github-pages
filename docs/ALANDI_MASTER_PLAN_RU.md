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
11. Delivery mode: ориентир ~95% доступных усилий — реализация, интеграция, переиспользование, дебаг, очистка и подготовка релиза; ~5% — повторное планирование, широкий поиск, дублирующие проверки и статусный overhead. Обязательные acceptance gates не отменяются.
12. Независимые направления разработки, поиска и проверок выполняются параллельно реальными подключёнными инструментами, если это безопасно. Ожидание одного прогона не останавливает независимую работу; не имитировать параллельность.
13. Для каждого направления Stage 1 проверять существующий код и релевантные источники INTEL.md, затем лучшие upstream docs/repositories. Переиспользование допустимо от строки до целого репозитория при проверке происхождения, лицензии, совместимости и стоимости интеграции.
14. Основная разработка — в main; не создавать PR/ветки ради церемонии и не оставлять avoidable хвосты. Не обходить branch protection и не переписывать историю.
15. Языковое направление всего проекта: русский, английский и тайский для текстовых и голосовых возможностей. Stage 1 — русскоязычный продукт с английским в основных местах; полная локализация на три языка и Thai ASR/TTS не входят в обязательную приёмку Stage 1.

## Важное разграничение понятий (решение владельца, 2026-12-21)

- **Landing Core** — основной online-first web-продукт aLandi на корневом GitHub Pages: интерфейс, Direct Chat, Gateway/provider/search, контекст, проекты, локальные данные браузера, выбранная пользователем папка и ZIP import/export.
- **Offline Core** — отдельная будущая standalone/offline редакция со своим runtime, упаковкой и автономным сценарием. Это не другое название Landing и не синоним локального хранения/переносимости.
- Landing следует строить с чистыми контрактами, модульными границами, понятной структурой данных и developer workflow, чтобы после выпуска Stage 1 легко продолжать разработку, а не переписывать продукт.
- **P0–P8/V1/V2** сохраняются как контекст: учитывать относящиеся к задаче требования, решения, исследования, источники и незавершённые наработки. При конфликте порядок определяют более поздние датированные указания владельца и текущий двухэтапный план; в первую очередь реализуется то, что закрывает Stage 1.
- **Languages:** долгосрочное направление — RU/EN/TH для текста и голоса. Stage 1 требует русский-first UX и английский в основных местах; полной локализации на три языка не требуется.

## 1. Этап 1 — Landing Core (текущий абсолютный приоритет)

**Цель:** опубликованное приложение aLandi, в котором основной чат и ежедневные сопутствующие функции работают вместе. Интерфейс простой, быстрый, эстетичный и интуитивный.

### 1.1 Интерфейс и Pages

**Уточнение владельца от 2026-12-21 (более позднее решение):** Stage 1 не требует полной локализации RU/EN/TH. Основной язык — русский; английский должен присутствовать в основных местах. В целом aLandi должен сохранять возможность текстовых и голосовых функций на русском, английском и тайском, но полная трёхъязычная UI-паритетность и Thai ASR/TTS не являются Stage 1 blockers.

- [ ] **E1.1 — Корневой Landing и публикация Pages.** *PARTIAL:* runtime candidate `c0368358`; live Pages revision `0d6bf5a8` is verified by the exact-SHA published contract in run `51011097313` and includes the welcome New chat fix. Full Chromium [50799865023](https://github.com/DorpNay/skills-github-pages/actions/runs/50799865023) was CANCELLED on earlier candidate `e160037`; current runtime full-browser acceptance, responsive/Lighthouse and device acceptance remain open.
- [ ] **E1.2 — Эргономика и визуальная система.** *IMPLEMENTED; acceptance pending:* дизайн-система, responsive/touch/focus, reduced-motion; компактная mode rail, 44–45px mobile targets и narrow header/menu adjustments. Service Worker update prompt now waits for explicit user action. Осталось пройти полный Chromium/Lighthouse и ручную проверку desktop/mobile, включая крайние ширины и русский интерфейс с английским в основных местах.
- [ ] **E1.3 — Микрокопирайтинг и языковая основа.** Русский — основной язык Stage 1; английский — в основных/common местах, системных и технических поверхностях. Обеспечить единообразие ключей и возможность дальнейшего добавления Thai для текста и голоса, но не расширять Stage 1 до полной трёхъязычной локализации. Минимум описаний в настройках. Длинный текст сворачивается или показывается по запросу.
- [ ] **E1.4 — Planned affordances.** Будущие кнопки допустимы с явным состоянием «Запланировано» и коротким объяснением. Недоступная функция не должна имитировать работу.
- [ ] **E1.5 — Быстродействие Pages.** *IMPLEMENTED / acceptance pending:* versioned shell cache, bounded previous-cache recovery, explicit Apply Update prompt (no forced `skipWaiting`), offline shell repair/status; 942 KB root bootstrap now uses native `type="module"` deferred execution (runtime commit `ab01ddd5`, focused browser contract `6d5c6bec`). Optimize for time-to-first-use: optional modules must not block first paint/first interaction; measure UI startup, network and model first-token latency separately. Field Core Web Vitals goals at p75: LCP ≤ 2.5 s, INP < 200 ms, CLS < 0.1. These are targets, not verified results. MDN/web.dev and 2026 source evidence are recorded in `INTEL.md`. Actual LCP/INP impact, performance budget, exact-SHA browser acceptance and published revision remain unverified.

### 1.2 Главный чат и модели

- [ ] **E1.6 — Основной чат с главной моделью.** Реальные запросы/ответы, видимые модель/маршрут, потоковая выдача, Stop/Cancel, понятные ошибки и повтор.
- [ ] **E1.7 — Набор небольших моделей.** *DEFERRED BY OWNER OVERRIDE (2026-12-21):* Stage 1 использует основной маршрут aLandi Gateway; расширение набора сторонних провайдеров, BYOK, синхронизация каталогов и их live lifecycle не являются критериями выпуска. При необходимости можно добавить вторую модель через тот же Gateway без отдельного provider account. Требование сохранено для последующего этапа.
- [ ] **E1.8 — Базис Direct Chat.** *IMPLEMENTED; acceptance pending:* composer focus paths now preserve document scroll (`preventScroll`) after attachment handling and completed turns; continue exact-SHA browser regression for mobile viewport and chat continuity. Отправка/streaming, остановка и частичный результат, продолжение/восстановление, черновик, вложения, история, копирование/экспорт, ошибка, контекст и переключение модели.
- [ ] **E1.9 — Fast / Thorough.** Оба режима реально влияют на глубину/бюджет обработки, сохраняя обычный прямой чат и не включая ненужный pipeline.
- [ ] **E1.10 — Internet On / Off.** Настройка чата реально включает/отключает online-инструменты и отражается в запросе; это не декоративный переключатель.
- [ ] **E1.11 — Online Search.** Модель вызывает поисковый инструмент, когда он включён и полезен; использует результаты и показывает атрибуцию. При выключенном интернете внешние инструменты не вызываются.
  - **IMPLEMENTED / VERIFICATION PENDING:** authenticated Gateway search uses private SearXNG first and keyless Tavily when no private instance is configured; Fast/Thorough pass basic/advanced depth; ordinary chat appends up to five HTTPS source links with provider attribution. UI discloses the external fallback and shared limits. Gateway contract tests pass; exact-SHA browser E2E and live owner-Gateway search remain open.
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

- [ ] **E1.21 — Базовая File Library.** *IMPLEMENTED / exact-SHA acceptance pending:* единая поверхность показывает локальные вложения чатов и удалённые Project Sources выбранного проекта, включая оригинальные/производные артефакты; удалённые файлы можно скачать или удалить после подтверждения. Удалённые байты не входят в локальный ZIP. Chromium acceptance ожидает точный прогон.
- [ ] **E1.22 — Создание aLandi directory.** *IMPLEMENTED; acceptance pending:* File System Access API creates the selected folder tree after explicit permission; unsupported browsers fall back to ZIP download/import. Chromium E2E covers both the directory writer and ZIP fallback. iOS Safari acceptance remains open. Пользователь создаёт локальную структуру из приложения:
  ~~~text
  aLandi/
    Chats/
    Projects/
    Library/
    Exports/
    Backups/
    Offline-Core/   # reserved for Stage 2
  ~~~
- [ ] **E1.23 — Хронологический export/import.** *IMPLEMENTED / exact-SHA acceptance pending:* directory/ZIP format v2 создаёт YYYY/MM folders и stable-ID paths для Chats, Projects, Library, Exports и Backups; root aliases сохранены. Import принимает v1/v2 manifests/indexes и восстанавливает legacy и chronological attachment paths. Chat/project/message timestamps сохраняются через load/export/import; активность сообщения обновляет updatedAt, не затирая импортированную хронологию. Лимиты ZIP: 32 MiB/file, 64 MiB total. Остаётся exact-SHA clean-profile round-trip, проверка quota/failure и iOS.
- [ ] **E1.24 — Desktop/iOS fallback.** Desktop folder permission — только после выбора владельца. iOS/unsupported browsers — ZIP/download + file-picker import; не обещать постоянный доступ к папкам.

### 1.6 Голос и подготовка сервера

- [ ] **E1.25 — Диктовка.** Распознавание в composer с редактированием до отправки; показывать реальную доступность ASR.
- [ ] **E1.26 — Произношение текста.** Read-aloud для ответа или выбранного текста, очередь/остановка там, где поддерживается.
- [ ] **E1.27 — Голосовое общение.** *PARTIAL:* в клиенте есть half-duplex диалог «запись реплики → локальная ASR → ответ → локальная TTS», который включается только при подтверждённых ASR/TTS capabilities собственного Gateway. Осталось включить и проверить реальные локальные ASR/TTS на owner host, пройти end-to-end цикл и сценарии cancel/error/reconnect. Full duplex/AEC/barge-in не входит в Stage 1.
- [x] **E1.28 — Готовность сервера.** *PACK VERIFIED:* Server Release Pack run [51013021078](https://github.com/DorpNay/skills-github-pages/actions/runs/51013021078) SUCCESS on source SHA `ab01ddd5b501351b5c49d951281873c5b15a5882`; artifact `alandi-server-release-ab01ddd5b501351b5c49d951281873c5b15a5882`, 2,523,137 bytes, SHA-256 `0a3f7c97175e4057b8d3aad48a7aad546850d63cd60a3e3fc6023ad08f3b5f06`. Это подготовленный package, не работающий VPS.
- [ ] **E1.29 — Owner first-run guide.** *PARTIAL / OWNER-GATED:* `docs/OWNER_QUICKSTART_RU.md` содержит пять owner actions и ссылку на SHA-bound artifact `ab01ddd5`; подробный runbook сохранён отдельно. Реальный target host/OS install, health и authenticated model smoke не выполнялись.
- [ ] **E1.30 — Приёмка Landing Core.** *NOT STARTED AS A COMPLETE GATE:* выполнить один consolidated acceptance на актуальном SHA: зелёные Quality/root smoke/Chromium/Lighthouse, live Pages revision, работающий owner Gateway и authenticated model completion, русский desktop/mobile и английский в основных местах, chat/search/toggles/memory/projects/files/export/voice, stop/error/retry/recovery. Отдельно подтвердить owner first-run. Код и один зелёный Pages build не закрывают этап.

## 1.7 Срез готовности Stage 1 и подробный остаток работ — 2026-12-20

### Статус по точному SHA

**Последний runtime/app-code SHA:** `7c5b73ebbf1de7d60617156410abeb711d447e13`; **full-browser acceptance candidate:** `dd40d4d4534ecf58dcc64c2846353f1d0a0a7a6c` (explicit `[full-chromium]` test-only commit). Latest server pack is SHA-bound to exact runtime `7c5b73e`. Runtime includes responsive/mobile geometry, stable-ID portable project restore, explicit Service Worker update, lazy root runtime, localized welcome actions and RU/EN microphone capture errors.

| Проверка | Факт | Вывод |
|---|---|---|
| Pages build/deploy, run [50756727264](https://github.com/DorpNay/skills-github-pages/actions/runs/50756727264) | QUEUED | Full-Chromium candidate `dd40d4d`; app/runtime `7c5b73e` already deployed by prior successful run |
| Search Browser Regression, run [50755111296](https://github.com/DorpNay/skills-github-pages/actions/runs/50755111296) | SUCCESS | Exact previous runtime SHA `bdd9b41`; current voice regression is in Quality run |
| Server Release Pack, run [50756295570](https://github.com/DorpNay/skills-github-pages/actions/runs/50756295570) | SUCCESS | Exact runtime SHA `7c5b73e`; artifact 2,520,450 bytes, SHA-256 `9f51cb831778a31d370ae75968633670433244e34f22adab30d8bca59bf5842d` |
| Independent Quality Sentinels, run [50756729007](https://github.com/DorpNay/skills-github-pages/actions/runs/50756729007) | QUEUED | Exact HEAD `dd40d4d`; includes full Chromium plus voice unsupported/permission fallback coverage |
| Lite Gateway Tests | NOT_TRIGGERED on `af7362d` | Gateway runtime unchanged; previous [50751801500](https://github.com/DorpNay/skills-github-pages/actions/runs/50751801500) SUCCESS on `dd967a8` |
| Owner Gateway/model completion | NOT_RUN / OWNER-GATED | Нет host install, live provider inference или authenticated completion |
| iOS Safari / physical voice | NOT_RUN / OWNER-GATED | Нужны реальные устройства и микрофон |

Предыдущие root-smoke прогоны локализовали проблемы в test setup transfer accordion и в потере chat timestamps нормализатором. Test fixture теперь раскрывает нужные disclosure без hit-testing; runtime сохраняет chat/project/message dates через load/export/import. Текущий exact-SHA root smoke подтвердил загрузку и взаимодействия; полный Chromium ещё выполняется, поэтому общий Quality run не объявлять PASS до terminal result.

### Краткая матрица готовности всех E1 пунктов

| ID | Статус | Что означает сейчас |
|---|---|---|
| E1.1 | PARTIAL | Live Pages revision `0d6bf5a8` is verified by run `51011097313`; root smoke and published contract pass, full Chromium is running; performance and device acceptance remain open |
| E1.2 | IMPLEMENTED / UNVERIFIED | Design system, reduced-motion, mobile header/menu/touch fixes and update prompt; full desktop/mobile/Lighthouse gate open |
| E1.3 | PARTIAL | RU/EN покрытие широкое; полный aria/title/placeholder/error sweep открыт |
| E1.4 | PARTIAL | Planned/disabled states есть; финальный affordance inventory открыт |
| E1.5 | IMPLEMENTED / ACCEPTANCE PENDING | Versioned shell cache, repair/status and explicit user-confirmed update lifecycle; Lighthouse and published-client acceptance remain |
| E1.6 | IMPLEMENTED / OWNER-GATED | Direct Chat есть; реальная модель через owner Gateway не проверена |
| E1.7 | DEFERRED / OWNER OVERRIDE | Third-party Provider Hub, BYOK, catalogue refresh and multi-provider lifecycle are not Stage 1 gates; selected aLandi Gateway primary route remains E1.6 |
| E1.8 | IMPLEMENTED / UNVERIFIED | Streaming/stop/retry/drafts/recovery и viewport-safe focus; exact-SHA browser run pending |
| E1.9 | IMPLEMENTED / UNVERIFIED | Fast/Thorough request behavior и tests есть; exact-SHA acceptance pending |
| E1.10 | IMPLEMENTED / UNVERIFIED | Internet On/Off gating и tests есть; live network smoke открыт; внутренний AgentRun не обходит web gate |
| E1.11 | IMPLEMENTED / VERIFICATION PENDING | Gateway SearXNG priority + Tavily keyless fallback; Fast/Thorough depth; ordinary-chat source links/provider attribution. Gateway contract tests pass; browser E2E and live owner Gateway search remain open |
| E1.12 | PARTIAL | Tools/Skills framework есть; real user-facing walk-through открыт |
| E1.13 | IMPLEMENTED / OWNER-GATED | Direct Chat имеет внутренний `delegate_agent_task` в Thorough или по явной просьбе, только при выбранном aLandi и подтверждённой Gateway capability; результат возвращается в тот же чат; mocked E2E добавлен |
| E1.14 | PARTIAL / OWNER-GATED | Bounded worker lifecycle/cancel/reconnect поддерживается; live task и owner-Gateway resume не проверены |
| E1.15 | DEFERRED / RESOLVED | Coding sandbox перенесён в E2.1 |
| E1.16–E1.20 | PARTIAL | Context/memory/project/chat flows есть; live payload, cross-project isolation и полный chronological recovery round-trip открыты |
| E1.21 | IMPLEMENTED / PENDING | Local attachments and project-scoped remote Project Sources/original-derived artifacts share the File Library view; exact-SHA Chromium acceptance pending |
| E1.22 | IMPLEMENTED / UNVERIFIED | Directory tree и ZIP fallback реализованы; тест отсутствующего folder picker проверяет фактический ZIP download; iOS/device acceptance открыта |
| E1.23 | IMPLEMENTED / ACCEPTANCE PENDING | v2 chronological ZIP/directory, local + explicitly exported remote Project Source artifact bytes, size/SHA checks, v1/v2 restore; exact-SHA clean-profile round-trip pending |
| E1.24 | PARTIAL | Desktop permission и ZIP fallback есть; iOS Safari/file-picker acceptance открыта |
| E1.25–E1.26 | IMPLEMENTED / UNVERIFIED | Browser dictation и browser/Gateway TTS есть; mocked E2E добавлены, real device acceptance открыта |
| E1.27 | PARTIAL / OWNER-GATED | Half-duplex client flow есть; local ASR/TTS runtime не включён/не проверен |
| E1.28 | PACK VERIFIED | Release Pack SUCCESS on source SHA `ab01ddd5`; artifact ID 17527032790, 2,523,137 bytes, SHA-256 `0a3f7c97175e4057b8d3aad48a7aad546850d63cd60a3e3fc6023ad08f3b5f06`; prepared only, not installed |
| E1.29 | PARTIAL / OWNER-GATED | Quickstart bound to verified pack source SHA `ab01ddd5`; host/OS install, Gateway health and authenticated model smoke remain owner-gated |
| E1.30 | OPEN | Consolidated Quality/Chromium/Lighthouse/live Gateway/owner acceptance не завершена |

### A. Корневой продукт, интерфейс и публикация — E1.1–E1.5

**Осталось сделать:**
- [ ] Получить зелёный root app smoke на одном актуальном SHA: boot, binding delegated controls, primary navigation, отсутствие runtime errors.
- [ ] Получить полный Chromium прогон, включая действительную опубликованную Pages версию; текущий полный Chromium был cancelled.
- [ ] Пройти Lighthouse/performance budget на актуальном артефакте: LCP/CLS, общий размер/запросы, отсутствие блокирующих ресурсов и regressions.
- [ ] Проверить responsive сетку на ширинах 320/360/390/768/1024/1440 px, длинные имена, длинные сообщения, клавиатуру, safe areas и touch targets.
- [ ] Довести RU/EN не только для основных label, но и для accessible names, title, placeholder, dialog/status/error/empty/recovery copy; исправить найденную потерю имени кнопки проекта и подтвердить round-trip RU → EN → RU.
- [ ] Инвентаризировать все Planned/disabled controls: у каждого должно быть честное «Запланировано/Недоступно» и объяснение; не должно оставаться кликабельных имитаций неподключённых возможностей.
- [ ] Повторить published revision/cache/service-worker smoke после последнего коммита; проверить первый визит, reload и explicit update prompt. The new prompt lifecycle is implemented and has a focused Chromium contract, but exact-SHA acceptance is still running.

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

**Что уже реализовано:** Direct Chat может предложить модели внутренний `delegate_agent_task` в Thorough mode или при явной просьбе о делегации. Инструмент доступен только при выбранном aLandi и после проверки Gateway capability; один bounded worker, без tools/web/shell/filesystem/network. Результат автоматически добавляется в исходный чат. Отдельный AgentRun launch button не является основным сценарием. Добавлен mocked E2E contract; live owner-Gateway run остаётся OWNER-GATED.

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
- [x] **IMPLEMENTED:** local chat attachments and remote Project Sources/original-derived artifacts share one File Library surface; local bytes are exportable, remote Gateway-owned bytes are individually downloadable and remain excluded from local ZIP unless explicitly exported. Exact-SHA Chromium acceptance remains.
- [x] **IMPLEMENTED:** explicit directory/ZIP export enumerates project-scoped Gateway Project Sources, downloads available original/derived artifact bytes, verifies declared size and SHA-256, records skipped/unavailable items, and restores validated bytes as local-only Library copies without re-uploading them.
- [x] **IMPLEMENTED:** YYYY/MM folders and stable-ID paths/indexes cover Chats, Projects, Library, Exports and Backups; stable root aliases preserve older consumers. ZIP importer validates and accepts v1/v2 layouts.
- [ ] Завершить round-trip на чистом профиле: export JSON/ZIP/directory → удалить/очистить локальную копию в тестовом профиле → import → восстановить проекты, чаты, memory, drafts и attachment bytes без потерь и конфликтного overwrite.
- [ ] Проверить лимиты: до 32 MiB на вложение и 64 MiB суммарно в текущем ZIP; отсутствующие/слишком большие local/remote bytes должны быть явно отмечены в index и не выдаваться за сохранённые.
- [ ] Проверить Desktop File System Access на поддерживаемом Chromium: permission request/re-check/revoke, частичный write failure, повторный export и поведение при уже существующей папке.
- [ ] Проверить iOS Safari на реальном устройстве: ZIP download, Files app save/share, file-picker import и предупреждения о best-effort browser storage. Не обещать внешнюю папку через `showDirectoryPicker`.
- [ ] Пройти backup после persistent-storage grant/deny и storage quota warning; объяснить пользователю, что persist не заменяет резервную копию.

**Что уже есть:** local attachment list/download; v2 ZIP includes local attachment bytes and explicitly exported Gateway Project Source original/derived artifacts under `Library/YYYY/MM/`, with stable indexes, size checks and SHA-256 verification. Import accepts v1/v2 paths, validates chat/project scope and digests, restores Blob copies to IndexedDB as local-only records, and never re-uploads them to Gateway. Workspace export includes chronological chat/project indexes, backup snapshots, Library and Export manifests. Chat/project/message timestamps survive normalisation and import. Exact-SHA clean-profile round-trip, quota/failure and iOS acceptance remain.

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
- [x] **IMPLEMENTED:** `docs/OWNER_QUICKSTART_RU.md` is the five-action short guide; `docs/OWNER_DEPLOYMENT_RUNBOOK_RU.md` retains detailed commands, checks and rollback.
- [ ] Подтвердить runbook на target OS/architecture и зафиксировать требуемые Python, disk/RAM, модельный тег, env variables, service start, liveness/readiness и authenticated model smoke. Это пока не сделано на сервере владельца.
- [ ] После отдельного разрешения владельца выполнить его host actions: скачать exact artifact, проверить checksums/SHA, dry-run, настроить секреты локально, установить, проверить service/health и одну модель. DNS/host/TLS/paid resources не входят в текущую работу без отдельного прямого разрешения.
- [ ] Выполнить consolidated release acceptance: Pages current revision + Quality + Chromium + Lighthouse + real Gateway/model/search + memory/projects/files/voice + first-run guide. Только этот gate закрывает E1.30.

### Приоритет выполнения (порядок, а не новый backlog)

1. Завершить current exact-SHA Quality/root smoke + Search Browser Regression + Pages deployment; исправлять только подтверждённые продуктовые регрессии.
2. Пройти полный Chromium/responsive/Lighthouse gate и clean-profile chronological ZIP/File Library round-trip.
3. Проверить main chat, model route, live search, Fast/Thorough, Internet On/Off и один bounded worker на owner Gateway.
4. Проверить memory/project scopes и RU/EN; затем browser dictation/TTS и half-duplex на реальном устройстве; iOS ZIP/file-picker fallback.
5. Обновить SHA-bound release pack/quickstart и провести consolidated E1.30. Host/DNS/secrets/paid resources остаются owner actions.

**Не блокируют Stage 1:** full coding sandbox (E2.1), Offline Core, advanced RAG/Source Vault, Notebook Studio, full-duplex audio, model training и широкая система провайдеров.

## 1.8 Новые решения владельца и уточнения UX — 2026-12-19

Это уточнения существующих E1/E2 acceptance criteria, а не отдельный backlog. Последние прямые решения владельца имеют приоритет.

### E1.2–E1.5 — интерфейс и навигация

- [x] **IMPLEMENTED / exact-SHA browser acceptance pending:** Functions menu now uses large centered two-column Tiffany tiles with hover/pressed/focus effects and reduced-motion handling. Six choices naturally render three rows. Remaining: same-window submenu Back navigation, consistent information hierarchy and expand-in-mini-window explanatory text.
- [x] **IMPLEMENTED / E2E pending:** Each Functions submenu now has an explicit Back to Functions action that returns to the same toolbar menu; Close remains a separate action. The panel title, concise description and collapsed Details disclosure remain in place.
- [x] **IMPLEMENTED / exact-SHA browser acceptance pending:** Language and theme controls are a vertical stack of equal rectangular controls. Responsive regression was updated to verify the vertical layout rather than the superseded single-row expectation.
- [ ] Сохранить режимный переключатель aLandi/aCodingi/aNoteBooki в виде тонкой линии с цветом активного режима; раскрытие трёх режимов по горизонтали, яркое выбранное состояние и сворачивание после выбора.
- [ ] Web control поставить рядом с Fast/Thorough; видимый ярлык «Объём» убрать. Состояния Web сделать компактной строкой. Model picker оставить в области основного toolbar, показывать модели только активного provider; смену server/provider выполнять только в Settings.
- [x] **IMPLEMENTED / mobile-browser E2E pending:** composer viewport sync snapshots chat scroll position before keyboard/viewport resize, preserves mid-history position, and re-anchors only if the reader was already near the bottom. Playwright regression dispatches a deterministic viewport resize; real iOS Safari acceptance remains owner-gated.
- [ ] Шапка: часы слева от эмблемы; mark дополняется словом «landi»; project title обрезается ellipsis до часов и раскрывается по нажатию; chat title может визуально проходить под часами, не перекрывая элементы управления.
- [ ] Workspace и его меню не должны закрывать Projects/Chats; основные списки имеют приоритет и сохраняют scroll/ширину. Контурное свечение рисуется по периметру самой кнопки, без вынесенного вращающегося луча.
- [ ] Светлая/тёмная темы должны сохранять контраст текста и согласованную палитру с Tiffany. Сохранить текущие токены и проверить WCAG contrast на фактических foreground/background парах.
- [x] Большие welcome feature cards скрыты на телефонах.
- [x] **IMPLEMENTED / E2E pending:** welcome quick actions are a compact disclosure collapsed by default; expanding reveals the four existing actions.
- [x] **IMPLEMENTED / exact-SHA E2E pending:** The welcome prompt focuses the composer in the existing empty chat; a separate RU/EN “New chat” action creates a fresh personal chat from the welcome hero.
- [ ] Память убрать из sidebar shortcuts; оставить доступ к пользовательской памяти в настройках aLandi, память проекта — в настройках проекта. Перенос чата — только из меню `…` его строки.

### E1.6–E1.12 — модели и provider UX

**Предлагаемый фиксированный список из шести видимых provider-кнопок:**
1. **OpenRouter** — первый выбор: один OpenAI-compatible API, единый каталог и маршрутизация/failover между провайдерами.
2. **Kilo AI Gateway** — единый OpenAI-compatible gateway и сотни моделей; публичный каталог моделей доступен отдельно от inference-авторизации.
3. **Groq**.
4. **Google AI Studio / Gemini**.
5. **Hugging Face Inference** — BYOK.
6. **xAI API** — BYOK; выбран как шестой first-party provider. Anthropic остаётся вне primary hub до native Messages adapter.

Разделение по фактическому Provider Hub: OpenRouter/Kilo/Groq/Google — server-managed credentials; Hugging Face/xAI — пользовательские BYOK. Anthropic не входит в primary hub до native Messages adapter. Это `SPECIFIED`, не готовые подключения. Managed keys выдаются только через owner-configured Gateway/server environment и никогда не встраиваются в публичный Pages bundle. Никакие ключи не извлекать из публичных репозиториев. Секреты не включать в Git, export или браузерный каталог.

- [x] **PARTIAL:** Provider Hub displays six large cards in two columns; four Managed cards and two visually distinct BYOK cards. Hugging Face is selectable and opens its BYOK key controls; Anthropic is deliberately disabled until its native adapter exists. The legacy selector remains in advanced settings.
- [ ] **PARTIAL:** selecting a Managed card initiates a bounded connection probe; the card surfaces server-configured/connected/error state. Explicit Disconnect control and removal of legacy manual controls remain.
- [ ] **PARTIAL:** selected Managed/Hugging Face catalogue refreshes automatically on Settings open and key/model changes; complete TTL/stale behavior and all-provider capability refresh remain.
- [ ] **PARTIAL:** Managed card state is derived from Gateway configuration and a successful model probe; failure is surfaced on the card. Full connecting/disconnect state synchronization and Anthropic BYOK remain.
- [ ] **PARTIAL:** managed routes validate the live model catalogue and run one bounded probe; managed fallback stays within the selected provider. Legacy cross-provider fallback still needs explicit consent/isolation before acceptance.
- [ ] Server / third-party route panels взаимно исключаются; перед отключением активного маршрута показывать подтверждение. Частичные настройки сохраняются автоматически без утечки ключей в профили.

### E1.13–E1.20 — agent, память и проекты

- [ ] Agent не запускается отдельной кнопкой из composer plus; владелец обращается к нему обычной фразой в чате, а модель инициирует только bounded task по обоснованной необходимости. Результат всегда возвращается в тот же разговор.
- [ ] Сохранять честные статусы реального worker; независимая команда субагентов из малых моделей — E2.6. Произвольное редактирование/исполнение кода только с sandbox и остаётся E2.1.
- [ ] Перемещение/добавление/извлечение чата выполнять из его строки `…`; не показывать прямой селектор «Проект текущего чата» в Project Settings.
- [ ] Проверить memory payload, scopes и local persistence фактически на устройстве; не считать сохранённый manifest гарантией передачи памяти модели.

### E1.21–E1.30 — файлы, голос и выпуск

- [ ] E1 File Library остаётся базовой: имя, тип, размер, дата, чат/проект и доступность байтов. Собственная aLandi directory должна получать копию доступных байтов, а не зависеть от хрупких путей; iOS — честный ZIP/file-picker fallback.
- [ ] Базовые вложения и ZIP round-trip — E1.21–E1.24. Универсальная конвертация PDF/Office/EPUB/media, сжатие, OCR и durable processing jobs — E2.12; полный Source Vault/версии/lineage — E2.10.
- [ ] Диктовка и TTS используют соответствующие понятные microphone / waveform / play icons вместо стрелок; capability и ограничения browser-managed ASR описывать честно.
- [ ] Грамматика и EN↔RU (приоритет), далее RU↔TH и TH↔EN — проверять на реальной основной модели отдельными сценариями. Dedicated translation/RAG toolkit не объявлять готовым без реализации и тестов.
- [ ] Доменные локальные базы знаний (медицина, программирование, справочные/энциклопедические, математические, учебные, психологические, литературные, научные и базовые технологические знания) — E2.10–E2.11 + Offline Core E2.2, с проверкой лицензий, размера и обновляемости. Сейчас полного набора локальных баз нет.
- [ ] Оптимизация весов/обучение — E2.9. На Stage 1 подтвердить маршрут выбранной модели и измерить latency/throughput/ресурсы на owner host; не заявлять оптимальность до benchmark на целевом железе.

### 1.8 — Последующие Stage 1 корректировки, 2026-12-21

- **Runtime/app-code candidate after implementation fixes:** `c0368358a21ab382129ad90f11d5f821e4e7d823`; documentation-only reconciliation commits follow in `NOW.md`.
- **Implemented:** welcome-screen New chat now passes the dedicated click-delegation guard inside `#chatBox`; previously the UI control was visible but its action was discarded by the generic chat-message action filter.
- **Implemented:** full Chromium release gate excludes the deferred shared Notebook/Coding mode suite; those tests remain in-repository for Stage 2 and are not deleted.
- **Implemented:** bounded AgentRun mocked E2E now asserts the actual completed worker-result tool payload rather than a stale admission-string expectation.
- **Test maintenance:** theme token contrast test reads background, surface and accent tokens from the same root design-token scope.
- **Verification status:** the previous broad Chromium run reported 88 failed / 81 passed on an earlier test head. Its failures included obsolete Stage 2 shared-mode coverage, an incorrect AgentRun fixture expectation, a real welcome New chat event-guard defect, and a light-theme contrast assertion. These changes are implemented, but no exact-current-HEAD green Chromium result is claimed. Quality run [50799865023](https://github.com/DorpNay/skills-github-pages/actions/runs/50799865023) on `e160037` was cancelled; exact-SHA rerun remains open. The live Pages root now returns HTTP 200 and exposes build revision `94d11a9b198d387fe82faf6a37c362b174626743`; Server Release Pack [50801092673](https://github.com/DorpNay/skills-github-pages/actions/runs/50801092673) is SUCCESS on that exact source SHA. The pack is refreshed; do not confuse pack verification with browser or live Gateway acceptance.
- **Next order:** (1) obtain exact-head Quality/root smoke/Chromium result and fix remaining Stage 1 failures; (2) refresh Pages and SHA-bound server pack for the accepted app SHA; (3) close responsive/Lighthouse and RU/EN; (4) owner Gateway/model/search/worker/ASR/TTS smoke; (5) final E1.30. Do not spend this gate on Notebook, Offline Core or coding sandbox.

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

**Языковой разрыв на 2026-12-21:** просмотренные helpers в `assets/js/offline-core-ui.js` и `workspace/workspace.js` сводят выбор локали к RU/EN. Полная поддержка Thai в root-приложении не подтверждена, но это не Stage 1 blocker. Stage 1 language gate — русский интерфейс и английский в основных местах; не расширять E1.3/E1.30 до полной локализации на три языка.

- Current exact-SHA Stage 1 Quality candidate: `e16003782923a0b0b42d5e6d15ea73932a47832a` (app/test tree; later commits only reconcile NOW, master plan and evidence).
- Latest runtime/app-code SHA: `4971a1fabbe6fefcecb645bdb9526cfd53bce4da`.
- Exact-SHA Stage 1 Quality candidate: `e16003782923a0b0b42d5e6d15ea73932a47832a`; run [50799865023](https://github.com/DorpNay/skills-github-pages/actions/runs/50799865023) is queued. Its Chromium gate excludes deferred Stage 2 Browser Local/Coding Workspace and Offline Core suites, while retaining Stage 1 scenarios.
- Superseded Quality run [50799198215](https://github.com/DorpNay/skills-github-pages/actions/runs/50799198215) was cancelled after the Stage 1-only scope correction; all completed non-Chromium sentinels passed.
- Search Browser Regression [50765000954](https://github.com/DorpNay/skills-github-pages/actions/runs/50765000954): SUCCESS on app-code SHA `4971a1f`.
- Server Release Pack [50800080792](https://github.com/DorpNay/skills-github-pages/actions/runs/50800080792): SUCCESS on documentation checkpoint SHA `7a8bea1` (runtime/app-code SHA `4971a1f`); artifact ID `17437321444`, 2,522,180 bytes, SHA-256 `d31bbb0375efafe6105eec261b164eab46b7f8e9837c1ff70f267f465c85b0ee`.
- Graphify [50799198122](https://github.com/DorpNay/skills-github-pages/actions/runs/50799198122): advisory failure, not a release gate.
- No authenticated owner Gateway completion, live attributed search, physical/iOS voice loop, clean-profile device round-trip or consolidated E1.30 acceptance has been verified.
- No owner host install, DNS, secrets, paid inference or production configuration was performed.

## 5. Единственные активные ориентиры

- [AGENTS.md](../AGENTS.md) — обязательный инженерный контракт.
- [NOW.md](../NOW.md) — операционная точка.
- [Stage 1 Execution Map](STAGE1_EXECUTION_MAP_RU.md) — компактная карта порядка и точек входа в код; это навигационный индекс, не второй backlog.
- [ChatGPT Project Instructions (English)](ALANDI_CHATGPT_PROJECT_INSTRUCTIONS_EN.md); старый RU-файл оставлен как указатель.
- [Engineering Playbook](ENGINEERING_PLAYBOOK.md).
- [ACCEPTANCE.md](../ACCEPTANCE.md) — evidence ledger only; requirements remain here.
- [OWNER.md](../OWNER.md) — owner-only first-run and runtime checks.
- [INTEL.md](../INTEL.md) — внешние компоненты, источники, лицензии и reuse verdicts.
- [Архив](archive/) — история, не активный backlog.

Прежний P0–P8 мастер-план сохранён в docs/archive/ALANDI_MASTER_PLAN_P0_P8_SUPERSEDED_2026-12-11.md. Его требования, решения, исследования и незавершённые наработки остаются контекстом и должны учитываться в связанных направлениях. Прежняя очерёдность не имеет автоматического приоритета: хронология более поздних указаний владельца и текущая граница Stage 1/Stage 2 определяют порядок выполнения.


## 1.9 Интеграционный UI-пакет — 2026-12-19

**IMPLEMENTED / exact-SHA E2E pending:**
- Workspace расположен после Projects/Chats; раскрытое содержимое ограничено собственной прокручиваемой областью, чтобы не перекрывать навигацию чатов.
- Глобальная память перемещена из общей sidebar-навигации в aLandi Settings; память проекта остаётся в Project Settings.
- Название активного проекта в header раскрывается по pointer/keyboard, имеет aria-expanded и закрывается по внешнему нажатию/Escape.
- Основной toolbar перестроен в три колонки: Fast, Thorough и Web в одной строке; выбор модели и Functions — следующая строка. Request semantics не менялись.
- Ранее реализованные Back в Functions, collapsed Quick actions и scroll-anchor на resize сохранены.

**NOT VERIFIED:** Playwright для новых геометрических/keyboard сценариев и переноса памяти, полный Chromium, Pages exact-SHA и независимые quality checks.

**PARTIAL:** six-card Provider Hub is visible; four Managed routes use the fixed server proxy, Hugging Face and xAI use BYOK adapters. Do not treat the full Provider Hub requirement as complete until explicit Connect, BYOK Disconnect, automatic catalogue sync and exact-SHA browser acceptance pass.


## 1.10 Единая дизайн-концепция и качество текста/голоса — 2026-12-19

**SPECIFIED:** `docs/ALANDI_DESIGN_SYSTEM_RU.md` закрепляет единый стиль aLandi: сохраняем Tiffany и chat-first IA; токены и единые компоненты; осмысленная арт-дирекция; доступность и reduced motion; только реальные действия; проверка desktop/mobile в браузере; ограниченные циклы polish.

**Внешние методы:** Impeccable + Anthropic frontend-design — главные источники дизайн-методики; Taste Skill и Hallmark — арт-дирекция/anti-slop inspiration; stop-slop — редакторский контроль текста; antislop-sampler — только условно для локального inference с raw logits; OpenUI — прототипирование; Magnitude — отложено на Stage 2.

**Голос:** Breeze TTS 2 не включать в коммерческую self-hosted поставку: код Apache-2.0, веса и self-hosted outputs имеют отдельную research/non-commercial лицензию. Stage 1 сохраняет текущий browser/Gateway voice contract. Интеграция не выполнена.

**Лицензии:** root LICENSE репозитория сейчас MIT; этот пакет не меняет лицензию проекта. Apache-2.0 предпочтителен для новых reusable dependencies, но проверка выполняется для конкретной версии/файла и транзитивных компонентов.

**DISCOVERED / not integrated:** все источники внесены в INTEL.md. ORCA и Strata требуют точных canonical URLs для снятия неоднозначности.


## 1.11 Provider Hub — Gateway boundary and first Landing integration — 2026-12-19

**PARTIAL / IMPLEMENTED, exact-SHA browser acceptance pending.**

- [x] Gateway fixed registry for the four server-managed routes: OpenRouter, Kilo, Groq and Google AI Studio/Gemini. No arbitrary upstream URL can be supplied by the browser.
- [x] Authenticated provider registry, live model-catalog route and chat-completions route. Live model IDs are checked before inference; model catalogue responses are bounded; concurrency is bounded; SSE is forwarded; upstream errors are sanitized.
- [x] Kilo catalogue access is separated from inference authorization: its upstream catalogue is public, but the aLandi proxy still requires its own Gateway Bearer token and inference requires the configured Kilo server key.
- [x] Landing displays four Managed cards and two visually distinct BYOK cards. Hugging Face and xAI BYOK use existing OpenAI-compatible adapters; do not call all six connections operational before live checks.
- [x] Managed provider keys are environment-only: `ALANDI_PROVIDER_OPENROUTER_API_KEY`, `ALANDI_PROVIDER_KILO_API_KEY`, `ALANDI_PROVIDER_GROQ_API_KEY`, `ALANDI_PROVIDER_GEMINI_API_KEY`. No real keys are configured in this repository.
- [x] Provider and Gateway auth credentials migrate from legacy persistent localStorage into tab-scoped sessionStorage. New BYOK/Gateway keys are written only to sessionStorage and are excluded from profile/export; the Gateway base URL is non-secret configuration.
- [x] xAI is exposed as the sixth primary provider card through its existing OpenAI-compatible adapter; Anthropic remains outside the primary hub until its native Messages API adapter exists.
- [ ] Complete exact-SHA Quality/Chromium tests for Managed Connect, BYOK session migration, automatic catalogue refresh, Disconnect, menu actions and motion interactions.
- [x] Managed card selection and connection are separate; the explicit Connect action runs the bounded live model probe.
- [x] Hugging Face and xAI BYOK can be disconnected. Their tab-scoped keys are removed; Gateway credentials remain untouched and the active route returns to aLandi.
- [x] Settings-open catalogue sync covers configured Managed routes and saved BYOK routes, uses the existing six-hour cache and caps concurrency at two.
- [ ] Verify Provider Hub lifecycle in exact-SHA Chromium/Quality and perform owner-host live provider smoke.
- [ ] Complete model-catalog TTL/stale behavior, provider status synchronization and explicit consent before any legacy cross-provider fallback. Managed routes already keep fallback within the selected provider.
- [ ] Run one real provider call only after the owner configures server-side credentials; no live/paid inference or host changes are authorized by this implementation.

**Gateway evidence:** `gateway/providers.py`, `gateway/app.py`, `gateway/tests/test_app.py`, `gateway/.env.example` and `gateway/README_RU.md`. Lite Gateway Tests passed on `e418c3ff9ecc3ef22a4bc3b2f7eb99a397cf25a0` (run `50412782139`). Pages and Graphify passed on latest Landing implementation SHA `a389c95d22a295de99d4bb965896e2ace8711760` (runs `50414200221`, `50414201421`); Server Release Pack is still in progress and Quality/Chromium is pending.


## 1.12 Provider Hub disconnect lifecycle and catalog TTL — 2026-12-19

**IMPLEMENTED / exact-SHA browser acceptance pending.**

- [x] Selected Managed provider can be disconnected from the current browser tab. The route returns to aLandi; Gateway server-side credentials remain untouched.
- [x] Hugging Face and xAI BYOK can be disconnected. Their keys and connection markers are removed from tab-scoped session storage; this does not revoke either key at its provider.
- [x] Both actions require explicit native confirmation. Declining leaves the selected provider and credentials unchanged.
- [x] Provider Hub refresh on settings open now honors the six-hour model-catalog TTL and reuses a fresh cached catalog. Explicit manual refresh still forces a refresh.
- [x] Added RU/EN Playwright coverage for Managed disconnect, BYOK disconnect, cancel-without-mutation, Gateway-key isolation and fresh catalog cache reuse.
- [ ] Verify these scenarios in the exact-SHA Chromium/Quality run. Static inline-script parse passed locally; do not mark browser acceptance VERIFIED until the run is green.



## 1.13 Local attachment library — persistent sent-file workflow — 2026-12-19

**IMPLEMENTED / exact-SHA browser acceptance pending.**

- [x] Reuses the existing IndexedDB v1 `attachments` store; sent items are promoted with `isLibraryItem=true`, avoiding a second store or a breaking schema bump.
- [x] On successful Direct chat completion, supported attachment bytes are copied into the local library before draft records are cleared. AgentRun accepted tasks also persist their supported file attachments.
- [x] Existing `assets/js/local-directory.js` lists local files, supports download/delete with 44px touch targets, and includes available bytes in ZIP/directory export and ZIP import. ZIP restore skips existing attachment keys instead of overwriting local copies, and can restore library-only items even if the originating chat was deleted.
- [x] Added a 128 MiB cap when promoting sent files; existing draft restoration excludes promoted library items so they are not re-added to the composer.
- [x] Images, documents and audio retain their local bytes; video preview frames download and export as a JSON frame bundle, not as the original video. Unsupported file types without bytes are not falsely listed.
- [ ] Verify IndexedDB v1 compatibility, successful send retention, download/delete, storage-limit behavior, ZIP backup/import round-trip, orphaned library-item restore and non-overwriting restore in Chromium.
- [ ] Confirm iOS Safari IndexedDB quota/eviction behavior and keep the ZIP/file-picker fallback as the durable portability path.

## 1.14 Provider Hub — six primary routes and explicit connection lifecycle — 2026-12-19

**IMPLEMENTED in source; exact-SHA browser acceptance pending.**

- [x] Primary Hub contains OpenRouter, Kilo, Groq and Google AI Studio as server-managed routes, plus Hugging Face and xAI as BYOK.
- [x] Managed card selection changes the route only. The separate Connect action runs a bounded live model probe; green status is reserved for a successful response.
- [x] Hugging Face and xAI keys are tab-scoped. Key entry/paste triggers catalogue refresh and bounded model probe; Disconnect removes only the tab key and returns routing to aLandi.
- [x] Opening Settings refreshes configured Managed catalogues and saved BYOK catalogues, with at most two concurrent requests and the existing six-hour cache.
- [x] Primary Hub routes hide duplicate provider selection and manual Test/Refresh/Clear controls. Advanced legacy provider controls remain in the collapsed section.
- [x] Provider cards use consistent two-column sizing, Tiffany hover/press/selected states, animated connection indicators and reduced-motion fallback.
- [ ] Verify RU/EN Managed Connect, BYOK key-paste auto-probe, Disconnect, catalogue refresh and route reset in exact-SHA Chromium/Quality.
- [ ] Run live owner-host model smoke only after the owner configures credentials. No key, paid inference or Gateway deployment was performed by this code change.


## 1.15 Unified File Library — local and project-scoped remote sources — 2026-12-20

**IMPLEMENTED / exact-SHA Chromium acceptance pending.**

- [x] Reuses the existing local IndexedDB attachment store; no schema migration or extra storage dependency.
- [x] One File Library surface presents local chat attachments and remote aServi sources for a selected local project.
- [x] Remote rows expose original/derived artifact metadata, SHA-256, parser/chunk information, bounded authenticated downloads and confirmed project-scoped deletion.
- [x] Gateway CORS explicitly exposes Content-Disposition so the browser can read the RFC 6266 filename; UTF-8 filename*, quoted filename and safe metadata fallback are handled.
- [x] UI makes remote/local storage boundaries explicit: remote source bytes remain Gateway-owned until the user explicitly starts a directory/ZIP export; then available original/derived artifacts are downloaded, size/SHA-256 checked and included. Nothing is silently synced or re-uploaded on import.
- [x] Chromium E2E covers project-scoped listing, artifact download/delete and explicit portable export/restore of original/derived artifact bytes. Local File Library renderer was restored in `ddbab8d`; exact-SHA root smoke is tracked in the current E1.7 evidence table.
- [ ] Verify exact-SHA Chromium acceptance, then confirm iOS Safari storage/ZIP fallback and full clean-profile workspace round-trip.


## 1.16 Сверка хронологии owner decisions и текущая очередь — 2026-12-20

Этот раздел фиксирует более поздние прямые решения владельца и исправляет расхождения в runbook/старых model notes. Он не возвращает прежнюю очерёдность P0–P8, но не отменяет необходимость учитывать соответствующие требования, решения и исследования при работе над связанными областями.

### Зафиксированные решения

- **Hosting target:** Google Cloud Compute Engine e2-standard-4 как первый Gateway host, Ubuntu 24.04 LTS x86_64, 4 vCPU / 16 GB RAM. Начальная оценка — примерно 30 дней в рамках Google Cloud Free Trial ($300 / 90 дней по текущим официальным условиям). Trial ещё не активирован, VM не создана. Регион остаётся owner choice после проверки цены и доступности. Начальный диск 100 GB pd-balanced — подготовленная конфигурация runbook, не отдельная покупка/действие.
- **Superseded host proposal:** Hostinger KVM4 больше не является целевым вариантом. Не покупать его и не переносить туда Gateway без нового прямого решения владельца.
- **Primary model:** huihui_ai/qwen3.5-abliterated:4B (Q4_K_M, Apache-2.0), закреплённый в models/manifest-ollama-registry.json. Это выбранная abliterated Qwen3.5, не базовая qwen3.5:4b. Стартовый context — 4096 tokens, одна модель/один inference request одновременно. 2B из того же семейства — только optional sequential fallback. Ни одна модель не установлена на owner host.
- **Model caveat:** upstream model card предупреждает о значительно сниженном safety filtering и отсутствии стандартных safety guarantees. Использовать за authenticated private Gateway, не публиковать анонимный inference.
- **Provider roster:** OpenRouter, Kilo, Groq и Google AI Studio/Gemini — server-managed; Hugging Face и xAI — BYOK в tab-scoped session. Anthropic не является активной картой Provider Hub до native Messages adapter. Для optional cloud route владелец выбрал один OpenRouter key; он хранится только в Gateway environment, лимит $10 без auto top-up. Другие provider accounts не требуются для первого запуска.
- **Search:** private SearXNG + Valkey — предпочтительный owner-host search; если он не настроен, Gateway может использовать keyless Tavily fallback только при Internet On. Отдельный Tavily account/key не нужен.
- **Portability and voice:** IndexedDB + export/import, aLandi directory on supported browsers, ZIP/file-picker fallback on iOS; browser dictation/read-aloud are best-effort and are not guaranteed on-device/offline.
- **Agent boundary:** Stage 1 worker is bounded and returns to the originating chat, without shell/filesystem/network/Git. Full coding agent with genuine isolated sandbox is E2.1, first task of Stage 2.

### Правильный порядок завершения Stage 1

1. Завершить exact-SHA Quality/root smoke и полный Chromium; исправить подтверждённые responsive/mobile ошибки и проверить published Pages revision.
2. Закрыть clean-profile chronological ZIP/directory round-trip: metadata, stable IDs, drafts, memory scopes, local + explicitly exported remote artifact bytes, duplicate/conflict handling и quota/failure behavior.
3. Закрыть Provider Hub, Fast/Thorough, Internet On/Off и live search contract; сохранить authenticated model/search + bounded worker на owner Gateway как OWNER-GATED до VM activation.
4. Выполнить RU/EN desktop/mobile + Lighthouse, затем проверить browser dictation/TTS и iOS ZIP/file-picker boundaries.
5. Выпустить финальный SHA-bound server pack и короткий GCP first-run handoff. E1.30 остаётся OPEN до фактического owner-host authenticated completion и доступных device checks.

### Owner-only gates

Google Cloud trial activation, VM creation, billing upgrade, domain purchase, DNS/nameserver changes, Cloudflare Tunnel token, API keys/secrets, production deployment и destructive actions остаются только за владельцем. На дату этой сверки ни одно из этих действий не выполнено.

## 1.17 Chromium acceptance corrections and Stage 1 gate — 2026-12-21

**IMPLEMENTED / exact-SHA Quality pending.**

- [x] Corrected nine Provider/Direct Chat test locators to select the header Settings control explicitly; the welcome-state Settings action no longer creates a Playwright strict-mode ambiguity.
- [x] Updated the chat-native AgentRun fixture to use an explicit delegation request, matching the product contract that delegation is available in Thorough mode or on direct owner request.
- [x] Narrowed the final Chromium acceptance command to Stage 1 user journeys. Browser Local/Coding Workspace and Offline Core suites are excluded from Landing Core acceptance; the shared-mode Coding Project handoff case is excluded as a Stage 2 coding-workspace concern.
- [x] Preserved Stage 1 coverage for landing geometry, Direct Chat/provider routing, online search, chat-native AgentRun, context/memory, Projects, File Library, chronological ZIP/directory portability, attachments, voice, localization, themes and brand assets.
- [ ] Exact-SHA Quality run [50799865023](https://github.com/DorpNay/skills-github-pages/actions/runs/50799865023) must complete Chromium and published-site checks successfully before any Stage 1 browser acceptance is marked VERIFIED.
- [ ] Revisit any remaining failing Stage 1 tests from the exact-SHA diagnostics; do not weaken product assertions or mark cancelled/skipped tests as passing.

**Priority boundary reaffirmed:** full coding agent and genuine isolated sandbox remain E2.1; Offline Core, deep RAG, full multi-agent and full-duplex voice remain deferred. None may delay E1.30.


## 1.18 Прямое решение владельца — сторонние провайдеры не блокируют Stage 1 (2026-12-21)

**OWNER OVERRIDE · ACTIVE**

Сторонние provider integrations не являются приоритетом владельца и исключаются из критического пути финализации Landing Core. Это решение имеет приоритет над прежними формулировками Provider Hub в разделах 1.11–1.14 и связанными историческими acceptance заметками.

- Stage 1 сохраняет один основной путь: Direct Chat → authenticated aLandi Gateway → выбранная основная модель.
- Не требуется для Stage 1: дополнительные server-managed provider accounts, BYOK, внешние provider catalogue refresh, Connect/Disconnect lifecycle и live smoke сторонних API.
- Никакие дополнительные ключи, аккаунты, платные inference вызовы или provider host changes не нужны.
- Существующий Provider Hub может оставаться доступным как необязательная/advanced поверхность, но его полнота не является доказательством готовности Landing и не должна задерживать выпуск.
- В Stage 1 browser acceptance сохраняются Direct Chat durable turn/recovery, Gateway model contract, Gateway web search, Fast/Thorough, Internet On/Off и bounded chat-native worker. Тесты, специфичные только для сторонних provider routes/lifecycle, исключаются из обязательного release gate; общие security/credential-isolation требования для основного Gateway остаются.
- Owner-host authenticated completion и live search остаются owner-gated: код/CI не могут заменить реальные credentials и сервер. Production host, DNS, secrets, billing и deployment не выполняются без отдельного прямого разрешения.

**Статус:** решение принято; execution map, Quality gate и evidence ledger синхронизированы. E1.7 third-party expansion — DEFERRED; core primary Gateway path остаётся Stage 1.


## 1.19 Точный checkpoint и актуальные артефакты — 2026-12-22

**Документальное обновление на main HEAD `2da0d35b1db7d1c29b2c98f9a464c4424beea150`; не является закрытием E1.30.**

- [x] **Pages build/deploy:** run [51018337988](https://github.com/DorpNay/skills-github-pages/actions/runs/51018337988) SUCCESS на exact HEAD `2da0d35b1db7d1c29b2c98f9a464c4424beea150`; jobs build, report-build-status и deploy завершились SUCCESS.
- [x] **Server Release Pack:** run [51018339807](https://github.com/DorpNay/skills-github-pages/actions/runs/51018339807) SUCCESS на exact source SHA `2da0d35b1db7d1c29b2c98f9a464c4424beea150`; artifact `alandi-server-release-2da0d35b1db7d1c29b2c98f9a464c4424beea150`, ID `17529078741`, 2,524,408 bytes, SHA-256 `f589059959598827879fd1ea9213ce008516f5a97be55f506432d68e3d1ddbd3`. Это подготовленный пакет, не установленный Gateway.
- [ ] **Quality / full Chromium:** текущий app/test SHA не прошёл полный Quality/Chromium gate. Ранее успешные Pages и release-pack workflows не заменяют этот gate.
- [ ] **Live owner Gateway:** authenticated model completion, live search и bounded worker task не выполнялись; требуются owner host, credentials и отдельная проверка.
- [ ] **Devices / voice:** iOS Safari, физический микрофон и реальный local ASR/TTS не подтверждены.
- [ ] **E1.30:** остаётся OPEN до завершения применимых exact-SHA/browser/performance/data-integrity checks и owner-host gates.

**Docs cleanup decision:** единственный active register — этот файл; execution map — только навигация; `INTEL.md` — единый каталог источников. Исторические исследования, `docs/archive/` и `docs/upstream-archive/` сохраняются. Устаревшие compatibility stubs не считаются активной документацией; не удалять их, пока не проверены и не перенесены все входящие ссылки.


## 1.20 Аудит документации и checkpoint Stage 1 — 2026-12-24

**Назначение:** закрыть обнаруженные противоречия документации без расширения Stage 1 scope и без ложного объявления E1.30.

### Актуальные источники истины
- Требования и статусы задач: только этот файл.
- Порядок работ и точки входа: `docs/STAGE1_EXECUTION_MAP_RU.md`.
- Фактические CI/release evidence: `ACCEPTANCE.md`.
- Upstream/source provenance: `INTEL.md`.
- Текущая операционная точка: `NOW.md`.
- Owner-only действия: `OWNER.md`, `docs/OWNER_QUICKSTART_RU.md`, `docs/OWNER_DEPLOYMENT_RUNBOOK_RU.md`.

### Что выявлено в docs
- 20 удалённых в commit `29175e2` файлов были трёхстрочными retired pointer stubs, а не самостоятельными действующими спецификациями. Полные архивные исследования сохранены. Не восстанавливать stub-файлы как новые active plans.
- В исторических документах остались ссылки на прежние `MASTER_TASK_REGISTRY`, `OPEN_SOURCE_TRIAGE`, `TECHNIQUE_REGISTER` и старые operational snapshots. Эти ссылки отражают историческую структуру и не являются текущим backlog. `docs/ALANDI_SYSTEMS_MAP_RU.md` — историческая карта; текущая навигация ведёт через Execution Map.
- `docs/ALANDI_DESIGN_SYSTEM_RU.md` присутствует и остаётся действующим design reference.
- Метрики `INTEL.md` ранее описывали разные множества: URL mentions, GitHub URL occurrences и unique repository URLs. Их нельзя смешивать или называть количеством уникальных репозиториев.
- `NOW.md`, `ACCEPTANCE.md` и owner quickstart синхронизируются с актуальными SHA и release evidence.

### Текущий delivery evidence
- Pages deployment SUCCESS: run [51023435233](https://github.com/DorpNay/skills-github-pages/actions/runs/51023435233) на docs-only SHA `f6f55e5b294029cb48a579ff91a9525d7089a08a`, включающем app/test SHA `6d5c6bec0befac945565ec406d70f28029cc4c79`.
- Server Release Pack SUCCESS: run [51608198010](https://github.com/DorpNay/skills-github-pages/actions/runs/51608198010) на exact source SHA `362f51ec29edb4c04bf3a7047ba2d430e15721be`; artifact `17775564583`, 2,524,379 bytes, SHA-256 `62f6767709e1eb6aaaa93daf9365d9b702230a43a569f11d960422a92eeae7ec`. Пакет подготовлен, но не установлен.
- Quality run [51013122527](https://github.com/DorpNay/skills-github-pages/actions/runs/51013122527) не является PASS: required root smoke, Jekyll, integrity, context и security завершились SUCCESS; опубликованный Pages contract сначала FAILURE и был повторён; full Chromium, static analysis и Lightpanda пропущены. До полного exact-SHA run E1.30 остаётся OPEN.

### Незакрытые пункты Stage 1
1. Exact-SHA Quality с `run_chromium=true` и `verify_live_pages=true`; исправлять только воспроизводимые ошибки, не ослабляя assertions.
2. Clean-profile chronological ZIP/directory export-import round-trip, stable IDs, drafts/memory/attachments, conflict and quota/failure recovery.
3. Responsive RU/EN desktop/mobile, accessibility и актуальный Lighthouse/Core Web Vitals measurement.
4. Owner Gateway authenticated completion, live attributed search и один реальный bounded worker task — после owner host/config/credentials.
5. iOS Safari ZIP/file-picker и физический browser/device voice; локальные Gateway ASR/TTS остаются owner-host gated.
6. Пересобрать Server Pack на финальном принятом SHA. Только после применимых gates обновить E1.30.

**Статус:** документационная сверка IMPLEMENTED; release acceptance NOT VERIFIED; E1.30 OPEN. Никакие DNS/Tunnel, billing, secrets, production host или destructive actions не выполнялись.
