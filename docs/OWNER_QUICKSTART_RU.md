# aLandi — короткий запуск Stage 1

**Назначение:** выполнить первые owner-действия для запуска Landing Core. Подробная инструкция, команды Docker/Caddy/Cloudflare и rollback: [OWNER_DEPLOYMENT_RUNBOOK_RU.md](OWNER_DEPLOYMENT_RUNBOOK_RU.md).

## Зафиксированная конфигурация

- Frontend: https://dorpnay.github.io/skills-github-pages/
- Gateway: Google Cloud Compute Engine **e2-standard-4**, Ubuntu 24.04 LTS x86_64, 4 vCPU / 16 GB RAM, 100 GB `pd-balanced`, CPU-only.
- Trial: первая оценка около 30 дней внутри официального $300 / 90-day Google Cloud Free Trial для eligible new customers. Это не постоянный free tier; не включать Paid billing без отдельного решения.
- Main model: `huihui_ai/qwen3.5-abliterated:4B` (Ollama, Q4_K_M, Apache-2.0). Начать с 4096 context, 1 parallel request, 1 loaded model.
- Third-party LLM providers/BYOK не нужны для Stage 1 first-run и отложены по решению владельца. Основной путь — aLandi Gateway.
- Stable API hostname через Cloudflare Tunnel требует домен/zone владельца. DNS не менять без отдельного решения.

## Пять действий владельца

1. **Активировать GCP Free Trial**, если аккаунт eligible; выбрать регион/зону после проверки цены и создать VM по параметрам выше. Разрешить inbound только IAP SSH (`35.235.240.0/20` → TCP 22); не открывать 8000/8080/8888/11434.
2. **Скачать SHA-bound Server Release Pack** из [успешного CI run](https://github.com/DorpNay/skills-github-pages/actions/runs/50811843782). Выбрать artifact `alandi-server-release-9adeaf69d4e4a91624f4703f5d6444ebd98752ab`; artifact digest: `sha256:bbbbc57d2e378716e0a355bdd8b193555a67829b475851e62977391f7eea110d`. Размер ZIP: 2,522,368 bytes. Source SHA: `9adeaf69d4e4a91624f4703f5d6444ebd98752ab`. Передать ZIP на VM через IAP SCP.
3. **Проверить пакет и dry-run** на VM: `sha256sum -c SHA256SUMS`, затем распаковать пакет и выполнить `python3 scripts/server_pack.py verify --pack-root . --expected-sha "$SOURCE_SHA"`, `python3 scripts/server_pack.py install --pack-root . --expected-sha "$SOURCE_SHA"` и `python3 scripts/check_deploy_preflight.py`. Не применять `--apply`, пока точный app SHA не прошёл Quality/Chromium acceptance. The release pack itself passed on source SHA `9adeaf69`; full Chromium acceptance remains pending. This pack is prepared, not a live server installation.
4. **Установить Ollama и выбранную модель**, затем локально создать `ALANDI_API_KEY` и Fernet key. Заполнить `/etc/alandi-gateway.env`: разрешённая модель, Pages CORS origin `https://dorpnay.github.io`, 4096 context, один запрос. SearXNG включать только после его JSON smoke. Все ключи создавать/хранить на VM; не отправлять их в чат/GitHub.
5. **После успешной локальной проверки** запустить Gateway, проверить `/livez`, `/readyz` и один authenticated completion. Если выбран постоянный API hostname — владелец настраивает Cloudflare Tunnel → Caddy `127.0.0.1:8080`; затем в Pages Settings → Server указывает `https://api.<your-domain>/v1`, ключ и модель.

## Короткая проверка функций Stage 1 после запуска

После того как владелец подтвердил authenticated completion через свой Gateway:

1. **Основной чат:** отправь короткий вопрос; проверь streaming, Stop, Continue и Retry. Переключи Fast/Thorough независимо от Internet On/Off.
2. **Интернет и tools:** включи Internet On и попроси найти актуальный первоисточник. Убедись, что модель вызывает поиск, ответ показывает ссылку/источник, а в Internet Off внешние запросы не уходят.
3. **Skills:** открой Functions → Skills, выбери подходящий профиль или оставь Auto, затем задай задачу. Skill меняет инструкции задачи, но не расширяет allowlist tools, права, доступ к файлам или лимиты.
4. **Файлы:** приложи поддерживаемый PDF и попроси кратко извлечь ключевые пункты. Извлечение идёт через настроенный aLandi Gateway; unsupported/oversized файлы должны быть отклонены до отправки. Project Sources импортируй только после просмотра и явного подтверждения.
5. **Голос:** проверь запись с микрофона и редактирование transcript; затем озвучивание ответа и Stop. Если браузер не поддерживает запись или SpeechRecognition, приложение должно честно показать ограничение. Browser SpeechRecognition может использовать удалённый сервис; не считай его offline.
6. **Bounded AgentRun:** явно попроси независимую ограниченную проверку. При включённой Gateway capability worker должен показать статус и вернуть результат в исходный чат. Это не полноценный coding agent и не произвольное исполнение кода.

Mock/E2E и CI подтверждают программный контракт, но не заменяют эту проверку на реальном Gateway и устройстве владельца.

## Что не требуется для первого запуска

Не нужны дополнительные аккаунты Groq/Gemini/Kilo/Hugging Face/xAI/Tavily, GitHub PAT/App, Google Drive OAuth, Cloudflare Workers/Pages/D1/KV/R2, Coding Sandbox, Offline Core, ASR/TTS weights или другие Ollama модели. Coding sandbox — первая задача Stage 2.

## Стоп-условия

- Не переходить на платный GCP billing автоматически.
- Не публиковать Gateway/Ollama/search ports напрямую.
- Не продолжать к Tunnel, пока локальные `/readyz` и authenticated model completion не прошли.
- Не считать CI, mock или подготовленный artifact доказательством реального VPS запуска.
- Host, DNS, Tunnel token, secrets и paid resources — только действия владельца.
