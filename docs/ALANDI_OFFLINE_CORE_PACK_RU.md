> **Current model decision — 2026-12-20:** The shared Stage 1/Offline Core model family is pinned as `huihui_ai/qwen3.5-abliterated:4B` with optional sequential 2B fallback in `models/offline-core-mini.manifest.json`. This document describes a Stage 2 offline package and is not evidence that the offline bundle/runtime is complete.

> **ЭТАП 2 — DEEP aLANDI.** Offline Core mini-edition намеренно не входит в Этап 1 и не может задерживать выпуск Landing Core. Этот документ — спецификация и технический материал второго этапа. В Этапе 1 допускается только зарезервировать папку Offline-Core/ в локальном export tree и сохранить подготовленные assets без объявления их готовым продуктом.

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

## Проверка готовности mini-edition — 2026-12-06

Текущий `models/offline-core-mini.manifest.json` остаётся **CANDIDATE_NOT_SHIPPABLE**: 15 компонентов, 5,176,135,619 B известных pinned payload. В сумму включён CI-built Whisper CLI (3,192,640 B); ONNX Runtime transitive wheelhouse, runtime source archives, FFmpeg/Tesseract binaries и dependency closures, а также единый архив/установщик остаются вне измеренного mini payload. Это не размер готового mini-архива и не подтверждение установки.

**Runtime/build состояние:**
- **Whisper.cpp 1.9.5 CPU CLI — CI-VERIFIED, NOT INSTALLED.** Source archive и CLI прошли pinned large-v3-turbo Q5_0 CPU transcription smoke в support-assets run #47528509001 на SHA `6b65c4c531fed416ccc8c48ef57c1a381b277687`. Бинарник 3,192,640 B, SHA-256 `e8cf934279dbb45bde3b495aa74a23f4baa36e4d6a1b22737010502efc05106d`; runtime/speech artifact #15935983243: 8,650,025,395 B, ZIP SHA-256 `860791f6a866eadd5c01170d429df25c72f548d3db0ef75d6ab933b892014338`.
- **VAD — CI-VERIFIED, NOT INSTALLED.** ONNX Runtime 1.32.0 CPython 3.12 five-wheel offline install и pinned Silero graph CPUExecutionProvider smoke прошли в run #47525497289. Это не доказывает host activation, microphone/audio quality или voice readiness.
- **FFmpeg 9.1/ffprobe + libopus 1.6.1 — IMPLEMENTED, exact support-pack verification PENDING.** Restricted LGPL-only builder pins signed source, compiles static libopus with `-fPIC`, disables network/devices/GPL/nonfree and tests WebM/Opus → 16 kHz mono WAV → Whisper JFK smoke. The earlier failure #47643355421 was a real PIC link error; a separate license-banner verifier accepts the wrapped LGPL-2.1-or-later banner while rejecting GPL/LGPL-v3 profiles. Do not mark the runtime VERIFIED before the full build and artifact upload succeed.
- **Tesseract 5.5.5 + Leptonica 1.87.0 — IMPLEMENTED, exact support-pack verification PENDING.** The builder pins source commits and RU/EN/TH traineddata; the former hand-drawn PGM fixture was replaced by a high-resolution Pillow/DejaVuSans PNG. Local OCR with other Tesseract/Leptonica versions validates only the fixture, not the pinned engine. The support run must pass pinned build, OCR and malformed-input rejection; a separate scanned-PDF/hostile-input corpus is still required.
- **Artifact symlink safety — IMPLEMENTED; final consolidation CI PENDING.** The canonical `scripts/normalize_artifact_symlinks.py` is invoked once by `scripts/seal_offline_core_artifact.sh`. It resolves only regular-file symlinks whose final target stays inside the staging root, replaces them with hardlinks (no duplicate multi-GB payload bytes), and rejects directory, external, dangling/cyclic, non-regular and symlinked-root cases. `scripts/materialize_offline_core_symlinks.py` is a backward-compatible thin wrapper; package builders no longer pre-materialize or repeat the pass. Unit and end-to-end sealer tests passed in Lite Gateway Tests #47659586224 on SHA `f6235887359a5148a69be014e209edff959832d7`; wrapper consolidation on code SHA `e8429b454ff1cc8184855ed5eae4ca8ab907095a` awaits exact-head CI.
- **Latest support-assets attempts:** run #47660302114 uses older source SHA `a87161a8cebcd95188d6089b5280ee8e93d1010f`; bootstrap artifact #15992123542 (190,503 B) uploaded. Its helper/server-runtime job failed at the sealer invocation with exit 126 because the sealer lacked executable mode; the ASR/TTS job remained in progress. Commit `52d19307b70bc9efa5ae68f128c1ebf2d83f81ff` restores mode `100755`. Run #47660901868 is pending on that corrected source SHA; current-main documentation refresh triggers a new exact-main run. `download_offline_core_pack.sh` must refuse any stale source SHA.

**Manifest integrity:** SHA-256/provenance remain recorded for Qwen3.5-2B helper, Qwen3 Embedding Q8_0, Whisper model+CLI, Silero VAD, Tesseract RU/EN/TH language data, Python cache and other staged assets. These manifests do not close the full runtime/license dependency chain or prove installation on the owner host.

OpenShell remains an optional host-gated candidate; Bonsai is experimental. Their staging does not mean sandbox/code execution is ready or permitted. Piper engine is GPL-3.0-or-later; voice/model notices and attribution obligations remain separate.

**Вывод:** support-assets are auxiliary staging packs, not Offline Core mini. No runtime is installed on the owner host; target-host fit, complete license/notice closure, one compact mini archive, install/remove/rollback and network-denied acceptance remain open. Do not present the staging bundle as a ready autonomous runtime.
## Скачать существующий вспомогательный набор assets

Это owner-side архив уже приобретённых вспомогательных компонентов, а не загрузка Offline Core mini-edition. На компьютере с GitHub CLI и авторизацией на GitHub:

~~~bash
gh auth login
bash scripts/download_offline_core_pack.sh ./alandi-offline-core-support-assets
~~~

Скрипт находит последний успешный main-прогон сборки support-assets, скачивает три архива и проверяет каждый SHA256SUMS. До сборки runtime-пакета CI дополнительно сверяет ID/SHA успешного acquisition run, четыре вложенных manifest/lock snapshot с текущим checkout и повторно проверяет каждый non-Ollama файл и required path по текущему artifacts.manifest.json. Существующий каталог не перезаписывается. Альтернатива — открыть [support-assets Actions workflow](https://github.com/DorpNay/skills-github-pages/actions/workflows/offline-core-pack.yml) и скачать три артефакта из последнего успешного прогона. Эти архивы предназначены для сохранения/переноса выбранных компонентов на owner-controlled storage/server после проверки, а не для установки полной системы.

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

`models/offline-core-mini.manifest.json` records a 15-component candidate inventory for the provisional Ubuntu 24.04 x86_64 CPU-first profile. The known pinned payload is 5,176,135,619 bytes (about 5.18 GB), including the 3,192,640-byte CI-built Whisper CLI; it excludes ONNX Runtime transitive wheelhouse overhead, FFmpeg/ffprobe and Tesseract runtime binaries/closures, source archive overhead and the single archive/installer. The reference profile carries 8 GB RAM and 30 GB recommended free disk, but no target-host resource measurement has been performed.

The compact chat candidate is Qwen3.5-2B Q4_K_M; this is a candidate only, not an accepted product model. The inventory also tracks the 0.6B embedding model, Whisper large-v3-turbo Q5_0 plus a CI-built Whisper 1.9.5 CLI, the pending FFmpeg 9.1/libopus audio-conversion runtime, Piper 1.8.0 plus RU/EN voices, Silero VAD with a pinned ONNX Runtime 1.32.0 CPU wheel, Tesseract fast RU/EN/TH data plus a pending Tesseract 5.5.5/Leptonica 1.87.0 engine build, the Python 3.12 runtime cache and optional OpenShell. Target-host and product acceptance remain blocked.

**This is not an Offline Core release or installer.** Model/runtime assets are staged but not installed or activated on an owner host. The mini-edition still needs target-host evaluation, license/notice closure, a single archive, network-denied first-run, reversible install/removal and rollback tests.

## Runtime freshness and closure review — 2026-12-05

- **Ollama:** staged archive is v0.40.16 and remains `ARCHIVE_DOWNLOADED_NOT_INSTALLED`; upstream v0.40.21 was published 2026-12-04. Keep the pinned archive until the actual VPS OS/GPU/driver and selected Qwen3.5 model pass smoke; do not treat the archive as installed.
- **Whisper:** large-v3-turbo Q5_0 model is staged; whisper.cpp source pin is v1.9.5 while upstream v1.9.6 exists. CLI 1.9.5 passed CPU transcription smoke and was uploaded in run #47528509001; binary SHA-256 `e8cf934279dbb45bde3b495aa74a23f4baa36e4d6a1b22737010502efc05106d`, source archive SHA-256 `274a712f9b1a78a61874aa0f1d643d3b4332e009a3db905af394ee04111ee197`. It is CI-staged, not installed; FFmpeg/ffprobe input conversion is still pending.
- **FFmpeg:** signed upstream tag n9.1 pins commit `74e4393595cf2b5857f0da925c4e0dd74ea306e5`; restricted LGPL-2.1-or-later builder uses static BSD-3-Clause libopus 1.6.1, file-only protocol and no GPL/nonfree/network/devices. First integrated build/smoke is pending; do not activate before source/license, WebM conversion and Whisper speech smoke pass.
- **Tesseract:** ENG/RUS/THA traineddata is staged. Signed upstream v5.5.5 (commit `4292f6890aa86ef64eba32090358f40f69dd6d28`) plus Leptonica 1.87.0 are pinned; CPU builder packages the static engine and shared codec closure. First CI run #47530031757 compiled Tesseract/Leptonica but failed only the synthetic PGM recognition fixture; no runtime artifact was uploaded. The fixture is now high-resolution Pillow/DejaVuSans PNG, and corrected integrated run #47531220122 is pending. Release notes cite nine security advisories and crafted-input crashes/loops/timeouts; OCR remains blocked until CI and target-host acceptance.
- **Piper:** staged piper-tts 1.8.0 and exact RU/EN voice revisions remain optional/disabled; upstream OHF-Voice v1.9.0 renamed the package to `piper_tts` while retaining deprecated compatibility imports. Do not upgrade until API/voice quality/notices and offline dependency closure are tested. No approved Thai voice.
- **VAD:** ONNX Runtime CPU 1.32.0 is CI-verified for CPython 3.12 / Ubuntu 24.04 x86_64. Run #47525497289 on source SHA `526b00cfe24a683e24b774a646fa06e56a16e4cc` passed the five-wheel offline install (ONNX Runtime 1.32.0, flatbuffers 25.12.19, NumPy 2.5.5, packaging 26.4, protobuf 7.36.2) and opened the pinned Silero graph with `CPUExecutionProvider`. The 44,010,743 B wheelhouse has manifest SHA-256 `46ee7138e8a27e78ba2c885d703decab969d7a5aaa74043caf0d51b354b4623c` and requirements-lock SHA-256 `f09dfb0d8398515a498647e02d82d919ae8f9ce9716ed65c2997e8d14f413982`. Runtime/speech artifact #15935276975 is 8,637,192,833 B with GitHub API ZIP digest `532f65a8922b309c41c958be400fa0ec0d7e2832bb0125fecb32507331cb56b6`; exact per-wheel versions/licenses/SHA-256 values are inside the sealed artifact. This is CI packaging evidence, not target-host installation/activation or P6 voice acceptance.
- **Other downloaded models:** Qwen3-ASR, reranker, vision projector and Qwen3-TTS assets are weights/data candidates, not proof of integrated workers. OpenShell/Bonsai are not an accepted sandbox.

**Acceptance consequence:** the 14-component mini manifest remains `CANDIDATE_NOT_SHIPPABLE`. The support-assets pack is a transfer/staging bundle, not a self-contained Offline Core. The VAD wheelhouse closes and CI-verifies one runtime dependency only; no claim of offline first-run, full product dependency closure, model activation, OCR, complete ASR/TTS or sandbox readiness is permitted until target-platform installation and network-denied acceptance pass.

**Owner transfer artifact checkpoint — 2026-12-05:** the runbook now references verified full non-Ollama model-cache artifact #15933392213 from run #47521475596 (8,568,886,108 B; SHA-256 `e9db467be7f1bac5f6d5d2c5b7c7a729838622be37a055764d0fe5136c8e0b9e`; expires 2027-01-04). That archive includes the Qwen3.5-4B base comparator and all enabled non-Ollama assets; the deployable 13.79-GB support-assets bundle remains a separate helper subset and intentionally excludes the comparator. The bootstrap pack is rebuilt after this manifest/runbook checkpoint so the owner receives consistent instructions.

