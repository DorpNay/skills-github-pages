# aLandi Stage 1 — инструкция владельцу для первого запуска

**Область:** только Landing Core. Полноценный coding agent с изолированной sandbox, Offline Core и расширенная мультиагентность относятся к Этапу 2 и не нужны для первого запуска.

**Статус на 2026-12-19:** runbook и source-release pack подготовлены. Команды ещё не выполнялись на вашем VPS. Успешный CI-пакет не доказывает реальный owner-host запуск.

**Публичный frontend:** https://dorpnay.github.io/skills-github-pages/  
**Репозиторий:** https://github.com/DorpNay/skills-github-pages

## 1. Зафиксированная архитектура и выборы

Для первого запуска используется одна схема, без альтернативных стеков:

```text
Browser
  └─ GitHub Pages frontend
       ├─ aLandi local route → Cloudflare Tunnel → Caddy → Gateway → Ollama → Qwen3.5 4B
       ├─ Internet On → Gateway → private SearXNG + Valkey → public search engines
       └─ optional cloud route → OpenRouter Auto (BYOK, direct from browser)
```

- **Frontend:** текущий GitHub Pages, без миграции на Cloudflare Pages.
- **VPS:** Hostinger KVM4, Ubuntu 24.04 LTS x86_64, Malaysia datacenter (если его нет — Indonesia, затем India). Выберите обычный Ubuntu без панели управления.
- **Основная модель:** официальный Ollama tag `qwen3.5:4b`. На KVM4 модель работает на CPU и может отвечать медленнее GPU. Для быстрых/сложных облачных задач есть OpenRouter Auto.
- **Внешняя модель:** один OpenRouter API key, модель `openrouter/auto`. Не создавайте сейчас ключи Groq, Gemini, Kilo, Hugging Face или xAI.
- **Поиск:** private SearXNG + Valkey на том же VPS. Отдельная поисковая регистрация/API key не нужны.
- **Внешний доступ к Gateway:** Cloudflare Tunnel → Caddy на `127.0.0.1:8080`. Caddy проксирует только Gateway API на `127.0.0.1:8000`. Ollama остаётся только на `127.0.0.1:11434`.
- **Внутренний chat-native agent:** bounded AgentRun на том же Gateway, один run и без shell/filesystem/network/Git tools. Это не coding sandbox.
- **Voice:** браузерная диктовка и озвучка; сторонняя voice-регистрация и платные ASR/TTS не нужны.
- **Файлы:** browser IndexedDB, ZIP export/import и поддерживаемый браузером directory picker. Для iOS — ZIP/file picker fallback.

## 2. Что нужно зарегистрировать

| Сервис | Действие | Что выбрать |
|---|---|---|
| GitHub | Ничего нового | Достаточно текущего доступа к репозиторию и GitHub Pages |
| Hostinger | Купить VPS | KVM4, Ubuntu 24.04 LTS, Malaysia; по возможности забрать бесплатный домен на 1 год |
| Cloudflare | Бесплатный аккаунт и DNS zone | Добавить ваш домен; позже создать один Cloudflare Tunnel |
| OpenRouter | Аккаунт и один API key | Создать key с лимитом расходов $10; без auto top-up |
| Ollama | Установить на VPS | Только `qwen3.5:4b` |
| SearXNG + Valkey | Запустить из server pack через Docker | Без аккаунта и API key |

Не создавайте Cloudflare Workers, Cloudflare Pages, D1, KV, R2, GitHub PAT/GitHub App, Google Drive OAuth, Tavily account и отдельные аккаунты других LLM-провайдеров. На этом этапе они не нужны.

## 3. Купить VPS и домен в Hostinger

1. Откройте https://www.hostinger.com/th/vps-hosting и зарегистрируйтесь/войдите.
2. Выберите **KVM 4**. Для этой конфигурации нужно 4 vCPU, 16 GB RAM и 200 GB NVMe; GPU не требуется.
3. В выборе ОС укажите **Ubuntu 24.04 LTS 64-bit**, без control panel.
4. В выборе location укажите **Malaysia**. Если Malaysia отсутствует — Indonesia, затем India. Регион фиксируется после создания VPS; не выбирайте случайно.
5. При покупке проверьте срок и полную сумму списания. Текущая акция отображалась как около ฿9,336 за 24 месяца с последующим продлением по более высокой цене; ориентируйтесь на финальный checkout, а не на цену «в месяц» на рекламном баннере.
6. Если при выбранном сроке Hostinger предлагает бесплатный домен на 1 год, попробуйте домен вида `alandi-<короткий-суффикс>.tech`. Если `.tech` недоступен, используйте `.cloud`. Доступность имени и бесплатного TLD подтвердите в checkout; не покупайте дополнительные домены.
7. Дождитесь создания VPS. Сохраните IP, root-доступ и ссылку на панель Hostinger в своём менеджере паролей. Не отправляйте мне пароль или приватный SSH key.

## 4. Зарегистрировать Cloudflare и подключить домен

1. Откройте https://dash.cloudflare.com/sign-up (если аккаунт уже есть — войдите).
2. Выберите **Add a domain / Onboard a domain**, введите домен, который приобрели/выбрали в Hostinger.
3. Выберите бесплатный план **Free**.
4. Дайте Cloudflare импортировать существующие DNS records. До смены nameservers убедитесь, что на домене нет нужных вам активных почтовых/сайтовых записей, которые нельзя потерять.
5. Cloudflare покажет два nameservers. В Hostinger откройте управление доменом и замените nameservers на ровно эти два значения. Не меняйте MX/TXT и другие записи наугад.
6. Вернитесь в Cloudflare и дождитесь статуса **Active**.

Корневой домен не нужно переносить с GitHub Pages. Публичный aLandi-интерфейс остаётся на текущем GitHub Pages URL; домен используется для API hostname `api.<ваш-домен>`.

## 5. Создать OpenRouter key

1. Откройте https://openrouter.ai/ и создайте аккаунт.
2. В разделе Credits добавьте небольшой баланс, только если хотите использовать платные маршруты через Auto.
3. Перейдите в https://openrouter.ai/settings/keys и создайте ключ с названием `aLandi Stage 1`.
4. Выставьте лимит ключа **$10**, без периодического пополнения и без auto top-up. Не создавайте несколько ключей.
5. Скопируйте key в менеджер паролей: он может быть показан только один раз. Никогда не вставляйте его в GitHub, этот чат или файл проекта.
6. В клиенте aLandi этот ключ будет вводиться непосредственно в поле API key для провайдера **OpenRouter**, а не в Gateway env. В клиенте выберите модель `openrouter/auto`.

Лимит OpenRouter — это расходный ограничитель, а не обещание абсолютно жёсткого стопа на границе суммы: уже выполняющийся запрос может увеличить расход. Проверяйте расходы в OpenRouter. При использовании этого маршрута текст запроса передаётся OpenRouter. Для приватной памяти и внутреннего AgentRun переключайтесь обратно на провайдер aLandi.

## 6. Подключиться к VPS и установить базовые runtime

Используйте Hostinger Browser Terminal либо SSH из своего компьютера. Ни root-пароль, ни приватный SSH key не присылайте в чат.

Сначала обновите Ubuntu и поставьте системные зависимости:

```bash
sudo apt update
sudo apt upgrade -y
sudo apt install -y ca-certificates curl git openssl python3.12 python3.12-venv
```

### Установить Ollama и модель

```bash
curl -fsSL https://ollama.com/install.sh | sh
sudo systemctl enable --now ollama
ollama pull qwen3.5:4b
ollama show qwen3.5:4b
```

Не скачивайте одновременно 2B helper и несколько крупных моделей. Первым шагом проверяем только одну основную модель.

### Установить Docker Engine и Compose plugin

Следуйте официальному Ubuntu repository path Docker:

```bash
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
sudo tee /etc/apt/sources.list.d/docker.sources >/dev/null <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo docker run --rm hello-world
```

## 7. Скачать и проверить SHA-bound Server Release Pack

1. Откройте страницу workflow: https://github.com/DorpNay/skills-github-pages/actions/workflows/server-release-pack.yml
2. Скачивайте только artifact `alandi-server-release-<SHA>` из успешного **aLandi Server Release Pack**. SHA в имени artifact, `SOURCE.json` и ожидаемом commit должны совпадать.
3. Перенесите ZIP на VPS через Hostinger file manager/SFTP или скачайте artifact там. Не добавляйте ZIP в Git.
4. В каталоге ZIP выполните:

```bash
sha256sum -c SHA256SUMS
ARTIFACT_ZIP="alandi-server-release-<SHA>.zip"  # впишите фактическое имя скачанного ZIP
mkdir -p ./alandi-staging
unzip -q "$ARTIFACT_ZIP" -d ./alandi-staging
cd ./alandi-staging
```

Если artifact ZIP содержит каталоги/файлы не на верхнем уровне, откройте его и перейдите в каталог с `alandi-server-release.tar.gz`. Затем:

```bash
sha256sum -c SHA256SUMS
mkdir -p ./alandi-server-release-staging
tar -xzf alandi-server-release.tar.gz -C ./alandi-server-release-staging
cd ./alandi-server-release-staging/alandi-server-release
SOURCE_SHA="$(python3 -c 'import json; print(json.load(open("SOURCE.json", encoding="utf-8"))["source_commit"])')"
python3 scripts/server_pack.py verify --pack-root . --expected-sha "$SOURCE_SHA"
python3 scripts/server_pack.py install --pack-root . --expected-sha "$SOURCE_SHA"
python3 scripts/check_deploy_preflight.py
```

Последний вызов install без `--apply` — dry-run, ничего не устанавливает и не запускает. Перед применением на чистом VPS убедитесь, что OS — Ubuntu 24.04 x86_64 и что у вас есть доступ к резервной копии. Не выполняйте команды `--apply`, пока exact-SHA Quality/Chromium gate для этой поставки не завершился успешно.

## 8. Применить release и установить Python dependencies

После успешной проверки SHA, dry-run и Quality gate выполните:

```bash
sudo python3 scripts/server_pack.py install --pack-root . --expected-sha "$SOURCE_SHA" --apply
```

Установщик создаёт versioned release в `/opt/alandi/releases/<SHA>` и переключает `/opt/alandi/skills-github-pages`. Он не переписывает существующий `/etc/alandi-gateway.env` и не включает сервисы автоматически.

Подготовьте Python 3.12 и locked dependencies:

```bash
sudo python3.12 -m venv /opt/alandi/uv-bootstrap
sudo /opt/alandi/uv-bootstrap/bin/python -m pip install uv==0.13.6
sudo env UV_PROJECT_ENVIRONMENT=/opt/alandi/venv /opt/alandi/uv-bootstrap/bin/uv sync --project /opt/alandi/skills-github-pages --locked --no-dev --no-install-project
```

## 9. Установить private SearXNG + Valkey

Откройте release-папку и скопируйте подготовленный конфиг. Здесь создаётся новый secret для SearXNG; он остаётся на VPS:

```bash
sudo install -d -m 0750 /opt/alandi/searxng
sudo cp /opt/alandi/skills-github-pages/infra/search/settings.example.yml /opt/alandi/searxng/settings.yml
sudo sed -i "s/CHANGE_ME/$(openssl rand -hex 32)/" /opt/alandi/searxng/settings.yml
sudo chmod 600 /opt/alandi/searxng/settings.yml
sudo cp /opt/alandi/skills-github-pages/infra/search/docker-compose.yml /opt/alandi/searxng/docker-compose.yml
sudo chown -R root:root /opt/alandi/searxng
cd /opt/alandi/searxng
sudo docker compose up -d
sudo docker compose ps
curl -fsS 'http://127.0.0.1:8888/search?q=aLandi&format=json' | python3 -c 'import json,sys; assert isinstance(json.load(sys.stdin).get("results"), list); print("SearXNG JSON search OK")'
```

SearXNG опубликован только на loopback. Valkey не имеет опубликованного порта. У SearXNG должен быть исходящий доступ к поисковым engines; не подключайте к нему публичный ingress.

Если JSON smoke не проходит — не включайте поиск в Gateway, сначала исправьте SearXNG.

## 10. Настроить Gateway secrets и включить сервис

Сгенерируйте два независимых секрета на самом VPS. Первый — Gateway Bearer key; второй — Fernet key для зашифрованных AgentRun payloads:

```bash
openssl rand -hex 32
/opt/alandi/venv/bin/python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
sudoedit /etc/alandi-gateway.env
```

В `/etc/alandi-gateway.env` используйте значения ниже; подставьте созданные секреты локально, без отправки их в чат:

```dotenv
ALANDI_API_KEY=<случайный 64-символьный hex>
OLLAMA_BASE_URL=http://127.0.0.1:11434
ALANDI_ALLOWED_MODELS=qwen3.5:4b
ALANDI_CORS_ORIGINS=https://dorpnay.github.io
ALANDI_MAX_INFLIGHT_REQUESTS=1
ALANDI_MODEL_CONTEXT_LENGTH_TOKENS=4096
ALANDI_CHAT_TURNS_ENABLED=true

ALANDI_SEARXNG_ENABLED=true
ALANDI_SEARXNG_BASE_URL=http://127.0.0.1:8888
ALANDI_SEARXNG_MAX_RESULTS=5

ALANDI_AGENT_RUNS_ENABLED=true
ALANDI_AGENT_RUNS_PATH=/var/lib/alandi-gateway/agent-runs.sqlite3
ALANDI_AGENT_RUNS_ENCRYPTION_KEY=<Fernet key>
```

Остальные необязательные флаги оставьте как в `.env.example`: false/blank. В частности, не включайте RAG, Google OAuth, GitHub App, Kiwix, ASR, TTS или document conversion. Ключи внешних моделей сюда не помещайте.

Запустите Gateway и проверьте его до создания публичного Tunnel:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now ollama
sudo systemctl enable --now alandi-gateway
curl -fsS http://127.0.0.1:8000/livez
curl -fsS http://127.0.0.1:8000/readyz
```

### Проверить один реальный запрос к модели

```bash
read -rsp 'Gateway key: ' ALANDI_API_KEY; echo
curl -fsS http://127.0.0.1:8000/v1/chat/completions \
  -H "Authorization: Bearer $ALANDI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"qwen3.5:4b","messages":[{"role":"user","content":"Reply exactly: aLandi is online."}]}'
unset ALANDI_API_KEY
```

Если локальная модель не отвечает, не переходите к Cloudflare. Сначала исправьте `/readyz`, доступ Ollama и authenticated completion.

## 11. Установить Caddy и настроить внутренний front door

Установите Caddy по официальному apt repository:

```bash
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https curl gnupg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg
sudo chmod o+r /etc/apt/sources.list.d/caddy-stable.list
sudo apt update
sudo apt install -y caddy
sudo cp /opt/alandi/skills-github-pages/infra/deploy/Caddyfile.example /etc/caddy/Caddyfile
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl enable --now caddy
sudo systemctl reload caddy
```

Caddy слушает только `127.0.0.1:8080`, принимает hostname Tunnel и проксирует API на `127.0.0.1:8000`. Не открывайте порты 8000, 8080 или 11434 напрямую в firewall.

## 12. Создать Cloudflare Tunnel

1. В Cloudflare откройте **Networking → Tunnels** (или Zero Trust → Networks → Connectors → Cloudflare Tunnels).
2. Нажмите **Create a tunnel**, имя: `alandi-gateway`, connector: **cloudflared**.
3. Выберите **Linux / amd64**. Cloudflare покажет команду установки и запуска с уникальным Tunnel token.
4. Выполните эту команду только на VPS. Token — пароль Tunnel: не вставляйте его в GitHub, чат, screenshot или обычный текстовый документ.
5. Дождитесь статуса **Healthy/Connected**.
6. В Tunnel → **Public Hostnames / Published application routes** добавьте:
   - Subdomain: `api`
   - Domain: ваш подключённый домен
   - Service type: `HTTP`
   - URL: `127.0.0.1:8080`
7. Сохраните маршрут. Cloudflare создаст DNS CNAME, указывающий на Tunnel. Отдельную A-запись с VPS IP не создавайте.

Cloudflare Tunnel должен вести только на Caddy. Не направляйте его на Ollama, Gateway port 8000 или SearXNG port 8888. Cloudflare Access не включайте на API hostname в этой поставке: клиент пока не интегрирован с Access login.

## 13. Подключить опубликованный aLandi UI

Откройте https://dorpnay.github.io/skills-github-pages/.

В Settings → Server задайте:
- Gateway URL: `https://api.<ваш-домен>/v1`
- API key: значение `ALANDI_API_KEY`, созданное на сервере.
- Provider: **aLandi**
- Model: `qwen3.5:4b`

Сохраните и проверьте соединение. Gateway URL — публичная конфигурация, API key — секрет. Ключ остаётся в сессии текущей вкладки; при новой вкладке/сессии может понадобиться повторный ввод.

Для OpenRouter:
- переключите Provider на **OpenRouter**;
- вставьте OpenRouter key;
- Model: `openrouter/auto`;
- сохраните и проверьте ответ.

OpenRouter route внешний: запрос отправляется выбранной модели/маршруту OpenRouter. Не используйте его для приватного контекста/памяти, если не согласны передавать этот текст внешнему провайдеру. Внутренний chat-native AgentRun доступен только на провайдере aLandi.

## 14. Финальная проверка Stage 1

Пройдите сценарии в браузере и на мобильном устройстве:

1. aLandi provider → отправить сообщение → получить streaming ответ.
2. Stop во время генерации → partial ответ сохранён; Retry/Continue работают.
3. Создать новый чат, переключиться между чатами, перезагрузить страницу — история восстанавливается.
4. Fast и Thorough ведут себя по-разному, сохраняя настройки; Internet Off не вызывает online tool.
5. Internet On → запросить текущий факт → модель вызывает `web_search`, ответ содержит реальные HTTPS ссылки из поиска.
6. На aLandi + Thorough попросить внутреннего помощника выполнить ограниченную аналитическую подзадачу. Результат должен появиться в текущем чате. Не считать это coding agent или запуском shell-кода.
7. Переключить OpenRouter → выполнить облачный запрос через `openrouter/auto`; затем вернуться на aLandi.
8. Создать проект, прикрепить файл, открыть его, экспортировать ZIP, импортировать ZIP в чистый профиль и проверить файл. На iOS проверить ZIP/file-picker fallback.
9. Проверить диктовку, озвучку текста и Stop на реальном браузере/устройстве.

Эти проверки нельзя отмечать VERIFIED только по CI. До реального owner-host и browser smoke функции остаются owner-gated.

## 15. Что не устанавливать сейчас

Не загружайте в этот релиз 13+ GB Offline Core, дополнительные Ollama модели, whisper.cpp/Piper weights, Kiwix ZIM files или Coding Sandbox. Не создавайте R2/Workers/D1/KV, Google Drive OAuth или GitHub App. Они не блокируют Этап 1 и будут возвращены в план Этапа 2 только после его приёмки.

## Rollback

Если новая Gateway версия ломает предыдущую, сохраните состояние и выполните:

```bash
sudo python3 /opt/alandi/skills-github-pages/scripts/server_pack.py rollback --apply
sudo systemctl restart alandi-gateway
curl -fsS http://127.0.0.1:8000/livez
```

Не удаляйте предыдущий release, `/etc/alandi-gateway.env`, SearXNG settings, AgentRun key или `/var/lib/alandi-gateway` backup до проверки rollback.

## Граница готовности

Server Release Pack — это подготовленный source artifact, а не автоматически развернутый сервер. Этап 1 считается завершённым только после exact-SHA CI, работающего VPS и owner-host health check, authenticated local model call, live SearXNG search через Gateway, Tunnel API smoke и реального browser/mobile acceptance.
