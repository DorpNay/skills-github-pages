# aLandi — единый реестр работ и приёмки

**Цель:** Stage 1 — Landing Core. **Статус:** IMPLEMENTATION IN PROGRESS · E1.30 OPEN.  
**Авторитет:** этот файл — единственный реестр требований, задач и чекбоксов. Параллельные backlog и дублирующие списки не создавать.

## 0. Один шаг для продолжения
1. Открой [NOW.md](../NOW.md): точный SHA, фактический статус и один следующий шаг.
2. Открой только соответствующий раздел E1 ниже и нужные entry points.
3. Перед изменением проверь matching [INTEL.md](../INTEL.md) и существующий код; если источника нет — используй первичный upstream и запиши решение.
4. Реализуй цельный пользовательский путь. Маленькую регрессию добавляй по необходимости; широкие Chromium/Lighthouse/browser suites отложи до завершения implementation pass E1.1–E1.29.
5. Не жди owner-gated действий и несвязанных workflow — продолжай независимые задачи.
6. Обновляй статусы только по факту. IMPLEMENTED не означает VERIFIED.

**Баланс:** ~95% — код, интеграция, reuse, UX, debugging, performance и release preparation; максимум 5% — повторные аудиты, планирование и проверки. Финальная приёмка обязательна, но проводится после implementation pass.

**Root runtime source of truth:** the root route is authored in `index.md`; the active application module is `assets/js/landing-app.js` and the visual system is `assets/css/landing-app.css`, with a small root-scoped critical/interaction override block in `index.md`. `assets/js/app.js`, `assets/js/offline-shell.js` and `assets/js/shared-modes.js` are not the root route's active application module.

## 1. Границы продукта
**Stage 1 — Landing Core:** Root GitHub Pages app; русский-first и английский на ключевых/common surfaces; Direct Chat — главный путь. Нужны реальный aLandi Gateway, streaming/Stop/Retry/Continue, история/черновики/recovery/ошибки, независимые Fast/Thorough и Internet On/Off, model-callable online search с attribution, scope-safe context/memory/projects, attachments/File Library, chronological backup/export/import, browser voice paths, bounded chat-native worker, SHA-bound server pack и owner handoff.

**Stage 2 — после Stage 1:** первый приоритет — coding agent с настоящей изоляцией per-project sandbox; далее Offline Core, deep RAG/Source Vault, advanced orchestration, Notebook Studio, advanced voice, training и provider expansion. Stage 2 не задерживает Landing Core.

**Provider Hub — owner override 2026-12-25:** Stage 1 включает фиксированный набор из шести провайдеров + Custom: OpenRouter, Kilo, Groq, Google AI Studio/Gemini (4 Managed через aLandi Gateway), Hugging Face и Anthropic (2 BYOK). Другие провайдеры и новые lifecycle — вне этого утверждённого списка. Hub — единственная поверхность внешних/model providers и взаимоисключающий режим с aServi; старое конкурирующее управление не показывать. Full coding agent/arbitrary execution — E2.1; Browser Local/Workspace/ZIP не являются sandbox или Offline Core; полная RU/EN/TH parity, Thai ASR/TTS, full duplex/AEC/barge-in не blockers. Planned — только честная недоступность, без фиктивных controls.

## 1.1 Уточнение владельца интерфейса — 2026-12-24

- Управление aLandi aServi и сторонними провайдерами моделей — два взаимоисключающих режима одной поверхности настроек. Провайдеры моделей являются основным разделом для внешних/model providers; прежняя конфигурация провайдеров не должна жить отдельным конкурирующим разделом. В UI переключатель двухпозиционный, с постоянной областью содержимого и ясным выбранным состоянием.
- Переключатель aServi/Модели — единый двухпозиционный animated selector: активная сторона расширяется и занимает основную ширину, неактивная сжимается до иконки. Цвета различны и согласованы с Tiffany brand: aServi — отдельный синий спектр, внешние модели — зелёно-бирюзовый; без декоративного бесконечного свечения/прыжков.
- Список внешних моделей фиксирован: OpenRouter, Kilo, Groq, Google AI Studio/Gemini, Hugging Face, Anthropic + Custom. Первые четыре используют только серверные credentials Gateway; последние два — BYOK текущей вкладки. Никаких скрытых дополнительных карточек старых прямых адаптеров.
- Каталоги обновляются автоматически при входе/по явному refresh; показываются только корректно полученные/нормализованные модели. «Ключ задан», «каталог доступен» и «inference успешно проверен» — разные статусы; зелёный Connected разрешён только после успешного реального inference.
- Автоподключение означает безопасное обнаружение настроенного маршрута, refresh официального OAuth token там, где это поддержано и явно авторизовано, каталог/health status и ограниченный same-route retry. Не означает автосоздание аккаунта, извлечение ключей, обход защиты или незаметный cross-provider перенос запроса.
- Retry сначала остаётся на выбранных provider+model; transient network/timeout/5xx — ограниченно и до первого streamed byte; 429 соблюдает Retry-After и не зацикливается на исчерпанной квоте. Другой provider — только через отдельное подтверждение для конкретного сбоя с destination/reason/data-scope/cost disclosure. Personal Memory — только first-party; память/вложения не пересылаются молча.
- Иерархия: заголовок основного раздела крупнее вложенных действий; меню Agents/Research/Skills/Functions используют те же компактные карточки выбора, контраст и ясный selected/disabled state, что Provider Hub. Проекты/чаты: действия ⋯ должны открываться отдельным portal-панелем, пункты остаются кликабельны и прокручиваемы до конца.
- Composer: все action controls одинакового hit-box 44×44, voice control не выделяется размером; одна скрепка сразу открывает системный picker через единый file input без промежуточного web-меню «Фото или видео / Любой файл»; обработчик сам классифицирует media/audio/documents/text. Textarea остаётся в стабильной нижней позиции и растёт только по высоте. Readability controls — компактная utility group.
- Mobile first-use: header, toolbar, welcome action и composer должны помещаться в первый экран на целевых узких viewport без горизонтального overflow; проверять реальные viewport и клавиатуру отдельно.
- Шапка: визуальная ширина языка и темы уменьшена примерно вдвое; часы сохраняются на узких экранах; название проекта ограничено областью до часов, название чата может иметь оптическое наложение на циферблат без перекрытия цифрового времени.
- Скрепка немедленно открывает системный file picker. Настройки и вложенные меню используют единый контрастный порядок заголовков/содержимого, затемнение фона, устойчивые слои и ограничение по видимой высоте; перед открытием диалога закрываются временные composer/toolbar/row popovers, чтобы scrim не перекрывал его кнопки.
- В меню агентов/исследований сохраняется общий стиль выбора провайдеров. Существующий трёхпозиционный selector aLandi/aCodingi/aNoteBooki сохранить; отдельную дублирующую ссылку из Workspace в browser-local coding workspace убрать.
- Код UI/поведения: смотреть актуальный exact SHA в NOW.md. Изменения IMPLEMENTED, не VERIFIED до browser acceptance на точном SHA; live owner Gateway/device checks остаются открыты.

## 1.2 Уточнение владельца Stage 1 — 2026-12-25

Landing Core — root Pages приложение и полный подготовленный путь к запуску Gateway, а не установка VPS силами ChatGPT. Stage 1 включает точный SHA-bound Gateway pack, проверенные install/verify scripts, конфигурационный шаблон, пошаговый owner runbook и acceptance-инструкции. Владелец самостоятельно создаёт/настраивает VM, DNS/Tunnel, secrets и запускает пакет; ассистент не проверяет инвентарь облачных аккаунтов и не создаёт/меняет серверные ресурсы. Owner-host authenticated inference/search smoke выполняется владельцем после handoff и остаётся OWNER-GATED до его результата. Offline Core — самостоятельная часть Stage 2 и не определяет границы Landing Core. Отсутствие Offline Core не освобождает от проверки Internet Off, локального хранения, восстановления и честных offline/fallback состояний самого Landing.

## 1.3 Финальная коррекция владельца — 2026-12-31

Хронология и приоритет:
1. 2026-12-19 Design System: Tiffany identity, chat-first hierarchy, quiet motion, accessibility and real rendered behavior remain the visual baseline.
2. 2026-12-24 owner UI correction: exclusive aServi/Model Hub, six approved providers + Custom, compact hierarchy, header clock/title geometry, mobile single-screen Direct Chat, fixed composer, viewport-safe row menus and agent/research choice cards.
3. 2026-12-25 principal review: preserve root runtime entry points; fix portal/scrim and keyboard behavior; use one frozen exact-SHA acceptance; distinguish model credential/catalog/inference states; never claim browser-local workspace is a sandbox.
4. 2026-12-31 owner correction: direct native file picker from one paperclip; remove the redundant Workspace→coding editor shortcut but preserve the three-way mode rail; close transient popovers before opening dialogs; remove decorative press/glow effects from ordinary buttons. These later instructions supersede any conflicting earlier attachment-menu or Workspace-shortcut wording.

- Direct Chat quality: the bilingual Core System Prompt must explicitly prevent sycophantic agreement, check user premises, correct factual errors respectfully, distinguish facts from estimates/opinions, consider meaningful counterarguments without false balance, and cite only retrieved sources. The model/Gateway smoke must load this exact frontend prompt (not a simplified surrogate) and include a deterministic non-sycophancy case alongside arithmetic, RU response, factual restraint, memory recall and bounded tool-call checks.
- Provider Hub: visible roster is exactly four Managed routes (OpenRouter, Kilo, Groq, Gemini), two BYOK routes (Hugging Face, Anthropic) and Custom. Automatic refresh-all is bounded to this approved roster; hidden legacy adapters remain compatibility-only and are never refreshed as active provider choices.
- Server responsibility: the owner performs VM provisioning, DNS, Cloudflare Tunnel, credentials and live host setup. The assistant prepares and documents the SHA-bound pack and gives exact step-by-step commands; it must not inventory connected Cloudflare/Hostinger accounts or create/modify owner resources. Final handoff must include source/runtime artifact links, SHA verification, install/verify, service startup, local `/livez`/`/readyz`/authenticated completion, search smoke, then optional Tunnel/Caddy and Pages Settings. Never request or receive owner secrets.
- Offline Core remains Stage 2. Browser-local ZIP/storage/workspace is not Offline Core or an isolated coding sandbox.
- Browser choice: Lightpanda is accepted only for fast DOM/JavaScript smoke. It does not render/paint and cannot replace the one final Chromium visual/layout gate. Use Chromium once at the end on the frozen exact SHA; no repeated broad runs.
- Work balance remains 95% implementation/integration/reuse and 5% final focused acceptance/reconciliation. Do not weaken assertions or claim a queued/running/skipped job as PASS.

## 2. Stage 1 — единый чек-лист E1.1–E1.30

Статусы отражают известный код и evidence до последнего implementation slice. Новые изменения не VERIFIED без проверки на точном SHA и в требуемой среде.

### A. Root app, UX, language, speed — E1.1–E1.5
- [x] **E1.1 Root Landing / Pages — IMPLEMENTED.** Root app и Direct Chat доступны без onboarding. Публикацию проверить после последнего code SHA; прежний exact-SHA Pages deploy не покрывает поздние изменения.
- [x] **E1.2 Responsive design — IMPLEMENTED / EXACT-SHA ACCEPTANCE PENDING.** Compact header preferences, project/chat clock overlap, two-color exclusive provider selector, six-provider + Custom roster, card hierarchy, reduced decorative animation, modal/menu stacking, compact readability, 44×44 composer controls, fixed composer and mobile first-screen layout have implementation slices. Latest row-menu portal click boundary corrected; project/chat action menu regression added. Browser/visual acceptance remains NOT VERIFIED on latest SHA.
- [x] **E1.3 RU/EN accessibility — IMPLEMENTED / LOCALE ACCEPTANCE PENDING.** 295 `data-i18n`/placeholder/title/aria keys referenced by the root UI resolve in the locale source; core action names/visible labels (sidebar/project close, add memory, send/stop, request context) and the Skills panel (goal/output selects, custom fields, placeholders, buttons) update in RU/EN. Empty-chat welcome and action, HTTP error copy in RU/EN, and accessible `chatAnnouncement` live-region behavior now have focused browser regressions authored; existing partial-stream/recovery contracts remain in `tests/e2e/alandi-provider.spec.mjs`. NOT VERIFIED until exact-SHA run. Remaining copy sweep is limited to any gaps exposed by final locale acceptance; Thai parity is not required.
- [x] **E1.4 Planned affordances — IMPLEMENTED.** Недоступные функции честно обозначаются Planned/Недоступно; завершить inventory видимых controls.
- [x] **E1.5 Startup / Pages performance — IMPLEMENTED, IMPACT UNVERIFIED.** Deferred module bootstrap, lazy secondary modules, versioned SW shell, repair/status и explicit Apply Update. Не добавлять framework/bundler без измеримого выигрыша. Field p75 goals: LCP ≤2.5s, INP <200ms, CLS <0.1; это цели, не результаты.

Entry points: `index.md` (root runtime), `assets/js/offline-shell.js`, `assets/js/shared-modes.js`, `assets/css/`, `sw.js`, `docs/ALANDI_DESIGN_SYSTEM_RU.md`, root smoke/E2E.

### B. Direct Chat, Gateway, modes, search, tools — E1.6–E1.12
- [x] **E1.6 aLandi Gateway — IMPLEMENTED / OWNER-GATED.** Core Direct Chat now assembles a bilingual evidence-first system contract (language matching, factual honesty, uncertainty, source attribution, tool/Internet permissions and context scope); user-editable prompt is additive preference text. Owner-host authenticated inference remains unverified. Authenticated completion на owner host не подтверждён; нужны visible model/route, stream, stop, ясные ошибки/retry.
- [x] **E1.7 Six-provider Hub — IMPLEMENTED / EXACT-SHA + LIVE CREDENTIAL ACCEPTANCE PENDING.** Six approved providers + Custom: 4 Managed routes via Gateway, 2 tab-scoped BYOK adapters. Provider catalog, status and routing code paths exist; live account credentials, actual inference, token refresh/rotation and provider-by-provider availability remain NOT VERIFIED. Cross-provider fallback remains per-failure explicit consent.
- [x] **E1.8 Direct Chat lifecycle — IMPLEMENTED / EXACT-SHA PENDING.** Новый чат → send → streaming → Stop с partial output → Retry/Continue/branch → reload/recovery → history. Draft, attachments, focus/scroll и duplicate-turn protection.
- [x] **E1.9 Fast / Thorough — IMPLEMENTED / LIVE PENDING.** Независимые budget/effort; для выбранной Qwen3.5 aServi Fast передаёт `reasoning_effort=none`, Thorough — `high`; Gateway/модельный smoke ранее прошёл на CI. Owner-host latency/quality comparison remains unverified.
- [x] **E1.10 Internet On / Off — IMPLEMENTED / LIVE PENDING.** Request-scoped fail-closed web capability: браузер отправляет `X-aLandi-Internet: on` только при явном Internet On; отсутствие/invalid/off трактуется как Off. Gateway фильтрует web tools и `web_search_options` до inference в local и Managed provider routes, сохраняет только bounded `delegate_agent_task` и исторические tool messages; `/v1/search/web` возвращает 403 до outbound I/O без opt-in. Клиент блокирует неожиданный model-generated web `tool_call`. Это запрещает web/search/fetch tools, но не означает zero network: выбранная remote inference/model catalog остаётся сетевой по назначению. Gateway 602 tests и browser search regression PASS на runtime SHA `a743a802`; финальный полный Chromium exact-SHA run ещё pending.
- [x] **E1.11 Online Search — IMPLEMENTED / OWNER-GATED.** Private SearXNG priority, Tavily keyless fallback, Fast/Thorough depth, source links/provider attribution. Direct Gateway search route now requires explicit request opt-in and has a deterministic zero-outbound Off test. Still needs authenticated live owner-Gateway smoke; selected remote model inference is not disabled by this search toggle.
- [x] **E1.12 Tools / Skills — IMPLEMENTED / WALKTHROUGH NOT VERIFIED.** Реальные model-callable web_search/public_knowledge_search/read_webpage и bounded delegation; chat Skills выбираются per-chat и подмешиваются к prompt. Skills panel показывает точный состав инструментов, Internet/Search gate, public HTTPS boundary и ограниченный AgentRun scope; RU/EN walkthrough E2E добавлен. Unexpected web tool calls from a model are rejected by the browser when Internet is Off; Gateway request payloads are filtered before inference. Selected skill fails closed on HTTP/network failure: draft is preserved and the model is not called. Unconnected connectors are not presented as working.

Entry points: `index.md`, `gateway/app.py`, `gateway/providers.py`, `gateway/routing.py`, `gateway/contracts/`, `gateway/tests/`, `tests/e2e/`.

### C. Bounded worker inside chat — E1.13–E1.15
- [x] **E1.13 Chat-native delegation — IMPLEMENTED / OWNER-GATED.** `delegate_agent_task` по явной просьбе/обоснованной потребности, при выбранном aLandi и подтверждённой Gateway capability. Один bounded worker, без tools/web/shell/filesystem/network; получает только bounded chat history, разрешённые project instructions/memory и retrieval excerpts из активного/явно выбранных project scopes; результат возвращается в исходный transcript.
- [x] **E1.14 Worker lifecycle — IMPLEMENTED / LIVE OWNER-GATE.** Проверить queued/running/terminal, event cursor, cancel reconciliation, reconnect/resume после navigation/reload, bounded output, отсутствие фиктивного прогресса. Нужен live worker smoke.
- [x] **E1.15 Full coding agent — DEFERRED TO E2.1.** Arbitrary execution запрещён без genuine isolated per-project sandbox.

Entry points: `gateway/agent_runtime/`, `gateway/contracts/agent_runtime_v1.py`, `tests/e2e/agent-chat-delegation.spec.mjs`.

### D. Scope-safe context, memory, projects, chat continuity — E1.16–E1.20
- [x] **E1.16 Context manifest — IMPLEMENTED / LIVE SCOPE ACCEPTANCE PENDING.** Versioned manifest, bounded source list, scope/reason/digest metadata и per-request context packet существуют. Direct Chat (только через aLandi Gateway) и bounded AgentRun извлекают relevant excerpts из active/explicitly selected project scopes через существующий `/v1/rag/retrieve`; Direct Chat помечает excerpts как untrusted reference data, manifest связывает scope/inclusion reason/digest, AgentRun получает `project_document` sources с document/chunk/page/offset/hash provenance. Retrieval capability-gated, bounded и не зависит от Internet On/Off; BYOK/Managed providers не получают эти новые excerpts. Scope ID не является grant. Live payload и cross-project isolation всё ещё требуют exact-SHA acceptance.
- [x] **E1.17 Personal/shared memory — IMPLEMENTED / CLEAN-PROFILE ACCEPTANCE PENDING.** CRUD, provenance, explicit scope, reload, export/import и backup/restore paths существуют; core `safeSet()` различает quota failure и предупреждает о риске потери несохранённых изменений. Проверить clean-profile restore; не смешивать personal/shared/project/chat.
- [x] **E1.18 Project memory — IMPLEMENTED / ISOLATION ACCEPTANCE PENDING.** Project instructions/memory CRUD, selected-project source retrieval и context inclusion paths существуют. Cross-tab project snapshots merge by `updatedAt`; local-only projects are retained to avoid orphaning chats. Проверить два проекта и отсутствие cross-project leakage при switch/edit/delete на exact SHA.
- [x] **E1.19 Chat continuity — IMPLEMENTED / RELOAD ACCEPTANCE PENDING.** Per-chat model/settings/web/draft/history и recovery paths существуют. Native same-origin `storage` events reconcile other-tab chat snapshots by `updatedAt`, preserve current selection/draft, retain local-only chats, and save the other version as a conflict copy when the same active chat changes during a stream. Lists remain newest-first; cross-tab deletes are intentionally non-destructive. Проверить reload/switch/recovery на clean profile.
- [x] **E1.20 Projects/chats lifecycle — IMPLEMENTED / RECOVERY ACCEPTANCE PENDING.** Create/rename/edit/filter/select/move/detach/clone/delete, project bundles, chronological restore and partial-corruption recovery paths существуют. Cross-tab project snapshots merge by `updatedAt`; local-only projects are retained rather than silently deleted. Core storage quota failure shows export/free-space warnings. Clean-profile recovery ещё не подтверждён.

Entry points: `index.md`, `gateway/agent_runtime/context.py`, `gateway/memory/`, project-state contracts, privacy/memory E2E.

### E. Attachments, File Library, portable data — E1.21–E1.24
- [x] **E1.21 Unified File Library — IMPLEMENTED / EXACT-SHA PENDING.** Browser-local attachments и project-scoped remote Project Sources/original-derived artifacts в одном view. Remote delete подтверждается; local copy не удаляет remote source. Selected Project Sources now feed bounded Direct Chat/AgentRun context with safe filename and document/chunk/page/hash provenance.
- [x] **E1.22 Directory / ZIP export — IMPLEMENTED / DEVICE PENDING.** User-selected folder при поддержке; unsupported picker → ZIP download. Permission/revoke/partial-write states честные.
- [x] **E1.23 Chronological portable format — IMPLEMENTED / CLEAN-PROFILE PENDING.** v2 YYYY/MM, stable IDs/indexes, local bytes и явно экспортированные remote artifacts, size/SHA-256, v1/v2 import, timestamps preserved, no auto re-upload.
- [x] **E1.24 Storage/iOS resilience — IMPLEMENTED / DEVICE ACCEPTANCE PENDING.** Directory picker where supported; ZIP download/import via file picker fallback; the existing explicit-click `persist()`/`persisted()` handler now re-reads persistence independently of quota-estimate support and reports approximate usage with 80%/95% warnings; persistent mode is explicitly not a backup. RU/EN `QuotaExceededError` recovery in portable transfer and core `safeSet()` warning. Focused regressions authored, NOT VERIFIED. Осталось принять iOS Safari Files save/share → file-picker round-trip, permissions and quota recovery на реальных устройствах. Не обещать внешний folder API там, где он отсутствует.

Entry points: `assets/js/local-directory.js`, `assets/js/portable-archive.mjs`, `assets/js/browser-local-provider.js`, `tests/e2e/local-directory.spec.mjs`, `tests/portable-archive.test.mjs`.

### F. Dictation, read-aloud, voice — E1.25–E1.27
- [x] **E1.25 Dictation — IMPLEMENTED / DEVICE PENDING.** Browser SpeechRecognition dictation is distinct from Gateway `/v1/audio/transcriptions` used for selected audio attachments/voice messages when capability is enabled. Browser/OS processing is not claimed on-device; Gateway ASR is local to the configured host. Проверить permission denied, unsupported, partial/final, stop, edit-before-send, RU/EN.
- [x] **E1.26 Read-aloud — IMPLEMENTED / DEVICE PENDING.** Gateway `/v1/audio/speech` TTS when enabled; browser/OS SpeechSynthesis for ordinary read-aloud and browser half-duplex fallback. Stop/cancel, long text, timeout/error, missing voice pack and RU/EN copy paths exist.
- [x] **E1.27 Half-duplex — IMPLEMENTED / DEVICE ACCEPTANCE PENDING.** Gateway local ASR/TTS — preferred; если любой capability отсутствует, browser SpeechRecognition → aLandi Gateway answer → browser/OS SpeechSynthesis → next utterance. Fallback работает только при Internet On; переключение в Off, смена provider или chat немедленно останавливает распознавание/озвучивание. Browser recognition может быть remote/browser-managed и не является offline/on-device guarantee. Focused fallback regressions authored, NOT VERIFIED. Full duplex/AEC/barge-in — Stage 2.

Entry points: `gateway/voice/`, audio tests, `evals/voice/`, `tests/e2e/audio-transcription.spec.mjs`.

### G. Server pack, handoff, acceptance — E1.28–E1.30
- [x] **E1.28 SHA-bound Server Pack — IMPLEMENTED / previous exact-SHA artifact build PASS on `e73b70b` (source ZIP 2,561,679 bytes; runtime ZIP 7,173,948,247 bytes); this final checkpoint rebuild is pending.** Two same-SHA artifacts: source/config pack (~2.55 MB: Gateway/UI, API contracts, SQLite-backed code, Caddy + Compose, manifests, install/verify scripts) and companion x86_64 runtime (final size pending exact build). Runtime includes pinned Ollama 0.40.16, 4B primary + 2B sequential fallback with full registry/layer SHA-256, hash-locked Python 3.12 wheelhouse + uv 0.13.6, and preloaded SearXNG/Valkey OCI images pulled by immutable digest with image IDs/RepoDigests (Valkey `sha256:63acba13b60aa26caba528dd1db935fc635607daf043cd49f76162187059784c`). Installer verifies paired SHA, every file, platform/version/model provenance and bundled dependencies; installs loopback-only Ollama and both model packages. Owner runbook loads search images and performs `uv pip sync --offline --no-index --find-links --require-hashes` from exported requirements; the server workflow performs the same operation in a clean venv before packaging. Compose has `pull_policy: never`. Host Docker Engine, Python 3.12 interpreter, Caddy, cloudflared, secrets and live databases remain owner provisioning. Optional ASR/TTS/OCR/embedding/knowledge packs remain separate and are not silently claimed as mandatory online Stage 1.
- [x] **E1.29 Owner handoff — IMPLEMENTED / OWNER-GATED.** Quickstart no longer pins a stale artifact SHA; runbook pins Ollama 0.40.16 and verifies the selected 4B install against the registry manifest and every blob SHA. x86_64 Gateway real inference for 4B and 2B and ARM64 4B both PASS on SHA 5752ba9dd9ab62219ff94ff3682fd502c50b0ce5 (run 51938240154); exact-final-SHA rerun still required. Target owner VM, live secrets, SearXNG, DNS/TLS and provider credentials remain unverified and owner-controlled.
- [ ] **E1.30 Consolidated acceptance — OPEN.** Final source/runtime pair must be rebuilt on one exact final SHA after the installer, runbook, Core System Prompt and test changes. Gateway/repository regression + preflight, license/provenance, x86_64/ARM64 inference, hash-verified source/runtime artifacts, offline wheelhouse installation smoke, Quality/root smoke/Chromium/Pages must PASS on the matching SHA. Offline Core support-assets are a separate Stage 2 deliverable and do not block Landing Core. A Chromium/root run on `8b8c51d` had 27 passes and one Direct Chat test assertion wording mismatch. The prompt correctly contains `Достоверность: не выдумывай факты`; test corrected in `fc52ede`. The same test now waits for the second request and asserts the local planning prompt. Exact final-SHA rerun pending. Then owner VPS installation/authenticated model/search/worker smoke, clean-profile transfer/isolation and physical iOS/Safari voice/keyboard remain required. RUNNING/QUEUED/CANCELLED/SKIPPED/STALE SHA are not PASS. Rebuild both Server Release and runtime artifacts on one exact final SHA; rerun x86_64/ARM64 model/Gateway smokes, offline wheelhouse installation, Quality/root smoke/full Chromium/Pages revision and clean-profile acceptance. Track Offline Core support-assets separately under Stage 2. Then install on the owner VPS and run authenticated Gateway, SearXNG, provider and worker smokes; verify clean-profile transfer/recovery and physical iOS/Safari microphone/voice/keyboard. RUNNING/QUEUED/CANCELLED/SKIPPED/STALE SHA are not PASS.

## 3. Очерёдность Stage 1
1. Закрыть доступные code paths E1.3/E1.12/E1.16–E1.20/E1.24; owner gates не блокируют.
2. Довести portable transfer/storage recovery без auto-delete.
3. Довести tool/worker/chat wiring; live worker оставить owner-gated.
4. Довести browser dictation/TTS/half-duplex; отсутствующие local runtimes не включать.
5. Подготовить final Server Pack и owner handoff.
6. Только после implementation pass — consolidated E1.30.

## 4. Stage 2 — после Landing Core
- [ ] **E2.1** Coding agent + isolated sandbox: per-project isolation, bounded tools, approval, cancel, logs/diffs, recovery, filesystem/network/resource controls.
- [ ] **E2.2** Offline Core mini-edition: standalone offline-first package, не browser local-storage mode.
- [ ] **E2.3** Offline installation: per-platform archive, pinned contents/hash/licenses, install/update/rollback/remove.
- [ ] **E2.4** Online/offline data compatibility: shared chat/project/memory/source/artifact schemas, migrations/conflict resolution.
- [ ] **E2.5** Full portability: repository, Pages client, Gateway/runtime across Git host/computer/server.
- [ ] **E2.6** Advanced orchestration: independent workers, durable DAG, pause/resume/retry/replay/approval.
- [ ] **E2.7** Agent/Skill Library: create/import/version/review/permissions/rollback.
- [ ] **E2.8** Deep Research: resumable research, gap/contradiction/claim validation and source quality.
- [ ] **E2.9** Training/adaptation: datasets, held-out evals, checkpoints and model registry.
- [ ] **E2.10** Full Source Vault: versioning, lineage, provenance, retention, backup/restore.
- [ ] **E2.11** Multilingual RAG: embeddings, reranker, RU/EN/TH retrieval evaluation and citations.
- [ ] **E2.12** Universal converters: PDF/Office/EPUB/HTML/media, fidelity warnings, durable jobs.
- [ ] **E2.13** Notebook Studio: source-grounded reports, slides, diagrams, flashcards and artifacts.
- [ ] **E2.14** Voice profiles/cloning only with compatible commercial licenses.
- [ ] **E2.15** Podcast/audio studio: script, segments, TTS, tracks, transcript and sources.
- [ ] **E2.16** Further provider/model expansion beyond the owner-approved six-provider Stage 1 roster; only after Landing Core and separate credential/lifecycle approval.
- [ ] **E2.17** Advanced integrations/workflows for concrete user journeys.

## 5. Engineering and safety
- Reuse aLandi first; mature upstream COPY/ADAPT second; new code only when faster/safer.
- Every meaningful slice: matching INTEL entry + code/contracts/tests; primary upstream, immutable version/commit, license/NOTICE, compatibility/runtime, privacy/egress, rollback; record COPY/ADAPT/INSPIRE/DEFER/REJECT.
- Source catalogue is curated, not quota. Prior audit: 351 unique GitHub repository URLs; separate snapshot: 1,197 URL mentions. Do not claim 1,197 unique repositories or 500 fully verified repositories.
- No private context/files/memory to another provider without approval. No secrets in Git/Pages/logs/artifacts.
- Arbitrary code execution requires genuine isolation. Host/server/DNS/Tunnel/billing/secrets/production changes require direct owner approval.
- Never weaken assertions, fake capability/progress, or treat queued/running/cancelled/skipped/stale-SHA as PASS.

## 6. Status vocabulary
**SPECIFIED** documented · **IMPLEMENTED** code exists, not necessarily verified · **VERIFIED** exact-SHA acceptance in the relevant environment · **PARTIAL** behavior/code missing · **OWNER-GATED** owner credential/host/device/approval needed · **DEFERRED** postponed · **OPEN** acceptance incomplete.

## 7. Active documents
[NOW.md](../NOW.md) — one-step start · [ACCEPTANCE.md](../ACCEPTANCE.md) — evidence only · [INTEL.md](../INTEL.md) — upstream/reuse decisions · [50 expert questions](EXPERT_REVIEW_50_QUESTIONS_RU.md) — independent Stage 1 finalization directive · [Principal review decisions](reviews/2026-12-25-principal-review-decisions.md) · [Incoming review source](reviews/incoming/2026-12-25-principal-review-source.md) · [AGENTS.md](../AGENTS.md) — engineering/safety · [OWNER.md](../OWNER.md), [Quickstart](OWNER_QUICKSTART_RU.md), [Runbook](OWNER_DEPLOYMENT_RUNBOOK_RU.md) · [Design](ALANDI_DESIGN_SYSTEM_RU.md) · [Privacy](PRIVACY_MEMORY_BOUNDARIES_RU.md) · [Worker safety](AGENT_WORKER_CAPABILITY_AND_SKILL_SAFETY_RU.md) · [Project instructions](ALANDI_CHATGPT_PROJECT_INSTRUCTIONS_EN.md). Historical material is in `docs/archive/reference/`, not active backlog.
