# Независимая оценка Stage 1 — сверка и решения

**Дата:** 25.12.2026  
**Источник:** личная Library-запись «Репозиторий существует и публичен — верификация возможна. Фиксирую…»  
**Архив исходника:** [incoming/2026-12-25-principal-review-source.md](incoming/2026-12-25-principal-review-source.md)  
**Статус:** факты и исправления сверены с GitHub; полный Stage 1 acceptance ещё открыт.

## 1. Как обращаться с исходным материалом

В Library-файле объединены две версии независимой оценки, дополнения, предложенный diff и локальный лог двух тестов. Это полезный инженерный источник, но не единый атомарный patch и не свидетельство прохождения CI. Хвостовой diff содержит более ранний вариант исправления composer stacking. Решения ниже основаны на сверке текущего GitHub tree, commit history и workflow evidence, а не на слепом применении этого diff.

## 2. Установленный runtime и актуальные SHA

- Runtime-код Stage 1 находится в **root index.md**: Jekyll отдаёт страницу /, в которой inline module содержит основную логику приложения. Страница подключает assets/js/offline-shell.js и assets/js/shared-modes.js; assets/js/app.js не подключён как runtime entry point и не должен считаться источником истины для root UI.
- После прежнего baseline 704d526 появились runtime commits:
  - d1ce26e4f795c4381ddcc5aac9060e87c052235d — composer scrim/keyboard menu, исправление provider roster sentinel и E2E menu selectors/expectations;
  - b483cbbaf18b9f24e02d9a4e1cf4eb4057bd2df2 — согласование model-catalog sentinel с фактическим компактным выражением;
  - c46db3a54b2824cbb14d3de8728a9df8129ea520 — честная подпись Gateway voice data flow и RU/EN privacy regression.
- **Latest runtime SHA на момент этой сверки:** c46db3a54b2824cbb14d3de8728a9df8129ea520.
- **Main HEAD до добавления этого decision record:** 6f0aacffeb04bff372253f84f136789080e592ee (добавлен только архив входящего review). Runtime-файлы после c46db3a не менялись.

## 3. Исправления, уже внесённые в main

### Composer menu / scrim

В d1ce26e добавлен класс composer-popover-layer: пока composer popover открыт, sticky footer поднимается выше scrim. Это решает конкретный stacking-context дефект: дочерний popover не мог перекрыть sibling scrim одним собственным z-index, потому что footer образует отдельный stacking context. Не переносить меню в document.body автоматически: это альтернативная архитектура с дополнительной логикой сохранения позиции, геометрии, focus и возврата DOM-узлов. Текущий минимальный fix прошёл root smoke, включая voice one-tap test. При будущих изменениях отдельно проверить, что scrim продолжает блокировать фоновые действия и что открытый footer не создаёт побочных кликов.

### Chat / Project row menus

- Добавлена обработка Escape на trigger, возвращающая фокус.
- E2E теперь ищет действия в portaled panel, а не внутри исходной chat row.
- Исправлена логика теста: открытие project menu должно оставлять его открытым; добавлена обратная проверка, что открытие chat menu закрывает project menu.
- Исправлена опечатка currentChatMenupage → page.

### Provider integrity

Старое assertion ошибочно искало gemini и custom внутри BYOK-группы, хотя approved roster разделён на четыре Managed routes, две BYOK routes и отдельный Custom. В d1ce26e sentinel проверяет группы отдельно и сохраняет hidden legacy compatibility group; видимый roster не расширен.

### Model catalog sentinel

В b483cbb regex-проверка стала устойчивой к фактической компактной записи выражения в root inline script. Поведение каталога не менялось.

### Voice privacy copy

В c46db3a подписи уточняют, что запись передаётся на настроенный aLandi Gateway, а не обрабатывается обязательно на самом телефоне. Добавлен RU/EN regression test. Это важная privacy-коррекция: «локально» означает Gateway host, не устройство пользователя.

## 4. Evidence и что она доказывает

| Проверка | Run | SHA | Результат | Границы |
|---|---:|---|---|---|
| Independent Quality Sentinels | 51678639072 | b483cbb | **PASS** | Core sentinels, root smoke, Pages contract на том SHA; не полный Chromium |
| Pages build | 51679332460 | c46db3a | **PASS** | Сборка/публикация этого revision |
| Search Browser Regression | 51679334710 | c46db3a | **PASS** | Только focused search/source-attribution suite |
| Lite Gateway Tests | 51679334775 | c46db3a | **PASS** | Тестовый Gateway suite, не live owner host |
| Server Release Pack | 51679335002 | c46db3a | **PASS** | Pack source/build revision и artifact checks на c46db3a |
| Graphify | 51679334678 | c46db3a | **PASS (advisory)** | Не acceptance gate |
| ARM64 model/Gateway smoke workflow | 51679334631 | c46db3a | **PASS** | Не доказывает установленный owner host |
| Independent Quality Sentinels | 51679334657 | c46db3a | **IN PROGRESS на момент записи** | Context, Integrity, Root smoke (27 passed), Jekyll, Published Pages contract и Security jobs уже PASS; Real Chromium ещё выполнялся |
| Pages build после архива review | 51679827450 | 6f0aac | **PASS** | Публикует docs-only successor; runtime остался c46db3a |

**Exact-SHA caveat:** run 51679334657 был запущен на c46db3a. После его старта в main добавлен docs-only archive commit 6f0aac, который вызвал новую Pages публикацию. Поэтому даже если локальная часть Chromium завершится PASS, шаг проверки фактически опубликованного сайта может увидеть более новый revision. Не засчитывать смешанный SHA как единую финальную приёмку; после завершения документационных изменений запустить один frozen exact-SHA release run.

Lightpanda и static analysis в этом workflow были skipped по input-gated дизайну, а не провалены. Их нельзя называть PASS.

## 5. Уточнения по остальным выводам

- Не рефакторить root inline runtime и не добавлять framework ради архитектурной чистоты перед E1.30.
- Не редактировать assets/js/app.js как root runtime. Документационные entry-point списки должны ссылаться на index.md.
- Сохранить шесть утверждённых провайдеров + Custom; не возвращать legacy providers в видимый список.
- Не добавлять автоматический cross-provider failover: только после явного согласия пользователя на точный альтернативный маршрут.
- Не называть наличие ключа/каталога успешным inference. Credential, catalog и inference status должны оставаться разными состояниями.
- Не заявлять, что Internet Off обеспечивает ноль сетевых вызовов, пока серверный tool gate не подтверждён отдельным Gateway test. Клиентского переключателя недостаточно для доказательства.
- Live inference/search, worker round-trip, clean-profile recovery, iOS/Safari, физический microphone/voice и owner-host installation остаются отдельными acceptance gates.
- Второй Gateway, Offline Core, genuine coding sandbox, deep RAG, multi-account OAuth rotation и full-duplex voice — Stage 2, не добавлять в Stage 1.

## 6. Следующая очередь

1. Исправить документационные entry points: index.md — root runtime; убрать assets/js/app.js из активных списков entry points.
2. Дождаться terminal result Real Chromium на c46db3a; не смешивать его с более поздним Pages SHA.
3. После последнего docs/runtime изменения зафиксировать один release SHA и запустить Quality Sentinels + full Chromium + Pages exact-revision + server release pack на одном SHA.
4. Продолжить независимую работу над серверным Internet Off enforcement и его deterministic Gateway test; это не требует живых credentials.
5. Сохранить E1.30 OPEN до exact-SHA evidence и owner/device gates. Наличие кода не равно VERIFIED.


## 7. Reconciliation — 2026-12-31

- The earlier Internet Off concern is resolved at the Gateway boundary: missing/invalid/off request policy strips web tool capabilities before local and Managed inference, and /v1/search/web rejects before outbound I/O. The guarantee is intentionally scoped to web/search/fetch tools; a selected remote model/catalog remains networked by design. Deterministic coverage is in Gateway tests, not inferred from the client toggle alone.
- On code SHA 9d5c0a9937d8415e0fe41d63cb11441c53328ef2: Gateway contract/security suite passed 652 tests (2 warnings) on Python 3.12, 3.13 and 3.14; repository tests passed 137 plus 13 subtests; deployment preflight and six-layer offline smoke passed; Search Browser Regression passed 5/5.
- Authenticated live model/Gateway smoke passed on x86_64 and ARM64. The x86_64 run exercised the exact frontend Core System Prompt, durable Direct Chat SSE/status/event/idempotent replay, Fast, Russian response, factual restraint, conversation recall, Thorough calculator (56088), non-sycophantic correction (391), model-generated delegation followed by a real bounded AgentRun worker, and the 2B memory helper. The actual worker completed with persisted output and 7 journal events. ARM64 native 4B inference passed.
- The exact-SHA source/runtime release pair built successfully; source archive checksums were independently verified, runtime model/wheelhouse/image checksums passed in the build job, and the artifacts contain no secrets or user data. No owner host, DNS, Tunnel, billing or production secrets were touched.
- Remaining gates are exact-SHA full Chromium/root/Pages acceptance on the final closeout commit, then owner-host installation, live SearXNG/Tunnel/UI connection, clean-profile portability/scope isolation and physical iOS/Safari microphone/files/voice. These are not represented as PASS.
