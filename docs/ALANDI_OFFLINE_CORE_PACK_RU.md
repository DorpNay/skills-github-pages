# aLandi Offline Core pack — инструкция владельцу

Назначение: получить подготовленные модели, голосовые ресурсы и серверные зависимости единым набором архивов из GitHub Actions репозитория aLandi. Бинарные файлы не хранятся в Git и не попадают в GitHub Pages.

## Скачать готовый пакет

На компьютере с GitHub CLI и авторизацией на GitHub:

~~~bash
gh auth login
bash scripts/download_offline_core_pack.sh ./alandi-offline-core-pack
~~~

Скрипт находит последний успешный main-прогон Assemble downloadable aLandi Offline Core pack, скачивает три архива и проверяет каждый SHA256SUMS. Существующий каталог не перезаписывается. Альтернатива — открыть [Offline Core pack Actions](https://github.com/DorpNay/skills-github-pages/actions/workflows/offline-core-pack.yml) и скачать три артефакта из последнего успешного прогона.

## Что входит

| Артефакт | Содержимое |
|---|---|
| 00-bootstrap | Manifest, lock, provenance, runbook, инструкции установки и загрузчик |
| 01-runtime-and-speech | Ollama Linux x86_64 runtime, ASR/Whisper, Qwen3-ASR, Piper RU/EN, VAD, OCR language data, Qwen3-TTS voice-clone evaluation candidate |
| 02-helpers-and-server-runtime | Qwen3.5-2B helper, Qwen3 embedding Q8_0, GLM-OCR Q8_0, Python offline caches, OpenShell candidate, Bonsai experimental candidate |

**Намеренно исключены:** основной крупный checkpoint qwen35_uncensored_main (его предоставляет владелец) и Qwen3.5-4B базовый comparator. Состав и причины исключения закреплены в models/offline-core-pack.manifest.json.

## Установка — только после проверки целевой машины

Это набор проверенных к загрузке артефактов, а не готовый включённый сервер. До установки проверьте:
- ОС и архитектуру (Python cache и несколько бинарных компонентов предназначены только для Ubuntu 24.04 x86_64);
- свободное место, CPU/RAM, GPU/VRAM, CUDA/драйверы и совместимость ABI;
- лицензию каждого engine отдельно от лицензии его модели/голоса;
- локальный checksum каждого файла и сохранность прежнего рабочего runtime.

Подробные проверяемые команды и rollback — в models/runtime-install.md внутри 00-bootstrap. Загрузчик не запускает systemd, не меняет firewall/DNS/Tunnel, не публикует сервер и не активирует модели. OpenShell и Bonsai — необязательные кандидаты, не установленный sandbox и не замена текущему runtime.

## Личный голос

Qwen3-TTS-12Hz-0.6B-Base включён как отдельный кандидат оценки, не как готовая функция. Официальная карточка заявляет 10 языков, включая русский, и клонирование по короткой записи; upstream quickstart использует CUDA. Целевую производительность, память, потоковую задержку, качество RU/EN и совместимость с сервером ещё требуется проверить. Русский/тайский голосовой диалог не считается готовым только из-за загрузки модели.

Запись голоса владельца не входит в pack, не отправляется в Actions или внешним провайдерам. Профиль/образец хранятся локально после отдельного согласия владельца. Создание речи чужим голосом без согласия не поддерживается.

## Срок хранения

Каждый новый pack artifact запрашивается со сроком хранения 90 дней. Скачайте его в своё долговременное хранилище и повторно проверьте SHA-256. Старые исходные Actions artifacts имеют собственные сроки; pack-job копирует их в новые архивы, чтобы не зависеть от исходного срока истечения.


## Локальная работа с Office-документами

aLandi может подготовить DOC/DOCX/ODT/RTF, XLS/XLSX/ODS и PPT/PPTX/ODP к индексации через локальный Office-to-PDF конвертер Gateway. Он выключен по умолчанию. До включения оператор должен:
1. Установить LibreOffice в отдельном непривилегированном runtime.
2. Запустить Gateway/soffice в rootless контейнере с `--network=none`, read-only rootfs, отдельным writable temp volume и лимитами CPU/RAM/PIDs.
3. Задать `ALANDI_DOCUMENT_CONVERSION_ENABLED=true`, `ALANDI_DOCUMENT_CONVERSION_ISOLATED=true` и точный путь `ALANDI_DOCUMENT_CONVERSION_BINARY`.

`ISOLATED=true` — лишь явное подтверждение владельца, что sandbox уже существует; переменная сама не создаёт изоляцию. Не включайте функцию на обычном неограниченном серверном процессе. Конвертация по отдельному действию выдаёт PDF, а Source Vault сохраняет SHA-256 исходника и производного файла. Это не полноценное редактирование Office. Для DOCX/XLSX/PPTX в собственном окне редактора потребуется отдельная Collabora Online/WOPI интеграция, авторизованный document storage и явный save/version workflow.

## Личный голос и клонирование

Qwen3-TTS 0.6B Base включён в runtime/speech артефакт только как кандидат оценки. Для клонирования использовать исключительно собственную запись владельца или запись человека с явным согласием. Voice samples, transcripts и профили не загружаются в GitHub Actions, Pages или внешние провайдеры. Модель пока не подключена к чату/голосовому UI. Русский присутствует в официальном списке; тайский — нет. Перед активацией нужно измерить реальное качество RU/EN/TH, RAM/VRAM, first-audio latency, RTF, отмену/остановку и offline поведение на целевом сервере. LFM3-Omni — отдельный кандидат разговорного speech runtime, не замена voice-clone модели.
