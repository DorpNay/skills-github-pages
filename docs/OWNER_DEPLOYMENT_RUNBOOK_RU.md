# aLandi Stage 1 — инструкция владельцу для серверного запуска

**Область:** только Landing Core. Offline Core и полноценный coding sandbox относятся к Этапу 2 и не нужны для первого запуска.

**Статус на 2026-12-17:** runbook входит в exact-SHA Server Release Pack; команды ещё не проверялись на реальном owner host. CI install/rollback tests — синтетические тесты установщика, не VPS deployment.

**Источник истины для конкретной поставки:** SOURCE.json и SHA256SUMS. Эта инструкция входит в SHA-bound Server Release Pack.

## Что входит и чего нет

Пакет содержит статический клиент, Gateway, locked Python dependencies, systemd unit, пример конфигурации, установщик с dry-run/apply, rollback и health endpoints.

Пакет **не содержит**:
- веса основной или вспомогательных моделей и Ollama runtime;
- API keys, пароли, OAuth secrets и пользовательские данные;
- содержимое удалённой File Library и локальные вложения;
- Offline Core, coding sandbox или 13+ GB support-assets.

GitHub Pages — публичный frontend. Gateway и выбранная модель работают отдельно на сервере владельца. Успешная сборка Pages не означает, что Gateway или модель уже запущены.

## 1. Скачать и проверить точную поставку

Скачай artifact alandi-server-release-<SHA> из успешного workflow **Server Release Pack**, у которого head_sha совпадает с SHA из SOURCE.json. Не смешивай артефакты разных коммитов.

Распакуй Actions ZIP на сервере или на своём компьютере. Из каталога artifact выполни:

~~~bash
sha256sum -c SHA256SUMS
mkdir -p ./alandi-staging
tar -xzf alandi-server-release.tar.gz -C ./alandi-staging
cd ./alandi-staging/alandi-server-release
SOURCE_SHA="$(python3 -c 'import json; print(json.load(open("SOURCE.json", encoding="utf-8"))["source_commit"])')"
python3 scripts/server_pack.py verify --pack-root . --expected-sha "$SOURCE_SHA"
python3 scripts/server_pack.py install --pack-root . --expected-sha "$SOURCE_SHA"
python3 scripts/check_deploy_preflight.py
~~~

Последняя команда install без --apply — **dry-run**: она не устанавливает релиз и не запускает сервис. Проверь ОС, архитектуру, Python 3.12+, свободный диск и RAM на целевом хосте. CI проверяет пакет и изолированные install/rollback сценарии; это не заменяет проверку на твоём сервере.

## 2. Настроить выбранный model route

Перед применением сохрани backup существующих /etc/alandi-gateway.env, /var/lib/alandi-gateway и текущего release, если они уже есть.

На сервере создай секрет локально:

~~~bash
openssl rand -hex 32
sudoedit /etc/alandi-gateway.env
~~~

Используй gateway/.env.example как шаблон и задай:
- ALANDI_API_KEY — новый случайный секрет, созданный на сервере;
- OLLAMA_BASE_URL=http://127.0.0.1:11434, если выбран локальный Ollama route;
- ALANDI_ALLOWED_MODELS — только точные model tags, уже установленные на этом хосте;
- ALANDI_CORS_ORIGINS — точный origin опубликованного Pages/custom domain.

Модельные веса и Ollama устанавливаются отдельно после проверки ресурсов и лицензии. Не включай все модели одновременно.

До включения systemd подготовь Python 3.12 virtualenv и установи Gateway dependencies по разделу 3 PACK_README_RU.md. Если совместимого offline cache нет, используй locked uv sync с сетью после проверки OS/architecture; скачивать 13+ GB support-assets для Landing Core не требуется. Установщик release не создаёт Python runtime и не загружает модели. Если основной маршрут использует внешний OpenAI-compatible provider, укажи его в клиентских настройках; не помещай provider key в Git, issue или этот чат.

В Gateway есть отдельный optional SearXNG endpoint. Он выключен по умолчанию (ALANDI_SEARXNG_ENABLED=false) и требует реально работающий SearXNG endpoint. Не включай его с пустым или выдуманным URL. Дополнительные локальные ASR/TTS/document-conversion флаги также оставляй выключенными, пока соответствующие runtime и файлы не установлены и не проверены.

## 3. Применить, проверить и при необходимости откатить

Только после успешного dry-run и backup выполни:

~~~bash
sudo python3 scripts/server_pack.py install --pack-root . --expected-sha "$SOURCE_SHA" --apply
sudo systemctl daemon-reload
~~~

Установщик создаёт versioned release и переключает current release. Он не включает сервисы автоматически и не перезаписывает уже существующий secret env-файл. Проверь подготовленный unit и конфигурацию, затем вручную включи нужные службы. Для локального Ollama route:

~~~bash
sudo systemctl enable --now ollama
sudo systemctl enable --now alandi-gateway
curl -fsS http://127.0.0.1:8000/livez
curl -fsS http://127.0.0.1:8000/readyz
~~~

После health checks выполни один authenticated chat completion с реально установленной моделью, затем открой опубликованный Pages-клиент и проверь подключение к Gateway. Проверка CI с mock provider не является реальным model smoke.

Для rollback сохрани текущие данные и выполни:

~~~bash
sudo python3 /opt/alandi/skills-github-pages/scripts/server_pack.py rollback --apply
sudo systemctl restart alandi-gateway
curl -fsS http://127.0.0.1:8000/livez
~~~

Домен, DNS, TLS, Caddy, Cloudflare Tunnel, firewall, billing и production deployment — отдельные действия владельца. Не направляй публичный ingress напрямую на Ollama или Gateway; сначала проверь выбранную схему публикации.

## Граница готовности

Server Release Pack считается **подготовленным**, когда artifact и checksums прошли CI на точном SHA. Этап 1 нельзя считать полностью завершённым до фактического owner-host health check, authenticated model completion и browser chat smoke. Никакой сервер не считается развёрнутым только по факту сборки пакета.
