# aLandi — короткий запуск Stage 1

**Назначение:** выполнить первые owner-действия для запуска Landing Core. Подробная инструкция, команды Docker/Caddy/Cloudflare и rollback: [OWNER_DEPLOYMENT_RUNBOOK_RU.md](OWNER_DEPLOYMENT_RUNBOOK_RU.md).

## Зафиксированная конфигурация

- Frontend: https://dorpnay.github.io/skills-github-pages/
- Gateway: Google Cloud Compute Engine **e2-standard-4**, Ubuntu 24.04 LTS x86_64, 4 vCPU / 16 GB RAM, 100 GB `pd-balanced`, CPU-only.
- Trial: первая оценка около 30 дней внутри официального $300 / 90-day Google Cloud Free Trial для eligible new customers. Это не постоянный free tier; не включать Paid billing без отдельного решения.
- Main model: `huihui_ai/qwen3.5-abliterated:4B` (Ollama, Q4_K_M, Apache-2.0). Начать с 4096 context, 1 parallel request, 1 loaded model.
- Optional external route: один OpenRouter key на сервере, лимит $10, без auto top-up. Для первого local smoke не обязателен.
- Stable API hostname через Cloudflare Tunnel требует домен/zone владельца. DNS не менять без отдельного решения.

## Пять действий владельца

1. **Активировать GCP Free Trial**, если аккаунт eligible; выбрать регион/зону после проверки цены и создать VM по параметрам выше. Разрешить inbound только IAP SSH (`35.235.240.0/20` → TCP 22); не открывать 8000/8080/8888/11434.
2. **Скачать SHA-bound Server Release Pack** из [успешного CI run](https://github.com/DorpNay/skills-github-pages/actions/runs/51608198010). Выбрать artifact `alandi-server-release-362f51ec29edb4c04bf3a7047ba2d430e15721be`; artifact ID `17775564583`, digest `sha256:62f6767709e1eb6aaaa93daf9365d9b702230a43a569f11d960422a92eeae7ec`, size 2,524,379 bytes. Source SHA: `362f51ec29edb4c04bf3a7047ba2d430e15721be`. Передать ZIP на VM через IAP SCP.
3. **Проверить пакет и dry-run** на VM: `sha256sum -c SHA256SUMS`, затем распаковать пакет и выполнить `python3 scripts/server_pack.py verify --pack-root . --expected-sha "$SOURCE_SHA"`, `python3 scripts/server_pack.py install --pack-root . --expected-sha "$SOURCE_SHA"` и `python3 scripts/check_deploy_preflight.py`. Не применять `--apply`, пока точный app SHA не прошёл Quality/Chromium acceptance. The release pack passed on its exact source SHA. Pages deployment was verified separately on docs-only SHA `f6f55e5b294029cb48a579ff91a9525d7089a08a`, which contains the same app/test SHA `6d5c6bec0befac945565ec406d70f28029cc4c79`. Full Quality/Chromium acceptance and live Gateway inference/search are separate gates and are not proven by this artifact. This pack is prepared, not a live server installation. Do not apply it to a live host until consolidated Stage 1 acceptance and owner approval.
4. **Установить Ollama и выбранную модель**, затем локально создать `ALANDI_API_KEY` и Fernet key. Заполнить `/etc/alandi-gateway.env`: разрешённая модель, Pages CORS origin `https://dorpnay.github.io`, 4096 context, один запрос. SearXNG включать только после его JSON smoke. Все ключи создавать/хранить на VM; не отправлять их в чат/GitHub.
5. **После успешной локальной проверки** запустить Gateway, проверить `/livez`, `/readyz` и один authenticated completion. Если выбран постоянный API hostname — владелец настраивает Cloudflare Tunnel → Caddy `127.0.0.1:8080`; затем в Pages Settings → Server указывает `https://api.<your-domain>/v1`, ключ и модель.

## Что не требуется для первого запуска

Не нужны дополнительные аккаунты Groq/Gemini/Kilo/Hugging Face/xAI/Tavily, GitHub PAT/App, Google Drive OAuth, Cloudflare Workers/Pages/D1/KV/R2, Coding Sandbox, Offline Core, ASR/TTS weights или другие Ollama модели. Coding sandbox — первая задача Stage 2.

## Стоп-условия

- Не переходить на платный GCP billing автоматически.
- Не публиковать Gateway/Ollama/search ports напрямую.
- Не продолжать к Tunnel, пока локальные `/readyz` и authenticated model completion не прошли.
- Не считать CI, mock или подготовленный artifact доказательством реального VPS запуска.
- Host, DNS, Tunnel token, secrets и paid resources — только действия владельца.
