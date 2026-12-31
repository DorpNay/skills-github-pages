# aLandi Stage 1 — инструкция владельцу для первого запуска

**Область:** только Landing Core. Полноценный coding agent с изолированной sandbox, Offline Core и расширенная мультиагентность относятся к Этапу 2 и не нужны для первого запуска.

**Статус на 2026-12-31:** Это инструкция для самостоятельного выполнения владельцем. Не используйте SHA, скопированный из старого текста: актуальный SHA и ссылки на пару source/runtime находятся в `NOW.md` и в последнем успешном запуске [Server Release Pack](https://github.com/DorpNay/skills-github-pages/actions/workflows/server-release-pack.yml). Скачивайте оба артефакта только из одного успешного workflow run и сверяйте `SOURCE.json.source_commit` и `SHA256SUMS`; оба пакета должны иметь один и тот же полный SHA. Runtime включает pinned Ollama 0.40.16, основной 4B checkpoint, 2B helper, hash-locked Python wheelhouse и preloaded SearXNG/Valkey OCI images. Пакет не означает, что VPS уже создан или установлен: владелец выполняет provisioning, secrets, DNS/Tunnel и live smoke самостоятельно. ChatGPT не проверяет инвентарь облачных аккаунтов и не создаёт/меняет серверные ресурсы.

**Короткий путь:** [OWNER_QUICKSTART_RU.md](OWNER_QUICKSTART_RU.md) — пять owner actions.

**Публичный frontend:** https://dorpnay.github.io/skills-github-pages/  
**Репозиторий:** https://github.com/DorpNay/skills-github-pages


## 1. Зафиксированная архитектура и выборы

Для первого запуска используется одна схема:

```text
Browser
  └─ GitHub Pages frontend
       ├─ aLandi local route → Cloudflare Tunnel → Caddy → Gateway → Ollama
       │                                               └─ huihui_ai/qwen3.5-abliterated:4B
       ├─ Internet On → Gateway → private SearXNG + Valkey → public search engines
       ├─ Provider Hub Managed → Gateway → OpenRouter / Kilo / Groq / Google AI Studio
       └─ Provider Hub BYOK → browser → Hugging Face / Anthropic (current-tab keys only)
```

- **Frontend:** текущий GitHub Pages, без миграции на Cloudflare Pages.
- **Первый Gateway host:** Google Cloud Compute Engine **e2-standard-4**, Ubuntu 24.04 LTS x86_64, 4 vCPU / 16 GB RAM, начальный диск 100 GB pd-balanced, без GPU. Это CPU-first стартовый профиль; реальную скорость модели измерить после запуска.
- **Trial window:** план владельца — примерно 30 дней начальной эксплуатации внутри Google Cloud Free Trial. Официальная программа даёт новым eligible customers $300 на 90 дней; это не бесплатный постоянный тариф и не обещание, что любой набор ресурсов уложится в кредит. Не включать Paid billing и не продолжать платное использование без отдельного решения владельца.
- **Модели:** `huihui_ai/qwen3.5-abliterated:4B` — выбранная основная модель (Q4_K_M, Apache-2.0, 3,315,333,475 bytes). `huihui_ai/qwen3.5-abliterated:2B` — компактная модель для структурированных предложений памяти; её веса также bundled и устанавливаются из того же Runtime Pack. Helper route выключен по умолчанию и включается владельцем после smoke. Это не автоматический fallback между моделями. Начать с 4096 токенов контекста, одного параллельного запроса и одной одновременно загруженной модели.
- **Ограничение модели:** upstream model card прямо предупреждает о существенно сниженном safety filtering и отсутствии стандартных гарантий безопасности. Использовать только за аутентифицированным личным Gateway, не открывать анонимный inference endpoint; результат модели остаётся на ответственности владельца.
- **Managed routes:** OpenRouter Auto — один из четырёх необязательных server-managed маршрутов через Gateway; его ключ и ключи Kilo/Groq/Google AI Studio хранятся только в `/etc/alandi-gateway.env`, никогда в публичном frontend или Git. Hugging Face и Anthropic — отдельные BYOK-маршруты с ключами только в текущей вкладке. Ни один внешний provider account не нужен для первого локального запуска.
- **Provider Hub Stage 1:** фиксированный UI-список — OpenRouter, Kilo, Groq, Google AI Studio/Gemini (managed через Gateway), Hugging Face и Anthropic (BYOK текущей вкладки), плюс Custom. Для первого smoke достаточно Ollama; OpenRouter остаётся необязательным внешним маршрутом. Остальные провайдеры могут честно оставаться не настроенными до ввода владельцем соответствующих ключей.
- **Поиск:** private SearXNG + Valkey на том же VPS; при выключенном SearXNG Gateway может использовать keyless Tavily fallback, только если Internet включён для чата. Отдельная регистрация Tavily не нужна.
- **Внешний доступ к Gateway:** Cloudflare Tunnel → Caddy на 127.0.0.1:8080. Caddy проксирует только Gateway API на 127.0.0.1:8000. Ollama остаётся только на 127.0.0.1:11434; порты 8000/8080/8888/11434 не публиковать в GCP firewall.
- **Домен:** стабильный Cloudflare Public Hostname требует домен/zone, который выбирает и контролирует владелец. Покупку домена и DNS изменения не выполнять автоматически. Quick Tunnel допустим только для временного smoke: его URL не является постоянным endpoint.
- **Внутренний chat-native agent:** bounded AgentRun на том же Gateway, один run и без shell/filesystem/network/Git tools. Это не coding sandbox.
- **Voice:** браузерная диктовка предпочитает уже установленный on-device speech pack; удалённый browser SpeechRecognition разрешается только при Internet On и сопровождается предупреждением. Если браузер не поддерживает SpeechRecognition или Internet Off блокирует удалённый ASR, Landing использует авторизованный локальный Gateway ASR только при `audio.transcription === true`; иначе честно сообщает о недоступности. Read-aloud автоматически выбирает установленный RU/EN Piper voice по языку ответа, если он включён и allowlisted; без совпадающего голоса использует browser/OS TTS. Gateway ASR/TTS остаются выключенными до отдельной установки и проверки; физические iOS/Android разрешения и качество не считаются подтверждёнными CI.
- **Файлы:** browser IndexedDB, ZIP export/import и поддерживаемый браузером directory picker. Для iOS — ZIP/file-picker fallback.


## 2. Что нужно зарегистрировать

| Сервис | Действие | Что выбрать |
|---|---|---|
| Google Cloud | Владелец активирует Free Trial, если аккаунт eligible | Начальная оценка до 30 дней; $300 / 90 дней по действующим условиям Google |
| Compute Engine | Создать VM после проверки цены/кредита | e2-standard-4, Ubuntu 24.04 LTS x86_64, 100 GB pd-balanced |
| Cloudflare | Бесплатный аккаунт/zone при наличии своего домена | Один named Tunnel и API hostname; DNS меняет только владелец |
| OpenRouter | Optional аккаунт и один API key | Server-managed key, расходный лимит $10, без auto top-up |
| Ollama | Установить на VM | Runtime Pack устанавливает pinned 4B primary и 2B helper weights; helper route остаётся выключенным до owner opt-in |
| SearXNG + Valkey | Запустить из server pack через Docker | Без аккаунта и API key |

Не создавайте Cloudflare Workers, Cloudflare Pages, D1, KV, R2, GitHub PAT/GitHub App, Google Drive OAuth, Tavily account и отдельные аккаунты Groq/Gemini/Kilo/Hugging Face/xAI. Они не нужны для первого owner smoke. Не активируйте Paid billing автоматически после Free Trial.


## 3. Создать Google Cloud trial VM

1. Откройте https://console.cloud.google.com/ и войдите в Google Account.
2. Если аккаунт подходит под условия, активируйте **Google Cloud Free Trial**. По официальной документации это $300 Welcome credit на 90 дней; во время Free Trial Google не выставляет счёт за usage. Для регистрации потребуется действительный payment method и проверка eligibility. Не переходите на Paid billing.
3. Создайте project alandi-stage1 и включите Compute Engine API. До создания VM откройте Google Cloud Pricing Calculator и проверьте оценку выбранных VM, диска и сетевого трафика. e2-standard-4 не является бесплатным e2-micro Free Tier instance; стоимость списывается из trial credit.
4. Выберите доступную зону и соответствующий ей регион после проверки цены/latency. Затем создайте отдельную VPC, чтобы не наследовать широкие ingress rules default network:
   ```bash
   gcloud services enable compute.googleapis.com iap.googleapis.com --project=<PROJECT_ID>
   gcloud compute networks create alandi-vpc --project=<PROJECT_ID> --subnet-mode=custom
   gcloud compute networks subnets create alandi-subnet --project=<PROJECT_ID> --network=alandi-vpc --region=<REGION> --range=10.20.0.0/24
   gcloud compute firewall-rules create alandi-allow-iap-ssh --project=<PROJECT_ID> --network=alandi-vpc --direction=INGRESS --priority=1000 --action=ALLOW --rules=tcp:22 --source-ranges=35.235.240.0/20 --target-tags=alandi-gateway
   gcloud compute instances create alandi-gateway --project=<PROJECT_ID> --zone=<ZONE> --machine-type=e2-standard-4 --image-family=ubuntu-2404-lts-amd64 --image-project=ubuntu-os-cloud --boot-disk-size=100GB --boot-disk-type=pd-balanced --network=alandi-vpc --subnet=alandi-subnet --tags=alandi-gateway
   ```
   VM получает ephemeral external IPv4 для исходящего доступа; единственный inbound rule — IAP TCP 22. Не добавляйте HTTP/HTTPS и не публикуйте 8000, 8080, 8888 или 11434.
5. Подключение через Google Cloud Shell/локальный gcloud:
   ```bash
   gcloud compute ssh alandi-gateway --project=<PROJECT_ID> --zone=<ZONE> --tunnel-through-iap
   ```
6. Используйте VM как 30-дневную стартовую площадку и следите за остатком $300 в Billing. Перед концом trial выгрузите backups и остановите/удалите ресурсы, если не принято отдельное решение о платном продолжении. По завершении Free Trial ресурсы останавливаются; не рассчитывайте на бессрочное хранение VM после trial.

Не добавляй домен и не меняй DNS на этом шаге. Для постоянного публичного API hostname позже понадобится owner-controlled domain/Cloudflare zone.


## 4. Подготовить Cloudflare Tunnel (после выбора домена владельцем)

1. Если у владельца уже есть домен, откройте https://dash.cloudflare.com/ и добавьте его в Cloudflare на плане **Free**.
2. До смены nameservers проверьте все существующие DNS records, особенно MX/TXT и записи работающих сайтов/почты. Не удаляйте и не заменяйте их автоматически.
3. После явного решения владельца замените nameservers у текущего registrar на значения, которые выдал Cloudflare; дождитесь статуса **Active**.
4. Корневой домен не переносить с GitHub Pages. Frontend остаётся на https://dorpnay.github.io/skills-github-pages/; API hostname будет api.<ваш-домен>.
5. Если домена пока нет, не покупайте его в рамках автоматической работы. Для временного теста возможен Cloudflare Quick Tunnel, но его URL временный и не подходит как постоянная конфигурация CORS/клиента.


## 5. Подготовить optional OpenRouter route

1. Если нужен облачный маршрут, откройте https://openrouter.ai/ и создайте аккаунт.
2. Создайте один API key с расходным лимитом **$10**, без auto top-up. Не добавляйте баланс и не активируйте платное использование без отдельного решения владельца.
3. Сохраните key в менеджере паролей. Никогда не вставляйте его в GitHub, этот чат, issue или frontend.
4. При настройке Gateway поместите key локально в /etc/alandi-gateway.env как ALANDI_PROVIDER_OPENROUTER_API_KEY. Это server-managed credential; в Settings он должен отображаться только как configured/connected state.
5. В Provider Hub выберите OpenRouter и после успешного Connect-probe используйте openrouter/auto, если модель присутствует в live catalogue.

Запросы через OpenRouter передаются выбранному upstream provider. Не используйте этот маршрут для private/project memory, если не согласны передавать этот контекст внешнему провайдеру. Внутренний AgentRun доступен только на провайдере aLandi. Лимит $10 — ограничитель, а не абсолютная гарантия остановки уже выполняющегося запроса.


## 6. Подключиться к GCP VM и установить базовые runtime

Используйте Google Cloud Shell с IAP SSH или локальный gcloud compute ssh --tunnel-through-iap. Не отправляйте root credentials, SSH private keys или Cloudflare Tunnel token в чат.

Сначала обновите Ubuntu и поставьте системные зависимости:

```bash
sudo apt update
sudo apt upgrade -y
sudo apt install -y ca-certificates curl git openssl unzip zstd python3.12 python3.12-venv
```

### Установить pinned Ollama runtime и модели из companion artifact

Оба артефакта должны иметь один и тот же полный SHA:
- `alandi-server-release-<SHA>` — Gateway/UI/source pack, включая `scripts/install_server_runtime_bundle.sh`;
- `alandi-server-runtime-<SHA>` — Ollama 0.40.16, 4B primary + 2B helper, 27 hash-locked Python wheels и preloaded SearXNG/Valkey OCI image archive.

Скачайте оба артефакта из одного успешного Server Release Pack run и распакуйте их в отдельные каталоги. Не распаковывайте runtime поверх source release. Например:

```bash
SHA="ВСТАВЬТЕ_FULL_40_CHAR_SHA"
SOURCE_DIR="/opt/alandi/releases/$SHA"
RUNTIME_DIR="/opt/alandi/server-runtime/$SHA"

sudo install -d -m 0750 "$SOURCE_DIR" "$RUNTIME_DIR"
# Распакуйте содержимое alandi-server-release-$SHA.zip в SOURCE_DIR.
# Распакуйте содержимое alandi-server-runtime-$SHA.zip в RUNTIME_DIR.
```

Сначала проверьте оба SHA-bound комплекта и только затем устанавливайте runtime:

```bash
python3 "$SOURCE_DIR/scripts/server_pack.py" verify --pack-root "$SOURCE_DIR" --expected-sha "$SHA"
(cd "$RUNTIME_DIR" && sha256sum --check SHA256SUMS)
python3 - "$SOURCE_DIR/SOURCE.json" "$RUNTIME_DIR/SOURCE.json" "$SHA" <<'PY'
import json, sys
from pathlib import Path
for label, path in (("source release", sys.argv[1]), ("runtime bundle", sys.argv[2])):
    source = json.loads(Path(path).read_text(encoding="utf-8"))
    assert source["source_commit"] == sys.argv[3], f"{label} SHA mismatch"
assert json.loads(Path(sys.argv[2]).read_text())["package_kind"] == "alandi-stage1-server-runtime-assets"
PY
sudo bash "$SOURCE_DIR/scripts/install_server_runtime_bundle.sh" \
  --runtime-dir "$RUNTIME_DIR" \
  --expected-sha "$SHA"
```

Установщик повторно проверяет все файлы runtime по SHA-256, сверяет source/runtime commit, платформу Ubuntu 24.04 x86_64, Ollama 0.40.16 и состав 4B/2B, устанавливает loopback-only systemd service и оба пакета через immutable registry manifest, затем проверяет каждый установленный blob. Он не содержит секретов, не запускает inference и не включает helper route автоматически. Требуются `python3`, `sha256sum`, `tar`, `zstd`, `systemctl`, `runuser` и `curl`; отсутствующие host prerequisites установите до запуска.

После установки проверьте версии и модели:

```bash
curl --fail --silent http://127.0.0.1:11434/api/version
sudo -u ollama ollama show huihui_ai/qwen3.5-abliterated:4B
sudo -u ollama ollama show huihui_ai/qwen3.5-abliterated:2B
sudo -u ollama ollama ps
```

Оба model packages находятся на диске, но Ollama настроен на одну одновременно загруженную модель и один параллельный запрос. Не включайте одновременную загрузку 4B и 2B. `ALANDI_HELPER_MODEL` оставьте пустым до отдельного live helper-route smoke; 2B можно выбрать вручную после проверки каталога Gateway.

### Установить Docker Engine и Compose plugin

Следуйте официальному Ubuntu repository path Docker:

```bash
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
sudo tee /etc/apt/sources.list.d/docker.sources >/dev/null <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: noble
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
2. Скачивайте только artifact alandi-server-release-<SHA> из успешного **aLandi Server Release Pack**. SHA в имени artifact, SOURCE.json и ожидаемом commit должны совпадать.
3. Скачайте ZIP на свой компьютер/Cloud Shell и передайте на VM через IAP:
   ```bash
   gcloud compute scp ./alandi-server-release-<SHA>.zip alandi-gateway:/tmp/ --project=<PROJECT_ID> --zone=<ZONE> --tunnel-through-iap
   ```
4. На VM перейдите в /tmp и выполните:

```bash
cd /tmp
sha256sum -c SHA256SUMS
ARTIFACT_ZIP="alandi-server-release-<SHA>.zip"  # впишите фактическое имя скачанного ZIP
mkdir -p ./alandi-staging
unzip -q "$ARTIFACT_ZIP" -d ./alandi-staging
cd ./alandi-staging
```

Если artifact ZIP содержит каталоги/файлы не на верхнем уровне, откройте его и перейдите в каталог с alandi-server-release.tar.gz. Затем:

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

Последний вызов install без --apply — dry-run, ничего не устанавливает и не запускает. Перед применением убедитесь, что OS — Ubuntu 24.04 x86_64 и что у вас есть доступ к резервной копии. Не выполняйте команды --apply, пока exact-SHA Quality/Chromium gate для этой поставки не завершился успешно.

## 8. Применить release и установить Python dependencies

После успешной проверки SHA, dry-run и Quality gate выполните:

```bash
sudo python3 scripts/server_pack.py install --pack-root . --expected-sha "$SOURCE_SHA" --apply
```

Установщик создаёт versioned release в `/opt/alandi/releases/<SHA>` и переключает `/opt/alandi/skills-github-pages`. Он не переписывает существующий `/etc/alandi-gateway.env` и не включает сервисы автоматически.

Подготовьте Python 3.12 и locked dependencies:

```bash
RUNTIME_DIR="/opt/alandi/server-runtime/$SOURCE_SHA"
sudo python3.12 -m venv /opt/alandi/uv-bootstrap
sudo /opt/alandi/uv-bootstrap/bin/python -m pip install --no-index --find-links "$RUNTIME_DIR/python-wheelhouse" uv==0.13.6
sudo /opt/alandi/uv-bootstrap/bin/uv pip sync \
  --python /opt/alandi/venv/bin/python \
  --offline --no-index \
  --find-links "$RUNTIME_DIR/python-wheelhouse" \
  --require-hashes "$RUNTIME_DIR/python-wheelhouse/requirements.txt"
sudo python3 /opt/alandi/current/scripts/install_ollama_registry_model.py --verify-installed-model-id qwen35_abliterated_huihui_4b --models-dir /usr/share/ollama/.ollama/models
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
RUNTIME_DIR="/opt/alandi/server-runtime/$SOURCE_SHA"
sudo docker load --input "$RUNTIME_DIR/container-images/search-stack.tar"
sudo docker image inspect searxng/searxng:alandi-pinned valkey/valkey:alandi-pinned >/dev/null
sudo python3 - "$RUNTIME_DIR/container-images/images.lock.json" <<'PY'
import json, subprocess, sys
from pathlib import Path
lock = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
for image, expected in lock.items():
    actual = json.loads(subprocess.check_output(["docker", "image", "inspect", image], text=True))[0]
    if actual.get("Id") != expected.get("image_id"):
        raise SystemExit(f"Image ID mismatch: {image}")
    if sorted(actual.get("RepoDigests") or []) != sorted(expected.get("repo_digests") or []):
        raise SystemExit(f"Registry digest mismatch: {image}")
print("PASS: preloaded SearXNG and Valkey image IDs and RepoDigests match runtime lock.")
PY
sudo docker compose up -d
sudo docker compose ps
curl -fsS 'http://127.0.0.1:8888/search?q=aLandi&format=json' | python3 -c 'import json,sys; assert isinstance(json.load(sys.stdin).get("results"), list); print("SearXNG JSON search OK")'
```

SearXNG опубликован только на loopback. Valkey не имеет опубликованного порта. У SearXNG должен быть исходящий доступ к поисковым engines; не подключайте к нему публичный ingress.

Если JSON smoke не проходит — не включайте поиск в Gateway, сначала исправьте SearXNG.


## 10. Настроить Gateway secrets и включить сервис

Сгенерируйте два независимых секрета на самой VM. Первый — Gateway Bearer key; второй — Fernet key для зашифрованных AgentRun payloads:

```bash
openssl rand -hex 32
/opt/alandi/venv/bin/python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
sudoedit /etc/alandi-gateway.env
```

В /etc/alandi-gateway.env используйте значения ниже; подставьте созданные секреты локально, без отправки их в чат:

```dotenv
ALANDI_API_KEY=<случайный 64-символьный hex>
OLLAMA_BASE_URL=http://127.0.0.1:11434
ALANDI_ALLOWED_MODELS=huihui_ai/qwen3.5-abliterated:4B
ALANDI_CORS_ORIGINS=https://dorpnay.github.io
ALANDI_MAX_INFLIGHT_REQUESTS=1
ALANDI_MODEL_CONTEXT_LENGTH_TOKENS=4096
ALANDI_CHAT_TURNS_ENABLED=true

# Optional server-managed routes; keep blank until each provider is configured and probed.
ALANDI_PROVIDER_OPENROUTER_API_KEY=<optional OpenRouter key>
ALANDI_PROVIDER_KILO_API_KEY=<optional Kilo key>
ALANDI_PROVIDER_GROQ_API_KEY=<optional Groq key>
ALANDI_PROVIDER_GEMINI_API_KEY=<optional Google AI Studio key>

ALANDI_SEARXNG_ENABLED=true
ALANDI_SEARXNG_BASE_URL=http://127.0.0.1:8888
ALANDI_SEARXNG_MAX_RESULTS=5

ALANDI_AGENT_RUNS_ENABLED=true
ALANDI_AGENT_RUNS_PATH=/var/lib/alandi-gateway/agent-runs.sqlite3
ALANDI_AGENT_RUNS_ENCRYPTION_KEY=<Fernet key>
```

Остальные необязательные флаги оставьте как в .env.example: false/blank. В частности, не включайте RAG, Google OAuth, GitHub App, Kiwix, ASR, TTS или document conversion. Provider keys не копируйте в Git, browser storage или exports. Установите права:

```bash
sudo chown root:root /etc/alandi-gateway.env
sudo chmod 600 /etc/alandi-gateway.env
```

Запустите Gateway и проверьте его до создания публичного Tunnel:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now ollama
sudo systemctl enable --now alandi-gateway
curl -fsS http://127.0.0.1:8000/livez
curl -fsS http://127.0.0.1:8000/readyz
```

### Проверить один реальный запрос к выбранной модели

```bash
read -rsp 'Gateway key: ' ALANDI_API_KEY; echo
curl -fsS http://127.0.0.1:8000/v1/chat/completions \\
  -H "Authorization: Bearer $ALANDI_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"model":"huihui_ai/qwen3.5-abliterated:4B","messages":[{"role":"user","content":"Reply exactly: aLandi is online."}]}'
unset ALANDI_API_KEY
```

Если локальная модель не отвечает, не переходите к Cloudflare. Сначала исправьте /readyz, доступ Ollama и authenticated completion. Это первый реальный inference gate на выбранной модели, не заменяемый CI-smoke другой моделью.

### Дополнительно проверить 2B Memory Helper и качество Direct Chat

2B включён в runtime artifact, но по умолчанию helper route выключен: это отдельный read-only помощник предложений памяти, а не вторая одновременно загруженная чат-модель. После успешного основного 4B inference gate можно проверить его на самом VPS:

1. Откройте `/etc/alandi-gateway.env` и добавьте `ALANDI_HELPER_MODEL=huihui_ai/qwen3.5-abliterated:2B`.
2. Перезапустите Gateway: `sudo systemctl restart alandi-gateway`.
3. Выполните локальный quality gate:

```bash
sudo bash -c 'set -a; . /etc/alandi-gateway.env; set +a; /opt/alandi/venv/bin/python /opt/alandi/skills-github-pages/gateway/evals/local_chat_quality.py --base-url http://127.0.0.1:8000'
```

Скрипт загружает точный bilingual Core System Prompt из frontend и проверяет 4B Fast, русский ответ, фактическую сдержанность, recall между сообщениями, Thorough через реальный bounded `calculate`, исправление ложной предпосылки и model-generated `delegate_agent_task`. Затем он передаёт task из фактического tool call в настоящий Gateway AgentRun worker, ждёт terminal success и проверяет persisted output/event journal. Отдельный durable Direct Chat smoke создаёт реальный turn, принимает SSE до [DONE], проверяет status, event journal и idempotent replay. В конце выполняется 2B helper/secret filtering. Скрипт выводит только ID сценариев, задержки, размеры результатов и детерминированные calculator outputs; сырые ответы модели и ключи не выводятся. Worker запускает только bounded local model inference без tools/shell/filesystem/network; helper возвращает предложения и не изменяет память. При PASS можно оставить 2B helper включённым; при ошибке удалите ALANDI_HELPER_MODEL и перезапустите Gateway — основной 4B Direct Chat продолжит работать.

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
- Gateway URL: https://api.<ваш-домен>/v1
- API key: значение ALANDI_API_KEY, созданное на сервере.
- Provider: **aLandi**
- Model: huihui_ai/qwen3.5-abliterated:4B

Сохраните и проверьте соединение. Gateway URL — публичная конфигурация, API key — секрет. Ключ остаётся в сессии текущей вкладки; при новой вкладке/сессии может понадобиться повторный ввод.

Для дополнительных моделей Provider Hub показывает фиксированный roster: четыре Managed маршрута (OpenRouter, Kilo, Groq, Google AI Studio), два BYOK (Hugging Face, Anthropic) и Custom OpenAI-compatible endpoint.

- Managed ключи хранятся только на Gateway в `/etc/alandi-gateway.env`: `ALANDI_PROVIDER_OPENROUTER_API_KEY`, `ALANDI_PROVIDER_KILO_API_KEY`, `ALANDI_PROVIDER_GROQ_API_KEY`, `ALANDI_PROVIDER_GEMINI_API_KEY`. Оставьте неиспользуемые ключи пустыми; наличие ключа не равно успешному probe.
- Для Managed route выберите карточку в Settings → Provider Hub, нажмите **Connect** и дождитесь успешного probe/live catalog. Для Kilo публичный каталог доступен без ключа, inference требует серверный ключ.
- BYOK Hugging Face и Anthropic используют собственные ключи в текущей вкладке браузера; они отправляются напрямую выбранному провайдеру и не помещаются в Gateway `.env`. Не используйте такие ключи с ограничениями, запрещающими browser-origin.
- Custom endpoint может не поддерживать tools; не предполагайте наличие tool calling без проверки. Инструмент `calculate` показывается только на известных tool-capable маршрутах.
- Для первого запуска достаточно локального aServi + 4B; внешние ключи необязательны.

Не вводите managed OpenRouter key в браузер. OpenRouter route внешний: запрос передаётся выбранному upstream provider. Для приватного контекста/памяти оставайтесь на aLandi, если не согласны передавать данные внешнему провайдеру. Внутренний chat-native AgentRun работает только на провайдере aLandi.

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

Server Release поставляется парой артефактов одного SHA: source pack (около 2.57 MB: Gateway, UI, contracts, SQLite-backed code, tool adapters, manifests, Compose/Caddy configs, install/verify scripts) и companion runtime artifact (около 7.17 GB: pinned Ollama 0.40.16, точные 4B primary + 2B helper registry packages, 27 hash-locked Python 3.12 binary wheels с requirements export, preloaded SearXNG/Valkey OCI archive и image lock). `SOURCE.json` и `SHA256SUMS` связывают содержимое с commit SHA и проверяют каждый файл. Установщик связывает оба артефакта по SHA, устанавливает Ollama и модели, а runbook выполняет Python dependency sync через локальный wheelhouse с `--offline --no-index --find-links --require-hashes` и загружает OCI archive через `docker load`; сетевой package/container pull на этапе этих двух операций не нужен. Host prerequisites остаются явными: Ubuntu 24.04 x86_64, Python 3.12 interpreter, Docker Engine/Compose, Caddy и `cloudflared`; они устанавливаются владельцем из официальных репозиториев ОС/вендоров и не включают owner secrets. Tunnel token, домен/DNS, Gateway secrets и live databases создаются только владельцем на VPS. ASR/TTS/OCR, embedding, большие knowledge archives и Offline Core runtime assets не являются обязательными компонентами online Stage 1 и остаются отдельными optional/Stage 2 packages. Offline Core support-assets artifacts — подготовленные staging-пакеты, не готовая автономная Offline Core редакция. Этап 1 считается завершённым только после exact-SHA CI, работающего VPS и owner-host health check, authenticated local model call, live SearXNG search через Gateway, Tunnel API smoke и реального browser/mobile acceptance.
