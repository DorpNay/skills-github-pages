# aLandi Stage 1 — 50 приоритетных вопросов независимому Principal Engineer

**Назначение:** получить максимально сильную, современную и практически применимую экспертную оценку, которая ускорит завершение Stage 1 — Landing Core без потери качества, безопасности, приватности и проверяемости.

**Срез контекста:** репозиторий DorpNay/skills-github-pages, ветка main; дата оценки — **25 декабря 2026 года**. Эксперт обязан проверить актуальное состояние исходников и официальных API/релизов на эту дату, а не полагаться на память, устаревшие статьи или названия версий. Технологический горизонт — актуальные стабильные решения и документированные изменения по конец 2026 года. Нельзя выдавать будущие, preview или экспериментальные возможности за стабильные.

**Объём Stage 1:** рабочий root GitHub Pages app; Direct Chat и существующий Python aLandi Gateway; streaming/Stop/Retry/Continue/recovery; Fast/Thorough; независимые Internet On/Off; online search и атрибуция источников; утверждённый Provider Hub из шести провайдеров + Custom; tools/Skills и один ограниченный chat-native worker; раздельные chat/project/personal memory scopes; проекты и история; вложения, File Library, import/export и backups; browser диктовка, read-aloud и честный half-duplex; SHA-bound server pack и безопасный handoff владельцу.

**Фиксированные границы:** не строить второй Gateway; не переносить приватные ключи в браузер; не отправлять память/вложения или запросы другому provider без требуемого явного согласия; не называть каталог моделей успешным inference; не выдавать browser storage за Offline Core; не выполнять произвольный код без настоящей изолированной sandbox. Полноценный coding agent с sandbox, Offline Core, deep RAG/Source Vault, advanced orchestration и full-duplex voice относятся к Stage 2 и не должны задерживать Landing Core.

## Как эксперт должен работать

1. Сначала прочитать актуальные NOW.md, docs/STAGE1_EXECUTION_MAP_RU.md, docs/ALANDI_MASTER_PLAN_RU.md, затем только релевантные исходники, контракты, тесты и записи INTEL.md.
2. Проверить реальный main HEAD и построить выводы по конкретному SHA. Проверить, что документация, тесты и исполняемый код не расходятся.
3. Для внешних технологий использовать первичные официальные источники: документацию, changelog, release notes, source commit и license. На каждое существенное предложение дать точную ссылку и версию/дату. Проверить, что API действительно доступен и стабилен на 25.12.2026.
4. Не ограничиваться аудитом и списком рекомендаций. Где это безопасно, приложить готовый diff/код/контракт/тест/команду; назвать точный файл и место интеграции.
5. Не предлагать новые framework/dependency/service/provider account, пока не доказано измеримое преимущество по времени до результата, надёжности или безопасности и не оценены цена, лицензия, egress, миграция и rollback.
6. Разделять **SPECIFIED / IMPLEMENTED / VERIFIED / BLOCKED / DEFERRED**. Тест без результата, пропущенный workflow, мок вместо live-проверки или проверка старого SHA не являются PASS.
7. Сохранять 95/5: подавляющая часть работы — законченные вертикальные реализации и интеграция; не тратить время на повторные широкие аудиты, если можно исправить доказанную проблему.

## Зафиксированный baseline на момент подготовки брифа

- **Runtime implementation SHA:** 704d526acfe393ad0b4d6cff755734623104dbf3.
- **Документационный main HEAD перед этой записью:** 130d3b1f5ee5c9034aae6293d874839c1568b36a; коммиты после runtime SHA обновляли INTEL, NOW, Master Plan и этот экспертный документ. Это не новые runtime patches.
- **PASS на runtime SHA 704d526:** Pages build run 51664611532; Search Browser Regression run 51664613125; Server Release Pack run 51664613177; Graphify run 51664613192 (advisory only). Server pack artifact 17799667471, 2,541,081 bytes, SHA-256 dd68f733da0f5310fa3cb146464c14740dd608a1bf84d98f719fd44112116deb.
- **Quality Sentinels run 51664613127 — не PASS:** context, security и Jekyll/build sentinels прошли. Integrity sentinel упал на устаревшем ожидании «External providers must remain selectable»; нужно сверить assertion с утверждённым набором шести provider + Custom, а не расширять список ради старого теста.
- **Root app boot/interaction smoke — 24 passed / 3 failed** в составе того же Quality run. Текущие конкретные ошибки:
  1. voice mode menu one-tap: #composerPopoverScrim перехватывает pointer event и блокирует клик по следующему контролу;
  2. chat row menu keyboard traversal: Escape не закрывает открытый portaled details menu;
  3. project/chat menu regression: после клика по summary тест требует закрытия project menu, хотя это же действие должно его открыть; исправить тестовую последовательность/ожидание и отдельно доказать реальное взаимное закрытие chat menu.
- **Published Pages release contract — failure на том же run:** workflow ожидал SHA 704d526, но live root отдавал более новый опубликованный SHA ea5c613b8e1e118706e7208afde59cd89625373d. Это docs-only revision поверх runtime, но exact-SHA gate всё равно не принял его. Финальную приёмку запускать на одном зафиксированном release SHA после остановки docs-only коммитов; build/runtime identity проверять дополнительно, если допускается docs-only successor.
- **Full Chromium Stage 1 job** на последнем срезе ещё выполнялся; до получения terminal conclusion его считать NOT VERIFIED. Static analysis и Lightpanda в этом workflow были SKIPPED.
- Реальные owner-host credentials/inference, worker round-trip, iOS/Safari, физическая voice acceptance и clean-profile transfer recovery остаются owner/device gates; PASS CI не заменяет их.

Эта запись — стартовые факты для анализа, не окончательный диагноз всех трёх UI падений. Эксперт должен перепроверить их на актуальном HEAD, исправить root causes и тестовые ожидания там, где они ошибочны, затем предъявить повторный exact-SHA результат.

## 10 равных тематических частей — ровно 50 вопросов

### Часть 1 из 10. Архитектура, root app и UX — вопросы 1–5

**1.** Построй точную карту текущей архитектуры репозитория: entry points, runtime-модули, загрузка, Gateway, контракты, storage, worker, voice, tests и workflows. Какие файлы являются источником истины, какие реализации/адаптеры/документы дублируются или устарели? Предложи минимальные безопасные перемещения/удаления/рефакторинг и покажи карту зависимостей «пользовательское действие → код → контракт → тест».

**2.** Как сократить time-to-first-paint и time-to-first-interaction на root route, не ломая доступность Direct Chat? Разбери реальные блокирующие ресурсы, waterfall, синхронные скрипты, CSS, lazy imports, Service Worker и повторные инициализации. Дай конкретный список изменений по файлам, ожидаемый эффект и точные измерения LCP/INP/CLS/TTFB/JS execution; отдели lab от field data.

**3.** Какую минимальную state architecture оставить для vanilla JS приложения, чтобы единообразно управлять chat/project/provider/settings/menus/modal/stream states без второго framework? Найди гонки, дублирующие listeners, stale closures, повторные submit, конфликтующие localStorage/sessionStorage и несогласованные render paths. Предложи точечный патч или небольшой набор инвариантов и регрессионных тестов.

**4.** Какие конкретные проблемы responsive UX и композиции интерфейса ещё возможны на viewport 320/360/390/640/768/1024/1440 px, с клавиатурой, safe areas, touch, zoom и длинными текстами? Проверь header/clock/title, sidebar, project/chat menus, popovers, modal stacking/scrim, provider cards, toolbar, composer и виртуальную клавиатуру. Дай матрицу размеров, CSS/DOM fixes и сценарии Playwright, а не общие советы.

**5.** Как довести единый design system до ясной визуальной иерархии без декоративного шума: primary action, provider/agent/research choice cards, nested settings, iconography, typography, badges, focus/hover/pressed/disabled/error/success states? Какие токены и повторно используемые primitives уже есть, что нужно унифицировать, а что лучше не трогать? Приведи готовую таблицу токенов и примеры разметки/CSS с prefers-reduced-motion и focus-visible.

### Часть 2 из 10. Direct Chat, Gateway и надёжность диалога — вопросы 6–10

**6.** Проведи контрактную проверку браузер ↔ Python Gateway: endpoints, auth, CORS, schemas, validation, request IDs, timeouts, SSE/stream events, error envelope и version compatibility. Где контракт размыт или расходится между OpenAPI, pydantic models, JS caller и tests? Дай точный согласованный контракт и миграционный diff без breaking changes.

**7.** Как должна выглядеть конечная state machine одного Direct Chat turn от draft до terminal state? Проверь send → stream → Stop с partial output → Retry/Continue/branch → duplicate protection → reload/reconnect/recovery. Укажи, где нужны idempotency keys, cancellation propagation, cursor/event replay, persistence boundary и защита от двойной записи; покажи готовую схему и тесты.

**8.** Как правильно разделить retry одного и того же запроса, Continue, Retry нового ответа и fallback? Сопоставь ошибки network/timeout/408/4xx/401/402/403/404/409/429/5xx, Retry-After, provider SSE errors после HTTP 200, stream interruption и client abort. Дай retry matrix по pre-stream/post-first-byte, лимиты попыток, jitter/deadline и точные изменения, исключающие повторное списание и бесконечные циклы.

**9.** Какие реальные concurrency/resource limits должны стоять в Gateway для Stage 1: параллельные inference, очередь, request/stream timeout, upstream connection pools, body limits, upload limits, backpressure, cancellation, process shutdown и memory budgets? Подбери безопасные defaults для CPU-first owner host, объясни компромиссы и приложи настройки, load test и критерии деградации без ложного обещания производительности.

**10.** Как сделать ошибки и восстановление Direct Chat действительно понятными и предсказуемыми? Нужна единая типизация transport/auth/quota/model/context/permission/storage/worker errors, сохранение draft и attachments после сбоя, отображение частичного ответа, действия Retry/Continue/Copy/Export и локализация RU/EN. Предложи таблицу «код → пользовательский текст → разрешённое действие → recoverability» и тесты.

### Часть 3 из 10. Provider Hub, модели, ключи и resilience — вопросы 11–15

**11.** Проверь полное соответствие Provider Hub утверждённому составу: OpenRouter, Kilo, Groq, Google AI Studio/Gemini как четыре Managed routes через текущий Gateway; Hugging Face и Anthropic как два tab-scoped BYOK; плюс Custom. Найди все места, где старые adapters/options остаются видимыми или могут случайно стать активными. Дай точный inventory по UI, registry, selector, stored legacy values, Gateway и docs; предложи совместимость без расширения видимого scope.

**12.** Для каждого из шести провайдеров проверь актуальные официальные API на 25.12.2026: auth, catalog/models, chat/messages, streaming/SSE, tool calls, system/developer roles, images, JSON output, context limits, max tokens, model IDs, rate/quota semantics и региональные ограничения. Составь capability matrix, укажи где адаптер должен преобразовывать запрос/ответ, где функцию лучше честно отключить, и приложи contract tests с обезличенными fixtures.

**13.** Как устроить безопасную модель credentials для Managed, BYOK и Custom без лишней инфраструктуры? Проверь server-only env secrets, sessionStorage BYOK, custom base URL, credential fingerprint, export/import exclusions, logs, DOM, error messages, browser devtools, Service Worker и XSS blast radius. Дай угрозы и точные тесты на отсутствие secret leakage; не предлагай отправлять реальные ключи в репозиторий или чат.

**14.** Какой минимальный provider health/resilience layer действительно оправдан в Stage 1? Нужны ли provider circuit breaker, per-connection cooldown и model lockout как три независимые области; какие ошибки являются terminal, transient, auth, quota, model-only, caller-abort или local transport fault? Предложи минимальную реализацию на Python, storage policy, bounded half-open probe и telemetry; отдельно назови, что безопаснее отложить до появления реальных multi-account credentials.

**15.** Как сделать модельный каталог и выбор маршрута честными и полезными: автоматическое обнаружение настроенного Gateway, refresh, cache TTL, capability filtering, цены/контекст/лимиты, проверка модели перед send, выбранная модель при reload и consent-gated alternate route? Дай строгую семантику статусов «ключ задан / каталог доступен / inference проверен / quota exhausted», и UI/contract diff, который не выдаёт наличие модели за доступность или бесплатность.

### Часть 4 из 10. Internet, Search, tools, Skills и worker — вопросы 16–20

**16.** Проверь полный путь Internet On/Off: от UI per-chat gate до prompt, model-callable tool, Gateway policy, search provider, webpage fetch и citation renderer. Какие обходы возможны через AgentRun, Skills, direct tools, cached results, retries или nested calls? Предложи один enforceable policy contract и тесты, доказывающие, что Internet Off означает ноль сетевых tool calls.

**17.** Как улучшить quality и source attribution online search без перегрузки интерфейса? Оцени query planning, freshness, duplicate domains, relevance/reranking, snippets, read_webpage, canonical URL, quote boundaries, citation placement и устойчивость к страницам без даты. Дай минимальный retrieval pipeline, source record schema и проверяемые критерии точности; различай дату публикации и дату события.

**18.** Как должны быть описаны и исполняться model-callable tools: web_search, public_knowledge_search, read_webpage, и только действительно доступные capabilities? Проверь JSON schemas, argument validation, tool-call loop, max rounds, parallelism, deadlines, cancellation, result size, provenance и ошибочные tool outputs. Приложи точные schemas, orchestration pseudocode/patch и tests; не изображай отсутствующие connectors доступными.

**19.** Как довести chat-native Skills до безопасного предсказуемого UX? Проверь выбор на уровне чата, prompt composition, порядок инструкций, visibility фактических tools, Internet gate, public HTTPS boundary, unavailable connector behavior и fail-closed при ошибке. Дай policy matrix, точную вставку в system/developer prompt, схему UI статусов и RU/EN walkthrough tests.

**20.** Как подтвердить, что bounded worker действительно полезен и не маскируется под coding agent? Проверь capability preflight, explicit delegation, queued/running/terminal states, cancel, reconnect/resume, event cursor, bounded output и возврат результата в исходный transcript. Дай end-to-end contract и failure tests; явно отдели недопустимые shell/filesystem/network/arbitrary execution до Stage 2 sandbox.

### Часть 5 из 10. Context, Memory, Projects и continuity — вопросы 21–25

**21.** Предложи канонический versioned context manifest и request packet: source IDs, source type, scope, provenance, digest, trust level, inclusion reason, freshness, token estimate и ordering. Как ограничивать context budget, убирать дубли, сохранять provenance и строить воспроизводимый request snapshot? Покажи точные schemas и миграцию с текущего кода.

**22.** Построй матрицу доступа Personal / Shared / Project / Chat / Attachment / Gateway / Worker. Для каждой комбинации действий read/write/search/export/attach/include/forward укажи разрешения, владельца и источник согласия. Какие cross-scope leaks вероятны при смене проекта, чата, профиля или provider? Приложи adversarial tests с двумя пользователями/чатами/проектами и запретом случайного смешения.

**23.** Какую модель памяти лучше оставить для Stage 1: CRUD, provenance, user confirmation, recency, confidence, deduplication, expiry, correction, deletion, backup/restore и retrieval? Дай точные правила, какие факты никогда не сохранять автоматически, как исправлять ошибочную память и как исключать personal memory из внешнего provider payload. Предложи schema/UX copy и clean-profile tests.

**24.** Как обеспечить атомарность и непротиворечивость Project lifecycle: create/rename/edit/filter/select/move/detach/clone/delete, project instructions/memory, attached chats, active project и scoped sources? Найди race conditions и orphan records. Дай lifecycle invariants, транзакционные/compensating steps, recovery policy и тесты на массовые операции.

**25.** Как обеспечить continuity каждого чата при reload, switch, crash, tab close, interrupted stream и storage quota errors? Укажи точные save boundaries для draft/messages/settings/attachments/context manifest, порядок восстановления и правила конфликтов между вкладками. Приложи state transition diagram и tests на clean profile, reload и повторное открытие нескольких чатов.

### Часть 6 из 10. Attachments, File Library и portable data — вопросы 26–30

**26.** Как унифицировать File Library для browser-local files, project-scoped remote Project Sources и generated artifacts, не стирая различия origin, permissions и ownership? Дай canonical file record schema, local/remote operation matrix, stable references, delete semantics, preview/download и правила, когда remote source нельзя считать локальной копией.

**27.** Какие меры нужны для безопасной обработки вложений: MIME sniffing, size/count limits, archive traversal/zip bombs, malformed PDF/DOCX/XLSX/PPTX, text extraction, images, preview, download, untrusted content и prompt injection? Сопоставь существующий код и реальные риски; дай точечные guards, dependency choices (только если оправданы) и regression corpus.

**28.** Как спроектировать portable archive format v2 как долговечный контракт? Проверь stable IDs, YYYY/MM chronology, manifest/index, timestamps, original vs derived artifacts, remote references, metadata, SHA-256, limits, compression, UTF-8 paths, MIME, schema version и forward/backward compatibility. Дай пример полного manifest, migration rules и golden fixtures.

**29.** Как сделать import/restore предсказуемым при duplicate IDs, конфликтующих датах, частично повреждённом ZIP, отсутствующих blobs, checksum mismatch, недостатке места и повторном импорте? Нужны dry-run/preview, transactional staging, explicit merge/replace policy, partial recovery report и отсутствие auto re-upload. Приложи алгоритм/patch и fault-injection tests.

**30.** Какие реальные возможности и ограничения дают IndexedDB, Cache Storage, OPFS, File System Access API и iOS Safari на конец 2026 года? Сверь официальную compatibility матрицу; предложи graceful fallback, quota/persistence strategy, eviction warning, ZIP/file picker round-trip и user-visible recovery. Не обещай постоянное folder access или offline capability там, где её нет.

### Часть 7 из 10. Dictation, read-aloud, voice, localization и accessibility — вопросы 31–35

**31.** Как довести dictation до надёжного Stage 1: permission lifecycle, unsupported browser, partial/final hypotheses, language selection, stop, interruption, duplicate final results, edit-before-send и fallback Gateway transcription? Дай browser/API compatibility matrix на 25.12.2026 и сценарии тестов RU/EN, включая permission denied.

**32.** Как сделать read-aloud практичным: SpeechSynthesis voice discovery, voice loading race, RU/EN voice fallback, chunking long text, pause/resume/stop, navigation interruption, TTS fallback через Gateway и отсутствие поддержки? Дай минимальную state machine и конкретные тесты, учитывающие реальные browser differences.

**33.** Как подтвердить безопасный half-duplex pipeline: capture → ASR → editable transcript → send → response → TTS → stop → next utterance? Покажи data-flow diagram отдельно для local Gateway ASR/TTS и browser-managed SpeechRecognition/SpeechSynthesis. Как UI должен честно сообщать, что browser recognition может быть remote, и как немедленно прекращать capture при Internet Off, cancel или permission revocation?

**34.** Какие RU/EN localization и accessibility gaps способны сломать ключевые сценарии? Проверь missing translation keys, dynamic DOM updates, error/empty/loading/recovery states, aria labels, accessible names, focus restoration, tab order, screen readers, keyboard-only use, contrast, zoom и reduced motion. Предложи автоматизированный checker и ручной acceptance script.

**35.** Какую компактную физическую device/browser matrix реально нужно пройти для Stage 1: desktop Chromium/Firefox/WebKit, Android Chrome и iOS Safari, touch, keyboard, Files picker, audio permission и lifecycle? Отдели то, что можно доказать Playwright/WebKit, от тестов только на реальном устройстве. Дай checklist с шагами, expected result, evidence и known platform limitation.

### Часть 8 из 10. Security, privacy, prompt injection, supply chain и observability — вопросы 36–40

**36.** Построй threat model всей системы: публичный GitHub Pages frontend, authenticated Gateway, API keys, CORS, cookies/tokens, custom provider URL, search fetcher, attachments, browser storage, worker и owner host. Найди реальные attack paths: XSS, CSRF, SSRF, open proxy, DNS rebinding, path traversal, request smuggling, resource exhaustion. Дай severity-ranked fixes и точные security tests.

**37.** Построй data-flow и retention matrix: prompt, context packet, memory, attachments, search query/results, provider payload, logs, telemetry, browser cache, backups и exports. Где данные покидают браузер/owner host и кому? Предложи минимизацию, redaction, opt-in capture, retention и delete/export semantics; приложи конкретные проверки, что ключи, личная память и вложения не уходят без разрешения.

**38.** Как защищать model/tool pipeline от prompt injection и недоверенных источников? Раздели system/developer/user/project instructions, imported files, webpages, search snippets, tool output и worker result. Дай trust labels, instruction hierarchy, delimiter/escaping policy, tool permission enforcement на стороне сервера и adversarial tests; не полагайся только на prompt-текст.

**39.** Проведи supply-chain проверку актуальных runtime/build/test dependencies, GitHub Actions, npm/pip packages, SBOM, lockfiles, hashes, licenses/NOTICE, deprecations и known vulnerabilities. Какие версии действительно нужно обновить к 25.12.2026, что лучше оставить pinned, что убрать? Дай точные коммиты/официальные advisory links, совместимость и rollback plan; не обновляй массово ради «последней версии».

**40.** Какое минимальное observability решение позволит владельцу диагностировать систему без утечки содержимого? Определи request/trace IDs, provider/model/route, status, TTFT, total latency, retries, cancel, worker state, storage errors и correlation across browser/Gateway. Дай JSON log schema, redaction rules, metrics/health endpoints и диагностическую команду с запретом сохранять prompt/secret по умолчанию.

### Часть 9 из 10. Тестовая стратегия, производительность и доказательства — вопросы 41–45

**41.** Построй test pyramid для Stage 1: unit, contract, integration, Playwright E2E, browser/device manual, owner-host smoke и release-pack tests. Для каждого E1.1–E1.29 укажи один главный пользовательский acceptance path, fixture/mock boundary и самый дешёвый надёжный test level. Найди gaps и дублирование в текущем наборе.

**42.** Какие полные Chromium E2E сценарии должны блокировать выпуск? Составь последовательные journeys: first visit → Direct Chat → streaming/Stop/Retry → Fast/Thorough → Internet On/Off/Search → provider selection/consent → Skills/tool → project/memory isolation → attachments/File Library/export/import → dictation/read-aloud → reload/recovery. Дай точные Playwright selectors/assertions и минимальную viewport matrix.

**43.** Какие fault-injection и chaos-like проверки дадут максимум пользы без тяжёлой инфраструктуры? Включи Gateway disconnect, 429/402/401/5xx, mid-stream SSE error, client abort, delayed response, duplicate send, browser reload, corrupted archive, quota exhaustion, permission denial, stale catalog, unavailable model, tab conflict и worker restart. Для каждого укажи deterministic fixture, expected invariant и критерий no data loss/no silent transfer.

**44.** Как измерять реальную скорость aLandi отдельно по startup, UI interaction, Gateway network, provider TTFT, full response, file import/export и voice pipeline? Подбери бюджеты для lab/field и способ собирать p50/p75/p95 без отправки prompt/PII. Дай конкретный profiling plan и порядок исправлений по выигрышу на единицу риска/работы; цели Core Web Vitals не выдавай за уже достигнутые метрики.

**45.** Как провести полноценную accessibility review по WCAG 2.2 AA там, где применимо: keyboard, screen reader, focus, dialog/menu semantics, target size, contrast, zoom/reflow, error announcements и reduced motion? Какие три-пять наиболее критичных дефекта обычно пропускают автоматические scanners именно в таком vanilla JS приложении? Приложи критерии, тестовые сценарии и точечные fixes, не предлагая сломать компактный интерфейс.

### Часть 10 из 10. Release, owner handoff и самый быстрый путь к Stage 1 — вопросы 46–50

**46.** Как организовать финальную exact-SHA приёмку так, чтобы ни один PASS не относился к старой версии? Определи единый release candidate SHA, required workflows, Pages published revision, Chromium, quality/integrity/security/context, live contract, server-pack source/build revision, checksums и artifacts. Дай acceptance ledger и команды/API для автоматической сверки SHA и статусов.

**47.** Проверь owner deployment path на зафиксированной платформе: Google Cloud Compute Engine e2-standard-4, Ubuntu 24.04 LTS x86_64, 4 vCPU/16 GB, 100 GB pd-balanced; локальный Ollama как первичный model route, optional OpenRouter, private SearXNG/Valkey, Caddy и Tunnel — только если owner-approved. Какие preflight, pricing/trial checks, firewall, service hardening, secrets, backup, rollback и health checks нужны? Дай точный runbook, но отдельно перечисли шаги, которые нельзя выполнять без прямого owner approval.

**48.** Составь минимальный реальный owner-host acceptance script: artifact verification/install dry-run; Gateway /livez/readyz; authenticated local model inference; actual streaming/Stop; online search/source attribution; Internet Off denial; bounded worker return/cancel; import/export recovery; device/browser voice. Для каждого шага укажи команду/действие, expected evidence, secret-safe log excerpt и условие PASS/FAIL. Не подменяй live checks GitHub CI mocks.

**49.** Как закрывать E1.30 без субъективного «вроде работает»? Создай доказательную таблицу для каждого E1.1–E1.29: SPECIFIED, IMPLEMENTED, VERIFIED, BLOCKED или DEFERRED; exact SHA, workflow/test/device/owner evidence, blocker owner, risk и remaining action. Укажи, какие пункты допускают честную приемку без физического устройства, а какие требуют iOS/Safari, живых credentials или owner host.

**50.** Сформируй самую быструю и наименее рискованную последовательность завершения оставшейся Stage 1 работы. Раздели её на атомарные vertical slices, покажи зависимости и независимые параллельные дорожки, назначь по одному writer на каждый файл, расставь P0/P1/P2 и критерии завершения. Для каждого ближайшего slice дай конкретный patch plan, точные команды тестирования и rollback; не откладывай доступную работу из-за owner-gated задач и не расширяй scope Stage 2.

## Обязательный формат экспертного ответа

По каждому из 50 вопросов:

- **Verdict:** что уже правильно, что сломано/не доказано, чего не хватает.
- **Decision:** одна рекомендуемая реализация; коротко — почему, какие альтернативы отвергнуты и по какой причине.
- **Concrete output:** точные repo paths, diff/готовые вставки кода, schemas, commands, tests или таблицы — настолько конкретно, чтобы инженер мог сразу применить.
- **Evidence:** актуальные official source/release/commit links и версия/дата; результаты тестов и exact SHA, если что-либо запускалось.
- **Acceptance:** измеримый критерий, по которому изменение станет VERIFIED.
- **Risk and boundary:** privacy/security/cost/compatibility/rollback; отдельно назвать то, что осталось BLOCKED или DEFERRED.

В конце дать:
1. **Top-10 решений по максимальному эффекту** — с обоснованием через пользовательскую ценность, риск, зависимость и объём изменения.
2. **Patch queue** — упорядоченные атомарные изменения с файлами, тестами и критериями готовности.
3. **No-regret fixes** — исправления, которые можно выполнить сразу без owner approval.
4. **Owner gates** — только необходимые решения/доступы, не блокирующие независимую разработку.
5. **Explicit non-goals** — что сознательно оставить за Stage 2.

**Критерий качества ответа:** не количество идей, а точность по текущему коду, доказуемость, отсутствие выдуманных возможностей, минимальность риска и готовность решений к немедленному внедрению. Эксперт должен работать на уровне Principal/Staff Engineer и использовать весь доступный инженерный, архитектурный, продуктовый, UX, security, performance и test-design инструментарий, опираясь на актуальный контекст до 25.12.2026.
