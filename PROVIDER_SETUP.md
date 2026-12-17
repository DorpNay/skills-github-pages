# Настройка провайдеров AI Mobile Agent

Инструкция к приложению GitHub Pages: <https://dorpnay.github.io/skills-github-pages/>.

**Не присылайте реальные API-ключи в чат, issue или pull request.** Большинство ключей, введённых в настройки приложения, хранится в локальном хранилище браузера. Для более сильной защиты секретов нужен серверный прокси.

## Текущий Provider Hub — видимые карточки

В основном меню отображаются шесть маршрутов:

1. **Google AI Studio** — основной внешний кандидат.
2. **Groq** — быстрый inference.
3. **OpenRouter** — единый доступ к моделям разных поставщиков.
4. **Hugging Face Inference Providers** — каталог inference-маршрутов.
5. **Kilo AI Gateway** — ручной API-ключ.
6. **NVIDIA NIM** — ручной API-ключ.

Для Google AI Studio, Groq, OpenRouter и Hugging Face используется существующее per-provider хранилище: сохранённый ключ автоматически восстанавливается при выборе провайдера; его можно заменить вручную или вставить из буфера. Kilo AI Gateway и NVIDIA NIM требуют ручного ввода ключа. После вставки ключа приложение автоматически обновляет доступный каталог и запускает ограниченную проверку модели. При открытии меню провайдеров каталоги обновляются автоматически — отдельная кнопка ручного обновления не нужна.

**Подключить** выполняет реальную проверку выбранной модели. Зелёный статус означает успешный completion, а не просто наличие модели в каталоге. **Отключить** переключает активный маршрут обратно на aLandi aServi и сохраняет ключ провайдера для следующего подключения. Ключи не вшиваются в публичный репозиторий и не извлекаются из его истории.

Pollinations OAuth PKCE, Cloudflare Workers AI, xAI и Custom OpenAI-compatible остаются в реестре для обратной совместимости существующих настроек; они не входят в шесть основных карточек Provider Hub.

## Pollinations.ai — подключение браузера через OAuth PKCE

1. Откройте [официальную документацию Pollinations](https://gen.pollinations.ai/docs) и страницу [App Keys](https://enter.pollinations.ai/keys).
2. Создайте **App Key**. В поле приложения вставляется публичный ключ с префиксом `pk_`. Не вставляйте вместо него секретный `sk_` ключ.
3. В настройках App Key зарегистрируйте Redirect URI **в точности**:
   `https://dorpnay.github.io/skills-github-pages/`
   Схема HTTPS и завершающий слэш имеют значение. Redirect URI должен совпасть с адресом, на который вернётся пользователь после согласия.
4. В AI Mobile Agent откройте настройки → выберите **Pollinations.ai** → вставьте App Key → нажмите **«Подключить аккаунт Pollinations · PKCE»**. Этот шаг сохраняет App Key и начинает OAuth.
5. Подтвердите доступ в Pollinations и дождитесь возврата в приложение. После этого временный access token будет храниться только в `sessionStorage` текущей вкладки. В `localStorage`, URL и журнал он не записывается.
6. Нажмите **«Подключить»**; зелёный статус появится только после успешного completion. Если тест прошёл, лампа загорится зелёным; теперь можно отправлять сообщения.

Приложение просит доступ только к текстовым моделям (`models=text`), с бюджетом **5 Pollen** и сроком **7 дней**. Проверьте значения на экране согласия. Pollinations расходует Pollen согласно модели, бюджету и вашему аккаунту; не следует считать его безлимитным бесплатным API.

Если OAuth не завершается, проверьте точное совпадение Redirect URI в App Key. Ключ с префиксом `pk_` используется как `client_id`; временный `sk_` токен выдаётся только после согласия. После закрытия вкладки сессию может понадобиться подключить заново.

Для серверного smoke-test в GitHub Actions используется отдельный секрет `POLLINATIONS_API_KEY` со значением `sk_…`. Не используйте этот секретный ключ в браузерном поле.

Официальные инструкции: [API docs](https://gen.pollinations.ai/docs), [OAuth/Connect User Wallets](https://github.com/pollinations/pollinations/blob/main/BRING_YOUR_OWN_POLLEN.md).

## Hugging Face Inference Providers

1. Создайте токен в [Hugging Face Token Settings](https://huggingface.co/settings/tokens).
2. Выберите **fine-grained token** и включите право **Make calls to Inference Providers**.
3. В настройках приложения выберите **Hugging Face Inference Providers**, вставьте токен и сохраните настройки.
4. При открытии меню провайдеров приложение автоматически синхронизирует каталоги доступных провайдеров с сохранёнными ключами. На старте обновляется активный каталог; если включён резерв у других провайдеров, устаревшие каталоги подключённых провайдеров также обновляются фоново. Списки кэшируются до 6 часов.
5. По умолчанию выбирается `openai/gpt-oss-120b:fastest`. Также доступны модели `deepseek-ai/DeepSeek-R1:fastest` и `openai/gpt-oss-120b:cheapest`. Правило `:fastest` выбирает наиболее быстрый доступный маршрут, а `:cheapest` — наиболее экономичный на стороне HF.
5. Нажмите **«Проверить соединение и модель»**.

Base URL: `https://router.huggingface.co/v1`. Полный запрос идёт на `/chat/completions`.

Типовые ошибки: 401/403 — токен, его разрешения или доступ к аккаунту; 402/429 — оплата, квота или лимит; 404 — неверный/недоступный ID модели. Цена и доступность могут отличаться у разных провайдеров HF.

Официальная документация: [Inference Providers](https://huggingface.co/docs/inference-providers/en/index), [Token settings](https://huggingface.co/settings/tokens).

## Kilo AI Gateway

1. Войдите в личный аккаунт на [app.kilo.ai](https://app.kilo.ai).
2. Откройте **Your Profile** личного аккаунта (не организации), прокрутите страницу вниз и скопируйте API key.
3. В aLandi выберите **Kilo AI Gateway**, вставьте ключ и дождитесь автоматического обновления каталога и проверки модели. Ключ можно заменить в любое время.
4. Base URL: \`https://api.kilo.ai/api/gateway\`. Используется OpenAI-compatible \`/chat/completions\`.
5. Начальная модель: \`minimax/minimax-m2.1:free\`. Доступные модели и лимиты зависят от актуального каталога и аккаунта Kilo.

Ключ передаётся как \`Authorization: Bearer <key>\` и хранится в локальных настройках браузера. Не добавляйте его в Git, Pages или сообщения чата.

Официальная документация: [Kilo AI Gateway](https://kilo.ai/docs/gateway), [Authentication](https://kilo.ai/docs/gateway/authentication).

## Groq Cloud

1. Создайте API key в [Groq Console](https://console.groq.com/keys).
2. В настройках выберите **Groq**, вставьте ключ и сохраните.
3. Начальная модель — `openai/gpt-oss-120b`; альтернативы — `qwen/qwen3.8-27b` и `openai/gpt-oss-20b`.

Предложенные старые ID `llama3-8b-8192` и `mixtral-8x7b-32768` не включены в актуальный список приложения: они относятся к прежнему каталогу Groq и не подходят как надёжный default для новой интеграции. Бесплатный доступ и скорость зависят от текущих лимитов аккаунта; высокая скорость не означает неограниченный бесплатный доступ.

Официальные страницы: [Models](https://console.groq.com/docs/models), [Deprecations](https://console.groq.com/docs/deprecations), [Rate limits](https://console.groq.com/docs/rate-limits).

## xAI / Grok

1. Создайте ключ в [xAI Console](https://console.x.ai/).
2. Выберите **xAI · Grok**, вставьте ключ и сохраните.
3. Base URL: `https://api.x.ai/v1`; модель по умолчанию — `grok-4.7`.

**xAI и Groq — разные провайдеры.** Ключ Groq не работает в API xAI, и наоборот.

Официальная документация: [xAI API Reference](https://docs.x.ai/developers/rest-api-reference/inference).

## Cloudflare Workers AI

1. В Cloudflare Dashboard найдите **Account ID** нужного аккаунта.
2. Рекомендуемый путь: на странице **Workers AI** выберите **Use REST API → Create a Workers AI API Token** и сохраните созданный токен. Если создаёте токен вручную, Cloudflare указывает разрешения уровня аккаунта **Workers AI Read** и **Workers AI Edit**. Не путайте их с разрешениями AI Gateway — это другой продукт.
3. В AI Mobile Agent выберите **Cloudflare Workers AI** и заполните поле Account ID — ровно 32 шестнадцатеричных символа.
4. Вставьте API Token в поле API Key и сохраните. Приложение само сформирует Base URL:
   `https://api.cloudflare.com/client/v4/accounts/<ACCOUNT_ID>/ai/v1`
5. Нажмите **«Проверить соединение и модель»**. Модель по умолчанию — `@cf/openai/gpt-oss-120b`; доступны также `@cf/openai/gpt-oss-20b` и `@cf/meta/llama-3.3-70b-instruct-fp8-fast`.

Интеграция использует OpenAI-совместимый endpoint `/ai/v1/chat/completions`. Путь `/ai/run/<model_name>`, приведённый в вопросе, — отдельный нативный REST API с другим форматом тела запроса. Для текущего общего маршрутизатора выбран совместимый API; не добавляйте `/chat/completions` в Base URL вручную.

Использование Workers AI может расходовать лимиты/платные единицы Cloudflare — бесплатность не гарантируется.

Официальная документация: [OpenAI-compatible endpoints](https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility/), [GPT-OSS 120B](https://developers.cloudflare.com/workers-ai/models/gpt-oss-120b/), [Models](https://developers.cloudflare.com/workers-ai/models/).

## Актуальный каталог моделей и авто-переключение

В настройках есть поиск по ID/названию; каталоги провайдеров, для которых в текущем браузере сохранён ключ или доступна Pollinations-сессия, обновляются автоматически при открытии меню. Максимум два каталога запрашиваются параллельно. При запуске автоматически обновляется только выбранный провайдер, если межпровайдерный резерв выключен. Если включён **«Разрешить резерв у другого провайдера»**, подключённые провайдеры тоже обновляются фоново.

Каталоги получаются через API самих поставщиков: Google/Groq/NVIDIA/Hugging Face — OpenAI-совместимый endpoint моделей, xAI — список языковых моделей, OpenRouter — список текстовых моделей с сортировкой по популярности, Pollinations — отдельный публичный текстовый каталог, Cloudflare — официальный поиск Workers AI по задаче `text-generation`. Перед показом отсекаются очевидные embedding, image/audio, reranking, moderation и подобные записи. Если API не поддерживает каталог, заблокирован CORS или запрос отклонён, остаются встроенные варианты и ручной ввод модели.

Для быстрой работы на мобильном устройстве сохраняется максимум 250 моделей на провайдера; свежесть кэша — 6 часов. Кэш содержит ID и ограниченные поля описания, время получения и односторонний SHA-256 fingerprint ключа — не сам ключ и не ответ модели. Изменение ключа или endpoint помечает каталог устаревшим. Старый список можно просмотреть вручную, но устаревшие динамические записи не используются для автоматического резерва. Если сохранённый ID больше не встречается в каталоге, приложение всё равно показывает остальные модели и позволяет оставить прежний ID вручную.

Наличие модели в каталоге **не гарантирует**, что конкретная модель разрешена вашему аккаунту, квоте или платному плану. Автопереключение ограничено небольшим количеством кандидатов: сначала выбранная модель, затем до 7 дополнительных моделей того же провайдера; весь маршрутизатор ограничен 16 попытками. Другой провайдер рассматривается только если вы явно включили резерв между провайдерами. Другой ID модели пробуется лишь при распознанной model-specific ошибке 400/404; ошибки ключа, квоты/429, сети и сервера не превращаются в слепой перебор.

GitHub Actions Secrets — это секреты **серверной CI-среды**, они не доступны статическому сайту GitHub Pages. Каталог в браузере запрашивается с ключом, введённым в настройках приложения; Pollinations использует публичный каталог и отдельный OAuth PKCE для генерации. Workflow smoke-test поддерживает стандартные имена Actions Secrets и популярные aliases (например, `GEMINI`, `GROQ`, `GROK`, `OPENROUTER`, `NVIDIA`, `HUGGINGFACE`, `CLOUDFLARE`). Значения секретов не печатаются в журналах.

## Перенос настроек и журнал исследования

Кнопки **«Скачать профиль настроек»** и **«Импорт профиля»** переносят выбранного провайдера, модель, Base URL, режимы и системный промпт в JSON-файле. Профиль намеренно **не содержит API-ключи, Tavily-ключ и OAuth-токены**; импорт не заменяет секреты, которые уже сохранены в браузере. После импорта выбранный провайдер может потребовать повторной проверки модели.

Журнал исследования можно скачать как Markdown для чтения или как JSON для последующей обработки/сравнения. В новых журналах сохраняются настройки запуска (режим, наличие веб-поиска и межпровайдерного резерва), время начала и длительность, односторонний fingerprint настроенного системного промпта и история успешных/неудачных попыток маршрутизации с HTTP-статусами, безопасными категориями ошибок и длительностью. Также сохраняется размер эффективного системного промпта исследовательского pipeline в символах и до 40 уникальных источников, которые действительно вернули веб-инструменты: публичная HTTPS-ссылка, заголовок, имя источника/инструмента и короткий фрагмент. Перед отображением и экспортом ссылка проверяется повторно. Это список найденных источников, а не автоматическое доказательство, что каждое утверждение ответа опирается на конкретную ссылку. Сам текст системного промпта, API-ключи и содержимое заголовков Authorization в телеметрию не копируются. Старые журналы остаются открываемыми и экспортируются без новых полей. Fingerprint — контрольная метка, а не архив исходного промпта.

## Безопасная проверка через GitHub Actions

Чтобы проверить ключи без отправки их в чат, добавьте их в **GitHub → Settings → Secrets and variables → Actions**. Приложение поддерживает следующие канонические имена:

| Провайдер | Рекомендуемые Secrets |
|---|---|
| Gemini | `GEMINI_API_KEY` |
| Groq | `GROQ_API_KEY` |
| xAI / Grok | `XAI_API_KEY` |
| Pollinations (для server smoke test нужен секретный `sk_…`, не App Key `pk_…`) | `POLLINATIONS_API_KEY` |
| OpenRouter | `OPENROUTER_API_KEY` |
| NVIDIA NIM | `NVIDIA_API_KEY` |
| Hugging Face | `HF_TOKEN` |
| Cloudflare | `CLOUDFLARE_API_TOKEN` и `CLOUDFLARE_ACCOUNT_ID` |

### Проверить все ключи одним запуском

Откройте **Actions → Provider smoke test — all configured secrets → Run workflow**. По умолчанию флажок **Confirm live requests** снят: в этом случае workflow завершится с пояснением и не обратится ни к одному провайдеру. Поставьте его только когда действительно согласны на реальные внешние запросы, возможную передачу короткого тестового промпта и расход квоты/Pollen.

После явного подтверждения workflow проверит каждый провайдер, для которого найдётся подходящий Actions Secret; если ключа нет, этот провайдер будет помечен **SKIPPED**, а не ошибкой. Для каждого настроенного сервиса выполняется один короткий реальный запрос к выбранной модели. Результат включает провайдер, модель, HTTP-статус, время ответа и безопасную причину ошибки. Любой неудачный реальный запрос приведёт к failed workflow, при этом остальные провайдеры всё равно будут проверены.

Workflow принимает и распространённые короткие названия секретов: Gemini — `GEMINI`, `GOOGLE_GEMINI`, `GEMINI_KEY`; Groq — `GROQ`, `GROQ_KEY`; xAI — `XAI`, `GROK`, `GROK_API_KEY`, `GROK_KEY`; Pollinations — `POLLINATIONS`, `POLLINATIONS_KEY`; OpenRouter — `OPENROUTER`, `OPENROUTER_KEY`; NVIDIA — `NVIDIA`, `NVIDIA_NIM_API_KEY`; Hugging Face — `HUGGINGFACE`, `HUGGING_FACE`, `HF`; Cloudflare — `CLOUDFLARE`, `CLOUDFLARE_API_KEY`, `CLOUDFLARE_TOKEN` (и `CF_ACCOUNT_ID` / `CF_ID` для Account ID).

Pollinations App Key с префиксом `pk_` не является server access token и будет помечен как **SKIPPED**, а не отправлен в API. Для live smoke-test нужен отдельный секретный токен `sk_`; браузерное подключение приложения по-прежнему использует App Key + OAuth PKCE.

Для аккаунтов, где стандартный model ID недоступен, можно задать repository **Variables** `MODEL_OVERRIDE_GEMINI`, `MODEL_OVERRIDE_GROQ`, `MODEL_OVERRIDE_XAI`, `MODEL_OVERRIDE_POLLINATIONS`, `MODEL_OVERRIDE_OPENROUTER`, `MODEL_OVERRIDE_NVIDIA`, `MODEL_OVERRIDE_HUGGINGFACE` или `MODEL_OVERRIDE_CLOUDFLARE`. Не помещайте секреты в Variables — используйте только имя общедоступной модели. Пустые значения сохраняют проверенный в документации стандартный ID.

**Учтите стоимость:** запросы небольшие, но провайдер может списать токены/квоту; Pollinations расходует Pollen. Не используйте этот workflow как непрерывный мониторинг. Значения секретов не выводятся в журнал.

Actions Secrets доступны workflow на стороне GitHub, но **не становятся доступными статическому сайту GitHub Pages или GitHub-коннектору ChatGPT**. Каталог моделей в браузере всё равно требует ключ, введённый в настройках приложения (исключение — публичный каталог Pollinations).

## Что означает статус лампы и «Оффлайн»

- **Серая** лампа — ключ не введён.
- **Янтарная** — ключ задан, но проверка ещё не прошла.
- **Зелёная** — короткий реальный запрос к выбранной модели успешно ответил.
- **Красная** — проверка завершилась ошибкой. Точный HTTP-код виден рядом с индикатором.
- Кнопка **«Оффлайн»** выключает веб-поиск и внешние источники. Она не отключает интернет для облачной модели: любой удалённый API всё равно требует сеть.

Большинство обычных ключей приложения хранится в `localStorage` текущего браузера; это не серверное хранилище секретов. Любой скрипт, работающий в контексте страницы, теоретически может их прочитать. Для более сильной защиты нужен серверный proxy/backend. Pollinations OAuth access token хранится только в `sessionStorage` текущей вкладки и истекает.


## Owner update 2026-11-28 — explicit route recovery (target contract; implementation gap)

This target supersedes the broad persistent cross-provider fallback behavior described in earlier catalog documentation.

1. **Retry the selected route first.** Retry transient network/timeout/5xx failures a bounded number of times on the exact selected provider + model. Use short bounded backoff/jitter, show real-time status and allow cancel. Do not loop on 401/403. Respect Retry-After and quota signals on 429.
2. **Same-provider model recovery.** Try another model only when the selected model is explicitly unavailable for a model-specific reason. Show the new model and reason in status, active route badge and trace; do not switch silently.
3. **Alternate provider is a per-failure choice.** Only after eligible models on the selected provider fail, show one focused Yes/No prompt with proposed provider, reason, data scope and free/paid/unknown label. No prompt, context or file is sent to the alternate provider before Yes. No keeps the selected route and unsent draft and returns a typed failure.
4. **Remove broad saved opt-in.** The existing “Allow fallback to another provider” checkbox is not equivalent to per-failure consent. Current code uses it to append other providers to the candidate list; keep it disabled and replace it with failure-scoped consent. Private memory remains first-party-only.
5. **aServi and third-party settings stay isolated.** Enter/leave provider areas with impact warning, confirmation, state snapshot and rollback. Never mix first-party server key/model with external provider credentials/catalogs.
6. **Catalog honesty.** Catalog membership does not prove zero-cost account access. Report “Free as reported”, “Account check required”, “Paid” or “Unknown” from a source/probe.

**Code audit at fd5309a:** getApiCandidates adds alternate providers when ai_cross_provider_fallback_v1=true, then requestChatCompletion may POST to them in sequence. Same-provider model fallback currently occurs only after a recognized model-specific 400/404. Network/CORS, 429 and other errors stop without a bounded transient retry budget. A toast after alternate-route success is too late to satisfy consent before transfer. This is an implementation gap, not accepted behavior.

Required regression: zero alternate-provider POSTs before Yes; explicit destination/data disclosure; No preserves route/draft; same-route retry count/status/cancel; private-memory first-party isolation; aServi state and key fingerprint remain unchanged through voice/route UI.
