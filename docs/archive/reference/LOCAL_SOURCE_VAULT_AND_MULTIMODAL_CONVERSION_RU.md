> **Historical research snapshot — PR #131 / 2026-10-31; imported 2026-11-08.** Main baseline is now `c4f23e03f563d03213eb87002863da630fc8b833`. This file preserves source-derived findings and requirements; it does not assert current runtime implementation. The canonical active task register is `docs/MASTER_TASK_REGISTRY_RU.md` plus its existing addendum. Current source admission/review status is tracked in `INTEL.md`.

---

# aLandi — Local Source Vault и мультимодальное преобразование материалов

**Дата:** 2026-11-02  
**Workstream:** PR #130 Deep Research 2.0, research-only / Draft / HOLD.

## 1. Задача и продуктовая модель

Пользователь должен иметь возможность работать с материалом в одном из трёх режимов:

1. **Reference only:** сохранить описание места/пути/URL и metadata; сам файл не копируется и не обещается доступ к нему.
2. **Attach for this task:** пользователь выбирает/перетаскивает файл; он доступен только в рамках текущего запроса/чата по действующим правилам.
3. **Import to local knowledge:** после отдельного согласия создать локальную копию/индекс с происхождением, квотой, управлением удалением и поиском.

Эти режимы должны быть различимы в UI и в storage. Нельзя тихо превращать ссылку на путь в копию файла или помещать содержимое в долгосрочную память.

## 2. Доступ к файлам устройства

### Browser-only

- HTTPS и явный user gesture для file/folder picker.
- File System Access API: `showOpenFilePicker()`, `showDirectoryPicker()`; проверять `queryPermission()` и при необходимости запрашивать `requestPermission()`.
- Сохранённые handles можно хранить в IndexedDB, но permission может не сохраниться после закрытия всех вкладок; повторно запрашивать доступ при следующем использовании.
- Для браузеров без API: обычный `<input type=file>`, drag-and-drop или выбор файла заново.
- Запись на диск — отдельное разрешение и отдельная кнопка Save/Export.
- Ввод пути текстом может быть сохранён как reference, но веб-страница не может читать произвольный локальный путь только потому, что пользователь его напечатал.

### Optional local companion

Если требуется постоянный доступ к выбранным папкам, watchers, shell conversion или стабильные filesystem paths, это отдельный локальный companion/desktop agent:
- loopback-only authenticated API;
- pairing и origin allowlist;
- user-visible file grants per folder;
- scoped read/write roots;
- no arbitrary shell;
- audit trail and revoke;
- explicit owner approval before implementation.

Не открывать gateway filesystem через публичный endpoint и не передавать абсолютные локальные пути в облачные модели без согласия.

## 3. Source Vault record

Минимальная запись источника:
- source_id, owner_scope (private/chat/project), source_type;
- original_name, MIME, size, SHA-256;
- origin URL/path label, source locator, acquired_at;
- permission/grant state and expiry;
- storage mode (reference/attachment/local-copy);
- extraction tool/version/model and license metadata;
- derived artifacts with parent_source_id and hash;
- retention, deletion status and user-visible provenance.

Индекс и derived artifacts должны быть удаляемы по lineage. Удаление оригинала/источника должно помечать зависимые chunks, embeddings, summaries и generated Skills для повторной проверки/удаления.

## 4. Ingestion pipeline

`Select → Consent → Type/size validation → Malware/quarantine → Hash → Extract → Normalize → Chunk → Evidence map → Index → Review`

- PDF/Office/HTML: native structure extraction first; OCR only for pages that need it.
- Images: metadata + OCR + optional VLM descriptions/regions.
- Audio: ASR transcript + timecodes; audio is sensitive content.
- Video: metadata + scene/frame sampling + ASR + timestamped index.
- Web pages: safe fetch with allowlist, SSRF defense, robots/terms review, source timestamp.
- Repositories: selected paths and commit SHA; never run arbitrary code during indexing.

## 5. Converters and Skills

### Universal material → Skill / Agent blueprint

`Source → Extraction → Claim/procedure map → Skill draft → Evals → License/security review → Human approval → Versioned Skill`

A second path creates an Agent blueprint by combining a task scenario with a role, Skills, model policy, tool scopes, data scope, budgets and approvals. It does not instantiate an independent runtime by itself.

### Image / screenshot / page → code

- Candidate: [abi/screenshot-to-code](https://github.com/abi/screenshot-to-code), MIT repository source; supports screenshot/mockup/Figma/screen-recording inputs and several frontend output stacks.
- Treat output as a draft: semantic HTML, responsive layout, keyboard, accessibility, assets, security and existing project architecture must be reviewed.
- Never execute generated code automatically; generate in an isolated review workspace and show a diff.
- Preserve source screenshot hash, prompt, model/provider, output commit and reviewer.

### Documents and OCR

- [Docling](https://github.com/docling-project/docling): MIT codebase, local/offline document conversion; each bundled model has its own license.
- [doc-parse](https://github.com/samsgates/doc-parse): promising multi-provider OCR/DPIR router; review repository license, dependencies, security and maintenance before use.
- Existing aLandi document parser remains baseline; compare extraction quality and resource use before adding another stack.

### Video generation / editing

- [ComfyUI](https://github.com/Comfy-Org/ComfyUI): local graph/API workflow engine, GPL-3.0 app; supports media workflows and saved JSON graphs. It is a separate substantial runtime, not a lightweight converter.
- [ComfyUI workflow templates](https://github.com/Comfy-Org/workflow_templates): reusable workflow JSON and model metadata.
- [Wan 2.2](https://github.com/Wan-Video/Wan2.2): selected model variants are published under Apache-2.0; verify exact checkpoint, model card and dependencies before use. 5B is the first candidate to assess, but still likely beyond an 8-GB CPU VPS.
- Image-to-video, text-to-video, video-to-video, frame interpolation, upscaling and audio sync should be distinct task types.

## 6. Model/workflow archive

Для важных upstream components и ранее выбранных artifacts вести **watchlist**, а не бесконтрольное скачивание:
- repository URL, exact commit/tag/release, SHA-256;
- code license, model/weights license, dataset license separately;
- dependencies, runtime and hardware;
- release date, last activity, maintainer/security status;
- reason for preserving, size, storage location;
- provenance and update policy.

Только после review и explicit approval:
- mirror source archives/releases that license permits;
- download weights into external artifact storage, never Git;
- pin hashes and preserve notices;
- retain old versions for reproducibility;
- never mirror gated/restricted assets without permission.

## 7. Tasks

- [ ] LSV-001 — compare browser File System Access support across target browsers and native mobile.
- [ ] LSV-002 — define reference/attachment/local-copy consent and storage state machine.
- [ ] LSV-003 — prototype IndexedDB handle persistence and permission revalidation; no background watcher.
- [ ] LSV-004 — define local Source Vault schema, quotas, deletion lineage and export.
- [ ] LSV-005 — threat model file parsing, archive bombs, path traversal, symlinks and malicious PDFs.
- [ ] LSV-006 — evaluate Docling against existing parser on a representative RU/EN/TH corpus.
- [ ] LSV-007 — review doc-parse license, dependency tree, maintenance and adapter isolation.
- [ ] LSV-008 — evaluate screenshot-to-code in a no-execution sandbox with golden screenshot tests.
- [ ] LSV-009 — define video frame sampling, subtitle/transcript and provenance contracts.
- [ ] LSV-010 — benchmark ComfyUI/Wan 2.2 5B only on suitable GPU hardware; no target VPS assumption.
- [ ] LSV-011 — implement material-to-Skill draft with evidence mapping and human approval.
- [ ] LSV-012 — implement Agent blueprint conversion as a separate artifact type.
- [ ] LSV-013 — create upstream archive watchlist and preservation policy.
- [ ] LSV-014 — no downloads, mirrors, dependencies or runtime activation without owner approval.

## 8. Explicit limitations

- Static browser cannot read arbitrary local paths from text input.
- Browser folder handles do not guarantee persistent permission or background watching.
- IndexedDB/OPFS are browser-origin storage, not an automatically synchronized user filesystem.
- Source reference, local copy, indexed text, embeddings, summary and Skill are distinct artifacts with separate retention/deletion lineage.
- Large video models and ComfyUI are not realistic assumptions for an 8-GB CPU-only gateway.
- Model weights and datasets may have licenses different from the source repository.

## Sources

- [File System Access API — Chrome Developers](https://developer.chrome.com/docs/capabilities/web-apis/file-system-access)
- [FileSystemFileHandle — MDN](https://developer.mozilla.org/en-US/docs/Web/API/FileSystemFileHandle)
- [Docling](https://github.com/docling-project/docling)
- [doc-parse](https://github.com/samsgates/doc-parse)
- [screenshot-to-code](https://github.com/abi/screenshot-to-code)
- [ComfyUI](https://github.com/Comfy-Org/ComfyUI)
- [Official ComfyUI workflow templates](https://github.com/Comfy-Org/workflow_templates)
- [Wan 2.2](https://github.com/Wan-Video/Wan2.2)

**Status:** research/design only. No files were read from the owner's device, no model was downloaded, no new dependency/runtime was installed, and no production route was changed.


---

## 2026-11-08 — Coder Workspace и прямой доступ к локальным файлам

**Статус:** PROPOSAL / research-backed; runtime не выбран и не установлен. Проверка выполнена по main `9033c6ad708a993cba5d1b27442f53651ad71c0f` и upstream snapshots ниже. Требования Coder относятся к единой программе `LANDING-V2-2026-001`, раздел K.1, пункт 7; этот раздел не создаёт второй backlog. Browser Local v1 теперь реализован в main через PR #184: выбор файлов/папки, bounded read/write, diff, explicit approval и локальное восстановление. Native iOS/Android providers, desktop companion и изолированный execution sandbox остаются отдельными незавершёнными слоями.

### 1. Вывод по платформам

- **Desktop Chromium / Android Chromium:** File System Access API позволяет открыть выбранный файл/каталог в HTTPS-контексте после явного действия пользователя. Хранение handle не заменяет проверку permission при каждом возобновлении операции.
- **Safari на iOS/iPadOS и Safari desktop:** `showDirectoryPicker()` не поддерживается в текущей проверенной матрице. Обычный web upload/drag-and-drop остаётся fallback, но не эквивалентен постоянному доступу к папке.
- **iOS native:** `UIDocumentPickerViewController` умеет открыть каталог через security-scoped URL; приложение должно использовать `startAccessingSecurityScopedResource()`, file coordination и корректно сохранять/обновлять security-scoped bookmark.
- **Android native:** Storage Access Framework `ACTION_OPEN_DOCUMENT_TREE` даёт доступ к выбранному дереву; persistable URI permission можно сохранить, но доступ теряется, если документ перемещён/удалён. Android ограничивает некоторые системные каталоги.

**Следствие:** один static Pages/PWA client не может обеспечить одинаковый прямой доступ к папкам на всех устройствах. Не обещать iOS folder access через Safari. Для него потребуется native iOS shell/document-provider integration; для Android — native SAF provider или поддерживаемый Chromium File System Access API.

### 2. Рекомендуемая архитектура: Workspace Provider

Единый UI и editor должны работать через capability-based interface, а не считать все workspace одним filesystem:

| Provider | Где работает | Контракт и ограничения |
|---|---|---|
| `DirectLocalProvider` | Поддерживаемый browser | Только явно выбранные файлы/папка; permission revalidation; read/write отдельно; no arbitrary path access; upload/export fallback |
| `DesktopCompanionProvider` | Windows/macOS/Linux companion | Loopback-only authenticated API; pairing + origin allowlist; явные folder grants; canonical path/root confinement; revoke/audit; без произвольного shell |
| `MobileDocumentProvider` | Native iOS / Android | iOS security-scoped URLs/bookmarks; Android SAF URI grants; системный picker и повторная авторизация при потере доступа |
| `RemoteWorkspaceProvider` | aServi / удалённая машина | Отдельная аутентифицированная API-сессия, явный remote data scope; не выдавать за local files |
| `IsolatedVirtualWorkspaceProvider` | Изолированная среда исполнения | Ephemeral workspace, quotas/timeouts, restricted egress, sandbox; host mounts только по явному grant |

Capabilities объявляются явно: `list/read/writeAtomic/rename/delete/watch/git/terminal`. Отсутствующая capability должна быть disabled/unsupported, а не симулироваться. Watcher и terminal не включать в browser-only provider.

### 3. Coder UX и безопасность

- Monaco — только editor surface. File provider, persistence, Git, terminal, approval и sandbox остаются отдельными слоями.
- Изменения модели/агента — staged patch: multi-file diff → пользовательский review → approve конкретных файлов/операций → atomic write → проверка результата. Не исполнять generated code автоматически.
- Перед записью: сохранить recovery snapshot/undo point; показывать конфликт при изменении файла извне; не затирать чужие изменения. Rename/delete и массовые операции требуют отдельного подтверждения.
- Не следовать symlink за пределы разрешённого root; проверять canonical path после разрешения ссылки и повторно непосредственно перед операцией; ограничить размер/число файлов и глубину обхода.
- Локальный файл не означает локальную обработку: перед отправкой содержимого внешнему provider явно показать маршрут и объём данных. Local-only policy должна блокировать outbound provider calls, а не только менять надпись в UI.
- Terminal/CLI — отдельная capability. Пока нет проверенного sandbox с filesystem/network isolation, resource limits, cancellation и escape tests, host shell не предоставлять. `subprocess.run` не является sandbox.
- OPFS/IndexedDB подходят для локального индекса, cache и metadata, но не являются заменой пользовательской папки, backup или cross-device sync.

### 4. Open-source shortlist — результат первичного аудита

| Upstream snapshot | Лицензия / назначение | Решение для aLandi |
|---|---|---|
| [Monaco Editor](https://github.com/microsoft/monaco-editor) — `5359a3330383137dfdf8897ba1d93d943fec4027` | MIT; browser editor models/URIs, без filesystem provider и runtime | **Кандидат для editor layer**, если отдельный прототип докажет multi-file editing, accessibility и bundle/performance fit |
| [Co-do](https://github.com/PaulKinlan/Co-do) — `d3ebdbd5066f16a2bb8a2b8cb8af4b57c8ae324a` | File System Access PWA, IndexedDB handles, permission controls, WASM workers. README/package.json говорят MIT, но root `LICENSE` содержит Apache-2.0 — **лицензионное противоречие** | **Только UX/security reference** до upstream clarification; Safari iOS не решает; зависимости и WASM tool surface слишком велики для слепого переноса |
| [code-server](https://github.com/coder/code-server) — `fcd14dceb7f60195d6925ec5d0716e08a6e04b22` | MIT; полноценный browser VS Code server с terminal/runtime | **Опциональный RemoteWorkspace adapter**, не встроенный editor. Никогда не публиковать напрямую: upstream требует auth + TLS; default localhost/password не заменяет hardening |
| [OpenHands / Agent Canvas](https://github.com/OpenHands/OpenHands) — `c90c6199dcf57e9208ad2adfac2aef5b41e04ec8` | MIT; frontend control plane для Agent Server и разных backends; Docker sandbox — отдельная граница исполнения | **Архитектурный reference** для backend adapters, run state и sandbox; не импортировать целиком и не выдавать host access за безопасный режим |
| [ComfyUI](https://github.com/Comfy-Org/ComfyUI) — `bdb0816a292d221efeb6ec4ae41bcdff3f91fc86` | GPL-3.0; локальный node/workflow engine, image/video/media | **Отдельный optional media provider** через API; не встраивать код без GPL review. Лицензии моделей/checkpoints/nodes проверять отдельно |
| [Comfy Desktop](https://github.com/Comfy-Org/Comfy-Desktop) — `47e414e84a5fbb3f912602b5ba371f30b9be3af3` | AGPL-3.0-or-later или коммерческая лицензия; standalone desktop manager | **Не vendoring/hosting** без отдельного legal decision; не является лёгкой библиотекой для aLandi |

Не устанавливать все кандидаты. Наиболее узкий стек: существующий UI + один editor (Monaco, если eval оправдает) + наши provider adapters. Companion/native file bridge и isolated execution — отдельные компоненты с независимыми threat models.

### 5. Image / Video Factory — уточнение границы

ComfyUI остаётся кандидатом для локального GPU adapter, но не для базового 8-GB CPU gateway. API v2 подходит под будущий общий `MediaJob` contract: submit workflow → job ID → poll/status (основной polling endpoint) → outputs → cancel. API response содержит `expires_at` для job и output URL; не считать job ID или output URL бессрочными и не считать пропавший polling response успешной генерацией. Модель, checkpoint, LoRA, custom node, dataset и workflow имеют независимые лицензии/условия.

Порядок: **Image Factory сначала**, затем Video Factory после отдельного GPU benchmark и оценки хранения/стоимости. Hosted provider допустим только после явного выбора, account/region/pricing/privacy review; никаких auto-download моделей или включения платных API.

### 6. Evidence и ограничения этого прохода

- Browser API: [MDN File System API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API), [MDN showDirectoryPicker](https://developer.mozilla.org/en-US/docs/Web/API/Window/showDirectoryPicker), [browser support matrix](https://web-platform-dx.github.io/web-features-explorer/features/file-system-access/).
- Native files: [Apple directory access](https://developer.apple.com/documentation/uikit/providing-access-to-directories), [Apple document picker](https://developer.apple.com/documentation/uikit/uidocumentpickerviewcontroller), [Android Storage Access Framework](https://developer.android.com/training/data-storage/shared/documents-files).
- Security/runtime: [code-server secure exposure](https://github.com/coder/code-server/blob/main/docs/guide.md), [OpenHands Docker sandbox](https://docs.openhands.dev/openhands/usage/sandboxes/docker).
- Media API: [ComfyUI API v2](https://docs.comfy.org/api-reference/v2/overview), [submit workflow](https://docs.comfy.org/api-reference/v2/jobs/submit-a-workflow-for-execution), [job status](https://docs.comfy.org/api-reference/v2/jobs/job-status-the-polling-workhorse), [cancellation](https://docs.comfy.org/api-reference/v2/jobs/request-cancellation).

**Не проверялось:** физические устройства владельца, iOS/Android native prototype, browser permission persistence на реальных профилях, companion threat-model tests, sandbox escape, target GPU/VRAM, media quality/latency и актуальные цены hosted providers. Upstream README/metadata не заменяют юридическое заключение; противоречие Co-do license оставлено открытым.

**Next (2026-11-13):** сохранить Browser Local как единственный реализованный browser provider; следующий Coder slice — отдельный evidence-backed sandbox/companion design и GitHub repository connector. Monaco остаётся кандидатом, не установленной зависимостью.

## Owner addendum — 2026-11-28: staging перед импортом и единая File Library

Это acceptance-контракт P4/P5; он не объявляет полный converter или Library уже реализованными.

- До загрузки показывать очередь файлов: исходное имя/MIME/размер/hash, выбранный scope/destination, целевой путь/имя, доступные conversion candidates, оценку размера результата, fidelity/loss/security warnings и реальную доступность runtime на устройстве.
- Конвертация создаёт отдельный derived Artifact ID с source Artifact ID, converter/version/hash, настройками и lineage. Оригинал остаётся неизменным; замена оригинала — отдельное подтверждённое действие.
- Кнопка «Загрузить/Импортировать» запускает job только после подтверждения всей очереди, destination, имён и выбранных конвертаций. Каждый job cancellable/retryable/removable; отмена или ошибка очищает staging и не создаёт ложный accepted artifact.
- File Library — общий индекс оригиналов и outputs: date, chat, project, format/MIME, size, source type и provenance status (original, edited, generated, generated-from, downloaded, manually created). Stable IDs + idempotency исключают дубли; изменения добавляют версии/lineage, а не незаметно перезаписывают файл.
- Возможности конвертации показываются только из fixture-backed registry; unavailable state объясняет причину. Не обещать «любой формат в любой» до проверки каждого edge по fidelity, resource limits и sandbox.
- LibreOffice — только optional local/owner-controlled companion/service после license, isolation, privacy, resource и mobile support проверки; не обязательная browser dependency.
- Backup/export разделяет index metadata и file bytes, содержит versioned manifest/checksums и restore conflict preview. Никогда не экспортирует credentials, directory handles или невыбранные private workspace files.
- File scope выбирается явно: папка проекта, папка aLandi-managed storage или выбранные внешние директории. Grant read/write/delete показывается отдельно и может быть отозван. Browser handles не дают произвольного доступа к диску.

**Состояние:** SPECIFIED / PARTIAL. Extraction registry и browser file selection существуют; staging queue, full converter jobs, global Library UI/index, native iOS/Android parity, portable backup/restore и lineage lifecycle открыты. Owner points 8/17/18; Master Plan P4.1/P4.6/P5.


### Implementation update — 2026-12-09: HTML and EPUB text-only extraction

The Source Vault extraction registry now exposes text/html and application/epub+zip as fixture-backed local parsers, implemented with Python standard-library html.parser, zipfile and xml.etree.ElementTree (PSF-2.0; no new runtime dependency).

- HTML accepts UTF-8 input and emits DOM text in order. Script, style, noscript, template and SVG contents are omitted. The output is plain text and is never rendered as HTML.
- EPUB validates the first, uncompressed mimetype entry, parses META-INF/container.xml, resolves the package document and follows direct XHTML/HTML spine items in reading order. ZIP entry count, expanded bytes and compression ratio use the existing bounded archive preflight. Package references are normalized within the archive; XML DTD/entity declarations are rejected. No member is extracted to disk and no external URL is fetched.
- Limits: 8 MiB upload input, shared bounded ZIP limits (500 entries, 20 MiB expanded total, 200:1 compression ratio guard), at most 40 text chapters, and the existing output-character cap.
- Known fidelity gaps: HTML is UTF-8 only; EPUB foreign-content fallback chains, standalone SVG spine documents, layout, CSS, images, audio/video, footnotes, annotations and OCR are not preserved. This is not a full EPUB reading system or HTML sanitizer.
- Exact backend verification: SHA ea2c0255998d7c4fdc3a2f9d52ce0c68ab0cd205; Lite Gateway Tests #48255752641 passed on Python 3.12/3.13/3.14 (532 each); Server Release Pack #48255752663, Graphify #48255752688 and Pages #48255750830 succeeded. Browser E2E staging test is present but Quality Sentinels #48255397625 remains pending; do not mark browser acceptance VERIFIED.


### Implementation update — 2026-12-10: PowerPoint text extraction

The local Source Vault extraction registry now includes `.pptx` as a bounded parser adapter implemented with Python standard-library `zipfile` and `xml.etree.ElementTree` (PSF-2.0; no new runtime dependency).

- The parser follows slide order from `ppt/presentation.xml` and its relationship file, rejects external slide relationships and any target outside `ppt/slides/`, and uses the existing archive entry/expanded-size/compression-ratio preflight plus DTD-rejecting XML parser.
- It extracts text runs in slide order, labels each slide, and caps a presentation at 80 slides. The registry exposes the capability and its fidelity/limits to the existing UI.
- It intentionally omits images, charts, layout, speaker notes, animations and embedded media. This is text extraction, not faithful conversion or OCR. No source bytes are persisted by this parser.
- Code commit: `b0b2bca9d6d6802fb3b494ea5a18fd3264d05a4c`. Runtime activation remains controlled by `ALANDI_DOCUMENT_EXTRACTION_ENABLED`; no host setting was changed.


### Implementation update — 2026-12-10: OpenDocument text extraction

The same local registry now accepts `.odt` text documents. The adapter validates the first uncompressed ODF `mimetype` entry, reads only `content.xml` through the existing bounded ZIP/DTD-rejecting XML path, and emits headings and paragraph text in document order. It has no new runtime dependency and no disk/network extraction path. Layout, styles, images, annotations and embedded media are omitted. Code commit: `8efe387e7274742456b09a6cc94634448109e447`.

The Project Sources picker and its pre-confirmation staging path now accept `.odt` and `.pptx` alongside the existing formats; the extraction request is still sent only after the user confirms the import queue. Frontend commit: `438897d50749dd079797d98600a2d28fd6241516`. The Gateway extraction flag remains default-off and was not activated on the owner host.


### Implementation update — 2026-12-10: OpenDocument presentation extraction

The local registry now supports `.odp` slide text using the standard-library ZIP/XML stack. It validates the first uncompressed ODF presentation `mimetype`, reads only `content.xml`, follows slide order, caps at 80 slides and uses the shared archive/DTD protections. Layout, images, charts, speaker notes, animation and embedded media are omitted. Project Sources picker/staging accepts ODP as well. Gateway commit: `14e3836ed80915ec688d83fe29e8b83858ab9188`; frontend commit: `f71cee586a8825f1af9d1cb7eaf5781064cf08fc`.


### Implementation update — 2026-12-10: OpenDocument spreadsheet extraction

The local registry now supports `.ods` cell text with the existing bounded standard-library ZIP/XML adapter. It validates the first uncompressed ODF spreadsheet `mimetype`, reads `content.xml`, preserves sheet/row order, reads both displayed paragraph text and typed ODF value attributes (number/string/date/time/boolean), caps at 20 sheets and 10000 rows per sheet, and does not expand repeated row/cell declarations. Formulas, styles, charts and embedded objects are omitted. Code follow-up: `35d931e621cff28b1bc5e03cd5a122cb581323b4`. Project Sources picker/staging accepts ODS. Gateway commit: `262309897ce938ffe9d6436ef8ee89872f3eff93`; frontend commit: `bbaf0c4cda8c644471f53784385f74004b6ba622`.


### Implementation update — 2026-12-10: staged destination naming and Office conversion

Project Sources staging now lets the owner edit each destination base name before the queue is sent; the selected project remains the explicit destination scope, and path separators/control characters are rejected. Office entries expose a PDF conversion action only when the Gateway capability reports it available. Conversion shows a layout-fidelity warning, retains the original file/hash in the derivation metadata, and changes the staged destination extension to `.pdf`. The final queue confirmation lists the exact destination names. Frontend commit: `6db38db04f000482a329b48d0bfe3f30036566ae`; fidelity notice commit: `a684339079860bbcd52f081a2e537361c9b2089f`. No upload or conversion is initiated before the owner confirms the queue.

Renamed imports preserve the original upload filename separately from the chosen derived/destination name in artifact metadata; the source bytes and digest remain unchanged. Frontend fix: `7ed38827442a8bb52edf35290a08e6b865bf697c`.

Queue readiness now also blocks legacy Office formats without a verified direct extractor until the owner converts them to PDF; the disabled-converter state is explained in the staged row instead of failing halfway through a batch. The import handler revalidates every queued extension before the first upload. Frontend commit: `23208afde7224c82b40bfc7dd5d1b5a42cbea95b`.
