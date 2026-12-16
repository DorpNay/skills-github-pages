import { createZip, readZip, portableArchiveLimits } from './portable-archive.mjs';

const ROOT = 'aLandi';
const MAX_IMPORT_BYTES = portableArchiveLimits.maxTotalBytes + 4 * 1024 * 1024;
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });
const $ = id => document.getElementById(id);

const COPY = {
  ru: {
    heading: 'Папка aLandi',
    directory: 'Создать папку',
    zipExport: 'Скачать ZIP',
    zipImport: 'Импортировать ZIP aLandi',
    privacy: 'Без API-ключей и токенов. Удалённые исходники и байты вложений не копируются. Архив не зашифрован.',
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
    heading: 'aLandi folder',
    directory: 'Create folder',
    zipExport: 'Download ZIP',
    zipImport: 'Import aLandi ZIP',
    privacy: 'No API keys or tokens. Remote sources and attachment bytes are not copied. The archive is not encrypted.',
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
    ? 'Reserved for local source files. Files stored in a remote aServi Project Sources library and attachment bytes are not copied into this browser backup. Download those artifacts explicitly from their source cards.'
    : 'Папка для локальных исходников. Файлы из удалённой библиотеки Project Sources на aServi и байты вложений не копируются в резервную копию браузера. Скачивай такие артефакты отдельно из карточек источников.');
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
      chats: snapshot.chats.length, projects: snapshot.projects.length,
      personalMemory: snapshot.memory.records.filter(record => record.scope_id === 'private-memory').length,
      sharedMemory: snapshot.memory.records.filter(record => record.scope_id === 'shared-memory').length
    },
    included: ['chats', 'projects', 'personal-memory', 'shared-memory'],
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

function updateLabels() {
  const labels = COPY[language()];
  const mapping = [
    ['alandiPortableHeading', 'heading'], ['alandiDirectoryButton', 'directory'],
    ['alandiZipExportButton', 'zipExport'], ['alandiZipImportButton', 'zipImport']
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

window.AlandiLocalDirectory = Object.freeze({ createZip, readZip, buildWorkspaceFiles, exportZip, createDirectory, importFile });