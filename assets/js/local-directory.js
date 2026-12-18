import { createZip, readZip, portableArchiveLimits } from './portable-archive.mjs';

const ROOT = 'aLandi';
const MAX_IMPORT_BYTES = portableArchiveLimits.maxTotalBytes + 4 * 1024 * 1024;
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });
const $ = id => document.getElementById(id);

const COPY = {
  ru: {
    libraryHeading: 'Библиотека файлов',
    libraryRefresh: 'Обновить',
    libraryReady: 'Локальные вложения чатов: ',
    libraryEmpty: 'Локальных вложений пока нет.',
    libraryError: 'Не удалось прочитать локальную библиотеку: ',
    libraryDownload: 'Скачать',
    libraryUnavailable: 'Байты файла недоступны; выбери исходник повторно.',
    libraryMeta: '{kind} · {size} · {date} · {chat}',
    libraryProjectHeading: 'Источники проектов на aServi',
    libraryProjectReady: 'Документов проектов: {count}.',
    libraryProjectNoGateway: 'Подключи aServi, чтобы увидеть удалённые источники.',
    libraryProjectDisabled: 'Хранилище Project Sources отключено на aServi.',
    libraryProjectError: 'Не удалось загрузить источники проектов.',
    libraryProjectEmpty: 'Источников проектов пока нет.',
    libraryProjectPartial: 'Часть проектов не удалось прочитать.',
    libraryProjectMeta: '{project} · {size} · {date} · {chunks} фрагм.',
    libraryArtifactOriginal: 'Оригинал',
    libraryArtifactDerived: 'Обработанный файл',
    libraryDelete: 'Удалить',
    libraryDeleteConfirm: 'Удалить документ и все его артефакты из aServi?',
    libraryNoArtifacts: 'Байты исходного файла на сервере не сохранены.',
    libraryPortableHeading: 'Локальные копии источников',
    libraryPortableReady: 'Сохранено локальных копий: {count}.',
    libraryPortableEmpty: 'Локальных копий источников пока нет.',
    libraryRemoveCopy: 'Убрать копию',
    heading: 'Папка aLandi',
    directory: 'Создать папку',
    zipExport: 'Скачать ZIP',
    zipImport: 'Импортировать ZIP aLandi',
    privacy: 'Без API-ключей и токенов. В ZIP входят доступные вложения и файлы Project Sources с aServi; недоступные байты отмечаются в индексе. Архив не зашифрован.',
    ready: 'Выбери действие для переноса чатов, проектов и памяти.',
    unsupported: 'Выбор папки недоступен в этом браузере. Скачиваю ZIP-архив.',
    directoryDone: 'Папка aLandi создана и заполнена.',
    zipDone: 'ZIP-архив aLandi скачан.',
    importDone: 'Импорт завершён. Чатов: {chats}, проектов: {projects}, фактов памяти: {memory}. Совпадающие записи пропущены: чатов {chatsSkipped}, проектов {projectsSkipped}.',
    cancelled: 'Операция отменена.',
    failed: 'Не удалось выполнить перенос: ',
    confirmOverwrite: 'Папка aLandi уже существует. Перезаписать файлы экспорта внутри неё? Остальные файлы останутся без изменений.',
    confirmImport: 'Импортировать {chats} чатов, {projects} проектов и {memory} фактов памяти? Существующие данные не будут перезаписаны.',
    invalidArchive: 'Это не ZIP-архив aLandi или в нём нет Backups/backup.json.',
    sizeLimit: 'Архив превышает допустимый размер 64 МиБ.'
  },
  en: {
    libraryHeading: 'File Library',
    libraryRefresh: 'Refresh',
    libraryReady: 'Local chat attachments: ',
    libraryEmpty: 'No local attachments yet.',
    libraryError: 'Could not read the local library: ',
    libraryDownload: 'Download',
    libraryUnavailable: 'File bytes are unavailable; select the original again.',
    libraryMeta: '{kind} · {size} · {date} · {chat}',
    libraryProjectHeading: 'Project Sources on aServi',
    libraryProjectReady: 'Project documents: {count}.',
    libraryProjectNoGateway: 'Connect aServi to browse remote project sources.',
    libraryProjectDisabled: 'Project Sources storage is disabled on aServi.',
    libraryProjectError: 'Could not load project sources.',
    libraryProjectEmpty: 'No project sources yet.',
    libraryProjectPartial: 'Some projects could not be read.',
    libraryProjectMeta: '{project} · {size} · {date} · {chunks} chunks',
    libraryArtifactOriginal: 'Original',
    libraryArtifactDerived: 'Processed file',
    libraryDelete: 'Delete',
    libraryDeleteConfirm: 'Delete this document and all its artifacts from aServi?',
    libraryNoArtifacts: 'Source file bytes are not stored on the server.',
    libraryPortableHeading: 'Local source copies',
    libraryPortableReady: 'Saved local copies: {count}.',
    libraryPortableEmpty: 'No local source copies yet.',
    libraryRemoveCopy: 'Remove copy',
    heading: 'aLandi folder',
    directory: 'Create folder',
    zipExport: 'Download ZIP',
    zipImport: 'Import aLandi ZIP',
    privacy: 'No API keys or tokens. Available chat attachments and aServi Project Source files are included; unavailable bytes are marked in the index. The archive is not encrypted.',
    ready: 'Choose how to transfer chats, projects and memory.',
    unsupported: 'Folder access is unavailable in this browser. Downloading a ZIP archive instead.',
    directoryDone: 'The aLandi folder was created and populated.',
    zipDone: 'The aLandi ZIP archive was downloaded.',
    importDone: 'Import complete. Chats: {chats}, projects: {projects}, memory facts: {memory}. Identical records skipped: chats {chatsSkipped}, projects {projectsSkipped}.',
    cancelled: 'Operation cancelled.',
    failed: 'Transfer failed: ',
    confirmOverwrite: 'The aLandi folder already exists. Replace the export files inside it? Other files will remain untouched.',
    confirmImport: 'Import {chats} chats, {projects} projects and {memory} memory facts? Existing data will not be overwritten.',
    invalidArchive: 'This is not an aLandi ZIP archive or it does not contain Backups/backup.json.',
    sizeLimit: 'The archive exceeds the 64 MiB limit.'
  }
};

function language() {
  return document.documentElement.lang?.toLowerCase().startsWith('en') ? 'en' : 'ru';
}

function copy(key, values = {}) {
  return Object.entries(values).reduce((result, [name, value]) => result.split('{' + name + '}').join(String(value)), COPY[language()][key]);
}

function setStatus(message, state = 'info') {
  const status = $('alandiPortableStatus');
  if (!status) return;
  status.textContent = message;
  status.dataset.state = state;
}

function setBusy(busy) {
  for (const id of ['alandiDirectoryButton', 'alandiZipExportButton', 'alandiZipImportButton']) {
    const button = $(id);
    if (button) {
      button.disabled = busy;
      button.setAttribute('aria-busy', String(busy));
    }
  }
}

function safeSegment(value, fallback) {
  const cleaned = String(value || '').normalize('NFKC').replace(/[^\p{L}\p{N}._-]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 64);
  return cleaned || fallback;
}

function textFile(value) {
  return typeof value === 'string' ? value : JSON.stringify(value, null, 2);
}

async function buildWorkspaceFiles() {
  const transfer = window.AlandiPortableTransfer;
  if (!transfer?.exportSnapshot) throw new Error('aLandi portable data bridge is unavailable.');
  const snapshot = await transfer.exportSnapshot();
  const attachments = await listLocalAttachments();
  const remoteCatalog = transfer.listProjectSources
    ? await transfer.listProjectSources().catch(() => ({ available: false, reason: 'unavailable', documents: [] }))
    : { available: false, reason: 'unavailable', documents: [] };
  const portableCopies = await listPortableProjectSourceCopies().catch(() => []);
  const files = new Map();
  const attachmentIndex = [];
  const sourceDocuments = new Map();
  const sourceArtifactCandidates = new Map();
  const projectSourceIndex = {
    format: 'alandi-project-source-index', version: 1, exportedAt: snapshot.exportedAt,
    gatewayAvailable: remoteCatalog.available === true, gatewayReason: remoteCatalog.reason || null,
    partial: remoteCatalog.partial === true, sources: []
  };
  let attachmentBytes = 0;
  let sourceBytes = 0;
  let binaryBudget = Math.max(0, portableArchiveLimits.maxTotalBytes - 4 * 1024 * 1024);

  for (const item of attachments) {
    let blob = item.file instanceof Blob ? item.file : null;
    if (!blob && typeof item.dataUrl === 'string' && item.dataUrl.startsWith('data:')) {
      try { const response = await fetch(item.dataUrl); if (response.ok) blob = await response.blob(); } catch (_) {}
    }
    const record = {
      id: item.id, chatId: item.chatId, kind: item.kind, name: item.name,
      mime: item.mime || '', size: blob ? blob.size : Number(item.size) || 0,
      savedAt: Number(item.savedAt) || null, bytesIncluded: false, archivePath: null
    };
    if (blob && blob.size <= portableArchiveLimits.maxFileBytes && blob.size <= binaryBudget) {
      const archivePath = ROOT + '/Library/attachments/' + safeSegment(item.chatId, 'chat') + '/' + safeSegment(item.id, 'attachment') + '/' + safeSegment(item.name, 'file');
      files.set(archivePath, new Uint8Array(await blob.arrayBuffer()));
      record.bytesIncluded = true;
      record.archivePath = archivePath;
      attachmentBytes += blob.size;
      binaryBudget -= blob.size;
    }
    attachmentIndex.push(record);
  }

  for (const source of Array.isArray(remoteCatalog.documents) ? remoteCatalog.documents : []) {
    const key = String(source.projectId) + ':' + String(source.documentId);
    const document = {
      projectId: String(source.projectId), projectName: String(source.projectName || source.projectId),
      documentId: String(source.documentId), chunkCount: Number(source.chunkCount) || 0,
      metadata: source.metadata && typeof source.metadata === 'object' ? source.metadata : {},
      artifacts: []
    };
    sourceDocuments.set(key, document);
    for (const artifact of Array.isArray(source.artifacts) ? source.artifacts : []) {
      const artifactId = String(artifact?.artifact_id || '');
      if (!/^sha256:[a-f0-9]{64}$/.test(artifactId)) continue;
      const metadataName = artifact.role === 'derived'
        ? (document.metadata.derived_name || document.metadata.original_name)
        : document.metadata.original_name;
      const item = {
        artifactId, role: artifact.role === 'derived' ? 'derived' : 'original',
        sizeBytes: Number(artifact.size_bytes) || Number(document.metadata.size_bytes) || 0,
        mimeType: String(artifact.mime_type || document.metadata.mime_type || 'application/octet-stream').slice(0, 160),
        fileName: String(metadataName || 'source.bin').slice(0, 255),
        sha256: artifactId.slice(7), bytesIncluded: false, archivePath: null, reason: 'not_downloaded'
      };
      document.artifacts.push(item);
      sourceArtifactCandidates.set(String(source.projectId) + ':' + String(source.documentId) + ':' + artifactId, { document, item, remote: true, copy: null });
    }
  }

  for (const copy of portableCopies) {
    const documentKey = String(copy.projectId) + ':' + String(copy.documentId);
    let document = sourceDocuments.get(documentKey);
    if (!document) {
      document = {
        projectId: copy.projectId, projectName: copy.projectName || copy.projectId,
        documentId: copy.documentId, chunkCount: Number(copy.chunkCount) || 0,
        metadata: { original_name: copy.sourceName || copy.fileName, imported_at: new Date(Number(copy.savedAt) || Date.now()).toISOString() },
        artifacts: []
      };
      sourceDocuments.set(documentKey, document);
    }
    const artifactKey = documentKey + ':' + copy.artifactId;
    let candidate = sourceArtifactCandidates.get(artifactKey);
    if (!candidate) {
      const item = {
        artifactId: copy.artifactId, role: copy.role === 'derived' ? 'derived' : 'original',
        sizeBytes: Number(copy.size) || 0, mimeType: String(copy.mime || 'application/octet-stream'),
        fileName: String(copy.fileName || 'source.bin'), sha256: String(copy.sha256 || copy.artifactId.slice(7)),
        bytesIncluded: false, archivePath: null, reason: 'local_copy'
      };
      document.artifacts.push(item);
      candidate = { document, item, remote: false, copy: null };
      sourceArtifactCandidates.set(artifactKey, candidate);
    }
    candidate.copy = copy;
  }

  projectSourceIndex.sources = [...sourceDocuments.values()];
  for (const candidate of sourceArtifactCandidates.values()) {
    let blob = null;
    if (candidate.remote && remoteCatalog.available === true && transfer.readProjectSourceArtifact) {
      try {
        const result = await transfer.readProjectSourceArtifact(candidate.document.projectId, candidate.document.documentId, candidate.item.artifactId);
        blob = result?.blob instanceof Blob ? result.blob : null;
        if (blob) {
          candidate.item.fileName = String(result.fileName || candidate.item.fileName).slice(0, 255);
          candidate.item.mimeType = String(result.mimeType || blob.type || candidate.item.mimeType).slice(0, 160);
          candidate.item.sizeBytes = blob.size;
        }
      } catch (_) { candidate.item.reason = 'remote_unavailable'; }
    }
    if (!blob && candidate.copy?.file instanceof Blob) {
      blob = candidate.copy.file;
      candidate.item.reason = 'portable_copy';
    }
    if (!blob) continue;
    if (blob.size > portableArchiveLimits.maxFileBytes) { candidate.item.reason = 'file_limit'; continue; }
    if (blob.size > binaryBudget) { candidate.item.reason = 'archive_limit'; continue; }
    const digest = await sha256BlobHex(blob);
    if (digest !== candidate.item.sha256 || digest !== candidate.item.artifactId.slice(7)) { candidate.item.reason = 'integrity_mismatch'; continue; }
    const archivePath = ROOT + '/Library/project-sources/' + safeSegment(candidate.document.projectId, 'project').slice(0, 32)
      + '/' + safeSegment(candidate.document.documentId, 'document').slice(0, 32)
      + '/' + digest.slice(0, 16) + '-' + safeSegment(candidate.item.fileName, 'source').slice(0, 48);
    files.set(archivePath, new Uint8Array(await blob.arrayBuffer()));
    candidate.item.bytesIncluded = true;
    candidate.item.archivePath = archivePath;
    candidate.item.reason = null;
    candidate.item.sizeBytes = blob.size;
    sourceBytes += blob.size;
    binaryBudget -= blob.size;
  }

  const chatIndex = snapshot.chats.map(chat => ({ id: chat.id, title: chat.title || '', projectId: chat.projectId || null, messageCount: chat.messages?.length || 0 }));
  const projectIndex = snapshot.projects.map(project => ({ id: project.id, name: project.name, kind: project.kind || 'general', chatCount: snapshot.chats.filter(chat => chat.projectId === project.id).length }));
  files.set(ROOT + '/Chats/index.json', textFile({ format: 'alandi-chat-index', version: 1, chats: chatIndex }));
  for (const chat of snapshot.chats) {
    const name = safeSegment(chat.title, 'chat') + '-' + safeSegment(chat.id, 'id') + '.json';
    files.set(ROOT + '/Chats/' + name, textFile(chat));
  }
  files.set(ROOT + '/Projects/index.json', textFile({ format: 'alandi-project-index', version: 1, projects: projectIndex }));
  for (const project of snapshot.projects) {
    const bundle = { format: 'alandi-project-bundle', version: 1, exportedAt: snapshot.exportedAt, project, chats: snapshot.chats.filter(chat => chat.projectId === project.id) };
    const name = safeSegment(project.name, 'project') + '-' + safeSegment(project.id, 'id') + '.json';
    files.set(ROOT + '/Projects/' + name, textFile(bundle));
  }
  files.set(ROOT + '/Backups/backup.json', textFile(snapshot));
  files.set(ROOT + '/Backups/memory.json', textFile(snapshot.memory));
  files.set(ROOT + '/Library/README.txt', language() === 'en'
    ? 'Library contains chat attachments and project source files. Available aServi originals and derived artifacts are copied into project-sources/. Imported source copies remain local until you explicitly re-import them into a Gateway. API keys and server credentials are never included.'
    : 'Библиотека содержит вложения чатов и файлы источников проектов. Доступные оригиналы и производные артефакты aServi копируются в project-sources/. Импортированные копии остаются локальными, пока ты явно не добавишь их обратно в Gateway. API-ключи и серверные секреты не включаются.');
  files.set(ROOT + '/Library/attachments-index.json', textFile({
    format: 'alandi-local-attachment-index', version: 1, exportedAt: snapshot.exportedAt, attachments: attachmentIndex
  }));
  files.set(ROOT + '/Library/project-sources-index.json', textFile(projectSourceIndex));
  files.set(ROOT + '/Offline-Core/README.txt', language() === 'en'
    ? 'Reserved for Stage 2. This folder does not contain an Offline Core runtime.'
    : 'Зарезервировано для Этапа 2. Исполняемая версия Offline Core здесь не содержится.');
  files.set(ROOT + '/Exports/README.txt', language() === 'en'
    ? 'Portable exports are plain files. Protect this folder as private data.'
    : 'Переносимые экспорты хранятся обычными файлами. Защищай эту папку как личные данные.');
  const artifactCount = projectSourceIndex.sources.reduce((total, source) => total + source.artifacts.length, 0);
  files.set(ROOT + '/Exports/manifest.json', textFile({
    format: 'alandi-directory-manifest', version: 1, app: 'aLandi', createdAt: snapshot.exportedAt,
    backupPath: ROOT + '/Backups/backup.json', backupSha256: snapshot.sha256,
    counts: {
      chats: snapshot.chats.length, projects: snapshot.projects.length, attachments: attachments.length,
      projectSources: projectSourceIndex.sources.length, projectSourceArtifacts: artifactCount,
      projectSourceBytes: sourceBytes,
      personalMemory: snapshot.memory.records.filter(record => record.scope_id === 'private-memory').length,
      sharedMemory: snapshot.memory.records.filter(record => record.scope_id === 'shared-memory').length
    },
    included: ['chats', 'projects', 'personal-memory', 'shared-memory', 'local-attachment-metadata', 'project-source-metadata', ...(sourceBytes ? ['project-source-artifact-bytes'] : [])],
    excluded: ['provider credentials', 'server configuration', 'file bytes unavailable from aServi', 'files exceeding per-file or archive limits']
  }));
  return { snapshot, files };
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function exportZip() {
  const { files } = await buildWorkspaceFiles();
  const archive = createZip(files);
  downloadBlob(new Blob([archive], { type: 'application/zip' }), 'aLandi-' + new Date().toISOString().slice(0, 10) + '.zip');
  setStatus(copy('zipDone'), 'success');
}

async function writeDirectory(parent, files) {
  let root = parent;
  if (parent.name !== ROOT) {
    let exists = false;
    try { await parent.getDirectoryHandle(ROOT); exists = true; }
    catch (error) { if (error?.name !== 'NotFoundError') throw error; }
    if (exists && !window.confirm(copy('confirmOverwrite'))) throw new DOMException('Cancelled', 'AbortError');
    root = await parent.getDirectoryHandle(ROOT, { create: true });
  } else if (!window.confirm(copy('confirmOverwrite'))) {
    throw new DOMException('Cancelled', 'AbortError');
  }

  for (const [path, content] of files) {
    const parts = path.split('/').slice(1);
    const filename = parts.pop();
    let directory = root;
    for (const segment of parts) directory = await directory.getDirectoryHandle(segment, { create: true });
    const file = await directory.getFileHandle(filename, { create: true });
    const writable = await file.createWritable();
    try {
      await writable.write(content);
      await writable.close();
    } catch (error) {
      try { await writable.abort?.(); } catch (_) {}
      throw error;
    }
  }
}

async function createDirectory() {
  if (typeof window.showDirectoryPicker !== 'function') {
    setStatus(copy('unsupported'), 'warning');
    await exportZip();
    setStatus(copy('unsupported') + ' ' + copy('zipDone'), 'success');
    return;
  }
  const parent = await window.showDirectoryPicker({ id: 'alandi-workspace', mode: 'readwrite' });
  let permission = await parent.queryPermission?.({ mode: 'readwrite' });
  if (permission !== 'granted') permission = await parent.requestPermission?.({ mode: 'readwrite' });
  if (permission !== 'granted') throw new Error('Folder write permission was not granted.');
  const { files } = await buildWorkspaceFiles();
  await writeDirectory(parent, files);
  setStatus(copy('directoryDone'), 'success');
}

function decodeJson(bytes) {
  return JSON.parse(decoder.decode(bytes));
}

async function importFile(file) {
  if (!file) return;
  if (file.size > MAX_IMPORT_BYTES) throw new Error(copy('sizeLimit'));
  let snapshot;
  let archiveEntries = null;
  let attachmentIndex = null;
  let projectSourceIndex = null;
  if (file.name.toLowerCase().endsWith('.json')) {
    snapshot = JSON.parse(await file.text());
  } else {
    archiveEntries = readZip(new Uint8Array(await file.arrayBuffer()));
    const backup = archiveEntries.get(ROOT + '/Backups/backup.json') || archiveEntries.get('Backups/backup.json');
    if (!backup) throw new Error(copy('invalidArchive'));
    snapshot = decodeJson(backup);
    const manifestBytes = archiveEntries.get(ROOT + '/Exports/manifest.json') || archiveEntries.get('Exports/manifest.json');
    if (manifestBytes) {
      const manifest = decodeJson(manifestBytes);
      if (manifest.format !== 'alandi-directory-manifest' || manifest.version !== 1 || manifest.backupSha256 !== snapshot.sha256) {
        throw new Error('The ZIP manifest does not match its backup.');
      }
    }
    const indexBytes = archiveEntries.get(ROOT + '/Library/attachments-index.json');
    if (indexBytes) {
      const index = decodeJson(indexBytes);
      if (index.format !== 'alandi-local-attachment-index' || index.version !== 1 || !Array.isArray(index.attachments) || index.attachments.length > 10000) {
        throw new Error('The ZIP attachment index is invalid.');
      }
      attachmentIndex = index.attachments;
    }
    const sourceIndexBytes = archiveEntries.get(ROOT + '/Library/project-sources-index.json');
    if (sourceIndexBytes) projectSourceIndex = decodeJson(sourceIndexBytes);
  }
  if (!snapshot || !Array.isArray(snapshot.chats) || !Array.isArray(snapshot.projects) || !snapshot.memory) throw new Error(copy('invalidArchive'));
  const memoryCount = Array.isArray(snapshot.memory.records) ? snapshot.memory.records.length : 0;
  const message = copy('confirmImport', { chats: snapshot.chats.length, projects: snapshot.projects.length, memory: memoryCount });
  if (!window.confirm(message)) return;
  const preparedSourceCopies = archiveEntries && projectSourceIndex
    ? await preparePortableProjectSourceCopies(projectSourceIndex, archiveEntries, new Set(snapshot.projects.map(project => project.id)))
    : [];
  const result = await window.AlandiPortableTransfer.importSnapshot(snapshot);
  const attachmentsRestored = archiveEntries && attachmentIndex
    ? await restoreLocalAttachments(attachmentIndex, archiveEntries, new Set(snapshot.chats.map(chat => chat.id)))
    : 0;
  const sourceRestore = await savePortableProjectSourceCopies(preparedSourceCopies);
  const attachmentNote = attachmentsRestored ? ' · ' + (language() === 'en' ? attachmentsRestored + ' attachment(s) restored' : 'Восстановлено вложений: ' + attachmentsRestored) : '';
  const sourceNote = sourceRestore.restored ? ' · ' + (language() === 'en' ? sourceRestore.restored + ' project source file copy/copies restored locally' : 'Локальных копий файлов проектов восстановлено: ' + sourceRestore.restored) : '';
  const conflictNote = sourceRestore.conflicts ? ' · ' + (language() === 'en' ? sourceRestore.conflicts + ' source copy conflict(s) skipped' : 'Конфликтующих копий пропущено: ' + sourceRestore.conflicts) : '';
  setStatus(copy('importDone', { chats: result.chatsAdded, projects: result.projectsAdded, memory: result.memoryAdded, chatsSkipped: result.chatsSkipped || 0, projectsSkipped: result.projectsSkipped || 0 }) + attachmentNote + sourceNote + conflictNote, 'success');
}

async function withBusy(operation) {
  setBusy(true);
  try { await operation(); }
  catch (error) {
    if (error?.name === 'AbortError') setStatus(copy('cancelled'));
    else setStatus(copy('failed') + String(error?.message || error), 'error');
  } finally { setBusy(false); }
}

const ATTACHMENT_DB = 'alandi-chat-attachments-v1';
const ATTACHMENT_STORE = 'attachments';
let localLibraryRecords = new Map();

function openLocalAttachmentDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(ATTACHMENT_DB, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(ATTACHMENT_STORE)) {
        const store = db.createObjectStore(ATTACHMENT_STORE, { keyPath: 'key' });
        store.createIndex('chatId', 'chatId', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('IndexedDB open failed.'));
    request.onblocked = () => reject(new Error('IndexedDB upgrade is blocked by another tab.'));
  });
}

async function listLocalAttachments() {
  const db = await openLocalAttachmentDb();
  try {
    const tx = db.transaction(ATTACHMENT_STORE, 'readonly');
    const request = tx.objectStore(ATTACHMENT_STORE).getAll();
    const records = await new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error || new Error('Attachment read failed.'));
    });
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('Attachment read transaction failed.'));
      tx.onabort = () => reject(tx.error || new Error('Attachment read transaction aborted.'));
    });
    return records.filter(item => item && typeof item.key === 'string' && typeof item.chatId === 'string'
      && typeof item.name === 'string' && typeof item.kind === 'string')
      .sort((a, b) => Number(b.savedAt || 0) - Number(a.savedAt || 0));
  } finally { db.close(); }
}

async function restoreLocalAttachments(index, entries, validChatIds) {
  const restored = [];
  for (const item of index) {
    if (!item || typeof item.id !== 'string' || !item.id || typeof item.chatId !== 'string'
        || !validChatIds.has(item.chatId) || typeof item.name !== 'string'
        || !['image', 'video', 'audio', 'document', 'unsupported'].includes(item.kind)
        || !Number.isSafeInteger(item.size) || item.size < 0 || item.size > 32 * 1024 * 1024
        || item.bytesIncluded !== true || typeof item.archivePath !== 'string') continue;
    const prefix = ROOT + '/Library/attachments/';
    if (!item.archivePath.startsWith(prefix) || item.archivePath.includes('..') || item.archivePath.includes('\\')) continue;
    const bytes = entries.get(item.archivePath);
    if (!(bytes instanceof Uint8Array) || bytes.byteLength !== item.size) continue;
    restored.push({
      key: item.chatId + ':' + item.id, id: item.id, chatId: item.chatId,
      kind: item.kind, name: item.name.slice(0, 240), mime: String(item.mime || '').slice(0, 160),
      size: item.size, savedAt: Number(item.savedAt) || Date.now(),
      file: new Blob([bytes], { type: String(item.mime || 'application/octet-stream').slice(0, 160) })
    });
  }
  if (!restored.length) return 0;
  const db = await openLocalAttachmentDb();
  try {
    const tx = db.transaction(ATTACHMENT_STORE, 'readwrite');
    for (const item of restored) tx.objectStore(ATTACHMENT_STORE).put(item);
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('Attachment restore transaction failed.'));
      tx.onabort = () => reject(tx.error || new Error('Attachment restore transaction aborted.'));
    });
    return restored.length;
  } finally { db.close(); }
}

const PORTABLE_SOURCE_DB = 'alandi-portable-project-source-copies-v1';
const PORTABLE_SOURCE_STORE = 'sources';
let portableProjectSourceRecords = new Map();
let remoteProjectSourceRecords = new Map();

function openPortableProjectSourceDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(PORTABLE_SOURCE_DB, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PORTABLE_SOURCE_STORE)) db.createObjectStore(PORTABLE_SOURCE_STORE, { keyPath: 'key' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Portable project source storage failed.'));
    request.onblocked = () => reject(new Error('Portable project source storage is blocked by another tab.'));
  });
}

async function listPortableProjectSourceCopies() {
  const db = await openPortableProjectSourceDb();
  try {
    const tx = db.transaction(PORTABLE_SOURCE_STORE, 'readonly');
    const request = tx.objectStore(PORTABLE_SOURCE_STORE).getAll();
    const records = await new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error || new Error('Portable source copy read failed.'));
    });
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('Portable source copy transaction failed.'));
      tx.onabort = () => reject(tx.error || new Error('Portable source copy transaction aborted.'));
    });
    return records.filter(item => item && typeof item.key === 'string' && item.file instanceof Blob)
      .sort((a, b) => Number(b.savedAt || 0) - Number(a.savedAt || 0));
  } finally { db.close(); }
}

async function sha256BlobHex(blob) {
  if (!globalThis.crypto?.subtle) throw new Error('Secure SHA-256 is unavailable in this browser.');
  const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function preparePortableProjectSourceCopies(index, entries, validProjectIds) {
  if (!index) return [];
  if (index.format !== 'alandi-project-source-index' || index.version !== 1
      || !Array.isArray(index.sources) || index.sources.length > 2000) {
    throw new Error('The ZIP project source index is invalid.');
  }
  const prepared = [];
  let artifactCount = 0;
  const prefix = ROOT + '/Library/project-sources/';
  for (const source of index.sources) {
    if (!source || typeof source.projectId !== 'string' || !validProjectIds.has(source.projectId)
        || typeof source.documentId !== 'string' || !source.documentId || source.documentId.length > 128
        || !Array.isArray(source.artifacts)) continue;
    for (const artifact of source.artifacts) {
      artifactCount++;
      if (artifactCount > 5000) throw new Error('The ZIP contains too many project source artifacts.');
      if (artifact?.bytesIncluded !== true) continue;
      const artifactId = String(artifact.artifactId || '');
      const size = Number(artifact.sizeBytes);
      const archivePath = String(artifact.archivePath || '');
      if (!/^sha256:[a-f0-9]{64}$/.test(artifactId) || !Number.isSafeInteger(size)
          || size < 1 || size > portableArchiveLimits.maxFileBytes
          || !archivePath.startsWith(prefix) || archivePath.includes('..') || archivePath.includes('\\')) continue;
      const bytes = entries.get(archivePath);
      if (!(bytes instanceof Uint8Array) || bytes.byteLength !== size) continue;
      const blob = new Blob([bytes], { type: String(artifact.mimeType || 'application/octet-stream').slice(0, 160) });
      const digest = await sha256BlobHex(blob);
      if (digest !== artifactId.slice(7) || digest !== String(artifact.sha256 || '')) continue;
      prepared.push({
        key: source.projectId + ':' + source.documentId + ':' + artifactId,
        projectId: source.projectId, projectName: String(source.projectName || source.projectId).slice(0, 160),
        documentId: source.documentId, sourceName: String(source.metadata?.original_name || source.metadata?.derived_name || artifact.fileName || 'Project source').slice(0, 255),
        artifactId, role: artifact.role === 'derived' ? 'derived' : 'original',
        fileName: String(artifact.fileName || 'source.bin').slice(0, 255),
        mime: String(artifact.mimeType || 'application/octet-stream').slice(0, 160),
        size, savedAt: Date.now(), sha256: digest, chunkCount: Number(source.chunkCount) || 0,
        file: blob
      });
    }
  }
  const unique = new Map();
  for (const record of prepared) if (!unique.has(record.key)) unique.set(record.key, record);
  return [...unique.values()];
}

async function savePortableProjectSourceCopies(records) {
  if (!records.length) return { restored: 0, identical: 0, conflicts: 0 };
  const db = await openPortableProjectSourceDb();
  try {
    const readTx = db.transaction(PORTABLE_SOURCE_STORE, 'readonly');
    const request = readTx.objectStore(PORTABLE_SOURCE_STORE).getAll();
    const existing = await new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error || new Error('Portable source copy conflict check failed.'));
    });
    const byKey = new Map(existing.map(item => [item.key, item]));
    const additions = [];
    let identical = 0, conflicts = 0;
    for (const record of records) {
      const previous = byKey.get(record.key);
      if (!previous) additions.push(record);
      else if (previous.sha256 === record.sha256) identical++;
      else conflicts++;
    }
    if (additions.length) {
      const tx = db.transaction(PORTABLE_SOURCE_STORE, 'readwrite');
      for (const record of additions) tx.objectStore(PORTABLE_SOURCE_STORE).add(record);
      await new Promise((resolve, reject) => {
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error || new Error('Portable source copy restore failed.'));
        tx.onabort = () => reject(tx.error || new Error('Portable source copy restore was aborted.'));
      });
    }
    return { restored: additions.length, identical, conflicts };
  } finally { db.close(); }
}

async function deletePortableProjectSourceCopy(key) {
  const db = await openPortableProjectSourceDb();
  try {
    const tx = db.transaction(PORTABLE_SOURCE_STORE, 'readwrite');
    tx.objectStore(PORTABLE_SOURCE_STORE).delete(key);
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('Portable source copy delete failed.'));
      tx.onabort = () => reject(tx.error || new Error('Portable source copy delete was aborted.'));
    });
  } finally { db.close(); }
}

function formatLibrarySize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function localChatTitles() {
  try {
    const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
    return new Map(chats.filter(chat => chat && typeof chat.id === 'string').map(chat => [chat.id, chat.title || chat.id]));
  } catch (_) { return new Map(); }
}

async function downloadLocalAttachment(record) {
  let blob = record.file instanceof Blob ? record.file : null;
  if (!blob && typeof record.dataUrl === 'string' && record.dataUrl.startsWith('data:')) {
    const response = await fetch(record.dataUrl);
    if (response.ok) blob = await response.blob();
  }
  if (!blob) {
    setStatus(copy('libraryUnavailable'), 'warning');
    return;
  }
  downloadBlob(blob, safeSegment(record.name, 'attachment'));
}

function renderRemoteProjectSources(catalog) {
  const list = $('alandiProjectSourcesList'), status = $('alandiProjectSourcesStatus');
  if (!list || !status) return;
  const labels = COPY[language()];
  list.replaceChildren();
  remoteProjectSourceRecords = new Map();
  if (!catalog?.available) {
    status.textContent = catalog?.reason === 'disabled' ? labels.libraryProjectDisabled
      : catalog?.reason === 'not_configured' ? labels.libraryProjectNoGateway : labels.libraryProjectError;
    return;
  }
  const documents = Array.isArray(catalog.documents) ? catalog.documents : [];
  status.textContent = labels.libraryProjectReady.replace('{count}', String(documents.length))
    + (catalog.partial ? ' ' + labels.libraryProjectPartial : '');
  if (!documents.length) {
    const empty = document.createElement('li'); empty.className = 'text-[10px] text-gray-500';
    empty.textContent = labels.libraryProjectEmpty; list.appendChild(empty); return;
  }
  for (const source of documents) {
    const item = document.createElement('li');
    item.className = 'rounded-lg border border-gray-800 bg-gray-950/30 p-2 space-y-2';
    const title = document.createElement('strong');
    title.className = 'block break-words text-[11px] text-gray-200';
    title.textContent = String(source.metadata?.original_name || source.documentId);
    const meta = document.createElement('span');
    meta.className = 'block text-[9px] leading-relaxed text-gray-500';
    const imported = Date.parse(String(source.metadata?.imported_at || ''));
    const date = Number.isFinite(imported) ? new Date(imported).toLocaleString(language() === 'en' ? 'en' : 'ru') : '—';
    meta.textContent = labels.libraryProjectMeta
      .replace('{project}', String(source.projectName || source.projectId))
      .replace('{size}', formatLibrarySize(Number(source.metadata?.size_bytes)))
      .replace('{date}', date)
      .replace('{chunks}', String(Number(source.chunkCount) || 0));
    const actions = document.createElement('div');
    actions.className = 'flex flex-wrap items-center gap-1.5';
    const artifacts = Array.isArray(source.artifacts) ? source.artifacts : [];
    for (const artifact of artifacts) {
      const artifactId = String(artifact?.artifact_id || '');
      if (!/^sha256:[a-f0-9]{64}$/.test(artifactId)) continue;
      const key = source.projectId + ':' + source.documentId + ':' + artifactId;
      remoteProjectSourceRecords.set(key, { projectId: source.projectId, documentId: source.documentId, artifactId });
      const download = document.createElement('button');
      download.type = 'button'; download.dataset.libraryAction = 'download-project-source';
      download.dataset.libraryKey = key;
      download.className = 'min-h-9 rounded-lg border border-cyan-800/60 px-2 py-1.5 text-[10px] text-cyan-200';
      const role = artifact.role === 'derived' ? labels.libraryArtifactDerived : labels.libraryArtifactOriginal;
      download.textContent = labels.libraryDownload + ' · ' + role + ' · ' + formatLibrarySize(Number(artifact.size_bytes));
      actions.appendChild(download);
    }
    if (!artifacts.length) {
      const unavailable = document.createElement('span');
      unavailable.className = 'text-[9px] text-gray-500';
      unavailable.textContent = labels.libraryNoArtifacts;
      actions.appendChild(unavailable);
    }
    const remove = document.createElement('button');
    remove.type = 'button'; remove.dataset.libraryAction = 'delete-project-source';
    remove.dataset.projectId = source.projectId; remove.dataset.documentId = source.documentId;
    remove.className = 'min-h-9 rounded-lg border border-red-900/60 px-2 py-1.5 text-[10px] text-red-200';
    remove.textContent = labels.libraryDelete;
    actions.appendChild(remove);
    item.append(title, meta, actions);
    list.appendChild(item);
  }
}

async function renderPortableProjectSourceCopies() {
  const list = $('alandiPortableProjectSourcesList'), status = $('alandiPortableProjectSourcesStatus');
  if (!list || !status) return;
  const labels = COPY[language()];
  list.replaceChildren();
  const records = await listPortableProjectSourceCopies();
  portableProjectSourceRecords = new Map(records.map(record => [record.key, record]));
  status.textContent = labels.libraryPortableReady.replace('{count}', String(records.length));
  if (!records.length) {
    const empty = document.createElement('li'); empty.className = 'text-[10px] text-gray-500';
    empty.textContent = labels.libraryPortableEmpty; list.appendChild(empty); return;
  }
  for (const record of records) {
    const item = document.createElement('li');
    item.className = 'flex items-center justify-between gap-2 rounded-lg border border-gray-800 bg-gray-950/30 p-2';
    const details = document.createElement('div'); details.className = 'min-w-0 flex-1';
    const name = document.createElement('strong'); name.className = 'block truncate text-[11px] text-gray-200'; name.textContent = record.fileName;
    const meta = document.createElement('span'); meta.className = 'block truncate text-[9px] text-gray-500';
    const date = Number.isFinite(Number(record.savedAt)) ? new Date(Number(record.savedAt)).toLocaleString(language() === 'en' ? 'en' : 'ru') : '—';
    meta.textContent = [record.projectName || record.projectId, record.role === 'derived' ? labels.libraryArtifactDerived : labels.libraryArtifactOriginal, formatLibrarySize(record.size), date].join(' · ');
    details.append(name, meta);
    const actions = document.createElement('div'); actions.className = 'flex shrink-0 gap-1';
    const download = document.createElement('button'); download.type = 'button'; download.dataset.libraryAction = 'download-portable-source';
    download.dataset.libraryKey = record.key; download.className = 'rounded-lg border border-gray-700 px-2 py-1.5 text-[10px]'; download.textContent = labels.libraryDownload;
    const remove = document.createElement('button'); remove.type = 'button'; remove.dataset.libraryAction = 'remove-portable-source';
    remove.dataset.libraryKey = record.key; remove.className = 'rounded-lg border border-gray-700 px-2 py-1.5 text-[10px]'; remove.textContent = labels.libraryRemoveCopy;
    actions.append(download, remove); item.append(details, actions); list.appendChild(item);
  }
}

async function renderLocalLibrary() {
  const list = $('alandiLocalLibraryList'), status = $('alandiLocalLibraryStatus');
  if (!list || !status) return;
  const labels = COPY[language()];
  list.replaceChildren();
  try {
    const records = await listLocalAttachments();
    localLibraryRecords = new Map(records.map(record => [record.key, record]));
    const titles = localChatTitles();
    status.textContent = labels.libraryReady + records.length;
    if (!records.length) {
      const empty = document.createElement('li'); empty.className = 'text-[10px] text-gray-500';
      empty.textContent = labels.libraryEmpty; list.appendChild(empty);
    } else {
      for (const record of records) {
        const item = document.createElement('li');
        item.className = 'flex items-center justify-between gap-2 rounded-lg border border-gray-800 bg-gray-950/30 p-2';
        const details = document.createElement('div'); details.className = 'min-w-0 flex-1';
        const name = document.createElement('strong'); name.className = 'block truncate text-[11px] text-gray-200'; name.textContent = record.name;
        const meta = document.createElement('span'); meta.className = 'block truncate text-[9px] text-gray-500';
        const date = Number.isFinite(Number(record.savedAt)) ? new Date(Number(record.savedAt)).toLocaleString(language() === 'en' ? 'en' : 'ru') : '—';
        meta.textContent = labels.libraryMeta.replace('{kind}', String(record.kind)).replace('{size}', formatLibrarySize(record.size))
          .replace('{date}', date).replace('{chat}', titles.get(record.chatId) || record.chatId);
        details.append(name, meta);
        const button = document.createElement('button'); button.type = 'button'; button.dataset.libraryAction = 'download';
        button.dataset.libraryKey = record.key; button.className = 'shrink-0 rounded-lg border border-gray-700 px-2 py-1.5 text-[10px] text-gray-200';
        button.textContent = labels.libraryDownload;
        button.disabled = !(record.file instanceof Blob) && !(typeof record.dataUrl === 'string' && record.dataUrl.startsWith('data:'));
        item.append(details, button); list.appendChild(item);
      }
    }
  } catch (error) { status.textContent = labels.libraryError + String(error?.message || error); }
  let catalog = { available: false, reason: 'not_configured', documents: [] };
  try { catalog = await window.AlandiPortableTransfer?.listProjectSources?.() || catalog; } catch (_) {}
  renderRemoteProjectSources(catalog);
  try { await renderPortableProjectSourceCopies(); }
  catch (error) {
    const portableStatus = $('alandiPortableProjectSourcesStatus');
    if (portableStatus) portableStatus.textContent = labels.libraryError + String(error?.message || error);
  }
}

function updateLabels() {
  const labels = COPY[language()];
  const mapping = [
    ['alandiPortableHeading', 'heading'], ['alandiDirectoryButton', 'directory'],
    ['alandiZipExportButton', 'zipExport'], ['alandiZipImportButton', 'zipImport'],
    ['alandiLocalLibraryHeading', 'libraryHeading'], ['alandiLocalLibraryRefresh', 'libraryRefresh'],
    ['alandiProjectSourcesHeading', 'libraryProjectHeading'], ['alandiPortableProjectSourcesHeading', 'libraryPortableHeading']
  ];
  for (const [id, key] of mapping) if ($(id)) $(id).textContent = labels[key];
  const privacy = $('alandiPortablePrivacy');
  if (privacy) privacy.textContent = labels.privacy;
}

function init() {
  const directoryButton = $('alandiDirectoryButton');
  const exportButton = $('alandiZipExportButton');
  const importButton = $('alandiZipImportButton');
  const importInput = $('alandiPortableImportFile');
  if (!directoryButton || !exportButton || !importButton || !importInput) return;

  directoryButton.addEventListener('click', () => withBusy(createDirectory));
  exportButton.addEventListener('click', () => withBusy(exportZip));
  $('alandiLocalLibraryRefresh')?.addEventListener('click', () => void renderLocalLibrary());
  $('alandiLocalLibrary')?.addEventListener('toggle', event => { if (event.currentTarget.open) void renderLocalLibrary(); });
  $('alandiLocalLibraryList')?.addEventListener('click', event => {
    const button = event.target.closest('[data-library-action="download"]');
    if (!button) return;
    const record = localLibraryRecords.get(button.dataset.libraryKey);
    if (record) void downloadLocalAttachment(record).catch(error => setStatus(copy('libraryError') + String(error?.message || error), 'error'));
  });
  $('alandiProjectSourcesList')?.addEventListener('click', async event => {
    const button = event.target.closest('button[data-library-action]');
    if (!button) return;
    if (button.dataset.libraryAction === 'download-project-source') {
      const record = remoteProjectSourceRecords.get(button.dataset.libraryKey);
      if (!record) return;
      try {
        const result = await window.AlandiPortableTransfer.readProjectSourceArtifact(record.projectId, record.documentId, record.artifactId);
        downloadBlob(result.blob, safeSegment(result.fileName, 'project-source'));
      } catch (error) { const status = $('alandiProjectSourcesStatus'); if (status) status.textContent = COPY[language()].libraryProjectError + String(error?.message || error); }
    } else if (button.dataset.libraryAction === 'delete-project-source') {
      if (!window.confirm(COPY[language()].libraryDeleteConfirm)) return;
      try {
        await window.AlandiPortableTransfer.removeProjectSource(button.dataset.projectId, button.dataset.documentId);
        await renderLocalLibrary();
      } catch (error) { const status = $('alandiProjectSourcesStatus'); if (status) status.textContent = COPY[language()].libraryProjectError + String(error?.message || error); }
    }
  });
  $('alandiPortableProjectSourcesList')?.addEventListener('click', async event => {
    const button = event.target.closest('button[data-library-action]');
    if (!button) return;
    const record = portableProjectSourceRecords.get(button.dataset.libraryKey);
    if (!record) return;
    if (button.dataset.libraryAction === 'download-portable-source') downloadBlob(record.file, safeSegment(record.fileName, 'project-source'));
    else if (button.dataset.libraryAction === 'remove-portable-source') {
      await deletePortableProjectSourceCopy(record.key);
      await renderPortableProjectSourceCopies();
    }
  });
  importButton.addEventListener('click', () => importInput.click());
  importInput.addEventListener('change', () => {
    const file = importInput.files?.[0];
    importInput.value = '';
    if (file) void withBusy(() => importFile(file));
  });
  updateLabels();
  setStatus(COPY[language()].ready);
  new MutationObserver(updateLabels).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
else init();

window.AlandiLocalDirectory = Object.freeze({ createZip, readZip, buildWorkspaceFiles, exportZip, createDirectory, importFile, listLocalAttachments, renderLocalLibrary, restoreLocalAttachments });