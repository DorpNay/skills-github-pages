# Архитектура настроек запроса aLandi

**Статус:** принято к реализации в ветке `feat/chat-settings-orthogonal-controls-20261030`  
**Дата:** 2026-10-30  
**Область:** панель чата, меню функций, Search & Research Studio, семантика режимов выполнения.

## Цель

Оставить на поверхности минимальный набор понятных решений, сохранив расширенную управляемость. Каждая настройка должна менять ровно одно измерение запроса. Ни одна настройка не должна незаметно дублировать или переопределять эффект другой.

## Раунд 1. Семантическая инвентаризация

Проверка текущего `index.md` выявила четыре независимых измерения:

| Измерение | Текущее поле | Реальный эффект | Что оно не должно делать |
|---|---|---|---|
| Объём работы | `processingMode` (`fast` / `deep`) | Инструкция модели и бюджет циклов инструментов: в прямом режиме Быстро — 1 раунд/1 вызов, Тщательно — до 4 раундов, 3 вызовов за раунд и 8 за запуск; при структурированном разборе этот бюджет применяется к исследовательскому этапу | Не менять число результатов и набор источников веб-поиска |
| Доступ и ширина веб-поиска | `searchMode` (`offline` / `normal` / `more`) | Выключение веб-инструментов либо стандартный/расширенный охват результатов, открытых источников и извлечённого текста | Не увеличивать бюджет циклов выполнения |
| Способ выполнения | `multiAgentEnabled` | Разрешает четырёхэтапный конвейер «планировщик → исследователь → критик → синтезатор» для запросов, прошедших проверку сложности. Бюджет Быстро/Тщательно применяется к инструментам исследовательского этапа; три остальных этапа — отдельные текстовые вызовы выбранной модели | Не обещать независимую команду моделей; не подменять профиль задачи |
| Профиль задачи | `skillPreset` | Добавляет специализированные инструкции для текущего чата | Не включать инструменты, веб-доступ или дополнительные разрешения |

Отдельно, вне этих четырёх измерений:

- **Контекст:** проект текущего чата, одноразовый контекст других проектов, вложения и разрешённые области памяти.
- **Модель и маршрут:** aLandi Cloud либо выбранный внешний провайдер/модель; это транспорт и исполнитель, а не режим задачи.
- **Формат ответа:** остаётся частью естественного запроса. Отдельный селектор «таблица/отчёт/код/кратко» не добавляется: он дублировал бы формулировку пользователя и профили задачи.

### Подтверждённые пересечения текущей реализации

До рефакторинга `searchMode === 'more'` и `processingMode === 'deep'` оба включали расширенный бюджет циклов инструментов. Кроме того, `processingMode === 'deep'` автоматически передавался в поисковые функции как расширенный режим результатов. Из-за этого:

- «Расширенный поиск» фактически менял и глубину выполнения;
- «Тщательно» меняло и ширину поиска;
- комбинация «Тщательно + Расширенный поиск» не давала независимого дополнительного эффекта по каждому измерению.

Search & Research Studio также содержала собственные селекторы глубины и веб-поиска, которые перезаписывали сохранённые настройки активного чата. Это второй интерфейс управления теми же полями.

## Раунд 2. Информационная архитектура

### Основная поверхность чата

Оставить на виду только два часто используемых решения:

1. **Объём работы:** Быстро / Тщательно.
2. **Веб-поиск:** Выключен / Обычный / Расширенный.

Остальные настройки находятся в меню «Функции»:

- **Структурированный разбор** — разрешение использовать существующий многоэтапный конвейер для сложных задач.
- **Профиль задачи** — инструкции планирования, исследования, код-ревью, анализа данных, систем агентов или мультимодальной обработки.
- **Коннекторы** — только фактически доступные интеграции; неподключённые не выдаются за работающие.

Research Studio остаётся отдельным пунктом боковой панели после списка чатов. Дублирующий пункт Research в меню «Функции» удаляется.

### Однострочная сводка

Под панелью показывается компактная сводка активного чата, например:

- `Быстро · Веб: обычный · Прямой · Авто`
- `Тщательно · Веб: расширенный · Конвейер · Исслед.`

Названия профилей локализуются; внутренние значения вроде `code-review` пользователю не показываются.

### Research Studio

Studio — отдельное рабочее окно для составления исследовательского запроса, а не самостоятельный исполнительный режим.

- Использует настройки активного чата без их изменения.
- Показывает сводку этих настроек.
- Не имеет дублирующих переключателей глубины и веб-поиска.
- Чтобы изменить параметры, пользователь закрывает Studio и меняет их в основной панели.
- Само открытие/закрытие Studio не меняет сохранённые настройки чата.

## Раунд 3. Контракт поведения

1. `processingMode` управляет только инструкцией и бюджетом инструментов в прямом режиме либо внутри исследовательского этапа конвейера.
2. `searchMode` управляет только доступом к веб-инструментам и объёмом результатов, источников и извлечённого текста.
3. `multiAgentEnabled` управляет только разрешением структурированного конвейера; фактический запуск остаётся ограничен проверкой сложности. Конвейер добавляет этапы планирования, критики и синтеза, а бюджет Быстро/Тщательно ограничивает инструменты только внутри исследовательского этапа.
4. `skillPreset` меняет только инструкции. Профиль `auto` подбирает инструкцию в тщательном или структурированном запросе; быстрые прямые ответы остаются лёгкими. Ручной профиль можно выбрать и в быстром режиме.
5. Настройки остаются per-chat и продолжают экспортироваться/импортироваться вместе с чатом. При миграции старых записей и импорте без явного `searchMode` веб-поиск выключен; сохранённый явный `normal`/`more` не сбрасывается.
6. Новый чат начинает с безопасных компактных значений: Быстро, веб-поиск выключен, прямое выполнение, профиль Авто. Веб-поиск включается только явным выбором в чате.
7. `offline` означает «веб-инструменты выключены», а не «всё приложение работает без интернета»: облачному API всё ещё может требоваться сеть.

## Раунд 4. Проверка комбинаций

| Объём работы | Веб-поиск | Способ выполнения | Ожидаемое поведение |
|---|---|---|---|
| Быстро | Обычный | Прямой | 1 раунд инструментов; стандартный набор результатов |
| Быстро | Расширенный | Прямой | 1 раунд инструментов; больше результатов, источников и извлечённого текста на поиск |
| Тщательно | Обычный | Прямой | До 4 раундов/8 вызовов инструментов; стандартный объём веб-данных |
| Быстро | Расширенный | Структурированный | Для подходящего сложного запроса — четыре этапа на выбранной модели; быстрый бюджет инструментов внутри исследовательского этапа; расширенный объём веб-данных |
| Тщательно | Расширенный | Структурированный | Четыре этапа для сложных запросов; тщательный бюджет инструментов внутри исследовательского этапа; расширенный объём веб-данных |
| Быстро | Выключен | Структурированный | Четыре этапа для подходящего сложного запроса; веб-инструменты недоступны; исследовательский этап сохраняет быстрый бюджет |
| Тщательно | Выключен | Прямой/структурированный | Нет веб-инструментов; работа только с сообщением, вложениями и разрешённым контекстом |

Профиль задачи может сочетаться с любой строкой таблицы: он меняет инструкции, а не бюджет и разрешения. Структурированный конвейер — отдельная топология выполнения, поэтому он добавляет собственные этапы даже при режиме Быстро; это явно объясняется в подсказке переключателя.

## Мобильные области нажатия

На ширине экрана до 640 CSS px основные элементы управления получают минимальную высоту 44 px: кнопки шапки, переключатели объёма, меню веб-поиска/функций, пункты этих меню, кнопки composer и действия Research Studio. Иконки шапки и composer также имеют минимальную ширину 44 px.

Это ориентир по Apple HIG (hit region 44×44 pt); он превышает минимальную цель WCAG 2.2 SC 2.5.8 (24×24 CSS px с предусмотренными стандартом исключениями). Chromium E2E проверяет геометрию на viewport 390×844. Это не заменяет ручную проверку реального iPhone Safari, VoiceOver, safe area и клавиатуры.

## Раунд 5. Критерии приёмки

- [ ] Расширенный веб-поиск не увеличивает число раундов/вызовов инструментов.
- [ ] Тщательный режим не расширяет число результатов веб-поиска сам по себе.
- [ ] Offline не предлагает веб-инструменты даже в тщательном/структурированном режиме.
- [ ] Смена профиля не включает веб-поиск и не включает структурированный конвейер.
- [ ] Структурированный разбор не называется «командой независимых агентов».
- [x] RETIRED BY OWNER 2026-11-07: Research Studio удалена; проверка её немутации настроек чата больше не применима. Сохранение настроек отдельно для каждого чата остаётся в CHATSET-112.
- [ ] Настройки сохраняются отдельно для каждого чата; импорт/экспорт не теряет значения.
- [ ] Русские и английские подписи и подсказки согласованы.
- [ ] На мобильном экране базовые контролы остаются читаемыми и доступны для касания.

## Внешние ориентиры

- [Open WebUI: chat parameters](https://github.com/open-webui/docs/blob/main/docs/features/chat-conversations/chat-features/chat-params.md) и [Controls.svelte](https://github.com/open-webui/open-webui/blob/e4e69a10/src/lib/components/chat/Controls/Controls.svelte) — иерархия параметров аккаунта/модели/чата и сворачиваемые группы.
- [LibreChat: ToolsDropdown](https://github.com/danny-avila/LibreChat/blob/53b3e166/client/src/components/Chat/Input/ToolsDropdown.tsx) и [access control](https://github.com/LibreChat-AI/librechat.ai/blob/main/content/docs/features/access_control.mdx) — раздельное представление возможностей и разрешений.
- [LobeChat: ControlsForm](https://github.com/lobehub/lobe-chat/blob/e816a83e/src/features/ModelSwitchPanel/components/ControlsForm/ControlsForm.tsx) — отделение пользовательского reasoning effort от настроек агента/сессии.
- [Dify app modes](https://github.com/langgenius/dify) и [Langflow component concepts](https://docs.langflow.org/concepts-overview) — runtime-чаты отдельно от workflow builder и расширенных параметров.
- [Material Design: Settings](https://developer.android.com/design/ui/mobile/guides/patterns/settings) — группировка редких настроек и сохранение частых действий в основном контексте.
- [Apple HIG: Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) и [Layout](https://developer.apple.com/design/human-interface-guidelines/layout) — 44×44 pt hit region, ясные состояния и безопасная область.
- [WCAG 2.2: Target Size Minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) и [Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html) — нормативный минимум интерактивной цели и видимость фокуса.

Чужой код не переносится напрямую: aLandi сохраняет статическую архитектуру и существующую модель состояния.

## Owner override — 2026-11-15

This document preserves earlier semantic findings, but current binding requirements are in docs/MASTER_TASK_REGISTRY_ADDENDUM_2026-11-02_RU.md §K.6. Prioritize the full function/mode compatibility matrix and distinct real Agent/Deep Research choices. Remove obsolete Twilio tools and Twilio web-search controls from Settings; eliminate duplicate controls and long explanatory text. Reorganize Settings by task and priority, keep web scope orthogonal to effort, make sound actions single-click and keep memory controls discreet. K.6 wins if this historical design conflicts.

## Current implementation audit — 2026-12-11

This section records the current code behavior. Historical findings above are not current where they conflict with this audit or the owner-directed K.6.15 target.

- createChat() initializes every new personal/project/clone chat with searchMode: offline and executionMode: direct.
- The hidden toggleSearch checkbox has no checked HTML default; initialization enables it only when the legacy ai_web_search storage value is explicitly "true". A missing legacy flag therefore does not enable web access.
- Per-chat searchMode is restored and persisted independently. A chat with an explicit normal/more setting retains that choice; a newly created chat starts offline rather than inheriting the previous chat's web setting.
- Settings profile v1 import previously treated omitted search/offline fields as enabled. The import now requires settings.search === true and offline !== true before enabling web access; absent fields resolve to offline. The mirrored legacy keys and checkbox are written from the same normalized mode.
- Exact request-boundary regression covers RU/EN profile import with omitted search fields, asserts offline persistence and checkbox state, sends a Direct Chat turn, and verifies the durable request contains neither tools nor tool_choice. Existing explicit web-search E2E continues to cover tool presence and private SearXNG routing.
- The send path only attaches web_search, public_knowledge_search and read_webpage schemas when the active chat explicitly enables online search and the app-wide offline gate is not active.
- The main chat still retains legacy multiAgentEnabled / runMultiAgentResearch separately from AgentRun agentRuntimeStrategy. Consolidating specialist orchestration onto AgentRun remains open; do not represent it as completed by this search-default fix.
- processingMode remains independent from web access and from Deep Research method selection.
- Remaining regression scope: legacy chat migration with deliberately persisted per-chat settings, imported chat bundles, explicit web opt-in/offline, per-chat persistence across reload/tab changes, full function/mode matrix, and AgentRun versus direct routing.


## Owner update — 2026-11-28: default workflow and settings order

The older four-stage planner/researcher/critic/synthesizer pipeline in this historical document is optional, not a universal default. Direct chat must be the baseline. Research/orchestration is enabled only when useful and only if real events/status exist; same-model serial prompts must never be presented as independent agents. Raw hidden chain-of-thought is not displayed or stored.

Target Additional Settings order: (1) layout and feature switches; (2) system prompt; (3) Offline Core + storage/export/backup; (4) technical essentials; (5) collapsed appearance, typography, contrast and animation. Every group starts closed except layout and system prompt. Provider switching belongs to the separate external-provider area and requires visible impact, confirmation and rollback; aServi and third-party keys stay separate.

**Code audit to resolve before P2 acceptance:** the 2026-11-16 implementation audit records a new-chat path that may start with web search enabled and attach web tools by default. Verify the current request payload and legacy migration; do not mark direct-chat/no-tools default implemented from documentation alone.


## Owner reprioritization — 2026-11-29: Direct Chat 2.0 + interaction system

**Priority:** Direct Chat is the immediate product feature priority, delivered together with the shared shell's visual system, site presentation, interface, settings and user control. Existing P0 release blockers and acceptance remain binding; this is not permission to skip them.

### Observed implementation (main SHA 1d967395f72c28d02b5ca7c376522eb2fc5d8a44)

- `gateway/app.py` already accepts `stream=true`, forwards upstream SSE and closes the upstream response on stream completion/cancellation. `gateway/tests/test_app.py` includes SSE passthrough and a regression for cancellation before upstream headers releasing the concurrency slot.
- The browser's `requestChatCompletion()` still uses JSON-only `fetchJson()`; ordinary direct requests are constructed with `stream:false`. Therefore the existing server streaming capability is not yet delivered as incremental text in the normal chat transcript.
- The browser owns the ordinary chat transcript and builds bounded recent history for each model request. The ordinary chat does not yet have a durable server-owned turn/event cursor and reload replay contract comparable to the separate AgentRun journal.
- Stop is wired through `AbortController`; project/memory scopes, request-level alternate-route consent and staged attachments exist in the current client. Their presence does not prove complete turn recovery or full browser acceptance.

### Product contract

1. **Direct first:** a normal turn is one direct request to the selected model. Search, agents, research, coding tools and external routes are opt-in capabilities, not hidden planner overhead.
2. **Live answer:** stream deltas into the actual assistant message; show real lifecycle and model/route attribution; preserve partial output on stop/failure; mark incomplete streams honestly.
3. **Safe continuity:** stable chat/turn identity, idempotency, one active turn per chat, replay cursor, reconnect after reload and duplicate-tab arbitration. Do not resend an ambiguous non-idempotent POST.
4. **Inspectable context:** one bounded packet from recent turns, project/source selections, approved memory and attachments; retain provenance and scope; disclose truncation/compaction; no private-scope leakage.
5. **Composer quality:** recoverable per-chat drafts, staged attachments with per-file progress/errors, clear send/stop/retry state, edit/branch/version semantics, queue/steer only when the backend safely supports it.
6. **Control plane:** requested versus actual provider/model, capability and readiness state, measurable latency/usage only when available, explicit one-request consent for alternate routes, no silent fallback.
7. **Work surface:** research, AgentRun, aCodingi and document artifacts remain attached to the originating conversation, with typed events and truthful status. Direct chat remains usable without opening a separate agent/research control centre.
8. **Visual and accessibility contract:** one coherent shared frame; message/composer hierarchy; mobile/desktop layout; RU/EN; keyboard/focus/ARIA; screen-reader batching; contrast/touch targets; reduced motion/transparency; empty/loading/error/recovery states.

### Delivery order (complete vertical slices)

- **Slice A — live Direct Chat:** SSE parser with chunk-boundary/multiline handling, incremental transcript rendering, server cancellation, partial-output retention, incomplete-stream detection and explicit retry. Preserve JSON-only/tool flows until their streaming protocol is separately handled.
- **Slice B — durable turns:** server-owned turn identity, idempotency, single-active-turn guard, append-only event/response retention, replay cursor, reload/reconnect and duplicate-tab reconciliation.
- **Slice C — context and memory:** deterministic context packet, budgets, source provenance, compaction marker, scope isolation, privacy disclosure and context meter.
- **Slice D — composer and artifacts:** drafts, attachment queue, per-file lifecycle, message edit/branch/version, citations/source pane, artifact links and long-thread navigation.
- **Slice E — route/settings/status UX:** route badge, capability catalog, health diagnostics, actual model attribution, error recovery and one-request route consent.
- **Slice F — unified work surface and visual finish:** real research/AgentRun/Coding status cards, collapsible event details, approvals, responsive visual refinement and accessibility acceptance.

### Upstream practices selected (not wholesale dependencies)

- **ADAPT:** TanStack AI's stream lifecycle guidance — use a shared cancellation signal, incremental chunks, explicit incomplete-stream detection, preserve received partial text and respect backpressure. Do not add TanStack AI runtime to the existing vanilla JS + FastAPI stack solely for this.
- **INSPIRE:** Vercel Chat SDK's typed stream chunks and bounded rendering work; keep user-visible status distinct from hidden reasoning. Do not render or persist raw reasoning chunks.
- **INSPIRE:** LibreChat 0.8.8's steer/queue/approval controls, run timing, context usage and trace visibility; expose only features backed by aLandi's own durable run and permission contracts.
- **DEFER:** OpenAI Agents JS 0.22.0-alpha.2 native Session/Turn/steering APIs; it is an alpha and a separate runtime, so do not introduce it into the current direct-chat path. Reuse ideas such as exact-step steering, typed interruptions and explicit budgets only after our API contract exists.
- **ADAPT:** OpenAI's human-review lifecycle for side-effecting tools: pause the same run, store resumable state, approve/reject, then resume that run. Approval is not a new chat turn and not a role-based permission grant.

**Acceptance:** see P2.13–P2.21 in `docs/ALANDI_MASTER_PLAN_RU.md` and issue #198. Specification is not implementation; owner-server/model and native-device evidence remain separate.


### Implementation checkpoint — Slice A (2026-11-29)

**IMPLEMENTED; exact-head Chromium acceptance pending.** Simple direct turns now request streaming responses and render SSE text deltas into a temporary assistant bubble. Partial output is retained and marked interrupted on abort/error/truncation, with explicit retry. The UI avoids screen-reader token flooding by keeping the changing content out of the live region while retaining one concise lifecycle status; Markdown is sanitized/rendered through the established final-message path. The viewport follows new text only while the reader remains near the latest message. Search/tool/research and image turns retain their prior JSON path. The exact code/test SHAs and workflow evidence are recorded in `NOW.md` and P2.13–P2.21 above. Server-side turn replay/reload continuity remains open.
