# aLandi — короткий запуск Stage 1

**Назначение:** выполнить первые owner-действия для запуска Landing Core. Подробная инструкция, команды Docker/Caddy/Cloudflare и rollback: [OWNER_DEPLOYMENT_RUNBOOK_RU.md](OWNER_DEPLOYMENT_RUNBOOK_RU.md).

## Зафиксированная конфигурация

- Frontend: https://dorpnay.github.io/skills-github-pages/
- Gateway: Google Cloud Compute Engine **e2-standard-4**, Ubuntu 24.04 LTS x86_64, 4 vCPU / 16 GB RAM, 100 GB `pd-balanced`, CPU-only.
- Trial: проверить актуальные условия Free Trial, eligibility, регион и стоимость непосредственно в аккаунте владельца перед созданием VM. Это не постоянный free tier; не включать Paid billing без отдельного решения.
- Main model: `huihui_ai/qwen3.5-abliterated:4B` (Ollama, Q4_K_M, Apache-2.0). Начать с 4096 context, 1 parallel request, 1 loaded model.
- Optional Provider Hub routes: четыре Managed (OpenRouter, Kilo, Groq, Google AI Studio) используют серверные ключи в `/etc/alandi-gateway.env`; два BYOK (Hugging Face, Anthropic) используют ключ только в текущей вкладке; Custom — произвольный OpenAI-compatible endpoint. Все внешние маршруты необязательны для первого local smoke.
- Stable API hostname через Cloudflare Tunnel требует домен/zone владельца. DNS не менять без отдельного решения.

## Пять действий владельца

1. **Активировать GCP Free Trial**, если аккаунт eligible; выбрать регион/зону после проверки цены и создать VM по параметрам выше. Разрешить inbound только IAP SSH (`35.235.240.0/20` → TCP 22); не открывать 8000/8080/8888/11434.
2. **Скачать оба SHA-bound артефакта** из [GitHub Actions → Server Release Pack](https://github.com/DorpNay/skills-github-pages/actions/workflows/server-release-pack.yml): `alandi-server-release-<full SHA>` (код/конфигурация) и `alandi-server-runtime-<full SHA>` (Ollama 0.40.16 + pinned 4B primary + 2B helper + locked Python wheelhouse + preloaded SearXNG/Valkey OCI images). SHA у обоих должен совпадать. Проверить SOURCE.json и SHA256SUMS каждого; передать оба на VM через IAP SCP.
3. **Проверить пакет и dry-run** на VM: `sha256sum -c SHA256SUMS`, затем распаковать пакет и выполнить `python3 scripts/server_pack.py verify --pack-root . --expected-sha "$SOURCE_SHA"`, `python3 scripts/server_pack.py install --pack-root . --expected-sha "$SOURCE_SHA"` и `python3 scripts/check_deploy_preflight.py`. Не применять `--apply`, пока latest exact app SHA не прошёл Quality/Chromium acceptance. Успешная сборка пакета или Pages не доказывает установку на VPS и live Gateway inference/search. Пакет подготовлен, но не установлен. Применять на live host только после consolidated Stage 1 acceptance и решения владельца.
4. **Развернуть Ollama и модели из server-runtime artifact**. Установщик проверит Python wheelhouse и OCI image archive; после установки Docker загрузить `container-images/search-stack.tar`, затем выполнить `uv pip sync --offline --no-index --find-links ... --require-hashes requirements.txt` из bundled wheelhouse. После этого локально создать `ALANDI_API_KEY` и Fernet key. Заполнить `/etc/alandi-gateway.env`: разрешённая модель, Pages CORS origin `https://dorpnay.github.io`, 4096 context, один запрос. SearXNG включать только после его JSON smoke. Все ключи создавать/хранить на VM; не отправлять их в чат/GitHub.
5. **После успешной локальной проверки** запустить Gateway, проверить `/livez`, `/readyz` и один authenticated completion. Если выбран постоянный API hostname — владелец настраивает Cloudflare Tunnel → Caddy `127.0.0.1:8080`; затем в Pages Settings → Server указывает `https://api.<your-domain>/v1`, ключ и модель.

## Что не требуется для первого запуска

Для первого запуска не нужны дополнительные аккаунты Groq/Gemini/Kilo/Hugging Face/Tavily, GitHub PAT/App, Google Drive OAuth, Cloudflare Workers/Pages/D1/KV/R2, Offline Core и coding sandbox. Основная модель 4B обязательна. Веса 2B helper также входят в matching Runtime Pack и устанавливаются вместе с 4B; сам helper route выключен по умолчанию и включается владельцем только после локальной проверки. Embeddings, OCR и ASR/TTS остаются отдельными optional runtime assets.

## Стоп-условия

- Не переходить на платный GCP billing автоматически.
- Не публиковать Gateway/Ollama/search ports напрямую.
- Не продолжать к Tunnel, пока локальные `/readyz` и authenticated model completion не прошли.
- Не считать CI, mock или подготовленный artifact доказательством реального VPS запуска.
- Host, DNS, Tunnel token, secrets и paid resources — только действия владельца.
