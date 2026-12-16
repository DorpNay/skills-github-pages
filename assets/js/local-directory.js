import { createZip, readZip, portableArchiveLimits } from './portable-archive.mjs';

const ROOT = 'aLandi';
const MAX_IMPORT_BYTES = portableArchiveLimits.maxTotalBytes + 4 * 1024 * 1024;
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });
const $ = id => document.getElementById(id);

const COPY = {
  ru: {
    libraryHeading: 'Локальная библиотека вложений',
    libraryRefresh: 'Обновить',
    libraryReady: 'Вложения чатов, сохранённые в этом браузере.',
    libraryEmpty: 'Локальных вложений пока нет.',
    libraryError: 'Не удалось прочитать локальную библиотеку: ',
    libraryDownload: 'Скачать',
    libraryUnavailable: 'Байты файла недоступны; выбери исходник повторно.',
    libraryMeta: '{kind} · {size} · {date} · {chat}',
    heading: 'Папка aLandi',
    directory: 'Создать папку',
    zipExport: 'Скачать ZIP',
    zipImport: 'Импортировать ZIP aLandi',
    privacy: 'Без API-ключей и токенов. Удалённые исходники и байты вложений не копируются; локальные вложения скачиваются отдельно из библиотеки. Архив не зашифрован.',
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
    libraryHeading: 'Local attachment library',
    libraryRefresh: 'Refresh',
    libraryReady: 'Chat attachments saved in this browser.',
    libraryEmpty: 'No local attachments yet.',
    libraryError: 'Could not read the local library: ',
    libraryDownload: 'Download',
    libraryUnavailable: 'File bytes are unavailable; select the original again.',
    libraryMeta: '{kind} · {size} · {date} · {chat}',
    heading: 'aLandi folder',
    directory: 'Create folder',
    zipExport: 'Download ZIP',
    zipImport: 'Import aLandi ZIP',
    privacy: 'No API keys or tokens. Remote sources and attachment bytes are not copied; download local attachments separately from the library. The archive is not encrypted.',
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
  const files = new Map();
  const chatIndex = snapshot.chats.map(chat => ({ id: chat.id, title: chat.title || '', projectId: chat.projectId || null, messageCount: chat.messages?.length || 0 }));
  const projectIndex = snapshot.projects.map(project => ({ id: project.id, name: project.name, kind: project.kind || 'general', chatCount: snapshot.chats.filter(chat => chat.projectId === project.id).length }));

  files.set(ROOT + '/Chats/index.json', textFile({ format: 'alandi-chat-index', version: 1, chats: chatIndex }));
  for (const chat of snapshot.chats) {
    const name = safeSegment(chat.title, 'chat') + '-' + safeSegment(chat.id, 'id') + '.json';
    files.set(ROOT + '/Chats/' + name, textFile(chat));
  }

  files.set(ROOT + '/Projects/index.json', textFile({ format: 'alandi-project-index', version: 1, projects: projectIndex }));
  for (const project of snapshot.projects) {
    const bundle = {
      format: 'alandi-project-bundle', version: 1, exportedAt: snapshot.exportedAt,
      project, chats: snapshot.chats.filter(chat => chat.projectId === project.id)
    };
    const name = safeSegment(project.name, 'project') + '-' + safeSegment(project.id, 'id') + '.json';
    files.set(ROOT + '/Projects/' + name, textFile(bundle));
  }

  files.set(ROOT + '/Backups/backup.json', textFile(snapshot));
  files.set(ROOT + '/Backups/memory.json', textFile(snapshot.memory));
  files.set(ROOT + '/Library/README.txt', language() === 'en'
    ? 'Reserved for local source files. The attachment index records chat-scoped metadata only; attachment bytes and remote aServi Project Sources files are not copied. Download local attachments from the in-app library and remote artifacts from their source cards.'
    : 'Папка для локальных исходников. Индекс вложений содержит только metadata по чатам; байты вложений и файлы удалённой Project Sources на aServi не копируются. Скачивай локальные вложения из библиотеки приложения, удалённые артефакты — из карточек источников.');
  files.set(ROOT + '/Library/attachments-index.json', textFile({
    format: 'alandi-local-attachment-index', version: 1, exportedAt: snapshot.exportedAt,
    attachments: attachments.map(item => ({
      id: item.id, chatId: item.chatId, kind: item.kind, name: item.name,
      mime: item.mime || '', size: Number(item.size) || 0, savedAt: Number(item.savedAt) || null,
      bytesIncluded: false
    }))
  }));
  files.set(ROOT + '/Offline-Core/README.txt', language() === 'en'
    ? 'Reserved for Stage 2. This folder does not contain an Offline Core runtime.'
    : 'Зарезервировано для Этапа 2. Исполняемая версия Offline Core здесь не содержится.');
  files.set(ROOT + '/Exports/README.txt', language() === 'en'
    ? 'Portable exports are plain files. Protect this folder as private data.'
    : 'Переносимые экспорты хранятся обычными файлами. Защищай эту папку как личные данные.');
  files.set(ROOT + '/Exports/manifest.json', textFile({
    format: 'alandi-directory-manifest', version: 1, app: 'aLandi', createdAt: snapshot.exportedAt,
    backupPath: ROOT + '/Backups/backup.json', backupSha256: snapshot.sha256,
    counts: {
      chats: snapshot.chats.length, projects: snapshot.projects.length, attachments: attachments.length,
      personalMemory: snapshot.memory.records.filter(record => record.scope_id === 'private-memory').length,
      sharedMemory: snapshot.memory.records.filter(record => record.scope_id === 'shared-memory').length
    },
    included: ['chats', 'projects', 'personal-memory', 'shared-memory', 'local-attachment-metadata'],
    excluded: ['provider credentials', 'remote source file bytes', 'attachment bytes', 'server configuration']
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
  if (file.name.toLowerCase().endsWith('.json')) {
    snapshot = JSON.parse(await file.text());
  } else {
    const entries = readZip(new Uint8Array(await file.arrayBuffer()));
    const backup = entries.get(ROOT + '/Backups/backup.json') || entries.get('Backups/backup.json');
    if (!backup) throw new Error(copy('invalidArchive'));
    snapshot = decodeJson(backup);
    const manifestBytes = entries.get(ROOT + '/Exports/manifest.json') || entries.get('Exports/manifest.json');
    if (manifestBytes) {
      const manifest = decodeJson(manifestBytes);
      if (manifest.format !== 'alandi-directory-manifest' || manifest.version !== 1 || manifest.backupSha256 !== snapshot.sha256) {
        throw new Error('The ZIP manifest does not match its backup.');
      }
    }
  }
  if (!snapshot || !Array.isArray(snapshot.chats) || !Array.isArray(snapshot.projects) || !snapshot.memory) throw new Error(copy('invalidArchive'));
  const memoryCount = Array.isArray(snapshot.memory.records) ? snapshot.memory.records.length : 0;
  const message = copy('confirmImport', { chats: snapshot.chats.length, projects: snapshot.projects.length, memory: memoryCount });
  if (!window.confirm(message)) return;
  const result = await window.AlandiPortableTransfer.importSnapshot(snapshot);
  setStatus(copy('importDone', { chats: result.chatsAdded, projects: result.projectsAdded, memory: result.memoryAdded, chatsSkipped: result.chatsSkipped || 0, projectsSkipped: result.projectsSkipped || 0 }), 'success');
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

async function renderLocalLibrary() {
  const list = $('alandiLocalLibraryList');
  const status = $('alandiLocalLibraryStatus');
  if (!list || !status) return;
  const labels = COPY[language()];
  list.replaceChildren();
  try {
    const records = await listLocalAttachments();
    localLibraryRecords = new Map(records.map(record => [record.key, record]));
    const titles = localChatTitles();
    status.textContent = labels.libraryReady + ' ' + records.length;
    if (!records.length) {
      const empty = document.createElement('li');
      empty.className = 'text-[10px] text-gray-500';
      empty.textContent = labels.libraryEmpty;
      list.appendChild(empty);
      return;
    }
    const fragment = document.createDocumentFragment();
    for (const record of records) {
      const item = document.createElement('li');
      item.className = 'flex items-center justify-between gap-2 rounded-lg border border-gray-800 bg-gray-950/30 p-2';
      const details = document.createElement('div');
      details.className = 'min-w-0 flex-1';
      const name = document.createElement('strong');
      name.className = 'block truncate text-[11px] text-gray-200';
      name.textContent = record.name;
      const meta = document.createElement('span');
      meta.className = 'block truncate text-[9px] text-gray-500';
      const date = Number.isFinite(Number(record.savedAt)) ? new Date(Number(record.savedAt)).toLocaleString(language() === 'en' ? 'en' : 'ru') : '—';
      meta.textContent = labels.libraryMeta
        .replace('{kind}', String(record.kind))
        .replace('{size}', formatLibrarySize(record.size))
        .replace('{date}', date)
        .replace('{chat}', titles.get(record.chatId) || record.chatId);
      details.append(name, meta);
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.libraryAction = 'download';
      button.dataset.libraryKey = record.key;
      button.className = 'shrink-0 rounded-lg border border-gray-700 px-2 py-1.5 text-[10px] text-gray-200';
      button.textContent = labels.libraryDownload;
      button.disabled = !(record.file instanceof Blob) && !(typeof record.dataUrl === 'string' && record.dataUrl.startsWith('data:'));
      item.append(details, button);
      fragment.appendChild(item);
    }
    list.appendChild(fragment);
  } catch (error) {
    status.textContent = labels.libraryError + String(error?.message || error);
  }
}

function updateLabels() {
  const labels = COPY[language()];
  const mapping = [
    ['alandiPortableHeading', 'heading'], ['alandiDirectoryButton', 'directory'],
    ['alandiZipExportButton', 'zipExport'], ['alandiZipImportButton', 'zipImport'],
    ['alandiLocalLibraryHeading', 'libraryHeading'], ['alandiLocalLibraryRefresh', 'libraryRefresh']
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

window.AlandiLocalDirectory = Object.freeze({ createZip, readZip, buildWorkspaceFiles, exportZip, createDirectory, importFile, listLocalAttachments, renderLocalLibrary });