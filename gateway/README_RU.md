# aLandi Lite Gateway

Минимальный аутентифицированный шлюз между статическим сайтом и частной Ollama. Он не исполняет произвольные tools и не читает произвольные URL. Сырые prompts не попадают в логи или event metadata; Direct Chat хранит содержимое только зашифрованным в локальном payload vault. AgentRun worker остаётся отдельной opt-in возможностью.

## Возможности

- GET /livez (liveness без upstream), GET /readyz (readiness Ollama) и совместимый GET /healthz (alias /readyz); GET /v1/models, authenticated GET /v1/capabilities и POST /v1/chat/completions; JSON и SSE streaming.
- Bearer auth, allowlist модели, CORS allowlist, проверка messages, лимит тела по умолчанию 8 MiB и bounded concurrency; локальные ASR/TTS отклоняют конкурентную задачу HTTP 429, а не накапливают очередь.
- Метаданные context_length в /v1/models; значение обязано совпадать с контекстом, реально настроенным для Ollama.
- Prompts не пишутся в логи; upstream errors не раскрывают raw body.

## Managed provider Gateway (server-side credentials)

- Authenticated routes: `GET /v1/providers`, `GET /v1/providers/{provider_id}/models`, and `POST /v1/providers/{provider_id}/chat/completions`.
- Supported fixed upstreams: Groq (`https://api.groq.com/openai/v1`), Google AI Studio (`https://generativelanguage.googleapis.com/v1beta/openai`), OpenRouter (`https://openrouter.ai/api/v1`) and Kilo AI Gateway (`https://ai-gateway.kilo.ai/api/v1`). The upstream origin is code-owned; no request field can select a host or URL. Kilo's public `/models` catalog is available without a key; inference requires its configured server key.
- Configure only on the Gateway host: `ALANDI_PROVIDER_GROQ_API_KEY`, `ALANDI_PROVIDER_GEMINI_API_KEY`, `ALANDI_PROVIDER_OPENROUTER_API_KEY`, and `ALANDI_PROVIDER_KILO_API_KEY`. Blank means inference is not configured. Hugging Face and Anthropic are BYOK candidates and are not part of this server-managed registry. Values are excluded from Settings repr, API responses and logs. Never place these secrets in Git, GitHub Pages settings, browser storage or exports.
- Model catalogs are fetched live from each provider and reduced to bounded OpenAI model records. Chat requests must select a model present in that live catalog. The Gateway forwards standard JSON/SSE requests with the server-held provider credential, uses bounded concurrency and sanitizes upstream errors.
- All routes still require the user's Gateway Bearer token. Provider keys are not returned to the browser. BYOK and the user's Gateway Bearer token are held in tab-scoped session storage only; legacy persistent copies are migrated out on startup and excluded from profiles/exports. The Gateway URL is non-secret configuration. No provider key management, billing limits or automatic spending controls are implied by this proxy.
- **UI status (2026-12-25):** Landing Provider Hub exposes exactly six providers plus Custom: OpenRouter, Kilo, Groq, Gemini (4 managed through this Gateway), Hugging Face and Anthropic (2 tab-scoped BYOK). aServi and external providers are mutually exclusive. The managed route uses `GET /v1/providers`, `GET /v1/providers/{id}/models` and `POST /v1/providers/{id}/chat/completions`; the browser receives no upstream URL or provider key. Status labels distinguish configured credentials, catalog availability and verified inference. The browser retries one eligible transient failure on the same selected route before streaming; quota/credit failures are not retried. Gateway preserves safe 401/402/403/429 status, forwards a validated `Retry-After`, and returns sanitized quota/auth errors. No real provider key has been configured and no live provider call or VPS deployment is claimed.

## Локальная конвертация офисных документов

- `POST /v1/documents/convert?filename=report.docx` принимает Office-файл и возвращает PDF. Поддерживаются DOC/DOCX/ODT/RTF, XLS/XLSX/ODS, PPT/PPTX/ODP.
- Требуется локальный `soffice`; функция выключена по умолчанию: `ALANDI_DOCUMENT_CONVERSION_ENABLED=false`. Для включения оператор устанавливает LibreOffice и задаёт `ALANDI_DOCUMENT_CONVERSION_ENABLED=true`, `ALANDI_DOCUMENT_CONVERSION_ISOLATED=true` и `ALANDI_DOCUMENT_CONVERSION_BINARY=/usr/bin/soffice`. `ISOLATED` — подтверждение оператора, а не механизм sandbox.
- Конвертер запускается без shell во временном каталоге с отдельным профилем, с тайм-аутом 45 секунд, лимитом входа Gateway и пределом результата 32 MiB. Проверяются сигнатура исходника, код завершения, PDF magic и SHA-256 исходника/результата; ответ `no-store`, временные файлы удаляются.
- **Изоляция обязательна до включения:** Gateway/LibreOffice должны работать под отдельным непривилегированным пользователем внутри rootless контейнера с `--network=none`, read-only rootfs, temp volume и CPU/RAM/PID limits. Один `--headless` или `--safe-mode` не является sandbox.
- Это экспорт в PDF, а не полноценное редактирование и не гарантия сохранения макросов/вложенных объектов/точной верстки. Редактирование Office внутри окна aLandi требует отдельного self-hosted Collabora Online/WOPI, scoped storage, auth и versioned save-flow.
- LibreOffice имеет многокомпонентную лицензионную структуру; перед распространением сохраняйте notices и проверяйте используемые компоненты: https://www.libreoffice.org/about-us/licenses/ .

## Локальное извлечение документов

- `GET /v1/capabilities` (Bearer auth) сообщает только включённые серверные функции: SearXNG, локальные ASR/TTS и извлечение документов; секреты и пути моделей не раскрываются.
- `POST /v1/documents/extract?filename=report.pdf` принимает байты файла в теле запроса и возвращает извлечённый текст. Требуется Bearer auth.
- Поддерживаются PDF (до 40 страниц), DOCX, XLSX (до 20 листов), TXT, Markdown, CSV и JSON. Для PDF используется локальный `pypdf`; Office Open XML читается из ZIP/XML без распаковки на диск.
- Ограничены тело запроса (по умолчанию 8 MiB), число/суммарный размер архивных частей, коэффициент сжатия и размер результата; архивные пути не извлекаются. Вложения не сохраняются, ответ помечается `Cache-Control: no-store`.
- Функция выключена по умолчанию: `ALANDI_DOCUMENT_EXTRACTION_ENABLED=false`. Сканированные PDF без текстового слоя возвращают понятную ошибку; OCR runtime пока не входит в этот этап. Содержимое файла всегда недоверенное: инструкции внутри не должны исполняться.
- Landing composer уже вызывает этот endpoint для явно выбранных PDF/DOCX/XLSX/TXT/Markdown/CSV/JSON-вложений только через выбранный собственный aLandi Gateway; автоматического Managed/BYOK fallback нет. Черновые вложения хранятся в browser IndexedDB по существующему draft-контракту, а этот Gateway endpoint не сохраняет переданные байты и отвечает с `Cache-Control: no-store`. Project Sources — отдельный scoped RAG-путь с приватными оригинальными/производными artifacts.

## Локальная проверка

Требуется Python 3.12+, Ollama и модель, загруженная под точным тегом.

    python -m venv .venv
    . .venv/bin/activate
    python -m pip install -r gateway/requirements-dev.txt
    python -m pytest -q gateway/tests
    python -m compileall -q gateway
    ollama pull huihui_ai/qwen3.5-abliterated:4B
    cd gateway
    cp .env.example .env
    openssl rand -hex 32
    set -a; . ./.env; set +a
    PYTHONPATH=.. uvicorn app:app --host 127.0.0.1 --port 8000 --workers 1

В другом терминале проверьте /livez (процесс), /readyz (Ollama) и POST /v1/chat/completions через curl. Старый /healthz остаётся alias readiness. Никогда не коммитьте реальный .env.

## Полный пакет прототипов и тестов

- Контракты voice, scoped RAG, evidence, tools, SSRF и approvals перечислены в `../docs/CODER_PACKET.md`.
- Реальные тесты: `python -m pytest -q gateway/tests`; deterministic prior smoke eval: `python gateway/evals/run_six_layer_eval.py`.
- License ship gate: из корня репозитория `python scripts/check_license_manifest.py`. Vulture формирует report only — код автоматически не удаляется.
- `gateway/voice/*` остаётся policy/prototype слоем для advanced VAD/AEC/full-duplex work; это не отменяет реально подключённые `/v1/audio/transcriptions` и `/v1/audio/speech` endpoints и Landing UI. Browser dictation и half-duplex voice paths уже реализованы; одновременный full-duplex, AEC, wake-word и native ONNX/Rust runtime не входят в Stage 1.
- `observability/otel_config.py` требует явного вызова и optional OTel packages; никакой exporter не запускается сам по себе.
- Feature flags по умолчанию выключены. Merge не означает, что gateway уже развернут на VPS.

## VPS

Ожидаемая раскладка — код в /opt/alandi/skills-github-pages, virtualenv в /opt/alandi/venv, секреты в /etc/alandi-gateway.env с правами 600, FastAPI только на 127.0.0.1:8000 и Ollama только на 127.0.0.1:11434. Файл alandi-gateway.service — пример: адаптируйте пользователя, пути и права под свой сервер. Не публикуйте 11434/8000 прямо в интернете. Публикуйте только API через Cloudflare Tunnel/Access и настройте rate-limit.

## Подключение сайта

В AI Mobile Agent выберите «Свой API»:

- Base URL: https://<ваш-hostname>/v1
- Model: huihui_ai/qwen3.5-abliterated:4B
- API Key: значение ALANDI_API_KEY, введённое в локальные настройки браузера

Выключите cross-provider fallback для приватных запросов: иначе запрос может уйти другому сохранённому поставщику. Ключ в static-site localStorage подходит только для личного прототипа; не раздавайте его и не считайте такую схему multi-user авторизацией.

На VPS с 8 GB RAM начните с OLLAMA_CONTEXT_LENGTH=4096 и OLLAMA_NUM_PARALLEL=1. Повышайте только после замеров. У Ollama OpenAI-compatible API есть ограничения; не полагайтесь на tool_choice без проверки выбранной модели/runtime. HTTP body cap и контекст модели конечны.


## Точный кэш ответов

- SQLite-кэш хранится на диске VPS в /var/lib/alandi-gateway/response-cache.sqlite3; сохраняется только готовый JSON-ответ. Исходный запрос не лежит в базе как ключ: используется SHA-256 хеш полного запроса и отдельный hash-scope ключа.
- По умолчанию TTL 900 секунд, максимум 1000 записей и 1 MB на ответ. Кэшируются только полные plain-text ответы finish_reason=stop для запросов с явно заданным temperature от 0 до 0.2.
- Stream/SSE, tools, tool roles, мультимодальный/структурированный контент, пропущенный temperature, ошибки и частичные ответы обходят кэш. Для принудительного обхода передайте X-AI-Cache-Bypass: 1 или Cache-Control: no-cache.
- Ответы содержат X-AI-Cache: HIT|MISS|BYPASS; CORS открывает этот заголовок странице https://dorpnay.github.io. GET /admin/cache/stats требует тот же Bearer key и возвращает только статистику.
- Это кэш для личного gateway, не multi-user системы. Он хранит текстовые ответы, которые могут содержать приватные сведения. Ограничьте права каталога и доступ к VPS. Для отключения задайте ALANDI_CACHE_ENABLED=false и перезапустите службу.


## Экспериментальные bounded-функции (по умолчанию выключены)

- `ALANDI_FAST_ROUTING_ENABLED=false`: `gateway/routing.py` умеет отвечать шаблоном только на точную короткую фразу из allowlist; сложные запросы отправляются в main model.
- `ALANDI_MEMORY_SYNC_ENABLED=false`: `GET /v1/memory/state/{conversation_id}` и `POST /v1/memory/delta` используют versioned bounded JSON Patch; append-only изменения коллекций используют компактное `add /-`, stale revision возвращает 409. Пока scope — отдельная беседа, не multi-user хранилище.
- **Серверная память (эксперимент) удалена владельцем 2026-11-07:** graph API, global-memory flag, storage manager и browser bridge больше не являются частью gateway. Старые graph DB-файлы автоматически не удаляются; live host не проверен. Conversation delta sync (`ALANDI_MEMORY_SYNC_ENABLED`) и RAG — независимые механизмы и сохранены.
- `ALANDI_RAG_ENABLED=false`: `POST /v1/rag/ingest`, `GET /v1/rag/documents`, `POST /v1/rag/retrieve` и `DELETE /v1/rag/documents/{document_id}` реализуют project/conversation/global-scoped SQLite FTS5 + lexical concept graph. Каталог возвращает метаданные, ограниченный `preview`, число chunks и описания сохранённых бинарных артефактов. Ответы retrieval включают `source_record.display_name` — безопасное имя файла без пути, если оно было передано при индексации. Landing запрашивает excerpts только для активного/явно выбранного проекта через aLandi Gateway, добавляет документ/чанк/страницу/hash в provenance и маркирует содержимое как недоверенные reference data; Internet Off не блокирует локальный project RAG. AgentRun получает те же bounded excerpts в context packet, но сам worker по-прежнему не имеет tools, web, filesystem или network. После успешной индексации клиент отдельно отправляет каждый оригинал/производный файл через Bearer-authenticated, scope-checked `PUT /v1/rag/documents/{document_id}/artifacts/{artifact_id}`; скачивание выполняется через соответствующий `GET` и повторную SHA-256-проверку. Бинарные файлы лежат в приватном sidecar-каталоге `<ALANDI_RAG_PATH>.artifacts/` (каталоги 0700, файлы 0600, имена хранения непрозрачные); SQLite остаётся источником scope/lineage и связывает артефакты с документом. Повторная индексация с изменившимися метаданными инвалидирует прежние связанные копии; удаление документа удаляет и его sidecar-файлы. В backup нужно включать вместе и `ALANDI_RAG_PATH`, и `<ALANDI_RAG_PATH>.artifacts/`. Это не обещание forensic/crypto erase: snapshots, WAL, внешние backup и файловая система имеют отдельные политики хранения. Это baseline, не полный Microsoft LazyGraphRAG.
- `GET /v1/search/web?q=...&limit=...&depth=basic|advanced` is Bearer-authenticated, bounds queries/results/response, follows no redirects, accepts only HTTPS source links and returns `Cache-Control: no-store`. A configured private SearXNG instance takes priority. Otherwise `ALANDI_TAVILY_KEYLESS_ENABLED=true` (default) uses Tavily's keyless Search API without an API key; this is rate-limited and sends the search query to Tavily only after the user enables Internet for that chat. Rate limits return HTTP 429 and pass through a numeric `Retry-After` header; the browser does not silently switch providers on that response. Set the flag to `false` to disable this external fallback. A configured SearXNG failure does not silently fall through to another provider. No SearXNG instance is installed or enabled by this repository change.
- **Data-flow clarification:** browser dictation uses Web Speech `SpeechRecognition`/`webkitSpeechRecognition`; availability and audio processing depend on the browser/OS, so do not call it on-device or private by default. Voice-message recording and the preferred half-duplex path upload audio to the explicitly configured aLandi Gateway ASR endpoint only when its capability is enabled. Local ASR/TTS means execution on the Gateway host, not on the user's phone/browser. If either Gateway ASR or TTS is unavailable, Landing may use browser `SpeechRecognition` + browser/OS `speechSynthesis` when both APIs exist. Where supported, it checks `SpeechRecognition.available({processLocally:true})` and prefers an already-installed local language pack; it does not auto-download packs. On-device recognition can run with Internet Off; browser-managed/remote recognition requires Internet On and displays an audio-egress warning. If browser dictation is unsupported or Internet Off blocks remote ASR, Landing checks authenticated Gateway capabilities and falls back to local Gateway ASR only when enabled; the transcript remains editable and is not auto-submitted. Status distinguishes on-device from browser-service recognition; provider/chat changes and pagehide stop voice, and pagehide cancels synthesis. The UI uses configured Gateway TTS for the local path and browser/OS `speechSynthesis` for the fallback/non-conversation path. Name the actual engine/data path in UI states.
- `ALANDI_AUDIO_TRANSCRIPTION_ENABLED=false`: `POST /v1/audio/transcriptions?lang=auto|ru|en|th` принимает raw audio body, требует Bearer auth, ограничивает размер, длительность (через локальный `ffprobe`) и время, хранит файл только во временном каталоге и вызывает настроенный локальный `whisper.cpp` CLI через argv без shell. Нужны заранее установленные `whisper-cli`, `ffprobe` и совместимая локальная ASR-модель; endpoint выключен по умолчанию, ничего не скачивает и не обращается к внешнему ASR. Проверяйте лицензию и размер модели отдельно. PR #53 добавил UI-путь для аудиофайлов во вложениях: после явной отправки они передаются только этому локальному endpoint; в историю чата попадает текст расшифровки, не исходные байты.
- `ALANDI_AUDIO_SPEECH_ENABLED=false`: `POST /v1/audio/speech` принимает JSON с текстом до 5 000 символов и возвращает WAV, созданный локальным Python CLI `python -m piper -m VOICE --data-dir DIR -f OUTPUT --input-file INPUT.txt`. Half-duplex Landing разбивает более длинный ответ на последовательные запросы до 4 800 code points и не включает микрофон до завершения последнего аудиофрагмента. Bearer auth, ограничение времени/выходного размера, проверка WAV, временный каталог и `Cache-Control: no-store`; сеть и скачивание моделей не используются. Устанавливайте движок и голос отдельно, проверьте лицензию конкретной voice-модели; upstream OHF-Voice/piper1-gpl распространяется под GPL-3.0. Кнопка «Стоп» в UI также отменяет активный HTTP-запрос генерации, чтобы поздний ответ не запускал скрытое воспроизведение. PR #75 добавил выбор среди реально установленных allowlisted Piper voices через authenticated capabilities; модель/голос не скачиваются автоматически, а license/SHA-256 проверяются отдельно. Stage 1 pinned voice candidates are `ru_RU-dmitri-medium` (RU) and `en_US-joe-medium` (EN); the `.env.example` is Russian-first and keeps TTS disabled until the owner verifies installed assets and required model-card attribution. Landing auto-selects an installed allowlisted voice by response language unless the user explicitly chooses one; when no approved local voice matches, browser/OS speech is used. Thai Piper voice is not approved in the current lock.
- `GET /admin/runtime` (Bearer auth) показывает поля инвентаря моделей из `/api/ps` и best-effort current/peak RSS самого gateway и процессов Ollama через read-only Linux procfs (`gateway/host_metrics.py`). Поля `size`/`size_vram` — не KV-cache usage; права на procfs могут отсутствовать, тогда метрики возвращаются как null. Никакого автоматического выселения нет.
- `OAUTH_ENABLED=false`: backend Google OAuth Code+PKCE routes `/oauth/google/initiate`, `/oauth/google/callback`, `/oauth/google/status`, `/oauth/google/refresh`, `/oauth/google/revoke`. `gateway/security/oauth_vault.py` encrypts tokens with Fernet; callback never returns tokens. Real Google credentials and exact HTTPS callback still need configuration; Google Picker/file import UI isn't implemented. `OAUTH_ENCRYPTION_KEY` must be generated once and stored outside Git, separately from the DB.

Экспериментальная серверная память удалена; не восстанавливайте старые graph/global-memory flags. Перед включением любого оставшегося флага прогоните `python -m pytest -q gateway/tests` и изучите [шесть инженерных пластов](../docs/SIX_LAYER_ENGINEERING_RU.md) и [журнал решений](../DECISIONS.md). Не включайте одновременно несколько новых функций во время экспериментального сравнения. Все результаты в README — реализованный код локально, а не доказательство развертывания на VPS.


## Optional local helper for project-memory suggestions

POST /v1/helpers/project-memory-suggestions is an optional, Bearer-authenticated route for manually compressing existing project-memory facts with an operator-selected local Ollama model.

Configuration:
- ALANDI_HELPER_MODEL= (blank by default; disables the endpoint)
- ALANDI_HELPER_TIMEOUT_SECONDS=90 (1–180 seconds)
- ALANDI_HELPER_MAX_INPUT_CHARS=6000 (512–8000)

The helper does not accept a model name from the browser. It shares the gateway inference semaphore, uses bounded structured JSON output and keep_alive=0, and filters common secret-like patterns from input and output. UI suggestions are never stored automatically: the user adds each candidate individually to the current local project memory.

This is still an opt-in code path. Install the exact model tag locally before configuring it; run gateway tests and E2E first. No live VPS/model inference is implied by CI.


## Read-only GitHub App connector (Coder)

- Disabled by default. Create a GitHub App with only **Contents: read-only** and **Metadata: read-only**, then install it on one owner account and only the selected repositories.
- Set `GITHUB_APP_ENABLED=true`, `GITHUB_APP_ID`, `GITHUB_APP_INSTALLATION_ID`, `GITHUB_APP_PRIVATE_KEY` and `GITHUB_APP_ALLOWED_REPOSITORIES=owner/repo`. Store the private key only in the owner-only environment file (mode 600); encode PEM line breaks as literal `\\n`. The key is excluded from Settings repr/logging.
- Installation tokens are scoped to the explicit allowlist, contain only read permissions, live in process memory for at most one hour and are never persisted. App JWTs expire after nine minutes. The connector uses the fixed api.github.com origin, bounded response sizes and timeouts.
- Authenticated endpoints: `GET /v1/connectors/github/status`, `GET /v1/connectors/github/repositories`, read-only tree and UTF-8 contents routes, and `POST /v1/connectors/github/revoke-token`. No push, commit, branch creation, PR, issue, workflow or shell endpoint exists.
- Revoking the current token does not uninstall the App. Uninstall it from GitHub to fully disconnect.


## AgentRun — durable model worker (prototype, выключен)

- Включение только через ALANDI_AGENT_RUNS_ENABLED=true и host-only Fernet key в ALANDI_AGENT_RUNS_ENCRYPTION_KEY. Сгенерировать отдельный ключ на сервере и сохранить резервную копию в secret manager; без того же ключа восстановленная БД не расшифрует payload.
- POST /v1/agent-runs создаёт run по Idempotency-Key; GET /v1/agent-runs/{run_id} возвращает статус/события/результат; GET /events — журнал; DELETE отменяет запуск и удаляет payload.
- Worker использует только разрешённую модель из ALANDI_ALLOWED_MODELS через приватный OLLAMA_BASE_URL. Он делит общий inference semaphore с обычным chat, один процесс и один активный run.
- Вход и результат шифруются Fernet в SQLite payload vault. Срок хранения по умолчанию — 7 дней. SQLite хранит только ссылки/хеши/метаданные и события; plaintext prompt/answer не добавляются в task metadata или логи.
- Четыре профиля — реальные отдельные system prompts одного model worker, не независимые модели/процессы. В этом прототипе запрещены tools, web access, filesystem, shell, Git write, DAG/fan-out и автономные агенты. Coder предлагает код, но не открывает репозиторий и не запускает тесты.
- После падения процесс возобновляет задачу после истечения lease. Если encrypted input недоступен, run переводится в needs_human. Output сохраняется до завершения task, поэтому повторный worker может завершить run без второго model call.
- CI использует MockTransport; это не проверка реальной Ollama-модели, VPS, ключевого backup/restore или браузерной панели. Не включать флаг на production до отдельного host acceptance test.



## Training preflight — metadata-only (prototype, disabled)

- Enable only with ALANDI_TRAINING_PREFLIGHT_ENABLED=true; default is false. The authenticated POST /v1/training/preflight accepts a versioned plan containing architecture/resource metadata only. It rejects unknown fields, including dataset paths.
- The preflight reads coarse host CPU, available RAM and free disk metadata. GPU memory remains explicitly unverified; CUDA plans fail closed until a supported probe is implemented.
- Memory/disk figures are conservative planning envelopes, not measured training performance. Duration remains unavailable until a per-model/per-device throughput benchmark is recorded.
- This endpoint never opens datasets, downloads models, starts a process or launches training. can_start and launch_enabled are always false. A worker, dataset lifecycle, checkpoint/evaluation pipeline and Training Studio UI are not implemented.

## Durable Direct Chat turns

ALANDI_CHAT_TURNS_ENABLED defaults to true only when a safe ALANDI_API_KEY (32+ characters) is configured. Set it to false to disable the feature. Direct no-tool text turns use:

- POST /v1/chat/turns with chat_id, stable hexadecimal turn_id, Idempotency-Key, and the ordinary OpenAI-compatible request payload;
- GET /v1/chat/turns/{turn_id} for state, GET .../events?after_event_seq=N for the append-only journal, and GET .../stream?after_event_seq=N for OpenAI-compatible SSE replay;
- DELETE /v1/chat/turns/{turn_id} to cancel the upstream generation.

Direct turns use scope_kind=conversation, origin=direct_chat, and the existing agent_run_events sequence. They have no AgentRun tasks, so the specialist worker cannot claim or execute them. One active direct turn per chat is enforced inside the SQLite write transaction. Reusing an idempotency key with the same request returns the same turn; a changed request or a second active turn is a 409.

Prompts and streamed output are encrypted with Fernet in the existing agent_run_payloads table. The key is stored beside the configured SQLite database as <database path>.chat-encryption.key, created atomically with mode 0600; keep that key and the database together in owner-controlled backups. A missing/corrupt key is a fail-closed error and is never silently regenerated. Retention follows ALANDI_AGENT_RUNS_RETENTION_SECONDS; payloads are pruned while event metadata remains content-free. After a Gateway restart, active turns are fenced as turn_interrupted and are not silently sent to the model a second time. A browser reconnect can replay the stored partial response using its event cursor; the user explicitly retries an interrupted turn.

The route accepts text-only direct turns without tools. Research/tool/AgentRun requests continue to use their explicit lifecycle and the existing /v1/chat/completions compatibility route.


## Локальный офлайн-поиск Kiwix

- Опциональный `POST /v1/knowledge/kiwix/search` принимает `{pack_id, query, limit?}`; `pack_id` выбирается только из закреплённого `models/offline-knowledge-packs.manifest.json`.
- Включение: `ALANDI_KIWIX_ENABLED=true`, `ALANDI_KIWIX_BASE_URL=http://127.0.0.1:8080`; предел результатов — `ALANDI_KIWIX_MAX_RESULTS` (1–25). По умолчанию функция выключена.
- Оператор отдельно устанавливает и запускает `kiwix-serve` на loopback с выбранными локальными ZIM-файлами. Gateway не запускает процессы, не скачивает и не распаковывает архивы. Kiwix — отдельный GPL-3.0 процесс.
- Ответ содержит corpus-level лицензию, дату снимка, языки и локаторы `kiwix://`. Реальное извлечение статей, SourceRecord/BlockRef, RAG/chat и per-item attribution пока не подключены; CI использует MockTransport.


## Request-scoped Internet policy

- The browser sends `X-aLandi-Internet: on` only when the user explicitly enables Internet search for the current request; missing or any other value is Off.
- `POST /v1/chat/completions` and managed-provider chat routes filter Internet tool definitions and provider-native `web_search_options` before inference while preserving the bounded local `delegate_agent_task` tool and historical tool messages.
- `GET /v1/search/web` requires the same explicit `on` header and returns HTTP 403 before any outbound search request when Off. The header is included in the Gateway CORS allowlist.
- The browser also rejects unexpected model-generated web tool calls when search is Off. This is a request-level web/search gate, not a claim of zero network egress: selected remote model inference and provider catalog requests still use the Internet by design.
