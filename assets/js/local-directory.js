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
    libraryReady: 'Локальные вложения и восстановленные копии файлов проектов.',
    libraryEmpty: 'Локальных вложений пока нет.',
    libraryError: 'Не удалось прочитать локальную библиотеку: ',
    libraryDownload: 'Скачать',
    libraryDelete: 'Удалить',
    libraryDeleteConfirm: 'Удалить локальную копию этого вложения? Сообщения чата останутся без изменений.',
    libraryDeleteDone: 'Локальная копия вложения удалена.',
    libraryDeleteProjectSourceConfirm: 'Удалить только локальную копию файла проекта? Исходник на aServi останется без изменений.',
    libraryDeleteProjectSourceDone: 'Локальная копия файла проекта удалена; исходник на aServi не изменён.',
    libraryUnavailable: 'Байты файла недоступны; выбери исходник повторно.',
    libraryMeta: '{kind} · {size} · {date} · {chat}',
    remoteHeading: 'Источники проектов · aServi',
    remoteProject: 'Проект',
    remoteChooseProject: 'Выбери проект',
    remoteReady: 'Выбери проект, чтобы просмотреть сохранённые на aServi источники.',
    remoteLoading: 'Загружаю источники проекта…',
    remoteEmpty: 'В этом проекте пока нет удалённых источников.',
    remoteUnavailable: 'Источники недоступны: подключи aServi и включи RAG/извлечение документов.',
    remoteError: 'Не удалось загрузить источники: ',
    remoteDownload: 'Скачать',
    remoteDelete: 'Удалить',
    remoteDeleteConfirm: 'Удалить этот источник и связанные оригинальные/производные файлы с aServi?',
    remoteDeleteDone: 'Источник удалён с aServi.',
    remoteMeta: '{size} · {chunks} фрагм. · {parser} · {date}',
    remoteNotice: 'Исходники остаются на aServi; доступные файлы включаются в локальный ZIP при явном экспорте.',
    heading: 'Папка aLandi',
    directory: 'Создать папку',
    zipExport: 'Скачать ZIP',
    zipImport: 'Импортировать ZIP aLandi',
    privacy: 'Без API-ключей и токенов. Локальные вложения и доступные файлы Project Sources копируются в экспорт. Архив не зашифрован.',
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
    sizeLimit: 'Архив превышает допустимый размер 64 МиБ.',
    entryLimit: 'В архиве слишком много файлов и папок; раздели перенос на несколько экспортов.',
    storageFull: 'Недостаточно места в хранилище браузера или на устройстве. Перенос остановлен; часть данных могла успеть восстановиться. aLandi ничего автоматически не удалял. Проверь данные, создай резервную копию и освободи место перед повтором.',
    storageUnsupported: 'Браузер не предоставляет сведения о локальном хранилище. Важные данные всё равно нужно регулярно экспортировать.',
    storageReadError: 'Не удалось получить сведения о локальном хранилище: ',
    storagePersistGranted: 'Браузер подтвердил режим постоянного хранения. Это снижает риск автоматического вытеснения, но не заменяет резервную копию.',
    storagePersistDenied: 'Браузер не подтвердил постоянное хранение. Локальные данные могут быть удалены браузером; экспортируй резервную копию.',
    storagePersistUnavailable: 'Этот браузер не поддерживает запрос постоянного хранения. Экспортируй резервную копию в выбранную папку или ZIP.',
    storageUsage: 'Занято примерно {usage} из {quota} ({ratio}%). Оценка приблизительная.',
    storageWarn80: ' Использовано не менее 80% оценочной квоты.',
    storageWarn95: ' Критически мало свободного места: использовано не менее 95% оценочной квоты. Сначала экспортируй данные и освободи место.',
    storageBackupReminder: ' Постоянное хранение не является резервной копией: сохраняй ZIP/папку отдельно от этого браузерного профиля.',
  },
  en: {
    libraryHeading: 'Local attachment library',
    libraryRefresh: 'Refresh',
    libraryReady: 'Local attachments and restored project-file copies on this device.',
    libraryEmpty: 'No local attachments yet.',
    libraryError: 'Could not read the local library: ',
    libraryDownload: 'Download',
    libraryDelete: 'Delete',
    libraryDeleteConfirm: 'Delete this local attachment copy? Chat messages will remain unchanged.',
    libraryDeleteDone: 'Local attachment copy deleted.',
    libraryDeleteProjectSourceConfirm: 'Delete only this local project-file copy? The source on aServi will remain unchanged.',
    libraryDeleteProjectSourceDone: 'Local project-file copy deleted; the aServi source was not changed.',
    libraryUnavailable: 'File bytes are unavailable; select the original again.',
    libraryMeta: '{kind} · {size} · {date} · {chat}',
    remoteHeading: 'Project sources · aServi',
    remoteProject: 'Project',
    remoteChooseProject: 'Choose a project',
    remoteReady: 'Choose a project to view sources stored on aServi.',
    remoteLoading: 'Loading project sources…',
    remoteEmpty: 'This project has no remote sources yet.',
    remoteUnavailable: 'Sources are unavailable: connect aServi and enable RAG/document extraction.',
    remoteError: 'Could not load project sources: ',
    remoteDownload: 'Download',
    remoteDelete: 'Delete',
    remoteDeleteConfirm: 'Delete this source and its original/derived files from aServi?',
    remoteDeleteDone: 'Source deleted from aServi.',
    remoteMeta: '{size} · {chunks} chunks · {parser} · {date}',
    remoteNotice: 'Sources stay on aServi; available files are copied into the local ZIP when you explicitly export.',
    heading: 'aLandi folder',
    directory: 'Create folder',
    zipExport: 'Download ZIP',
    zipImport: 'Import aLandi ZIP',
    privacy: 'No API keys or tokens. Local attachments and available Project Source files are copied into the export. The archive is not encrypted.',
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
    sizeLimit: 'The archive exceeds the 64 MiB limit.',
    entryLimit: 'The archive contains too many files and folders; split the transfer into smaller exports.',
    storageFull: 'Browser or device storage is full. The transfer stopped; some data may already have been restored. aLandi did not delete anything automatically. Check your data, create a backup and free space before retrying.',
    storageUnsupported: 'This browser does not expose local storage status. Export important data regularly.',
    storageReadError: 'Could not read local storage status: ',
    storagePersistGranted: 'The browser confirmed persistent storage mode. This reduces automatic-eviction risk but does not replace a backup.',
    storagePersistDenied: 'The browser did not grant persistent storage. Browser-managed data may be evicted; export a backup.',
    storagePersistUnavailable: 'This browser cannot request persistent storage. Export a backup to a chosen folder or ZIP.',
    storageUsage: 'Approximately {usage} of {quota} used ({ratio}%). This is an estimate.',
    storageWarn80: ' At least 80% of the estimated quota is in use.',
    storageWarn95: ' Critically low free space: at least 95% of the estimated quota is in use. Export your data and free space first.',
    storageBackupReminder: ' Persistent mode is not a backup: keep a ZIP/folder copy outside this browser profile.',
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

function archiveSegment(value, fallback, maxLength = 40) {
  const safe = safeSegment(value, fallback);
  if (safe.length <= maxLength) return safe;
  return safe.slice(0, maxLength - 9) + '-' + safe.slice(-8);
}

function recordTimestamp(record) {
  const messages = Array.isArray(record?.messages) ? record.messages : [];
  const lastMessage = messages.length ? messages[messages.length - 1] : null;
  const candidates = [
    record?.updatedAt, record?.lastMessageAt, record?.savedAt, record?.addedAt, lastMessage?.createdAt,
    lastMessage?.timestamp, record?.createdAt, record?.created_at, record?.timestamp
  ];
  for (const value of candidates) {
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
      return value < 1_000_000_000_000 ? value * 1000 : value;
    }
    if (typeof value === 'string' && value.trim()) {
      const numeric = Number(value);
      if (Number.isFinite(numeric) && numeric > 0) return numeric < 1_000_000_000_000 ? numeric * 1000 : numeric;
      const parsed = Date.parse(value);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return null;
}

function chronologyFolder(record) {
  const timestamp = recordTimestamp(record);
  if (timestamp === null) return 'undated';
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) return 'undated';
  return date.getUTCFullYear() + '/' + String(date.getUTCMonth() + 1).padStart(2, '0');
}

function chronological(records) {
  return [...records].sort((left, right) => {
    const a = recordTimestamp(left), b = recordTimestamp(right);
    if (a === null && b === null) return String(left.id || '').localeCompare(String(right.id || ''));
    if (a === null) return 1;
    if (b === null) return -1;
    return a - b || String(left.id || '').localeCompare(String(right.id || ''));
  });
}

function textFile(value) {
  return typeof value === 'string' ? value : JSON.stringify(value, null, 2);
}

async function sha256Hex(value) {
  const bytes = value instanceof Uint8Array ? value : new Uint8Array(await value.arrayBuffer());
  if (!globalThis.crypto?.subtle) throw new Error('SHA-256 verification is unavailable in this browser context.');
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

function fileByteLength(value) {
  return typeof value === 'string' ? encoder.encode(value).byteLength : Number(value?.byteLength) || 0;
}

function reserveArchivePath(entrySet, path) {
  const parts = String(path).split('/');
  const additions = [];
  for (let index = 1; index < parts.length; index += 1) {
    const directory = parts.slice(0, index).join('/') + '/';
    if (!entrySet.has(directory)) additions.push(directory);
  }
  if (!entrySet.has(path)) additions.push(path);
  if (entrySet.size + additions.length > portableArchiveLimits.maxEntries) return false;
  for (const entry of additions) entrySet.add(entry);
  return true;
}

async function buildWorkspaceFiles() {
  const transfer = window.AlandiPortableTransfer;
  if (!transfer?.exportSnapshot) throw new Error('aLandi portable data bridge is unavailable.');
  const snapshot = await transfer.exportSnapshot();
  const attachments = chronological(await listLocalAttachments());
  const files = new Map();
  const attachmentIndex = [];
  const localCandidates = [];
  for (const item of attachments) {
    let blob = item.file instanceof Blob ? item.file : null;
    if (!blob && typeof item.dataUrl === 'string' && item.dataUrl.startsWith('data:')) {
      try { const response = await fetch(item.dataUrl); if (response.ok) blob = await response.blob(); } catch (_) {}
    }
    let framesIncluded = false;
    if (!blob && item.kind === 'video' && Array.isArray(item.frames) && item.frames.length) {
      blob = new Blob([JSON.stringify({ source: item.name, frames: item.frames }, null, 2)], { type: 'application/json' });
      framesIncluded = true;
    }
    const safeChatId = safeSegment(item.chatId, 'chat');
    const safeId = safeSegment(item.id, 'attachment');
    const safeName = safeSegment(item.name, 'file') + (framesIncluded ? '.frames.json' : '');
    const archivePath = ROOT + '/Library/' + chronologyFolder(item) + '/attachments/' + safeChatId + '/' + safeId + '/' + safeName;
    const entry = {
      id: item.id, chatId: item.chatId, chatTitle: String(item.chatTitle || '').slice(0, 120),
      isLibraryItem: item.isLibraryItem === true, kind: item.kind, name: item.name,
      mime: item.mime || '', size: Number(item.size) || 0, archiveSize: blob ? blob.size : null,
      framesIncluded, savedAt: Number(item.savedAt) || null, chronology: chronologyFolder(item),
      bytesIncluded: false, archivePath: null, reason: blob ? null : 'bytes_unavailable'
    };
    attachmentIndex.push(entry);
    if (blob && blob.size <= portableArchiveLimits.maxFileBytes) localCandidates.push({ entry, archivePath, blob });
    else if (blob) entry.reason = 'file_limit';
  }

  const chats = chronological(snapshot.chats);
  const projects = chronological(snapshot.projects);
  const chatIndex = chats.map(chat => ({
    id: chat.id, title: chat.title || '', projectId: chat.projectId || null,
    messageCount: chat.messages?.length || 0, createdAt: chat.createdAt || null,
    updatedAt: chat.updatedAt || null, chronology: chronologyFolder(chat),
    path: ROOT + '/Chats/' + chronologyFolder(chat) + '/' + safeSegment(chat.title, 'chat') + '-' + safeSegment(chat.id, 'id') + '.json'
  }));
  const projectIndex = projects.map(project => ({
    id: project.id, name: project.name, kind: project.kind || 'general',
    chatCount: chats.filter(chat => chat.projectId === project.id).length,
    createdAt: project.createdAt || null, updatedAt: project.updatedAt || null,
    chronology: chronologyFolder(project),
    path: ROOT + '/Projects/' + chronologyFolder(project) + '/' + safeSegment(project.name, 'project') + '-' + safeSegment(project.id, 'id') + '.json'
  }));

  files.set(ROOT + '/Chats/index.json', textFile({ format: 'alandi-chat-index', version: 2, ordering: 'activity-ascending-utc', chats: chatIndex }));
  for (const chat of chats) {
    const name = safeSegment(chat.title, 'chat') + '-' + safeSegment(chat.id, 'id') + '.json';
    files.set(ROOT + '/Chats/' + chronologyFolder(chat) + '/' + name, textFile(chat));
  }
  files.set(ROOT + '/Projects/index.json', textFile({ format: 'alandi-project-index', version: 2, ordering: 'activity-ascending-utc', projects: projectIndex }));
  for (const project of projects) {
    const bundle = { format: 'alandi-project-bundle', version: 1, exportedAt: snapshot.exportedAt, project, chats: chats.filter(chat => chat.projectId === project.id) };
    const name = safeSegment(project.name, 'project') + '-' + safeSegment(project.id, 'id') + '.json';
    files.set(ROOT + '/Projects/' + chronologyFolder(project) + '/' + name, textFile(bundle));
  }

  const exportTimestamp = snapshot.exportedAt || new Date().toISOString();
  const exportFolder = chronologyFolder({ createdAt: exportTimestamp });
  const exportStamp = safeSegment(exportTimestamp, 'snapshot');
  const backupPath = ROOT + '/Backups/' + exportFolder + '/workspace-' + exportStamp + '.json';
  const memoryPath = ROOT + '/Backups/' + exportFolder + '/memory-' + exportStamp + '.json';
  const backupText = textFile(snapshot);
  const memoryText = textFile(snapshot.memory);
  files.set(ROOT + '/Backups/backup.json', backupText);
  files.set(ROOT + '/Backups/memory.json', memoryText);
  files.set(backupPath, backupText);
  files.set(memoryPath, memoryText);
  files.set(ROOT + '/Backups/index.json', textFile({
    format: 'alandi-backup-index', version: 2, ordering: 'activity-ascending-utc',
    backups: [{ exportedAt: exportTimestamp, chronology: exportFolder, path: backupPath, memoryPath,
      chatCount: chats.length, projectCount: projects.length, attachmentCount: attachments.length }]
  }));
  files.set(ROOT + '/Backups/README.txt', textFile('Backups\\n\\nChronological snapshots are stored in Backups/YYYY/MM/. Stable backup.json and memory.json aliases remain for compatibility.\\n'));

  const remoteSummary = { projectsChecked: 0, unavailableProjects: 0, sourcesFound: 0, artifactsFound: 0, included: 0, skipped: 0, bytes: 0, capped: false };
  const remoteIndex = [];
  const remoteCandidates = [];
  const bridge = window.AlandiProjectSources;
  if (projects.length && bridge?.list && bridge?.download) {
    for (const project of projects) {
      remoteSummary.projectsChecked += 1;
      let sources;
      try {
        setStatus(language() === 'en' ? 'Checking remote Project Sources for ' + project.name + '…' : 'Проверяю удалённые источники проекта «' + project.name + '»…');
        sources = await bridge.list(project.id);
        if (!Array.isArray(sources)) throw new Error('invalid_project_source_catalog');
      } catch (_) {
        remoteSummary.unavailableProjects += 1;
        continue;
      }
      for (const source of sources) {
        if (!source || typeof source.documentId !== 'string') continue;
        remoteSummary.sourcesFound += 1;
        const artifacts = Array.isArray(source.artifacts) ? source.artifacts : [];
        if (!artifacts.length) {
          remoteIndex.push({
            projectId: project.id, projectName: String(project.name || '').slice(0, 120),
            documentId: source.documentId, sourceName: String(source.name || '').slice(0, 255),
            sourceSha256: source.sha256 || '', importedAt: source.importedAt || null,
            artifactId: null, role: null, sizeBytes: 0, bytesIncluded: false,
            archivePath: null, reason: 'no_binary_artifact'
          });
          continue;
        }
        for (const artifact of artifacts) {
          if (remoteIndex.length >= 10000) { remoteSummary.capped = true; remoteSummary.skipped += 1; continue; }
          remoteSummary.artifactsFound += 1;
          const artifactId = typeof artifact?.artifactId === 'string' ? artifact.artifactId : '';
          const artifactSha256 = /^sha256:[a-f0-9]{64}$/.test(artifactId) ? artifactId.slice(7) : '';
          const record = {
            projectId: project.id, projectName: String(project.name || '').slice(0, 120),
            documentId: source.documentId, sourceName: String(source.name || '').slice(0, 255),
            sourceSha256: source.sha256 || '', importedAt: source.importedAt || null,
            artifactId, artifactSha256, role: artifact?.role === 'derived' ? 'derived' : 'original',
            sizeBytes: Number.isSafeInteger(artifact?.sizeBytes) && artifact.sizeBytes >= 0 ? artifact.sizeBytes : 0,
            filename: String(source.name || 'project-source.bin').slice(0, 255),
            mime: '', chronology: chronologyFolder({ createdAt: source.importedAt || project.updatedAt || exportTimestamp }),
            bytesIncluded: false, archivePath: null, reason: null
          };
          remoteIndex.push(record);
          remoteCandidates.push({ project, source, artifact, record });
        }
      }
    }
  } else if (projects.length) {
    remoteSummary.unavailableProjects = projects.length;
  }

  const libraryIndex = { format: 'alandi-local-attachment-index', version: 2, exportedAt: exportTimestamp, ordering: 'activity-ascending-utc', attachments: attachmentIndex };
  const projectSourceIndex = { format: 'alandi-project-source-artifact-index', version: 1, exportedAt: exportTimestamp, artifacts: remoteIndex, summary: remoteSummary };
  const libraryReadme = language() === 'en'
    ? 'Library\\n\\nLocal attachment bytes are stored below Library/YYYY/MM/attachments/ and indexed by stable chat/attachment IDs. Available remote Project Source artifacts are copied below Library/YYYY/MM/project-sources/ during an explicit export. Provider credentials are never included.'
    : 'Библиотека\\n\\nЛокальные вложения хранятся в Library/YYYY/MM/attachments/ и индексируются по стабильным ID. Доступные артефакты удалённых Project Sources копируются в Library/YYYY/MM/project-sources/ при явном экспорте. Ключи провайдеров не включаются.';
  files.set(ROOT + '/Library/index.json', textFile(libraryIndex));
  files.set(ROOT + '/Library/attachments-index.json', textFile(libraryIndex));
  files.set(ROOT + '/Library/project-sources-index.json', textFile(projectSourceIndex));
  files.set(ROOT + '/Library/README.txt', textFile(libraryReadme));
  files.set(ROOT + '/Offline-Core/README.txt', language() === 'en'
    ? 'Reserved for Stage 2. This folder does not contain an Offline Core runtime.'
    : 'Зарезервировано для Этапа 2. Исполняемая версия Offline Core здесь не содержится.');

  const exportManifest = {
    format: 'alandi-directory-manifest', version: 2, app: 'aLandi', createdAt: exportTimestamp, chronology: exportFolder,
    backupPath: ROOT + '/Backups/backup.json', chronologicalBackupPath: backupPath,
    backupSha256: snapshot.sha256, libraryIndexPath: ROOT + '/Library/index.json',
    projectSourceIndexPath: ROOT + '/Library/project-sources-index.json',
    chronologicalManifestPath: ROOT + '/Exports/' + exportFolder + '/export-manifest-' + exportStamp + '.json',
    counts: {
      chats: chats.length, projects: projects.length, attachments: attachments.length,
      localAttachmentBytes: 0, remoteProjectSources: remoteSummary.sourcesFound,
      remoteProjectSourceArtifacts: 0, remoteProjectSourceArtifactsSkipped: 0,
      personalMemory: snapshot.memory.records.filter(record => record.scope_id === 'private-memory').length,
      sharedMemory: snapshot.memory.records.filter(record => record.scope_id === 'shared-memory').length
    },
    included: ['chats', 'projects', 'personal-memory', 'shared-memory', 'local-attachment-metadata'],
    excluded: ['provider credentials', 'server configuration']
  };
  files.set(ROOT + '/Exports/manifest.json', textFile(exportManifest));
  files.set(exportManifest.chronologicalManifestPath, textFile(exportManifest));
  files.set(ROOT + '/Exports/index.json', textFile({
    format: 'alandi-export-index', version: 2, ordering: 'activity-ascending-utc',
    exports: [{ createdAt: exportTimestamp, chronology: exportFolder, path: exportManifest.chronologicalManifestPath }]
  }));
  files.set(ROOT + '/Exports/README.txt', textFile(language() === 'en'
    ? 'Exports\\n\\nChronological manifests are stored in Exports/YYYY/MM/. Exports/manifest.json remains as a compatibility alias.'
    : 'Экспорты\\n\\nХронологические манифесты хранятся в Exports/YYYY/MM/. Exports/manifest.json остаётся совместимым указателем.'));

  const metadataBytes = [...files.values()].reduce((total, value) => total + fileByteLength(value), 0);
  let remainingBytes = Math.max(0, portableArchiveLimits.maxTotalBytes - metadataBytes - 2 * 1024 * 1024);
  const archiveEntrySet = new Set();
  for (const path of files.keys()) {
    if (!reserveArchivePath(archiveEntrySet, path)) throw new Error(copy('entryLimit'));
  }
  for (const candidate of localCandidates) {
    if (files.has(candidate.archivePath)) { candidate.entry.reason = 'path_collision'; continue; }
    if (candidate.blob.size > remainingBytes) { candidate.entry.reason = 'archive_limit'; continue; }
    if (!reserveArchivePath(archiveEntrySet, candidate.archivePath)) { candidate.entry.reason = 'entry_limit'; continue; }
    files.set(candidate.archivePath, new Uint8Array(await candidate.blob.arrayBuffer()));
    candidate.entry.bytesIncluded = true;
    candidate.entry.archivePath = candidate.archivePath;
    candidate.entry.reason = null;
    remainingBytes -= candidate.blob.size;
    exportManifest.counts.localAttachmentBytes += candidate.blob.size;
  }

  for (const candidate of remoteCandidates) {
    const { project, source, artifact, record } = candidate;
    if (!record.artifactSha256 || !record.sizeBytes || record.sizeBytes > portableArchiveLimits.maxFileBytes) {
      record.reason = 'invalid_artifact_metadata'; remoteSummary.skipped += 1; continue;
    }
    if (record.sizeBytes > remainingBytes) {
      record.reason = 'archive_limit'; remoteSummary.skipped += 1; continue;
    }
    try {
      setStatus(language() === 'en'
        ? 'Downloading Project Source ' + (remoteSummary.included + 1) + '…'
        : 'Скачиваю файл Project Source ' + (remoteSummary.included + 1) + '…');
      const downloaded = await bridge.download(project.id, source.documentId, artifact.artifactId, source);
      if (!(downloaded?.blob instanceof Blob) || downloaded.blob.size !== record.sizeBytes || downloaded.blob.size > portableArchiveLimits.maxFileBytes) {
        record.reason = 'size_mismatch'; remoteSummary.skipped += 1; continue;
      }
      if (await sha256Hex(downloaded.blob) !== record.artifactSha256) {
        record.reason = 'digest_mismatch'; remoteSummary.skipped += 1; continue;
      }
      const filename = safeSegment(downloaded.filename || source.name, 'project-source.bin');
      const archivePath = ROOT + '/Library/' + record.chronology + '/project-sources/'
        + archiveSegment(project.id, 'project') + '/' + archiveSegment(source.documentId, 'document') + '/'
        + archiveSegment(artifact.artifactId, 'artifact') + '/' + filename;
      if (files.has(archivePath)) { record.reason = 'path_collision'; remoteSummary.skipped += 1; continue; }
      if (!reserveArchivePath(archiveEntrySet, archivePath)) { record.reason = 'entry_limit'; remoteSummary.skipped += 1; continue; }
      files.set(archivePath, new Uint8Array(await downloaded.blob.arrayBuffer()));
      record.filename = filename;
      record.mime = String(downloaded.blob.type || 'application/octet-stream').slice(0, 160);
      record.bytesIncluded = true;
      record.archivePath = archivePath;
      record.reason = null;
      remoteSummary.included += 1;
      remoteSummary.bytes += downloaded.blob.size;
      remainingBytes -= downloaded.blob.size;
    } catch (_) {
      record.reason = 'download_failed'; remoteSummary.skipped += 1;
    }
  }

  exportManifest.counts.remoteProjectSourceArtifacts = remoteSummary.included;
  exportManifest.counts.remoteProjectSourceArtifactsSkipped = remoteSummary.skipped;
  if (exportManifest.counts.localAttachmentBytes) exportManifest.included.push('available-local-attachment-bytes');
  if (remoteSummary.included) exportManifest.included.push('remote-project-source-artifact-bytes');
  if (attachmentIndex.some(item => !item.bytesIncluded)) exportManifest.excluded.push('unavailable or over-limit local attachment bytes');
  if (remoteSummary.skipped || remoteSummary.unavailableProjects) exportManifest.excluded.push('unavailable or over-limit remote Project Source artifacts');
  files.set(ROOT + '/Library/index.json', textFile(libraryIndex));
  files.set(ROOT + '/Library/attachments-index.json', textFile(libraryIndex));
  files.set(ROOT + '/Library/project-sources-index.json', textFile(projectSourceIndex));
  files.set(ROOT + '/Exports/manifest.json', textFile(exportManifest));
  files.set(exportManifest.chronologicalManifestPath, textFile(exportManifest));
  return { snapshot, files, remoteSummary };
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 20_000);
}

function remoteSummaryText(summary) {
  if (!summary || (!summary.projectsChecked && !summary.unavailableProjects)) return '';
  return language() === 'en'
    ? ' Project Source files: ' + summary.included + ' included, ' + summary.skipped + ' skipped; unavailable projects: ' + summary.unavailableProjects + '.'
    : ' Файлы Project Sources: включено ' + summary.included + ', пропущено ' + summary.skipped + '; недоступных проектов: ' + summary.unavailableProjects + '.';
}

async function exportZip() {
  const { files, remoteSummary } = await buildWorkspaceFiles();
  const archive = createZip(files);
  downloadBlob(new Blob([archive], { type: 'application/zip' }), 'aLandi-' + new Date().toISOString().slice(0, 10) + '.zip');
  setStatus(copy('zipDone') + remoteSummaryText(remoteSummary),
    remoteSummary?.skipped || remoteSummary?.unavailableProjects ? 'warning' : 'success');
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
  const { files, remoteSummary } = await buildWorkspaceFiles();
  await writeDirectory(parent, files);
  setStatus(copy('directoryDone') + remoteSummaryText(remoteSummary),
    remoteSummary?.skipped || remoteSummary?.unavailableProjects ? 'warning' : 'success');
}


function formatStorageBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
}

async function refreshStorageProtection({ requestPersistence = false } = {}) {
  const status = $('alandiStorageStatus');
  const button = document.querySelector('[data-action="protect-local-storage"]');
  if (!status) return { supported: false };
  const storage = navigator.storage;
  if (!storage) {
    status.textContent = copy('storageUnsupported');
    return { supported: false };
  }
  if (button) {
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
  }
  try {
    let persistent = null;
    let persistenceSupported = typeof storage.persist === 'function';
    if (typeof storage.persisted === 'function') {
      try { persistent = await storage.persisted(); } catch (_) {}
    }
    if (requestPersistence && persistent !== true) {
      if (persistenceSupported) {
        try { await storage.persist(); } catch (_) {}
        if (typeof storage.persisted === 'function') {
          try { persistent = await storage.persisted(); } catch (_) {}
        }
      } else {
        persistenceSupported = false;
      }
    }
    let estimate = null;
    if (typeof storage.estimate === 'function') {
      try { estimate = await storage.estimate(); } catch (_) {}
    }
    const parts = [];
    const usage = Number(estimate?.usage);
    const quota = Number(estimate?.quota);
    if (Number.isFinite(usage) && usage >= 0 && Number.isFinite(quota) && quota > 0) {
      const ratio = Math.min(100, Math.round((usage / quota) * 100));
      parts.push(copy('storageUsage', {
        usage: formatStorageBytes(usage), quota: formatStorageBytes(quota), ratio
      }));
      if (ratio >= 95) parts.push(copy('storageWarn95'));
      else if (ratio >= 80) parts.push(copy('storageWarn80'));
    }
    if (persistent === true) parts.push(copy('storagePersistGranted'));
    else if (!persistenceSupported) parts.push(copy('storagePersistUnavailable'));
    else parts.push(copy('storagePersistDenied'));
    parts.push(copy('storageBackupReminder'));
    status.textContent = parts.join(' ');
    status.dataset.state = persistent === true ? (Number.isFinite(usage) && Number.isFinite(quota) && quota > 0 && usage / quota >= 0.95 ? 'warning' : 'success') : 'warning';
    return { supported: true, persistent, usage: Number.isFinite(usage) ? usage : null, quota: Number.isFinite(quota) ? quota : null };
  } catch (error) {
    status.textContent = copy('storageReadError') + String(error?.message || error);
    status.dataset.state = 'error';
    return { supported: true, error: String(error?.message || error) };
  } finally {
    if (button) {
      button.disabled = false;
      button.removeAttribute('aria-busy');
    }
  }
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
      if (manifest.format !== 'alandi-directory-manifest' || ![1, 2].includes(manifest.version) || manifest.backupSha256 !== snapshot.sha256) {
        throw new Error('The ZIP manifest does not match its backup.');
      }
    }
    const indexBytes = archiveEntries.get(ROOT + '/Library/attachments-index.json');
    if (indexBytes) {
      const index = decodeJson(indexBytes);
      if (index.format !== 'alandi-local-attachment-index' || ![1, 2].includes(index.version) || !Array.isArray(index.attachments) || index.attachments.length > 10000) {
        throw new Error('The ZIP attachment index is invalid.');
      }
      attachmentIndex = index.attachments;
    }
    const projectSourcesBytes = archiveEntries.get(ROOT + '/Library/project-sources-index.json');
    if (projectSourcesBytes) {
      const index = decodeJson(projectSourcesBytes);
      if (index.format !== 'alandi-project-source-artifact-index' || index.version !== 1
          || !Array.isArray(index.artifacts) || index.artifacts.length > 10000) {
        throw new Error('The ZIP Project Sources index is invalid.');
      }
      projectSourceIndex = index.artifacts;
    }
  }
  if (!snapshot || !Array.isArray(snapshot.chats) || !Array.isArray(snapshot.projects) || !snapshot.memory) throw new Error(copy('invalidArchive'));
  const memoryCount = Array.isArray(snapshot.memory.records) ? snapshot.memory.records.length : 0;
  const message = copy('confirmImport', { chats: snapshot.chats.length, projects: snapshot.projects.length, memory: memoryCount });
  if (!window.confirm(message)) return;
  const result = await window.AlandiPortableTransfer.importSnapshot(snapshot);
  const attachmentsRestored = archiveEntries && attachmentIndex
    ? await restoreLocalAttachments(attachmentIndex, archiveEntries, new Set(snapshot.chats.map(chat => chat.id)))
    : 0;
  const projectSourcesRestored = archiveEntries && projectSourceIndex
    ? await restoreProjectSourceArtifacts(projectSourceIndex, archiveEntries, new Set(snapshot.projects.map(project => project.id)))
    : 0;
  setStatus(copy('importDone', { chats: result.chatsAdded, projects: result.projectsAdded, memory: result.memoryAdded, chatsSkipped: result.chatsSkipped || 0, projectsSkipped: result.projectsSkipped || 0 })
    + (attachmentsRestored ? ' · ' + (language() === 'en' ? attachmentsRestored + ' attachment(s) restored' : 'Восстановлено вложений: ' + attachmentsRestored) : '')
    + (projectSourcesRestored ? ' · ' + (language() === 'en' ? projectSourcesRestored + ' Project Source file(s) restored to local Library' : 'Восстановлено файлов Project Sources: ' + projectSourcesRestored) : ''), 'success');
}

async function isStorageQuotaError(error) {
  return error?.name === 'QuotaExceededError' || error?.code === 22
    || /quota(?: exceeded)?|storage (?:is )?full|disk full/i.test(String(error?.message || error || ''));
}

async function withBusy(operation) {
  setBusy(true);
  try { await operation(); }
  catch (error) {
    if (error?.name === 'AbortError') setStatus(copy('cancelled'));
    else if (isStorageQuotaError(error)) setStatus(copy('storageFull'), 'error');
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
  const seenKeys = new Set();
  for (const item of index) {
    if (!item || typeof item.id !== 'string' || !item.id || typeof item.chatId !== 'string'
        || (item.isLibraryItem !== true && !validChatIds.has(item.chatId)) || typeof item.name !== 'string'
        || !['image', 'video', 'audio', 'document', 'unsupported'].includes(item.kind)
        || !Number.isSafeInteger(item.size) || item.size < 0 || item.size > 32 * 1024 * 1024
        || item.bytesIncluded !== true || typeof item.archivePath !== 'string') continue;
    const prefix = ROOT + '/Library/';
    if (!item.archivePath.startsWith(prefix) || item.archivePath.includes('\\')) continue;
    const relativePath = item.archivePath.slice(prefix.length);
    const pathParts = relativePath.split('/');
    const legacyPath = pathParts.length === 4 && pathParts[0] === 'attachments';
    const chronologicalPath = pathParts.length === 6 && /^\d{4}$/.test(pathParts[0])
      && /^\d{2}$/.test(pathParts[1]) && pathParts[2] === 'attachments';
    if ((!legacyPath && !chronologicalPath) || pathParts.some(part => !part || part === '.' || part === '..')) continue;
    const bytes = entries.get(item.archivePath);
    const archiveSize = Number.isSafeInteger(item.archiveSize) ? item.archiveSize : item.size;
    if (!(bytes instanceof Uint8Array) || archiveSize < 0 || archiveSize > 32 * 1024 * 1024 || bytes.byteLength !== archiveSize) continue;
    let restoredPayload = {};
    if (item.framesIncluded === true && item.kind === 'video') {
      try {
        const parsed = JSON.parse(decoder.decode(bytes));
        const frames = Array.isArray(parsed?.frames) ? parsed.frames.filter(frame => frame && typeof frame.name === 'string' && typeof frame.dataUrl === 'string' && frame.dataUrl.startsWith('data:')).slice(0,8) : [];
        if (!frames.length) continue;
        restoredPayload.frames = frames;
      } catch (_) { continue; }
    } else {
      restoredPayload.file = new Blob([bytes], { type: String(item.mime || 'application/octet-stream').slice(0, 160) });
    }
    const key = item.chatId + ':' + item.id;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    restored.push({
      key, id: item.id, chatId: item.chatId,
      kind: item.kind, name: item.name.slice(0, 240), mime: String(item.mime || '').slice(0, 160),
      chatTitle: String(item.chatTitle || '').slice(0, 120), size: item.size, savedAt: Number(item.savedAt) || Date.now(), isLibraryItem: true,
      ...restoredPayload
    });
  }
  if (!restored.length) return 0;
  const db = await openLocalAttachmentDb();
  try {
    const tx = db.transaction(ATTACHMENT_STORE, 'readwrite');
    const store = tx.objectStore(ATTACHMENT_STORE);
    let added = 0;
    for (const item of restored) {
      const request = store.get(item.key);
      request.onsuccess = () => {
        if (!request.result) {
          store.add(item);
          added += 1;
        }
      };
    }
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('Attachment restore transaction failed.'));
      tx.onabort = () => reject(tx.error || new Error('Attachment restore transaction aborted.'));
    });
    return added;
  } finally { db.close(); }
}

async function restoreProjectSourceArtifacts(index, entries, validProjectIds) {
  if (!Array.isArray(index) || index.length > 10000 || !(entries instanceof Map) || !(validProjectIds instanceof Set)) {
    throw new Error('The Project Sources archive index is invalid.');
  }
  const restored = [];
  for (const item of index) {
    if (!item || item.bytesIncluded !== true || typeof item.projectId !== 'string'
        || !validProjectIds.has(item.projectId) || typeof item.documentId !== 'string'
        || !/^[A-Za-z0-9_-]{1,200}$/.test(item.documentId)
        || typeof item.artifactId !== 'string' || !/^sha256:[a-f0-9]{64}$/.test(item.artifactId)
        || !['original', 'derived'].includes(item.role)
        || !Number.isSafeInteger(item.sizeBytes) || item.sizeBytes < 1
        || item.sizeBytes > portableArchiveLimits.maxFileBytes
        || typeof item.filename !== 'string' || !item.filename
        || typeof item.archivePath !== 'string' || !/^\d{4}\/\d{2}$/.test(item.chronology || '')) continue;
    const expectedPath = ROOT + '/Library/' + item.chronology + '/project-sources/'
      + archiveSegment(item.projectId, 'project') + '/' + archiveSegment(item.documentId, 'document') + '/'
      + archiveSegment(item.artifactId, 'artifact') + '/' + safeSegment(item.filename, 'project-source.bin');
    if (item.archivePath !== expectedPath) continue;
    const bytes = entries.get(item.archivePath);
    if (!(bytes instanceof Uint8Array) || bytes.byteLength !== item.sizeBytes) continue;
    if (await sha256Hex(bytes) !== item.artifactId.slice(7)) continue;
    restored.push({
      key: 'project-source:' + item.projectId + ':' + item.documentId + ':' + item.artifactId,
      id: item.artifactId, chatId: 'project:' + item.projectId,
      projectId: item.projectId, projectName: String(item.projectName || '').slice(0, 120),
      documentId: item.documentId, sourceName: String(item.sourceName || '').slice(0, 255),
      artifactId: item.artifactId, artifactRole: item.role, sourceSha256: String(item.sourceSha256 || '').slice(0, 64),
      kind: 'document', name: item.filename.slice(0, 240),
      mime: String(item.mime || 'application/octet-stream').slice(0, 160),
      size: item.sizeBytes, savedAt: Date.parse(String(item.importedAt || '')) || Date.now(),
      chatTitle: String(item.projectName || item.projectId).slice(0, 120),
      isLibraryItem: true, isProjectSourceArtifact: true,
      file: new Blob([bytes], { type: String(item.mime || 'application/octet-stream').slice(0, 160) })
    });
  }
  if (!restored.length) return 0;
  const db = await openLocalAttachmentDb();
  try {
    const tx = db.transaction(ATTACHMENT_STORE, 'readwrite');
    const store = tx.objectStore(ATTACHMENT_STORE);
    let added = 0;
    for (const item of restored) {
      const request = store.get(item.key);
      request.onsuccess = () => {
        if (!request.result) { store.add(item); added += 1; }
      };
    }
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('Project Source restore transaction failed.'));
      tx.onabort = () => reject(tx.error || new Error('Project Source restore transaction aborted.'));
    });
    return added;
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
  let filename = safeSegment(record.name, 'attachment');
  if (!blob && Array.isArray(record.frames) && record.frames.length) {
    blob = new Blob([JSON.stringify({ source: record.name, frames: record.frames }, null, 2)], { type: 'application/json' });
    filename += '.frames.json';
  }
  if (!blob) {
    setStatus(copy('libraryUnavailable'), 'warning');
    return;
  }
  downloadBlob(blob, filename);
}

let projectLibraryBusy = false;

function formatLibraryDate(value) {
  const parsed = Date.parse(String(value || ''));
  return Number.isFinite(parsed) ? new Date(parsed).toLocaleDateString(language() === 'en' ? 'en' : 'ru') : '—';
}

async function renderProjectSourceLibrary(projectId = $('alandiProjectLibraryProject')?.value || '') {
  const list = $('alandiProjectLibraryList');
  const status = $('alandiProjectLibraryStatus');
  const select = $('alandiProjectLibraryProject');
  const refresh = $('alandiProjectLibraryRefresh');
  if (!list || !status || !select) return;
  const labels = COPY[language()];
  list.replaceChildren();
  if (!projectId) { status.textContent = labels.remoteReady; return; }
  if (projectLibraryBusy) return;
  const bridge = window.AlandiProjectSources;
  if (!bridge?.list) { status.textContent = labels.remoteUnavailable; return; }
  projectLibraryBusy = true;
  select.disabled = true;
  if (refresh) refresh.disabled = true;
  status.textContent = labels.remoteLoading;
  try {
    const records = await bridge.list(projectId);
    if (!Array.isArray(records)) throw new Error('invalid_project_source_catalog');
    status.textContent = String(records.length);
    if (!records.length) {
      const empty = document.createElement('li');
      empty.className = 'text-[10px] text-gray-500';
      empty.textContent = labels.remoteEmpty;
      list.appendChild(empty);
      return;
    }
    const fragment = document.createDocumentFragment();
    for (const record of records) {
      const item = document.createElement('li');
      item.className = 'rounded-lg border border-gray-800 bg-gray-950/30 p-2 space-y-1.5';
      const header = document.createElement('div');
      header.className = 'flex items-start justify-between gap-2';
      const details = document.createElement('div');
      details.className = 'min-w-0 flex-1';
      const name = document.createElement('strong');
      name.className = 'block break-words text-[11px] text-gray-200';
      name.textContent = record.name;
      const meta = document.createElement('span');
      meta.className = 'block break-words text-[9px] text-gray-500';
      meta.textContent = labels.remoteMeta.replace('{size}', formatLibrarySize(record.sizeBytes))
        .replace('{chunks}', String(record.chunkCount)).replace('{parser}', record.parser || '—')
        .replace('{date}', formatLibraryDate(record.importedAt));
      details.append(name, meta);
      header.appendChild(details);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.dataset.projectLibraryAction = 'delete';
      remove.dataset.documentId = record.documentId;
      remove.dataset.projectId = projectId;
      remove.className = 'min-h-[44px] min-w-[44px] shrink-0 rounded-lg border border-rose-900/70 px-2 py-2 text-[10px] text-rose-300';
      remove.textContent = labels.remoteDelete;
      remove.setAttribute('aria-label', labels.remoteDelete + ': ' + record.name);
      header.appendChild(remove);
      item.appendChild(header);
      if (record.sha256) {
        const digest = document.createElement('p');
        digest.className = 'break-all font-mono text-[9px] text-gray-600';
        digest.textContent = 'SHA-256 · ' + record.sha256;
        item.appendChild(digest);
      }
      if (record.derivedName && record.derivedName !== record.name) {
        const derived = document.createElement('p');
        derived.className = 'break-words text-[9px] text-gray-500';
        derived.textContent = (language() === 'en' ? 'Derived · ' : 'Производный файл · ') + record.derivedName;
        item.appendChild(derived);
      }
      if (record.artifacts?.length) {
        const actions = document.createElement('div');
        actions.className = 'flex flex-wrap gap-1.5';
        for (const artifact of record.artifacts) {
          const button = document.createElement('button');
          button.type = 'button';
          button.dataset.projectLibraryAction = 'download';
          button.dataset.projectId = projectId;
          button.dataset.documentId = record.documentId;
          button.dataset.artifactId = artifact.artifactId;
          button.className = 'min-h-[44px] rounded-lg border border-cyan-900/70 px-3 py-2 text-[10px] text-cyan-200';
          button.textContent = (artifact.role === 'derived' ? (language() === 'en' ? 'Download PDF' : 'Скачать PDF') : labels.remoteDownload)
            + ' · ' + formatLibrarySize(artifact.sizeBytes);
          button.setAttribute('aria-label', button.textContent + ': ' + record.name);
          actions.appendChild(button);
        }
        item.appendChild(actions);
      } else {
        const unavailable = document.createElement('p');
        unavailable.className = 'text-[9px] text-gray-600';
        unavailable.textContent = language() === 'en' ? 'No downloadable file artifact.' : 'Байты файла не сохранены.';
        item.appendChild(unavailable);
      }
      fragment.appendChild(item);
    }
    list.appendChild(fragment);
  } catch (error) {
    status.textContent = labels.remoteError + String(error?.message || error).slice(0, 180);
  } finally {
    projectLibraryBusy = false;
    select.disabled = false;
    if (refresh) refresh.disabled = false;
  }
}

async function renderProjectLibraryProjects() {
  const select = $('alandiProjectLibraryProject');
  const status = $('alandiProjectLibraryStatus');
  if (!select || !status) return;
  const labels = COPY[language()];
  const previous = select.value;
  select.replaceChildren();
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = labels.remoteChooseProject;
  select.appendChild(placeholder);
  const bridge = window.AlandiProjectSources;
  const projects = bridge?.listProjects?.() || [];
  for (const project of projects) {
    if (!project || typeof project.id !== 'string' || typeof project.name !== 'string') continue;
    const option = document.createElement('option');
    option.value = project.id;
    option.textContent = project.name;
    select.appendChild(option);
  }
  if (projects.some(project => project.id === previous)) select.value = previous;
  else select.value = '';
  if (!projects.length) {
    status.textContent = labels.remoteReady;
    const empty = document.createElement('li');
    empty.className = 'text-[10px] text-gray-500';
    empty.textContent = language() === 'en' ? 'Create a project first.' : 'Сначала создай проект.';
    $('alandiProjectLibraryList')?.replaceChildren(empty);
  } else if (select.value) await renderProjectSourceLibrary(select.value);
  else {
    status.textContent = labels.remoteReady;
    $('alandiProjectLibraryList')?.replaceChildren();
  }
}

async function renderLibraryProjectsSafely() {
  try { await renderProjectLibraryProjects(); }
  catch (error) {
    const status = $('alandiProjectLibraryStatus');
    if (status) status.textContent = COPY[language()].remoteError + String(error?.message || error).slice(0, 180);
  }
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
    } else {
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
        const ownerLabel = record.isProjectSourceArtifact
          ? (language() === 'en' ? 'Project · ' : 'Проект · ') + (record.projectName || record.projectId)
          : (titles.get(record.chatId) || record.chatTitle || record.chatId);
        meta.textContent = labels.libraryMeta
          .replace('{kind}', String(record.isProjectSourceArtifact ? (language() === 'en' ? 'Project Source' : 'Файл проекта') : record.kind))
          .replace('{size}', formatLibrarySize(record.size))
          .replace('{date}', date)
          .replace('{chat}', ownerLabel);
        details.append(name, meta);
        const actions = document.createElement('div');
        actions.className = 'flex shrink-0 gap-1';
        const download = document.createElement('button');
        download.type = 'button';
        download.dataset.libraryAction = 'download';
        download.dataset.libraryKey = record.key;
        download.className = 'min-h-[44px] min-w-[44px] shrink-0 rounded-lg border border-gray-700 px-3 py-2 text-[10px] text-gray-200';
        download.setAttribute('aria-label', labels.libraryDownload + ': ' + record.name);
        download.textContent = labels.libraryDownload;
        download.disabled = !(record.file instanceof Blob) && !(typeof record.dataUrl === 'string' && record.dataUrl.startsWith('data:')) && !(Array.isArray(record.frames) && record.frames.length);
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.dataset.libraryAction = 'delete';
        remove.dataset.libraryKey = record.key;
        remove.className = 'min-h-[44px] min-w-[44px] rounded-lg border border-rose-900/70 px-3 py-2 text-[10px] text-rose-300';
        remove.setAttribute('aria-label', labels.libraryDelete + ': ' + record.name);
        remove.textContent = labels.libraryDelete;
        actions.append(download, remove);
        item.append(details, actions);
        fragment.appendChild(item);
      }
      list.appendChild(fragment);
    }
    await renderLibraryProjectsSafely();
  } catch (error) {
    status.textContent = labels.libraryError + String(error?.message || error);
    await renderLibraryProjectsSafely();
  }
}

function updateLabels() {
  const labels = COPY[language()];
  const mapping = [
    ['alandiPortableHeading', 'heading'], ['alandiDirectoryButton', 'directory'],
    ['alandiZipExportButton', 'zipExport'], ['alandiZipImportButton', 'zipImport'],
    ['alandiLocalLibraryHeading', 'libraryHeading'], ['alandiLocalLibraryRefresh', 'libraryRefresh'],
    ['alandiProjectLibraryHeading', 'remoteHeading'], ['alandiProjectLibraryProjectLabel', 'remoteProject'],
    ['alandiProjectLibraryRefresh', 'libraryRefresh'], ['alandiProjectLibraryNotice', 'remoteNotice']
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
  document.querySelector('[data-action="protect-local-storage"]')?.addEventListener('click', () => {
    void refreshStorageProtection({ requestPersistence: true });
  });
  exportButton.addEventListener('click', () => withBusy(exportZip));
  $('alandiLocalLibraryRefresh')?.addEventListener('click', () => void renderLocalLibrary());
  $('alandiLocalLibrary')?.addEventListener('toggle', event => { if (event.currentTarget.open) void renderLocalLibrary(); });
  $('alandiProjectLibraryProject')?.addEventListener('change', event => { void renderProjectSourceLibrary(event.currentTarget.value); });
  $('alandiProjectLibraryRefresh')?.addEventListener('click', () => { void renderProjectSourceLibrary($('alandiProjectLibraryProject')?.value || ''); });
  $('alandiProjectLibraryList')?.addEventListener('click', event => {
    const button = event.target.closest('[data-project-library-action]');
    if (!button || projectLibraryBusy) return;
    const action = button.dataset.projectLibraryAction;
    const projectId = button.dataset.projectId;
    const documentId = button.dataset.documentId;
    const bridge = window.AlandiProjectSources;
    if (!bridge || !projectId || !documentId) return;
    projectLibraryBusy = true;
    button.disabled = true;
    void (async () => {
      try {
        if (action === 'download') {
          const result = await bridge.download(projectId, documentId, button.dataset.artifactId);
          if (!(result?.blob instanceof Blob) || !result.blob.size) throw new Error('project_artifact_unavailable');
          downloadBlob(result.blob, result.filename || 'project-source.bin');
        } else if (action === 'delete') {
          const deleted = await bridge.delete(projectId, documentId);
          if (!deleted) return;
          const status = $('alandiProjectLibraryStatus');
          if (status) status.textContent = COPY[language()].remoteDeleteDone;
          projectLibraryBusy = false;
          await renderProjectSourceLibrary(projectId);
          return;
        }
      } catch (error) {
        const status = $('alandiProjectLibraryStatus');
        if (status) status.textContent = COPY[language()].remoteError + String(error?.message || error).slice(0, 180);
      } finally {
        projectLibraryBusy = false;
        if (button.isConnected) button.disabled = false;
      }
    })();
  });
  $('alandiLocalLibraryList')?.addEventListener('click', event => {
    const button = event.target.closest('[data-library-action]');
    if (!button) return;
    const record = localLibraryRecords.get(button.dataset.libraryKey);
    if (!record) return;
    if (button.dataset.libraryAction === 'download') {
      void downloadLocalAttachment(record).catch(error => setStatus(copy('libraryError') + String(error?.message || error), 'error'));
      return;
    }
    if (button.dataset.libraryAction === 'delete') {
      if (!window.confirm(record.isProjectSourceArtifact ? copy('libraryDeleteProjectSourceConfirm') : copy('libraryDeleteConfirm'))) return;
      void (async () => {
        const db = await openLocalAttachmentDb();
        try {
          const tx = db.transaction(ATTACHMENT_STORE, 'readwrite');
          tx.objectStore(ATTACHMENT_STORE).delete(record.key);
          await new Promise((resolve, reject) => {
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error || new Error('Attachment delete transaction failed.'));
            tx.onabort = () => reject(tx.error || new Error('Attachment delete transaction aborted.'));
          });
        } finally { db.close(); }
        setStatus(copy(record.isProjectSourceArtifact ? 'libraryDeleteProjectSourceDone' : 'libraryDeleteDone'), 'success');
        await renderLocalLibrary();
      })().catch(error => setStatus(copy('libraryError') + String(error?.message || error), 'error'));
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

window.AlandiLocalDirectory = Object.freeze({ createZip, readZip, buildWorkspaceFiles, exportZip, createDirectory, importFile, listLocalAttachments, renderLocalLibrary, restoreLocalAttachments, restoreProjectSourceArtifacts, refreshStorageProtection });