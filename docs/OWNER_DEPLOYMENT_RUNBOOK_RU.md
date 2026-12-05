# aLandi — инструкция владельцу: подготовка, установка, запуск и перенос

**Статус:** OWNER RUNBOOK · 2026-12-05  
**Код и release source of truth:** `DorpNay/skills-github-pages`

Инструкция предназначена для действий владельца после подготовки репозитория. Сервер не проверен на реальном железе: ОС, архитектура, CPU/RAM/VRAM, диск, модель и сеть нужно подтвердить на целевой машине. Эта инструкция не означает, что все P0–P8 уже приняты.

Текущий браузерный Python runner работает в отдельном Web Worker. Server Release Pack включает его скрипт, но пока не включает Pyodide core/WASM runtime: при доступной сети используется закреплённый CDN fallback, без сети функция честно сообщает о недоступности локальной среды. Не считать браузерный Python готовым к offline-first сценарию до появления проверенного runtime-пакета. Это отдельная подсистема от CPython/uv runtime Gateway.

## 0. Три разных поставки

1. **Server Release Pack** — только версия приложения: статический UI, Gateway, systemd unit, пример Caddy, восемь Coder Skills, текстовые manifests, `pyproject.toml`, `uv.lock` и установочные скрипты. В нём **намеренно нет ни одной модели/весов**, Ollama runtime, Python interpreter/cache, секретов, SQLite и пользовательских данных. Файлы в `models/` внутри этого архива — только manifests/README/runtime instructions, не веса.
2. **Offline support-assets** — три отдельных временных Actions-архива с уже приобретёнными вспомогательными моделями, runtime/speech payload и Python cache. Именно здесь находятся малые модели и дополнительные веса. Это staging-набор, не Offline Core и не полный installer.
3. **Offline Core mini-edition** — отдельный компактный продукт. Manifest/validator существуют, но единый installable archive, полная dependency closure, network-denied acceptance и reversible installer пока не готовы.

Крупнейшую основную модель владелец скачивает/переносит самостоятельно.

## 1. Выбрать схему публикации

**A. GitHub Pages — публичный статический UI; сервер — только API.** Frontend остаётся на `https://dorpnay.github.io/skills-github-pages/`; отдельный HTTPS hostname/Tunnel направляется на локальный Caddy/Gateway. `ALANDI_CORS_ORIGINS` содержит точный origin Pages/custom domain.

**B. Полный self-hosted UI + API.** Caddy раздаёт `/opt/alandi/skills-github-pages/web` и проксирует API на Gateway loopback. Cloudflare Tunnel (если выбран) направляется только на `http://127.0.0.1:8080`.

В обоих вариантах Gateway слушает только `127.0.0.1:8000`, Ollama — только `127.0.0.1:11434`. Не открывать эти порты наружу; не направлять Tunnel прямо на Ollama.

## 2. Подготовить поставку на своём компьютере

Нужны Git, GitHub CLI (`gh`) и доступ к репозиторию.

```bash
gh auth login
gh auth status
git clone https://github.com/DorpNay/skills-github-pages.git
cd skills-github-pages
git fetch origin main
SERVER_SHA="$(gh api "repos/DorpNay/skills-github-pages/actions/workflows/server-release-pack.yml/runs?branch=main&status=completed&per_page=50" --jq '[.workflow_runs[] | select(.conclusion == "success" and .head_branch == "main")][0].head_sha // empty')"
SUPPORT_SHA="$(gh api "repos/DorpNay/skills-github-pages/actions/workflows/offline-core-pack.yml/runs?branch=main&status=completed&per_page=50" --jq '[.workflow_runs[] | select(.conclusion == "success" and .head_branch == "main")][0].head_sha // empty')"
test -n "$SERVER_SHA" && test "$SERVER_SHA" = "$SUPPORT_SHA"
git checkout --detach "$SERVER_SHA"
SHA="$(git rev-parse HEAD)"
printf '%s\n' "$SHA"
```

### Рекомендуемый способ: единый согласованный transfer set

После того как Server Release Pack и Offline support-assets успешно собраны на одном и том же SHA main, из корня клона запусти:

```bash
python3 scripts/download_server_transfer_set.py --destination ../alandi-server-transfer-set
```

Скрипт:
- находит последние успешные main-run обоих workflow;
- требует **точного совпадения source SHA** — не смешивает код одного коммита с моделями/manifest другого;
- скачивает Server Release Pack и три support-assets архива;
- проверяет внешний SHA256SUMS, внутренние SHA256SUMS и сам server TAR через server_pack.py verify;
- сверяет SOURCE.json, создаёт TRANSFER_SET.json, TRANSFER_README_RU.md и общий SHA256SUMS;
- сохраняет результат вне Git checkout и отказывается перезаписывать существующий каталог.

Если скрипт сообщает о разных SHA или незавершённой сборке — дождись успешных результатов обоих workflow на одном main SHA, повтори получение SHA и переключись на него в detached HEAD. Скрипт дополнительно требует, чтобы этот commit оставался достижимым из origin/main и working tree был чистым. Не обходи это ограничение вручную. Набор содержит три support-assets архива и source release, но **не содержит** основную модель, секреты, пользовательские данные или evaluation comparator.

Найти успешную сборку для **точного SHA**:

```bash
gh run list --workflow server-release-pack.yml --branch main --commit "$SHA" --limit 10
```

Нужен run с `conclusion=success` и `headSha` равным `$SHA`. Если run не появился, владелец может вручную запустить workflow:

```bash
gh workflow run server-release-pack.yml --ref main
gh run list --workflow server-release-pack.yml --branch main --commit "$SHA" --limit 10
```

Скачать артефакт `alandi-server-release-$SHA` из успешного run:

```bash
mkdir -p "dist/server-release-$SHA"
gh run download RUN_ID --name "alandi-server-release-$SHA" --dir "dist/server-release-$SHA"
cd "dist/server-release-$SHA"
sha256sum -c SHA256SUMS
tar -tzf alandi-server-release.tar.gz | head -40
```

Не выбирать артефакт только по номеру run: сверять `headSha`. Не использовать архив для старого SHA, если позже менялись код, manifests или установочные скрипты. Внутри должны быть `SOURCE.json`, `PACK_README_RU.md`, `SHA256SUMS` и `alandi-server-release.tar.gz`; `source_commit` и `built_site_revision` должны совпадать с `$SHA`.

**Контрольный пример фактически скачанного пакета:** run [47523601433](https://github.com/DorpNay/skills-github-pages/actions/runs/47523601433), source SHA `15bceda98838bde0636d51a3152ce368ca490bc3`, artifact ID `15934386081`, ZIP 662 124 B, GitHub API digest `8bd69e11a801882a6c35713b77abc437c569180938bb1df706822094344cc33c`, expires 2027-03-05 13:10:58 UTC. В этой сессии ZIP скачан; локальный SHA-256 совпал с API digest; ZIP integrity, внешний `SHA256SUMS` и `server_pack.py verify --expected-sha` прошли. TAR содержит Gateway, static web, contracts/OpenAPI, manifests, install scripts, восемь Skills и новый `download_server_transfer_set.py`. В `models/` находятся manifests/locks, но не model weights; Ollama runtime и Python interpreter/cache также не входят. Это ожидаемое поведение Server Release Pack, не потеря моделей. Для полного переноса используй согласованный transfer set, который дополнительно содержит три support-assets архива.

## 3. Скачать вспомогательные support-assets

Из корня клона репозитория (не из `dist`):

```bash
bash scripts/download_offline_core_pack.sh ./dist/offline-core-support-assets
```

Это отдельный fallback, если нужно скачать только support-assets. Для полного переноса предпочитай согласованный набор из предыдущего раздела: он связывает оба workflow с одним SHA и добавляет проверку server release archive. Последний успешный CI-прогон с проверенным VAD wheelhouse: run [47523461297](https://github.com/DorpNay/skills-github-pages/actions/runs/47523461297), source SHA `518e931f81ed57ed62e7bcbff7b1d7aef8c0cad4`. Он завершился SUCCESS; runtime/speech job выполнил офлайн-установку пяти wheel-файлов и создал Silero ONNX session с CPUExecutionProvider.

| Артефакт | GitHub Artifact ID | Размер ZIP | SHA-256 digest | Истекает |
|---|---:|---:|---|---|
| `00-bootstrap` | `15934360892` | 124 889 B | `32de35437a2e20f6cd21a9b855cfb4f0129694c4ec7003c58da7aeaa60b3a5c0` | 2027-03-05 13:09:30 UTC |
| `01-runtime-and-speech` | `15934945325` | 8 637 191 481 B | `04125f455ce7fd2473eec5c3328a8677d8decfc62146959ed241d45749d87621` | 2027-03-05 13:09:30 UTC |
| `02-helpers-and-server-runtime` | `15934121803` | 5 157 355 824 B | `14ac3a657b755af956490d42dd076d8942495ae4f5f9e3529bd5ae01c4dff652` | 2027-03-05 13:09:30 UTC |

Суммарно ZIP — 13 794 672 194 B (≈13,79 GB / 12,85 GiB). Это успешный CI staging artifact, а не подтверждение установки на VPS. GitHub Actions artifact API digest — внешний digest ZIP; внутри каждого распакованного каталога downloader проверяет собственный `SHA256SUMS`. После SCP повтори checksum-проверку на сервере. GitHub Actions — временная доставка, не backup.

**Важно:** этот run доказывает сборку/офлайн-установку VAD CPU wheelhouse на Ubuntu 24.04 x86_64 / CPython 3.12, но не закрывает Whisper CLI/FFmpeg, Tesseract engine/Leptonica, target-host fit или полноценный Offline Core. Для финального переноса используй `download_server_transfer_set.py`: он дождётся успешных server/support workflow на одном SHA и запишет актуальные artifact IDs/digests в `TRANSFER_SET.json`.

Архив `02-helpers-and-server-runtime` уже содержит Python offline caches для CPython 3.12/3.13/3.14 под Ubuntu 24.04 x86_64. Для Gateway на целевом сервере выбери CPython 3.12 и используй cache из `02/python-runtime/`. Если нужен только Python cache без остальных 5+ GB helper assets, его можно отдельно скачать по разделу **Offline Python gateway dependency cache** в `models/runtime-install.md` из `python-runtime-cache.yml`; в обоих случаях сверяй `SHA256SUMS` и не смешивай кэши разных Python minor/OS/архитектур.

**Что именно находится в support-assets (и где):**
- `01-runtime-and-speech`: Ollama Linux AMD64 runtime; Whisper large-v3-turbo Q5_0; Qwen3-ASR 0.6B; Qwen3-Reranker 0.6B; Qwen3.5 vision projector; Silero VAD + CPU ONNX Runtime 1.32.0 CPython 3.12 wheelhouse (с офлайн install smoke); Piper 1.8.0 + RU/EN voices и соответствующие notices/source; Tesseract RU/EN/TH data; Qwen3-TTS 0.6B — только кандидат оценки клонирования голоса.
- `02-helpers-and-server-runtime`: Qwen3.5-2B Q4_K_M helper; Qwen3 Embedding 0.6B Q8_0; GLM-OCR Q8_0; Python offline caches CPython 3.12/3.13/3.14 для Ubuntu 24.04 x86_64; OpenShell v0.1.11 и Bonsai PTQ1_0 — только кандидаты.
- **Не входят:** owner-supplied основной Qwen3.5-4B checkpoint и Qwen3.5-4B base comparator (~3.3 GB). Thai F5-TTS также не скачивается из-за неразрешённой non-commercial лицензии upstream base. Полный HF embedding checkpoint заменён выбранным Ollama Q8_0 вариантом.

**Важно: staged asset ≠ готовый runtime.** Текущие статусы из `models/runtime-stack.lock.json`:
- Ollama 0.40.16 Linux AMD64 archive скачан, но не установлен.
- Whisper large-v3-turbo Q5_0 weights скачаны; whisper.cpp 1.9.5 source pinned, но `whisper-cli` ещё не собран и не установлен.
- Tesseract ENG/RUS/THA traineddata SHA-256 проверены; runtime lock и mini manifest pin signed Tesseract 5.5.5 commit `4292f6890aa86ef64eba32090358f40f69dd6d28` (tag signature valid), но engine binary и Leptonica/shared-library closure отсутствуют. OCR пока не является автономной offline-функцией.
- ONNX Runtime 1.32.0 wheelhouse предназначен только для Silero VAD CPU; support-pack CI должен доказать офлайн установку и создание ONNX session, но не target-host activation;
- Qwen3-ASR, VAD, reranker, vision projector и Qwen3-TTS assets не означают готовые интегрированные workers; Qwen3-TTS остаётся candidate, Piper 1.8.0 + RU/EN voices optional/disabled, Thai voice не утверждён.
- OpenShell v0.1.11 и Bonsai PTQ1_0 — downloaded candidates, не принятый sandbox/runtime.

Freshness review 2026-12-05: upstream уже выпустил Ollama 0.40.21, whisper.cpp 1.9.6, Tesseract 5.5.5 и OHF-Voice Piper 1.9.0. Мы сохраняем текущие pins до target-host smoke и качества; **Tesseract 5.5.5 обязателен к рассмотрению до включения OCR**, поскольку релиз исправляет девять security advisories и ряд crash/loop/timeout проблем на crafted inputs. См. источники и вердикты в `INTEL.md`.

**Полный внешний model-cache и evaluation comparator:** acquisition run [47521475596](https://github.com/DorpNay/skills-github-pages/actions/runs/47521475596) завершился успешно: artifact `alandi-external-model-cache-47521475596`, ID `15933392213`, `8,568,886,108 B`, API ZIP digest `e9db467be7f1bac5f6d5d2c5b7c7a729838622be37a055764d0fe5136c8e0b9e`, expiry **2027-01-04 12:48:35 UTC**. Workflow скачал и сверил все включённые non-Ollama model/runtime artifacts с pinned manifest; архив содержит и официальный `qwen3.5:4b` base reference comparator, и helper assets. Он отдельный от 13.75-GB support-assets pack: последний исключает comparator из deployable helper bundle. Comparator нужен только для последовательного сравнения с owner-supplied checkpoint, не для обычного запуска; не загружай его одновременно с основной моделью на reference 8-GB host.

Если нужно сохранить полный проверенный cache, скачай ZIP и проверь внешний digest:
```bash
gh auth status
gh api repos/DorpNay/skills-github-pages/actions/artifacts/15933392213/zip > ./dist/alandi-external-model-cache-47521475596.zip
echo 'e9db467be7f1bac5f6d5d2c5b7c7a729838622be37a055764d0fe5136c8e0b9e  ./dist/alandi-external-model-cache-47521475596.zip' | sha256sum -c -
```
Старый отдельный comparator artifact #14705752335 (run #44900155025, expires 2026-12-21) теперь является резервной копией; новый full cache продлевает срок хранения и содержит все enabled non-Ollama assets. Не распаковывай/не устанавливай comparator до проверки целевого хоста; если сравнение не нужно, пропусти его.

Это не означает, что все перечисленные модели активированы или нужны в обычном чате. Reranker, ASR/TTS, vision projector и OCR подключаются только для соответствующих сценариев после проверки лицензии, digest, качества и аппаратных ресурсов. Не загружай все модели одновременно в RAM/VRAM.

## 4. Проверить целевой сервер

На сервере выполнить диагностические команды:

```bash
date -Is
. /etc/os-release && printf '%s %s\n' "$PRETTY_NAME" "$VERSION_ID"
uname -m
nproc
free -h
df -h
python3.12 --version
systemctl is-active ollama || true
systemctl is-active alandi-gateway || true
```

Target profile lock: Linux x86_64; reference profile 8 GB RAM; рекомендовано 30 GB свободного диска. Это не подтверждённая конфигурация твоего VPS. Сверить реальные CPU/GPU/RAM/VRAM, свободное место и требования конкретной модели. Если платформа не Ubuntu 24.04 x86_64, не применять готовый Python cache/Ollama archive/voice wheels без проверки совместимости.

## 5. Перенести и проверить пакет на сервере

На **своём компьютере**, из корня репозитория, укажи SSH alias или `user@host` и точный SHA из шага 2. Передача идёт по SSH; команда ничего не устанавливает и не запускает на сервере:

```bash
HOST="your-ssh-alias"
SHA="$(git rev-parse origin/main)"
ssh "$HOST" 'mkdir -p "$HOME/alandi-install" && chmod 700 "$HOME/alandi-install"'
scp -r "dist/server-release-$SHA" "$HOST:~/alandi-install/"
```

Если серверу понадобятся вспомогательные assets, передай их отдельно (около 14,2 GB; делай это только при реальной необходимости):

```bash
scp -r dist/offline-core-support-assets "$HOST:~/alandi-install/"
```

Если архив был собран раньше, используй исходный SHA из `SOURCE.json`; не вычисляй новый SHA по текущему `main` и не переименовывай старый каталог под новый SHA.

После передачи support-assets на сервер проверь каждый пакет повторно (это проверка содержимого после SCP, не установка):

```bash
SUPPORT="$HOME/alandi-install/offline-core-support-assets"
for pack in "$SUPPORT"/alandi-offline-core-*; do
  [[ -f "$pack/SHA256SUMS" ]] || { echo "Missing SHA256SUMS: $pack" >&2; exit 1; }
  (cd "$pack" && sha256sum -c SHA256SUMS)
done
```

Структура: `alandi-offline-core-00-bootstrap-v1/` содержит manifest/lock/runbook; `alandi-offline-core-01-runtime-and-speech-v1/payload/` — скачанные runtime/model assets ASR/TTS/OCR/VAD и голоса; `alandi-offline-core-02-helpers-and-server-runtime-v1/` — `ollama/`, `python-runtime/`, `openshell-candidate/`, `bonsai-candidate/`. Используй точные пути из manifest и локальные SHA256SUMS. Не распаковывай всё в Git checkout и не смешивай payload с каталогом релиза. Пакеты — staging: после host preflight выбирай и устанавливай только необходимые компоненты по `models/runtime-install.md`.


На **сервере**, под обычным SSH-пользователем:

```bash
SHA="EXPECTED_40_CHAR_SHA"
cd "$HOME/alandi-install/server-release-$SHA"
sha256sum -c SHA256SUMS
mkdir -p unpacked
tar -xzf alandi-server-release.tar.gz -C unpacked
cd unpacked/alandi-server-release
python3 scripts/server_pack.py verify --pack-root . --expected-sha "$SHA"
python3 scripts/check_deploy_preflight.py
python3 scripts/server_pack.py install --pack-root . --expected-sha "$SHA"
```

Последняя команда — **dry-run**: ничего не создаёт и не меняет. `check_deploy_preflight.py` проверяет только шаблоны `.env.example` и systemd unit в пакете; он не проверяет live VPS, firewall, DNS, установленный Ollama, model weights или реальные секреты.

Если dry-run показывает неожиданные пути, существующий layout, несимвольную директорию `/opt/alandi/skills-github-pages` или конфликт unit — остановись и сохрани вывод. Не удаляй существующую установку ради повторной попытки.

## 6. Backup при upgrade

Если Gateway уже работает, перед backup остановить его, чтобы согласованно сохранить SQLite/WAL:

```bash
if systemctl is-active --quiet alandi-gateway; then
  sudo systemctl stop alandi-gateway
fi
sudo install -d -m 700 /root/alandi-backups
```

Сохранить, если существуют: `/etc/alandi-gateway.env`, `/etc/systemd/system/alandi-gateway.service`, `/etc/caddy/Caddyfile`, `/var/lib/alandi-gateway/` и `/opt/alandi/`. Пример архивации существующей конфигурации и состояния (скрипт добавляет только реально существующие пути):

```bash
BACKUP_DIR="/root/alandi-backups/$(date -u +%Y%m%dT%H%M%SZ)"
sudo install -d -m 700 "$BACKUP_DIR"
sudo bash -s -- "$BACKUP_DIR" <<'SH'
set -euo pipefail
backup_dir="$1"
paths=()
for path in \
  etc/alandi-gateway.env \
  etc/systemd/system/alandi-gateway.service \
  etc/caddy/Caddyfile \
  var/lib/alandi-gateway \
  opt/alandi; do
  [[ -e "/$path" ]] && paths+=("$path")
done
((${#paths[@]} > 0))
tar --numeric-owner --acls --xattrs -czpf "$backup_dir/config-state.tar.gz" -C / "${paths[@]}"
SH
sudo chmod 600 "$BACKUP_DIR/config-state.tar.gz"
```

Найди фактический каталог Ollama model store через `systemctl cat ollama` и значение `OLLAMA_MODELS`. Веса большой модели обычно занимают гигабайты: не включай их случайно в небольшой backup конфигурации. Для переезда скопируй model store отдельным защищённым переносом и после restore сравни digest с `models/runtime-stack.lock.json`/`models/artifacts.manifest.json`. Не теряй SQLite/WAL/SHM и encryption keys. Backup хранить вне обновляемого release, не коммитить и не загружать в сторонние сервисы.

## 7. Применить Server Release Pack

Только после expected-SHA verification, preflight, dry-run и backup:

```bash
sudo python3 scripts/server_pack.py install --pack-root . --expected-sha EXPECTED_40_CHAR_SHA --apply
```

Установщик копирует release в `/opt/alandi/releases/<SHA>`, атомарно переключает `/opt/alandi/skills-github-pages`, сохраняет previous release (если был symlink), создаёт `alandi` system user/group и `/var/lib/alandi-gateway`, создаёт env-файл только при отсутствии, устанавливает systemd unit только при отсутствии и делает `systemctl daemon-reload`. Несовпадающий существующий unit не затирается — новый сохраняется как `.alandi-new`.

Установщик **не** включает и не запускает сервисы, не скачивает модель и не изменяет DNS/Tunnel/Caddy/Firewall. Если unit уже был, сравнить старый и `.alandi-new`, не заменять автоматически.

## 8. Python runtime

**Это серверный runtime Gateway, не Python внутри браузера.** Требуются CPython 3.12+ и `uv==0.13.6`. На matching Ubuntu 24.04 x86_64 используй cache из раздела runtime-install.md. После скачивания/передачи соответствующего `uv-bootstrap/` и `uv-cache.tar.gz`:

```bash
sudo python3.12 -m venv /opt/alandi/uv-bootstrap
sudo /opt/alandi/uv-bootstrap/bin/python -m pip install --no-index --find-links "$PYTHON_CACHE/uv-bootstrap" uv==0.13.6
sudo mkdir -p /opt/alandi
sudo tar -xzf "$PYTHON_CACHE/uv-cache.tar.gz" -C /opt/alandi
sudo env UV_CACHE_DIR=/opt/alandi/alandi-uv-cache UV_PROJECT_ENVIRONMENT=/opt/alandi/venv \
  /opt/alandi/uv-bootstrap/bin/uv sync --project /opt/alandi/skills-github-pages --locked --no-dev --no-install-project --offline
sudo /opt/alandi/venv/bin/python -m pip check
```

Если cache не соответствует platform/ABI/lock или не содержит зависимость, offline sync обязан упасть. Исправить cache на workstation; не подменять версии молча.

Браузерный Python — отдельный Pyodide 0.29.5 в Worker. В текущем Server Release Pack лежит `web/assets/js/python-worker.mjs`, но нет `web/assets/vendor/pyodide/0.29.5/` с WASM и stdlib. Поэтому Gateway Python после установки может работать локально из uv cache, а браузерный Python без сети пока недоступен. Точный pin и SHA upstream core описаны в `models/browser-python-runtime.lock.json`; не скачивай произвольную версию и не объявляй браузерный код sandbox. Локальный Pyodide core нельзя добавлять в релиз до закрытия лицензий/NOTICE и real-browser offline acceptance.

## 9. Ollama и основная модель

Ollama и главные model weights не входят в Server Release Pack. Сверить `models/runtime-stack.lock.json`, `models/artifacts.manifest.json` и `models/runtime-install.md`; проверить pinned version, archive digest, размер, модельный tag, template и лицензию. Установить runtime только для фактической ОС/архитектуры и bind на loopback.

### 9.1. Скачать основную модель отдельно

Канонический owner-supplied checkpoint в manifest:

- Hugging Face repo: `HauhauCS/Qwen3.5-4B-Uncensored-HauhauCS-Aggressive`
- Revision: `c09cdbcdb1fefad6d335809d445621b5f5ba0c6e`
- File: `Qwen3.5-4B-Uncensored-HauhauCS-Aggressive-Q4_K_M.gguf`
- Expected size: `2 707 513 696` bytes
- SHA-256: `79e28ecacf84e75b6056cf4059636d435aa9eb67795780f7b7dbc7d32a962741`

Сначала установи Hugging Face CLI в отдельное временное окружение, не меняя lock Gateway:

```bash
sudo install -d -o alandi -g alandi -m 0750 /var/lib/alandi/models/primary
sudo -u alandi python3.12 -m venv /var/lib/alandi/hf-download-venv
sudo -u alandi /var/lib/alandi/hf-download-venv/bin/pip install "huggingface_hub>=0.34,<2"
```

Из корня клона репозитория скачай checkpoint в отдельный каталог вне Git checkout:

```bash
sudo -u alandi env PATH="/var/lib/alandi/hf-download-venv/bin:$PATH" bash scripts/download_primary_model.sh /var/lib/alandi/models/primary
```

Скрипт фиксирует repo/revision/file/size/SHA из manifest, не перезаписывает существующий несовпадающий файл, отказывается складывать веса внутрь Git checkout и формирует локальный `SHA256SUMS`. Повторный запуск на уже проверенном файле безопасен. При несовпадении размера или SHA не импортируй модель в Ollama — сохрани диагностику и повтори загрузку после выяснения причины.

Это community fine-tune, а не официальный checkpoint Qwen. До регистрации тега прочитай upstream model card и проверь chat template/stop tokens относительно официального Qwen3.5 шаблона. Не создавай Modelfile с догадками и не запускай модель до этого review.

После успешной загрузки и проверки checkpoint проверь Ollama и фактический tag:

```bash
ollama --version
ollama list
ollama show EXACT_MODEL_TAG
curl -fsS http://127.0.0.1:11434/api/tags
```

Не считать `qwen3.5:4b` или helper tag из `.env.example` подтверждением того, что модель уже установлена. Не загружать несколько больших моделей одновременно на reference 8-GB профиль.

## 10. Gateway secrets и safe configuration

Открыть env-файл через защищённый редактор:

```bash
sudoedit /etc/alandi-gateway.env
openssl rand -hex 32
```

Задать новый `ALANDI_API_KEY` (64 hex chars), `OLLAMA_BASE_URL=http://127.0.0.1:11434`, `ALANDI_ALLOWED_MODELS` с точным установленным main tag, точный `ALANDI_CORS_ORIGINS` (только HTTPS origin Pages или собственного домена, не `*`), `ALANDI_MAX_INFLIGHT_REQUESTS=1`, `ALANDI_CHAT_TURNS_ENABLED=true` и `ALANDI_MODEL_CONTEXT_LENGTH_TOKENS`, совпадающий с Ollama context length. Helper оставлять пустым, пока он не установлен.

Оставить experimental flags false/blank до acceptance: AgentRun, RAG, fast routing, memory sync, SearXNG, extraction/conversion, ASR, TTS, OAuth и GitHub App. Artifact availability не является разрешением на activation. После сохранения:

```bash
sudo chown root:root /etc/alandi-gateway.env
sudo chmod 600 /etc/alandi-gateway.env
```

Не копировать env содержимое в GitHub, чат, CI logs или screenshots.

## 11. Локальный запуск и smoke

Если Ollama новая установка:

```bash
sudo systemctl enable --now ollama
sudo systemctl status ollama --no-pager
```

После runtime и env:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now alandi-gateway
sudo systemctl status alandi-gateway --no-pager
curl -fsS http://127.0.0.1:8000/livez
curl -fsS http://127.0.0.1:8000/readyz
```

Проверь, что API без ключа отказывает (ожидается HTTP 401), а затем что авторизованный запрос к models endpoint работает. Ключ вводится интерактивно и передаётся curl через временный Bash process substitution, не записываясь в history и не вставляя его в URL:

```bash
NO_KEY_STATUS="$(curl -sS -o /dev/null -w '%{http_code}' http://127.0.0.1:8000/v1/models)"
test "$NO_KEY_STATUS" = "401"
read -rsp 'Gateway API key: ' ALANDI_API_KEY; printf '\n'
curl --config <(printf 'header = "Authorization: Bearer %s"\n' "$ALANDI_API_KEY") \
  -fsS http://127.0.0.1:8000/v1/models
```

Затем введи точный уже установленный model tag (это не секрет) и сделай один короткий completion без личных данных:

```bash
read -rp 'Exact installed Ollama model tag: ' ALANDI_MODEL
export ALANDI_MODEL
PAYLOAD="$(python3 -c 'import json,os; print(json.dumps({"model":os.environ["ALANDI_MODEL"],"messages":[{"role":"user","content":"Reply with exactly OK."}],"stream":False}))')"
curl --config <(printf 'header = "Authorization: Bearer %s"\n' "$ALANDI_API_KEY") \
  -fsS http://127.0.0.1:8000/v1/chat/completions \
  -H 'Content-Type: application/json' --data-binary "$PAYLOAD"
unset ALANDI_API_KEY ALANDI_MODEL PAYLOAD
```

Если `readyz` не проходит, не открывать ingress — исправить model/env/Python/runtime сначала. Raw logs перед передачей всегда очищать от секретов и prompt payload.

## 12. Caddy и внешний ingress — только после локального smoke

Установить Caddy по официальному пакету своей ОС; сверить `infra/deploy/Caddyfile.example`; проверить `sudo caddy validate --config /etc/caddy/Caddyfile`; затем включить/reload Caddy. В примере Caddy слушает `127.0.0.1:8080`, раздаёт static `web/` и проксирует `/v1/*`, `/livez`, `/readyz`, `/healthz` в `127.0.0.1:8000`.

Только после локальной проверки владелец настраивает hostname, DNS, Cloudflare Tunnel/Access и firewall в своих аккаунтах. Tunnel ведёт только на Caddy loopback. Не открывать 8000/11434, не использовать `0.0.0.0`, не включать wildcard CORS. Убедиться, что `ALANDI_CORS_ORIGINS` совпадает с фактическим HTTPS origin.

## 13. Обновление, rollback, Git-host migration и перенос

Перед обновлением останавливать Gateway, сохранять env, systemd/Caddy config, `/var/lib/alandi-gateway` вместе с SQLite/WAL/encryption keys и фактический Ollama model store. Новый релиз сначала verify + dry-run, затем apply.

Rollback (требуются `current` и `previous-release` symlinks):

```bash
sudo python3 /opt/alandi/skills-github-pages/scripts/server_pack.py rollback --apply
sudo systemctl restart alandi-gateway
curl -fsS http://127.0.0.1:8000/livez
curl -fsS http://127.0.0.1:8000/readyz
```

Переезд на другой Git host: сохранить history и теги, добавить новый remote, выполнить `git push --all` и `git push --tags`; не использовать `git push --mirror` вслепую, он может удалить refs на destination. После переноса отдельно настроить workflows/static host. Для перемещения runtime на другой server/компьютер переносятся exact release SHA, совместимый runtime/cache, конфигурация/секреты через защищённый канал, SQLite/WAL/encryption keys и model store. Проверить OS/architecture/schema/model digest до запуска.


### 14.1 Перенос личной и общей памяти между браузерами

В aLandi открой раздел **Память → Личная память → Переносимая резервная копия**.

1. На исходном устройстве нажми **Экспорт памяти**. Браузер скачает `alandi-memory-YYYY-MM-DD.json`.
2. Файл содержит только записи личной и общей памяти из IndexedDB (`memory` и `sharedMemory`). API-ключи, настройки провайдеров, cache и дескрипторы локальных папок не экспортируются.
3. Файл **не зашифрован**. Не отправляй его в публичные репозитории, мессенджеры или внешние сервисы. Храни его как личные данные; для переноса используй доверенный локальный носитель/защищённый канал.
4. На целевом устройстве открой тот же раздел, нажми **Проверить и импортировать** и выбери JSON. aLandi проверит схему и SHA-256, покажет dry-run результат и запросит подтверждение.
5. Совпадающие ID с идентичным содержимым пропускаются. Любой конфликт ID с другим содержимым блокирует весь импорт. Существующие факты не перезаписываются; сначала разреши конфликт вручную или импортируй в чистый профиль.

Это перенос только личной/общей памяти, не полный backup продукта. История чатов и проекты используют отдельные экспорт/импорт. Блокноты пока экспортируются отдельно; Coding Workspace переносит метаданные без локального файлового дескриптора, поэтому папку проекта на каждом устройстве нужно выбрать/авторизовать заново. Не очищай данные исходного браузера, пока не проверишь импорт на целевом устройстве.

### 14.2 Перенос блокнота aNoteBooki

На исходном устройстве открой нужный блокнот и нажми **Экспорт JSON**. На целевом устройстве открой aNoteBooki и нажми **Импорт JSON**. Импорт создаёт отдельную копию, а не обновляет существующий блокнот: ID блокнота и материалов меняются, внутренние ссылки доказательств/источников переназначаются. Привязки к проектам и чатам исходного устройства сбрасываются — привяжи новый блокнот вручную после проверки. Импорт ограничен 15 МиБ и 5000 материалами; принимаются только известные типы заметок, ссылок, текстовых источников и source-chat evidence. Повторный импорт создаёт ещё одну копию. Храни исходный JSON как пользовательские данные: он не шифруется и может содержать приватные заметки, текст источников и ответы модели.

### 14.3 Перенос истории aCodingi Workspace

В исходном Coding Project нажми **Экспорт метаданных workspace**. На целевом Coding Project (создай его заранее и открой /workspace с его projectId) нажми **Импорт истории workspace** и выбери JSON. Импорт добавляет очищенную историю событий с новыми локальными sequence-номерами и сохраняет текущую папку/дескриптор целевого проекта без изменений. Папку исходного устройства, её разрешение, файлы, diff, содержимое редакторов, recovery snapshots и команды импорт не переносит. После переноса отдельно выбери локальную папку на целевом устройстве и проверь её содержимое. Импорт ограничен 1 МиБ и 500 событиями; он добавляет историю, не заменяя существующую и не создавая проект автоматически.

### 13.1 Полная автономная копия Git-репозитория (ноутбук / без GitHub)

Для повторяемой проверки вместо ручной последовательности используй скрипт из корня репозитория:

```bash
bash scripts/create_repo_portability_bundle.sh ../alandi-repository.bundle
sha256sum -c ../alandi-repository.bundle.sha256
python3 -m json.tool ../alandi-repository.bundle.manifest.json >/dev/null
```

Скрипт откажется создавать неполную копию из shallow clone, dirty working tree, репозитория без local `main`, при обнаруженных LFS payloads, наличии `.gitmodules` (submodule object databases требуют отдельных bundle) и при попытке записать архив внутрь самого репозитория. Он проверяет bundle через `git fsck --full` и `git bundle verify`, не перезаписывает существующий output и пишет два sidecar-файла: SHA-256 и JSON manifest с HEAD/main commits, refs, размером и явными exclusions. После создания проверь оба:



Эта копия переносит Git-коммиты и refs, но **не** секреты GitHub Actions, Pages settings, домены, DNS, инфраструктуру, артефакты Actions, пользовательскую базу/секреты Gateway или файлы вне Git. Перед переносом закоммить либо отдельно сохрани нужные локальные изменения; Git bundle включает только committed Git history.

На рабочем компьютере в корне клона:

```bash
git status --short
git remote -v
git fsck --full
git bundle create ../alandi-repository.bundle --all
git bundle verify ../alandi-repository.bundle
sha256sum ../alandi-repository.bundle
```

Скопируй `alandi-repository.bundle` на доверенный локальный носитель. Не загружай его в публичное хранилище, если в истории случайно есть секреты или пользовательские данные; Git bundle содержит всю историю refs, а не только текущий checkout.

**Восстановить полностью локальный рабочий клон без GitHub:**

```bash
git clone ../alandi-repository.bundle alandi-local
cd alandi-local
git remote -v
git remote remove origin
git switch main
git status --short
```

После этого Git и версия исходников работают локально. Для синхронизации с другим хостом позже:

```bash
git remote add alternate https://git.example.org/OWNER/alandi.git
git push -u alternate main
git push alternate --all
git push alternate --tags
git remote -v
```

Если целевой репозиторий уже содержит историю, сначала сравни ancestry и сделай отдельный backup destination; не форсируй push ради «синхронизации». **Не используй `git push --mirror` вслепую:** mirror может удалить refs на принимающей стороне. Для локального закрытого варианта просто не добавляй remote; никакой GitHub-связи для чтения/редактирования файлов не требуется.

Если в будущем появятся Git LFS pointers, отдельно переноси LFS-объекты (`git lfs fetch --all` и `git lfs push --all alternate` после проверки storage/квоты); Git bundle не содержит сами LFS payloads. Для текущего дерева этот блок условный: сначала проверь `git lfs ls-files`.

**Возврат к GitHub или новому host:** после локального теста добавь нужный remote, push `main`/branches/tags, затем отдельно настрой CI, Pages/static hosting, action secrets/permissions и release artifacts. Они не хранятся в Git и не мигрируют с bundle. Не копируй секреты в репозиторий.

## 14. Definition of first host smoke и открытые gates

Первый host smoke принят только после того, как: (1) package/archive hashes и `SOURCE.json` проверены; (2) locked offline Python sync + `pip check` успешны на целевой платформе; (3) Ollama показывает exact installed model/tag/digest; (4) Gateway `livez`/`readyz` успешны; (5) no-key API отказал и authenticated completion прошёл; (6) Caddy/HTTPS origin проверены без публикации внутренних портов; (7) backup/rollback и redacted evidence сохранены.

P0 mobile/Chromium/accessibility, P2 full browser and device, P3 sandbox/approvals, P4 Source Vault, P5 compact Offline Core and full portability, P6 voice/device/licensing, P7 provider/privacy/quotas and P8 host/ruleset/ingress remain separate acceptance gates. До доказательств статус — `PREPARED` или `BLOCKED`, не `VERIFIED`.