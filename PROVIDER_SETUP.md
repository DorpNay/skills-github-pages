# Provider Hub — aLandi Stage 1

Актуальная поверхность: **Настройки → Провайдеры моделей**. Это единственный список внешних/model providers; он взаимоисключающий с режимом aLandi aServi.

## Фиксированный список

| Провайдер | Маршрут | Учётные данные |
|---|---|---|
| OpenRouter | aLandi Gateway → OpenRouter | Managed, серверный ключ |
| Kilo AI Gateway | aLandi Gateway → Kilo | Managed, серверный ключ; публичный каталог доступен без ключа |
| Groq | aLandi Gateway → Groq | Managed, серверный ключ |
| Google AI Studio / Gemini | aLandi Gateway → Gemini | Managed, серверный ключ |
| Hugging Face Inference Providers | напрямую из текущей вкладки | BYOK |
| Anthropic Claude | напрямую из текущей вкладки | BYOK |
| Custom | адрес, заданный владельцем | пользовательская конфигурация |

В видимом списке ровно шесть провайдеров и одна карточка Custom. Старые прямые адаптеры не являются дополнительными пунктами Hub. Новые аккаунты/провайдеры не создаются автоматически.

## Managed credentials

Четыре серверных ключа настраиваются только в приватном окружении Gateway:

- `ALANDI_PROVIDER_OPENROUTER_API_KEY`
- `ALANDI_PROVIDER_KILO_API_KEY`
- `ALANDI_PROVIDER_GROQ_API_KEY`
- `ALANDI_PROVIDER_GEMINI_API_KEY`

GitHub Pages получает только allowlisted provider IDs, display labels, readiness/configured state и ограниченный каталог моделей. Upstream URL и ключи остаются на Gateway. Не вставляйте server-managed ключ в браузер, Git, GitHub Actions output, экспорт или этот чат. Отсутствующий ключ означает, что inference недоступен; наличие ключа само по себе не означает успешное подключение.

Kilo: публичный `GET /api/v1/models` не требует ключа; inference требует настроенный Gateway key. Kilo OAuth 2.1 — отдельная интеграция с собственным client/redirect/consent lifecycle, не следует считать её автоматически подключённой в текущем Hub.

## BYOK credentials

Hugging Face и Anthropic принимают личный ключ непосредственно в настройках приложения. Секрет хранится только в `sessionStorage` текущей вкладки и исключён из profile/ZIP exports. Закрытие вкладки может потребовать повторного ввода. Для чувствительных данных предпочтителен aLandi Gateway: BYOK отправляет запрос напрямую выбранному внешнему сервису.

- Hugging Face: создайте fine-grained token с разрешением **Make calls to Inference Providers**. Base URL: `https://router.huggingface.co/v1`. Точный model ID и provider suffix сохраняются при выборе.
- Anthropic: используйте API key из Anthropic Console. API использует `/v1/messages`, `anthropic-version: 2026-10-21` и provider-specific streaming events; каталог запрашивается через `GET /v1/models`. Это не OpenAI-compatible wire format. Адаптер нормализует ответ для чата. Учитываются `x-should-retry` и `retry-after`; `enforced_spend_limit_reached` без `Retry-After` не повторяется.

Не вставляйте ключи в URL, project files, чаты, логи или резервные копии. Не используйте ключ из одного провайдера для другого.

## Автоподключение, каталоги и статусы

При открытии Hub приложение проверяет доступность Gateway и обновляет каталог настроенного/выбранного маршрута. Команда обновления каталогов запрашивает только доступные для текущего способа авторизации источники; каталог ограничивается и нормализуется перед показом. Список моделей не является доказательством бесплатного доступа или успешного inference.

- **Не настроен** — нет необходимого ключа/сессии.
- **Каталог доступен** — endpoint списка моделей ответил и вернул допустимые записи; это ещё не inference smoke-test.
- **Проверяется** — идёт реальный запрос проверки.
- **Подключён** — только после успешного реального inference.
- **Ошибка/лимит** — отображается причина/код без раскрытия секретов.

OAuth refresh выполняется только там, где официальный провайдер поддерживает refresh token и пользователь явно завершил соответствующее согласие. Никакого scraping ключей, автоматической регистрации аккаунтов, обхода CAPTCHA, billing limits или скрытой отправки пользовательских запросов.

## Повторы и резервный маршрут

1. Сначала используется выбранный provider + model.
2. Сетевые/timeout/5xx ошибки могут получить один ограниченный повтор того же запроса на том же маршруте до начала streaming.
3. Для 429 соблюдается `Retry-After`; quota/billing/credits exhaustion не зацикливается повтором. `402 Payment Required` — исчерпанный баланс, а не временная ошибка: повтор запрещён до пополнения.
4. При model-specific unavailable разрешено предложить другую доступную модель того же провайдера с видимым статусом.
5. Другой провайдер — только после отдельного подтверждения для конкретного сбоя, с указанием назначения, причины, data scope и ценового статуса. До подтверждения запрос, память и вложения не отправляются.

Personal Memory остаётся first-party-only. Project/chat scope, вложения и файлы не передаются внешнему провайдеру без явного согласия. Режим aServi и режим сторонних моделей не смешивают ключи, каталоги или историю соединения.

## Live smoke acceptance

- `provider-smoke.yml` проверяет один выбранный Hub provider; `provider-smoke-all.yml` — только фиксированные шесть карточек и требует явного `confirm_live_requests=true`.
- Каждый настроенный upstream получает один короткий запрос `Reply with exactly OK. No other words.`; секрет отсутствующего провайдера означает `skipped`, а не выдуманный PASS. Anthropic проходит через native `/v1/models` + `/v1/messages`; Kilo — через каталог и OpenAI-compatible completion.
- Smoke выводит только provider, model ID, HTTP status, число моделей и длительность. Ключи и текст ответа не логируются.
- Эти прогоны проверяют upstream key/catalog/inference напрямую из одноразового CI runner. Они **не** подтверждают Pages → Gateway, серверный allowlist, owner-host, Cloudflare Tunnel или browser live acceptance.

## Источники

- [OpenRouter API overview](https://openrouter.ai/docs/api_reference/overview), [model catalog](https://openrouter.ai/docs/api_reference/models), [rate limits](https://openrouter.ai/docs/api_reference/limits)
- [Kilo Gateway authentication](https://kilo.ai/docs/gateway/authentication), [models and providers](https://kilo.ai/docs/gateway/models-and-providers), [API reference](https://kilo.ai/docs/gateway/api-reference)
- [Groq API](https://console.groq.com/docs/api-reference), [rate limits](https://console.groq.com/docs/rate-limits)
- [Gemini API](https://aistudio.google.com/api-reference), [rate limits](https://aistudio.google.com/docs/rate-limits), [errors](https://aistudio.google.com/docs/api-errors)
- [Hugging Face Inference Providers Messages API](https://huggingface.co/docs/inference-providers/guides/messages-api)
- [Anthropic Messages API](https://platform.claude.com/docs/en/api/messages), [model list](https://platform.claude.com/docs/en/api/models/list), [streaming](https://platform.claude.com/docs/en/api/streaming), [rate limits](https://platform.claude.com/docs/en/api/rate-limits), [errors](https://platform.claude.com/docs/en/api/errors)

**Текущее состояние:** карточки и адаптеры — IMPLEMENTED; exact-SHA browser acceptance и реальные owner credentials/inference — NOT VERIFIED. Ни один live provider key не предполагается настроенным этим документом.
