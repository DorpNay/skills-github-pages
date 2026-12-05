# aLandi Offline Core — продуктовая спецификация и вспомогательные assets

**Решение владельца от 2026-11-29:** Offline Core — компактная автономная mini-редакция самого aLandi, а не исполняемая основа, bootstrap или установщик полного aLandi. Переносимость всей системы между GitHub/другим Git-хостингом, компьютером владельца и его сервером — отдельное P5-требование.

## Что такое Offline Core mini-edition

Это относительно небольшой, самостоятельно скачиваемый и запускаемый вариант aLandi с компактными локальными моделями и компонентами для базовых сценариев:

- осмысленный локальный чат;
- исследовательские агенты, запускаемые прямо из чата; тяжёлые отдельные меню исследований/агентов можно не включать;
- базовый coder с безопасной работой в разрешённой изоляции;
- голосовые и аудиофункции чата (ASR/VAD/TTS);
- минимальные локальные базы и индексы знаний.

Полная онлайн-редакция и Offline Core должны использовать общий локальный формат чатов, проектов, памяти, источников и артефактов. Модели могут различаться, поэтому память должна быть model-neutral: стабильные ID, версионированная схема, адаптеры моделей, миграции и правила конфликтов. Совместимость не означает отправку данных во внешнее облако. При совместном размещении или подключении к одному owner-controlled storage используется одна локальная база. Если редакции хранят данные отдельно, изменения согласуются только через явно включённый owner-controlled server/LAN peer channel либо зашифрованный export/import; стороннее облако не используется. Изменения, сделанные без связи, остаются локально в очереди и согласуются при восстановлении соединения по стабильным ID и правилам конфликтов.

Обе редакции открываются в браузерной вкладке с кэшируемой оболочкой и локальным хранением. Переключение активной вкладки на локальную редакцию предупреждает пользователя и позволяет отменить действие без изменения текущих соединений/состояния; успешное переключение должно быть атомарным и восстанавливаемым. Settings должны скачивать/экспортировать mini-edition одним компактным архивом, запоминать выбранное место хранения и позволять его изменить. Если ранее скачанный архив доступен по сохранённому разрешённому пути при потере сети, приложение автоматически подключает/монтирует его для локальной редакции; если нет — предлагает выбрать локальный архив или отменить. На iPhone/iPad использовать только реально поддерживаемый браузером Files/file-picker flow; если постоянный путь/handle недоступен, честно предлагать повторный выбор.

**Отдельная задача:** полный aLandi должен переноситься с GitHub на другой Git host или компьютер владельца, устанавливаться локально вместо Pages и перемещаться между компьютером и собственным сервером без привязки к GitHub как runtime. Это не определение Offline Core.

## Единый переносимый data contract — реализован фундамент (P5.16 PARTIAL)

`gateway/memory/portable_contract.py` задаёт версионированный JSON bundle schema v1 для типов `conversation`, `project`, `memory`, `source` и `artifact`. У каждой записи есть стабильный ID, scope, revision/base_revision, UTC timestamp, opaque JSON payload и SHA-256; у bundle — собственный SHA-256. Модель и provider не участвуют в идентичности или правилах слияния.

Правила слияния консервативны: одинаковая версия с тем же содержимым идемпотентна; устаревшая запись не перезаписывает новую; обновление принимается только как прямой successor текущей revision; divergent same-revision ветки и несовпадающий scope возвращаются как конфликты; tombstone нельзя воскресить. Неизвестные поля/версии, дубли ID, неверные timestamp/digest и превышение лимитов отклоняются.

**Граница текущей реализации:** это проверенный serialization/merge foundation, а не sync service. Пока отсутствуют browser/UI integration, durable unified store, encryption/transport, migration from earlier bundle schemas, conflict-resolution UI, export/import workflow и online↔offline round-trip. Не отправляйте bundle во внешние сервисы: этот код не шифрует данные.

## Текущие вспомогательные assets (не Offline Core)

Существующие Actions-архивы сохранены как staging-набор уже скачанных вспомогательных runtime/model assets. Они не являются mini-edition, не образуют один компактный архив, не устанавливают весь aLandi и не доказывают offline closure. Не дублировать уже приобретённые компоненты; переиспользовать их только после проверки платформы, размера, лицензии, runtime-совместимости и реальной необходимости. Крупнейшая основная модель остаётся owner-supplied и не скачивается.

Бинарные файлы не хранятся в Git и не попадают в GitHub Pages.

## Проверка готовности mini-edition — 2026-12-05

Текущий `models/offline-core-mini.manifest.json` имеет статус **CANDIDATE_NOT_SHIPPABLE**: 13 компонентов, 5,145,162,768 B известного candidate payload. Это не размер готового архива и не подтверждение установки.

**Не хватает обязательных runtime/build частей:**
- собранного `whisper-cli` и его runtime dependencies (Whisper.cpp пока только source-pinned);
- FFmpeg/ffprobe и C++/CMake toolchain;
- Tesseract 5.5.4 runtime binary и shared libraries;
- измеренного overhead единого архива и установщика.

**Manifest integrity ещё не закрыта:** SHA-256 отсутствует у Qwen3.5-2B helper, Qwen3 Embedding Q8_0, Silero VAD, Tesseract RU/EN/TH language data и Python runtime cache. Support-assets ZIP содержит собственный `SHA256SUMS`, проверяемый downloader-ом, но это не заменяет точные per-component SHA-256 в mini-edition manifest. Пока поля не заполнены из фактически скачанных и проверенных файлов, эти компоненты нельзя считать VERIFIED для автономной установки. Ollama runtime, Whisper model и Piper runtime/voices имеют отдельные digest в manifest.

OpenShell остаётся optional host-gated candidate; Bonsai — экспериментальный candidate. Их staging не означает, что sandbox/код-исполнение готово или разрешено. Piper engine — GPL-3.0-or-later; voice/model notices и attribution цепочки обязательны.

**Вывод:** вспомогательные assets полезны для будущего переноса, но Offline Core пока не содержит полной замкнутой цепочки установки. Не загружай этот staging-набор на сервер как готовый offline runtime и не обещай автономный запуск до закрытия перечисленных пунктов и network-denied acceptance.

## Скачать существующий вспомогательный набор assets

Это owner-side архив уже приобретённых вспомогательных компонентов, а не загрузка Offline Core mini-edition. На компьютере с GitHub CLI и авторизацией на GitHub:

~~~bash
gh auth login
bash scripts/download_offline_core_pack.sh ./alandi-offline-core-support-assets
~~~

Скрипт находит последний успешный main-прогон сборки support-assets, скачивает три архива и проверяет каждый SHA256SUMS. Существующий каталог не перезаписывается. Альтернатива — открыть [support-assets Actions workflow](https://github.com/DorpNay/skills-github-pages/actions/workflows/offline-core-pack.yml) и скачать три артефакта из последнего успешного прогона. Эти архивы предназначены для сохранения/переноса выбранных компонентов на owner-controlled storage/server после проверки, а не для установки полной системы.

## Состав существующего вспомогательного набора

| Артефакт | Содержимое |
|---|---|
| 00-bootstrap | Manifest, lock, provenance, runbook, инструкции установки и загрузчик |
| 01-runtime-and-speech | Ollama Linux x86_64 runtime, ASR/Whisper, Qwen3-ASR, Piper RU/EN, VAD, OCR language data, Qwen3-TTS voice-clone evaluation candidate |
| 02-helpers-and-server-runtime | Qwen3.5-2B helper, Qwen3 embedding Q8_0, GLM-OCR Q8_0, Python offline caches CPython 3.12/3.13/3.14 (Ubuntu 24.04 x86_64), OpenShell candidate, Bonsai experimental candidate |

**Намеренно исключены:** основной крупный checkpoint qwen35_uncensored_main (его предоставляет владелец) и Qwen3.5-4B базовый comparator. Состав и причины исключения закреплены в models/offline-core-pack.manifest.json.

Python cache для Gateway уже лежит внутри `02-helpers-and-server-runtime/python-runtime/`; отдельный workflow `python-runtime-cache.yml` нужен только если требуется забрать cache отдельно от остальных helper assets. Выбирай cache строго по CPython minor version и Ubuntu 24.04 x86_64.

## Установка отдельных вспомогательных assets — только после проверки целевой машины

Это набор проверенных к загрузке артефактов, а не готовый включённый сервер. До установки проверьте:
- ОС и архитектуру (Python cache и несколько бинарных компонентов предназначены только для Ubuntu 24.04 x86_64);
- свободное место, CPU/RAM, GPU/VRAM, CUDA/драйверы и совместимость ABI;
- лицензию каждого engine отдельно от лицензии его модели/голоса;
- локальный checksum каждого файла и сохранность прежнего рабочего runtime.

Подробные проверяемые команды и rollback — в models/runtime-install.md внутри 00-bootstrap. Загрузчик не запускает systemd, не меняет firewall/DNS/Tunnel, не публикует сервер и не активирует модели. OpenShell v0.1.11 (Actions artifact 15730610292, SHA-256 `21a9121a91059cc846c541e3c6973a12b2796ca33b1a20a1c49238f25983f9b0`) staged and hash-verified only; the target host runtime remains uninstalled. P3.10 host preflight and sandbox escape acceptance are still required. Bonsai remains an optional candidate, not an installed runtime.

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


## Candidate inventory checkpoint — 2026-12-04

`models/offline-core-mini.manifest.json` records a 13-component candidate inventory for the provisional Ubuntu 24.04 x86_64 CPU-first profile. The known source payload is 5,145,162,768 bytes (about 5.15 GB), excluding the unbuilt whisper-cli binary, FFmpeg/ffprobe, the Tesseract runtime and archive/installer overhead. The reference profile carries 8 GB RAM and 30 GB recommended free disk, but no target-host resource measurement has been performed.

The compact chat candidate is Qwen3.5-2B Q4_K_M; this is a candidate only, not an accepted product model. The inventory also tracks the 0.6B embedding model, Whisper large-v3-turbo Q5_0, Piper 1.8.0 plus RU/EN voices, Silero VAD, Tesseract fast RU/EN/TH data, the Python 3.12 runtime cache and optional OpenShell. Missing SHA-256 values and unbuilt/unacquired runtime binaries are explicitly blocked.

**This is not an Offline Core release or installer.** No model was downloaded or installed in this checkpoint. The mini-edition still needs target-host evaluation, license/notice closure, a single archive, network-denied first-run, reversible install/removal and rollback tests.

## Runtime freshness and closure review — 2026-12-05

- **Ollama:** staged archive is v0.40.16 and remains `ARCHIVE_DOWNLOADED_NOT_INSTALLED`; upstream v0.40.21 was published 2026-12-04. Keep the pinned archive until the actual VPS OS/GPU/driver and selected Qwen3.5 model pass smoke; do not treat the archive as installed.
- **Whisper:** large-v3-turbo Q5_0 model is staged; whisper.cpp source pin is v1.9.5 while upstream v1.9.6 exists. `whisper-cli` is still not built/installed; FFmpeg/ffprobe and runtime dependency closure remain missing. Upgrade only after deterministic build and WER/RTF measurement.
- **Tesseract:** only ENG/RUS/THA traineddata is staged; the engine binary and Leptonica/shared libraries are absent. The lock records v5.5.4, while upstream v5.5.5 (2026-11-26) fixes nine security advisories plus crafted-input crashes/loops/timeouts. Treat OCR as BLOCKED until a pinned v5.5.5 engine/runtime bundle and hostile-input tests exist.
- **Piper:** staged piper-tts 1.8.0 and exact RU/EN voice revisions remain optional/disabled; upstream OHF-Voice v1.9.0 renamed the package to `piper_tts` while retaining deprecated compatibility imports. Do not upgrade until API/voice quality/notices and offline dependency closure are tested. No approved Thai voice.
- **Other downloaded models:** Qwen3-ASR, VAD, reranker, vision projector and Qwen3-TTS assets are weights/data candidates, not proof of integrated workers. OpenShell/Bonsai are not an accepted sandbox.

**Acceptance consequence:** the 13-component mini manifest remains `CANDIDATE_NOT_SHIPPABLE`. The 13.75 GB support-assets pack is a transfer/staging bundle, not a self-contained Offline Core. No claim of offline first-run, full dependency closure, model activation, OCR, ASR/TTS or sandbox readiness is permitted until target-platform installation and network-denied acceptance pass.

**Owner transfer artifact checkpoint — 2026-12-05:** the runbook now references verified full non-Ollama model-cache artifact #15933392213 from run #47521475596 (8,568,886,108 B; SHA-256 `e9db467be7f1bac5f6d5d2c5b7c7a729838622be37a055764d0fe5136c8e0b9e`; expires 2027-01-04). That archive includes the Qwen3.5-4B base comparator and all enabled non-Ollama assets; the deployable 13.75-GB support-assets bundle remains a separate helper subset and intentionally excludes the comparator. The bootstrap pack is rebuilt after this manifest/runbook checkpoint so the owner receives consistent instructions.

