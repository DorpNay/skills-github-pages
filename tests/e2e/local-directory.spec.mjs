import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { readZip } from '../../assets/js/portable-archive.mjs';

async function seedPortableData(page) {
  await page.addInitScript(() => {
    const project = {
      id: 'project-portable', name: 'Portable project', kind: 'general',
      description: 'Transfer test', instructions: '', memoryScope: 'project-only',
      memory: [], createdAt: '2026-12-11T00:00:00.000Z', updatedAt: '2026-12-11T00:00:00.000Z'
    };
    const olderChat = {
      id: 'chat-older', title: 'Older chat', projectId: project.id,
      createdAt: '2026-12-08T00:00:00.000Z', updatedAt: '2026-12-09T00:00:00.000Z',
      messages: [{ role: 'user', content: 'Older hello', createdAt: '2026-12-08T00:00:00.000Z' }]
    };
    const chat = {
      id: 'chat-portable', title: 'Portable chat', projectId: project.id,
      createdAt: '2026-12-10T00:00:00.000Z', updatedAt: '2026-12-12T00:00:00.000Z',
      messages: [{ role: 'user', content: 'Portable hello', createdAt: '2026-12-10T00:00:00.000Z' }]
    };
    localStorage.setItem('ai_ui_language_v1', 'ru');
    localStorage.setItem('ai_projects_v1', JSON.stringify([project]));
    localStorage.setItem('ai_chats_v87', JSON.stringify([chat, olderChat]));
    localStorage.setItem('ai_current_chat_v87', chat.id);
    localStorage.setItem('PORTABLE_TEST_SECRET', 'PORTABLE_SECRET_SENTINEL');
  });
}

async function configureAServi(page, model, key) {
  const group = page.locator('#aserviSettingsGroup');
  if (!(await group.evaluate(element => element.open))) await group.locator(':scope > summary').click();
  await page.locator('#cloudBaseUrl').fill('https://api.example.test/v1');
  await page.locator('#cloudModel').fill(model);
  await page.locator('#cloudApiKey').fill(key);
  await page.locator('[data-action="connect-alandi-aservi"]').click();
  await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
  await page.locator('#settingsModal .settings-header-actions [data-action="close-settings"]').click();
}

async function openTransferPanel(page) {
  // Use the real delegated settings action without depending on pointer hit-testing
  // across the responsive shell; the modal/transfer flow remains the subject here.
  await page.locator('.app-header [data-action="toggle-settings"]').evaluate(button => button.click());
  await expect(page.locator('#settingsModal')).not.toHaveClass(/hidden/);
  await page.locator('#alandiPortableWorkspace').evaluate(panel => {
    for (let node = panel; node && node !== document.body; node = node.parentElement) {
      node.hidden = false;
      node.classList.remove('hidden');
      if (node instanceof HTMLDetailsElement) node.open = true;
    }
  });
  await expect(page.locator('#alandiPortableWorkspace')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Boolean(window.AlandiLocalDirectory))).toBe(true);
}

async function seedLocalAttachment(page) {
  await page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('alandi-chat-attachments-v1', 1);
      request.onupgradeneeded = () => {
        const store = request.result.createObjectStore('attachments', { keyPath: 'key' });
        store.createIndex('chatId', 'chatId', { unique: false });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      const tx = db.transaction('attachments', 'readwrite');
      tx.objectStore('attachments').put({
        key: 'chat-portable:attachment-portable',
        id: 'attachment-portable',
        chatId: 'chat-portable',
        kind: 'document',
        name: 'portable-note.txt',
        mime: 'text/plain',
        size: 21,
        savedAt: 1796947200000,
        isLibraryItem: false,
        file: new Blob(['attachment round-trip'], { type: 'text/plain' })
      });
      await new Promise((resolve, reject) => {
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  });
}

test('portable ZIP includes remote Project Source bytes and restores them to the local File Library', async ({ browser }) => {
  const remoteBytes = Buffer.from('remote Project Source artifact bytes');
  const artifactSha = createHash('sha256').update(remoteBytes).digest('hex');
  const artifactId = 'sha256:' + artifactSha;
  const apiKey = 'e'.repeat(64);
  const sourceContext = await browser.newContext({ acceptDownloads: true });
  const sourcePage = await sourceContext.newPage();
  await sourcePage.route('https://api.example.test/healthz', route => route.fulfill({
    status: 200, headers: { 'access-control-allow-origin': route.request().headers().origin || 'http://127.0.0.1:4173' },
    contentType: 'application/json', body: JSON.stringify({ status: 'ok' })
  }));
  await sourcePage.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'portable-model' }] })
  }));
  await sourcePage.route('https://api.example.test/v1/chat/completions', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ model: 'portable-model', choices: [{ message: { role: 'assistant', content: 'OK' } }] })
  }));
  await sourcePage.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({ documents: { extraction: true }, rag: { enabled: true } })
  }));
  let catalogRequests = 0, artifactRequests = 0;
  await sourcePage.route('https://api.example.test/v1/rag/documents**', async route => {
    const request = route.request(), url = new URL(request.url());
    if (url.pathname.includes('/artifacts/')) {
      artifactRequests += 1;
      expect(url.pathname).toContain(encodeURIComponent(artifactId));
      expect(request.headers().authorization).toBe('Bearer ' + apiKey);
      await route.fulfill({
        status: 200, contentType: 'text/plain',
        headers: { 'Cache-Control': 'no-store', 'Content-Disposition': "attachment; filename*=UTF-8''remote-source.txt" },
        body: remoteBytes
      });
      return;
    }
    catalogRequests += 1;
    expect(request.headers().authorization).toBe('Bearer ' + apiKey);
    expect(url.searchParams.get('scope')).toBe('project');
    expect(url.searchParams.get('scope_id')).toBe('project-portable');
    await route.fulfill({
      status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
      body: JSON.stringify({
        count: 1,
        documents: [{
          document_id: 'doc-portable', chunk_count: 2,
          metadata: {
            original_name: 'remote-source.txt', size_bytes: remoteBytes.length,
            parser: 'plain-text', sha256: artifactSha, imported_at: '2026-12-11T00:00:00.000Z'
          },
          artifacts: [{ artifact_id: artifactId, role: 'original', size_bytes: remoteBytes.length }]
        }]
      })
    });
  });

  await seedPortableData(sourcePage);
  await sourcePage.goto('/');
  await openTransferPanel(sourcePage);
  await configureAServi(sourcePage, 'portable-model', apiKey);
  await openTransferPanel(sourcePage);
  const downloadPromise = sourcePage.waitForEvent('download');
  await sourcePage.locator('#alandiZipExportButton').click();
  const download = await downloadPromise;
  const archiveBuffer = await readFile(await download.path());
  const archive = readZip(new Uint8Array(archiveBuffer));
  const index = JSON.parse(new TextDecoder().decode(archive.get('aLandi/Library/project-sources-index.json')));
  expect(index).toMatchObject({ format: 'alandi-project-source-artifact-index', version: 1 });
  expect(index.artifacts).toHaveLength(1);
  const entry = index.artifacts[0];
  expect(entry).toMatchObject({
    projectId: 'project-portable', projectName: 'Portable project',
    documentId: 'doc-portable', artifactId, artifactSha256: artifactSha,
    role: 'original', bytesIncluded: true, filename: 'remote-source.txt',
    chronology: '2026/12'
  });
  expect(entry.archivePath).toMatch(/^aLandi\/Library\/2026\/12\/project-sources\//);
  expect(Buffer.from(archive.get(entry.archivePath))).toEqual(remoteBytes);
  const manifest = JSON.parse(new TextDecoder().decode(archive.get('aLandi/Exports/manifest.json')));
  expect(manifest.counts.remoteProjectSourceArtifacts).toBe(1);
  expect(manifest.included).toContain('remote-project-source-artifact-bytes');
  expect(artifactRequests).toBe(1);
  expect(catalogRequests).toBe(1);

  const targetContext = await browser.newContext();
  const targetPage = await targetContext.newPage();
  await targetPage.goto('/');
  await openTransferPanel(targetPage);
  targetPage.on('dialog', dialog => dialog.accept());
  await targetPage.locator('#alandiPortableImportFile').setInputFiles({
    name: 'aLandi-project-sources.zip', mimeType: 'application/zip', buffer: archiveBuffer
  });
  await expect(targetPage.locator('#alandiPortableStatus')).toContainText('Восстановлено файлов Project Sources: 1');
  await targetPage.locator('#alandiLocalLibrary summary').click();
  await expect(targetPage.locator('#alandiLocalLibraryList')).toContainText('remote-source.txt');
  await expect(targetPage.locator('#alandiLocalLibraryList')).toContainText('Portable project');
  const restored = await targetPage.evaluate(async key => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('alandi-chat-attachments-v1', 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      const tx = db.transaction('attachments', 'readonly');
      const request = tx.objectStore('attachments').get(key);
      const record = await new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
      });
      return record ? { name: record.name, projectId: record.projectId, role: record.artifactRole, text: await record.file.text() } : null;
    } finally { db.close(); }
  }, 'project-source:project-portable:doc-portable:' + artifactId);
  expect(restored).toEqual({
    name: 'remote-source.txt', projectId: 'project-portable', role: 'original',
    text: 'remote Project Source artifact bytes'
  });

  await targetPage.locator('#alandiPortableImportFile').setInputFiles({
    name: 'aLandi-project-sources.zip', mimeType: 'application/zip', buffer: archiveBuffer
  });
  await expect(targetPage.locator('#alandiPortableStatus')).toContainText('Импорт завершён');
  const count = await targetPage.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('alandi-chat-attachments-v1', 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      const tx = db.transaction('attachments', 'readonly');
      const request = tx.objectStore('attachments').count();
      return await new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    } finally { db.close(); }
  });
  expect(count).toBe(1);

  const partialContext = await browser.newContext();
  const partialPage = await partialContext.newPage();
  await partialPage.addInitScript(() => {
    const originalOpen = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function (name, ...args) {
      if (name === 'alandi-chat-attachments-v1') throw new Error('simulated local library unavailable');
      return originalOpen.call(this, name, ...args);
    };
  });
  await partialPage.goto('/');
  await openTransferPanel(partialPage);
  partialPage.on('dialog', dialog => dialog.accept());
  await partialPage.locator('#alandiPortableImportFile').setInputFiles({
    name: 'aLandi-project-sources-partial.zip', mimeType: 'application/zip', buffer: archiveBuffer
  });
  await expect(partialPage.locator('#alandiPortableStatus')).toContainText('Импорт завершён');
  await expect(partialPage.locator('#alandiPortableStatus')).toContainText('Основные чаты, проекты и память импортированы');
  await expect(partialPage.locator('#alandiPortableStatus')).toContainText('simulated local library unavailable');
  await expect(partialPage.locator('#alandiPortableStatus')).toHaveAttribute('data-state', 'warning');
  await partialContext.close();
  await sourceContext.close();
  await targetContext.close();
});


test('desktop folder creation writes all six aLandi directories and excludes credentials', async ({ page }) => {
  await page.addInitScript(() => {
    const makeDirectory = name => ({
      name,
      directories: new Map(),
      files: new Map(),
      async getDirectoryHandle(child, options = {}) {
        if (!this.directories.has(child)) {
          if (!options.create) throw new DOMException('Not found', 'NotFoundError');
          this.directories.set(child, makeDirectory(child));
        }
        return this.directories.get(child);
      },
      async getFileHandle(filename, options = {}) {
        if (!this.files.has(filename)) {
          if (!options.create) throw new DOMException('Not found', 'NotFoundError');
          const file = {
            name: filename,
            content: '',
            async createWritable() {
              const target = this;
              return {
                async write(value) { target.content = typeof value === 'string' ? value : new TextDecoder().decode(value); },
                async close() {},
                async abort() {}
              };
            }
          };
          this.files.set(filename, file);
        }
        return this.files.get(filename);
      },
      async queryPermission() { return 'granted'; }
    });
    window.__aLandiParent = makeDirectory('Downloads');
    window.showDirectoryPicker = async () => window.__aLandiParent;
  });
  await seedPortableData(page);
  await page.goto('/');
  await openTransferPanel(page);
  await page.locator('#alandiDirectoryButton').click();
  await expect(page.locator('#alandiPortableStatus')).toContainText('Папка aLandi создана');

  const saved = await page.evaluate(() => {
    const root = window.__aLandiParent.directories.get('aLandi');
    const folders = Array.from(root.directories.keys()).sort();
    const backup = root.directories.get('Backups').files.get('backup.json').content;
    return { folders, backup };
  });
  expect(saved.folders).toEqual(['Backups', 'Chats', 'Exports', 'Library', 'Offline-Core', 'Projects']);
  expect(saved.backup).toContain('Portable chat');
  expect(saved.backup).not.toContain('PORTABLE_SECRET_SENTINEL');
});

test('unsupported folder picker falls back to a downloadable aLandi ZIP', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'showDirectoryPicker', { configurable: true, value: undefined });
  });
  await seedPortableData(page);
  await page.goto('/');
  await openTransferPanel(page);
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#alandiDirectoryButton').click();
  const download = await downloadPromise;
  const archive = readZip(new Uint8Array(await readFile(await download.path())));
  expect(archive.has('aLandi/Backups/backup.json')).toBe(true);
  expect(archive.has('aLandi/Offline-Core/README.txt')).toBe(true);
  expect(new TextDecoder().decode(archive.get('aLandi/Backups/backup.json'))).toContain('Portable chat');
  await expect(page.locator('#alandiPortableStatus')).toContainText('Выбор папки недоступен');
  await expect(page.locator('#alandiPortableStatus')).toContainText('ZIP-архив aLandi скачан');
});

test('ZIP fallback round-trips chat and project data idempotently without credentials', async ({ browser }) => {
  const sourceContext = await browser.newContext({ acceptDownloads: true });
  const sourcePage = await sourceContext.newPage();
  await seedPortableData(sourcePage);
  await sourcePage.goto('/');
  await openTransferPanel(sourcePage);
  await seedLocalAttachment(sourcePage);

  const downloadPromise = sourcePage.waitForEvent('download');
  await sourcePage.locator('#alandiZipExportButton').click();
  const download = await downloadPromise;
  const archivePath = await download.path();
  const archiveBuffer = await readFile(archivePath);
  const entries = readZip(new Uint8Array(archiveBuffer));
  const backupBytes = entries.get('aLandi/Backups/backup.json');
  expect(backupBytes).toBeTruthy();
  const backupText = new TextDecoder().decode(backupBytes);
  const chatIndex = JSON.parse(new TextDecoder().decode(entries.get('aLandi/Chats/index.json')));
  const projectIndex = JSON.parse(new TextDecoder().decode(entries.get('aLandi/Projects/index.json')));
  expect(chatIndex).toMatchObject({ version: 2, ordering: 'activity-ascending-utc' });
  expect(chatIndex.chats.map(chat => chat.id)).toEqual(['chat-older', 'chat-portable']);
  expect(chatIndex.chats[1]).toMatchObject({
    id: 'chat-portable', chronology: '2026/12',
    path: 'aLandi/Chats/2026/12/Portable-chat-chat-portable.json'
  });
  expect(projectIndex.projects[0]).toMatchObject({
    id: 'project-portable', chronology: '2026/12',
    path: 'aLandi/Projects/2026/12/Portable-project-project-portable.json'
  });
  expect(entries.has('aLandi/Chats/2026/12/Portable-chat-chat-portable.json')).toBe(true);
  expect(entries.has('aLandi/Projects/2026/12/Portable-project-project-portable.json')).toBe(true);
  const snapshot = JSON.parse(backupText);
  expect(snapshot.chats.some(chat => chat.title === 'Portable chat')).toBe(true);
  expect(snapshot.projects.some(project => project.name === 'Portable project')).toBe(true);
  expect(backupText).not.toContain('PORTABLE_SECRET_SENTINEL');
  const attachmentIndex = JSON.parse(new TextDecoder().decode(entries.get('aLandi/Library/attachments-index.json')));
  expect(attachmentIndex.attachments).toHaveLength(1);
  expect(attachmentIndex.attachments[0]).toMatchObject({
    id: 'attachment-portable', chatId: 'chat-portable', bytesIncluded: true,
    archivePath: 'aLandi/Library/2026/12/attachments/chat-portable/attachment-portable/portable-note.txt'
  });
  expect(new TextDecoder().decode(entries.get(attachmentIndex.attachments[0].archivePath))).toBe('attachment round-trip');
  expect(attachmentIndex).toMatchObject({ version: 2, ordering: 'activity-ascending-utc' });
  const libraryRootIndex = JSON.parse(new TextDecoder().decode(entries.get('aLandi/Library/index.json')));
  expect(libraryRootIndex.attachments[0].archivePath).toBe(attachmentIndex.attachments[0].archivePath);
  expect(attachmentIndex.attachments[0].chronology).toBe('2026/12');
  const exportManifest = JSON.parse(new TextDecoder().decode(entries.get('aLandi/Exports/manifest.json')));
  expect(exportManifest.chronologicalBackupPath).toMatch(/^aLandi\/Backups\/\d{4}\/\d{2}\//);
  expect(entries.has(exportManifest.chronologicalBackupPath)).toBe(true);
  expect(entries.has(exportManifest.chronologicalManifestPath)).toBe(true);
  const backupIndex = JSON.parse(new TextDecoder().decode(entries.get('aLandi/Backups/index.json')));
  expect(entries.has(backupIndex.backups[0].path)).toBe(true);
  const exportsIndex = JSON.parse(new TextDecoder().decode(entries.get('aLandi/Exports/index.json')));
  expect(entries.has(exportsIndex.exports[0].path)).toBe(true);
  for (const folder of ['Chats', 'Projects', 'Library', 'Exports', 'Backups', 'Offline-Core']) {
    expect(entries.has('aLandi/' + folder + '/')).toBe(true);
  }

  const targetContext = await browser.newContext();
  const targetPage = await targetContext.newPage();
  await targetPage.goto('/');
  await openTransferPanel(targetPage);
  targetPage.on('dialog', dialog => dialog.accept());
  await targetPage.locator('#alandiPortableImportFile').setInputFiles({
    name: 'aLandi.zip', mimeType: 'application/zip', buffer: archiveBuffer
  });
  await expect(targetPage.locator('#alandiPortableStatus')).toContainText('Импорт завершён');
  const restored = await targetPage.evaluate(() => ({
    chats: JSON.parse(localStorage.getItem('ai_chats_v87') || '[]'),
    projects: JSON.parse(localStorage.getItem('ai_projects_v1') || '[]')
  }));
  expect(restored.chats.filter(chat => chat.id === 'chat-portable')).toHaveLength(1);
  expect(restored.chats.find(chat => chat.id === 'chat-portable')).toMatchObject({
    createdAt: '2026-12-10T00:00:00.000Z', updatedAt: '2026-12-12T00:00:00.000Z'
  });
  expect(restored.chats.find(chat => chat.id === 'chat-portable').messages[0].createdAt).toBe('2026-12-10T00:00:00.000Z');
  expect(restored.chats.find(chat => chat.id === 'chat-portable').projectId).toBe('project-portable');
  expect(restored.chats.find(chat => chat.id === 'chat-portable')).toMatchObject({
    draft: '', projectMemoryEnabled: false, privateMemoryUsed: false,
    executionMode: 'direct', agentRuntimeStrategy: 'single', processingMode: 'fast',
    deepResearchMethod: 'none', multiAgentEnabled: false, skillPreset: 'auto',
    skillGoal: 'planning', skillOutputMode: 'summary', agentTeamSize: 4,
    agentTeamScenario: 'general', agentRolePreset: 'balanced', lastContextManifest: null
  });
  expect(restored.projects.filter(project => project.id === 'project-portable' && project.name === 'Portable project')).toHaveLength(1);
  expect(restored.projects.find(project => project.id === 'project-portable')).toMatchObject({
    createdAt: '2026-12-11T00:00:00.000Z', updatedAt: '2026-12-11T00:00:00.000Z'
  });
  const restoredAttachment = await targetPage.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('alandi-chat-attachments-v1', 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      const tx = db.transaction('attachments', 'readonly');
      const request = tx.objectStore('attachments').get('chat-portable:attachment-portable');
      const record = await new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error);
      });
      if (!record) return null;
      return { name: record.name, mime: record.mime, text: await record.file.text() };
    } finally {
      db.close();
    }
  });
  expect(restoredAttachment).toEqual({
    name: 'portable-note.txt', mime: 'text/plain', text: 'attachment round-trip'
  });
  expect(attachmentIndex.attachments[0].archivePath).toMatch(/^aLandi\/Library\/2026\/12\/attachments\//);

  await targetPage.locator('#alandiPortableImportFile').setInputFiles({
    name: 'aLandi.zip', mimeType: 'application/zip', buffer: archiveBuffer
  });
  await expect(targetPage.locator('#alandiPortableStatus')).toContainText('Импорт завершён');
  const restoredAgain = await targetPage.evaluate(() => ({
    chats: JSON.parse(localStorage.getItem('ai_chats_v87') || '[]'),
    projects: JSON.parse(localStorage.getItem('ai_projects_v1') || '[]')
  }));
  expect(restoredAgain.chats.filter(chat => chat.id === 'chat-portable')).toHaveLength(1);
  expect(restoredAgain.projects.filter(project => project.id === 'project-portable')).toHaveLength(1);
  const attachmentCount = await targetPage.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('alandi-chat-attachments-v1', 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      const tx = db.transaction('attachments', 'readonly');
      const request = tx.objectStore('attachments').count();
      return await new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    } finally {
      db.close();
    }
  });
  expect(attachmentCount).toBe(1);
  await sourceContext.close();
  await targetContext.close();
});

test('portable import explains quota failures without deleting existing browser data', async ({ page }) => {
  await page.goto('/');
  await openTransferPanel(page);
  await page.evaluate(() => {
    if (!window.AlandiPortableTransfer) throw new Error('Portable transfer bridge is unavailable.');
    Object.defineProperty(window, 'AlandiPortableTransfer', {
      configurable: true,
      value: Object.freeze({ async importSnapshot() { throw new DOMException('Storage full', 'QuotaExceededError'); } })
    });
  });
  page.on('dialog', dialog => dialog.accept());
  await page.locator('#alandiPortableImportFile').setInputFiles({
    name: 'backup.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ chats: [], projects: [], memory: { records: [] } }))
  });
  await expect(page.locator('#alandiPortableStatus')).toContainText('Недостаточно места в хранилище');
  await expect(page.locator('#alandiPortableStatus')).toContainText('ничего автоматически не удалял');
  await expect(page.locator('#alandiZipImportButton')).toBeEnabled();
});

test('local File Library lists, downloads and deletes attachment bytes without changing chat history', async ({ page }) => {
  await seedPortableData(page);
  await page.goto('/');
  await openTransferPanel(page);
  await seedLocalAttachment(page);

  await page.locator('#alandiLocalLibrary summary').click();
  const library = page.locator('#alandiLocalLibraryList');
  await expect(library).toContainText('portable-note.txt');
  await expect(page.locator('#alandiLocalLibraryStatus')).toContainText('1');

  const downloadPromise = page.waitForEvent('download');
  await library.locator('[data-library-action="download"]').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('portable-note.txt');
  expect(await readFile(await download.path(), 'utf8')).toBe('attachment round-trip');

  page.on('dialog', dialog => dialog.accept());
  await library.locator('[data-library-action="delete"]').click();
  await expect(library).toContainText('Локальных вложений пока нет');
  await expect(page.locator('#alandiPortableStatus')).toContainText('Локальная копия вложения удалена');

  const state = await page.evaluate(async () => {
    const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('alandi-chat-attachments-v1', 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      const tx = db.transaction('attachments', 'readonly');
      const countRequest = tx.objectStore('attachments').count();
      const count = await new Promise((resolve, reject) => {
        countRequest.onsuccess = () => resolve(countRequest.result);
        countRequest.onerror = () => reject(countRequest.error);
      });
      return { chatTitle: chats.find(chat => chat.id === 'chat-portable')?.title, attachmentCount: count };
    } finally { db.close(); }
  });
  expect(state).toEqual({ chatTitle: 'Portable chat', attachmentCount: 0 });
});


test('root storage protection requests persistent mode only after explicit action and reports quota', async ({ page }) => {
  await page.addInitScript(() => {
    let granted = false;
    let requests = 0;
    Object.defineProperty(navigator, 'storage', {
      configurable: true,
      value: {
        async estimate() { return { usage: 900000, quota: 1000000 }; },
        async persisted() { return granted; },
        async persist() { requests += 1; granted = true; return true; }
      }
    });
    window.__storagePersistRequests = () => requests;
  });
  await page.goto('/');
  await openTransferPanel(page);
  expect(await page.evaluate(() => window.__storagePersistRequests())).toBe(0);
  await page.locator('[data-action="protect-local-storage"]').click();
  await expect(page.locator('#alandiStorageStatus')).toContainText('90%');
  await expect(page.locator('#alandiStorageStatus')).toContainText('постоянное хранение');
  expect(await page.evaluate(() => window.__storagePersistRequests())).toBe(1);
});

test('root storage protection explains denial and critical quota without claiming safety', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'storage', {
      configurable: true,
      value: {
        async estimate() { return { usage: 960000, quota: 1000000 }; },
        async persisted() { return false; },
        async persist() { return false; }
      }
    });
  });
  await page.goto('/');
  await openTransferPanel(page);
  await page.locator('[data-action="protect-local-storage"]').click();
  await expect(page.locator('#alandiStorageStatus')).toContainText('96%');
  await expect(page.locator('#alandiStorageStatus')).toContainText('Критически мало свободного места');
  await expect(page.locator('#alandiStorageStatus')).toContainText('не разрешил постоянное хранение');
  await expect(page.locator('#alandiStorageStatus')).toContainText('не заменяет резервную копию');
});

test('storage protection still requests persistence when quota estimation is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    let granted = false;
    let requests = 0;
    Object.defineProperty(navigator, 'storage', {
      configurable: true,
      value: {
        async persisted() { return granted; },
        async persist() { requests += 1; granted = true; return true; }
      }
    });
    window.__storagePersistRequests = () => requests;
  });
  await page.goto('/');
  await openTransferPanel(page);
  await page.locator('[data-action="protect-local-storage"]').click();
  await expect(page.locator('#alandiStorageStatus')).toContainText('Оценка квоты хранилища недоступна');
  await expect(page.locator('#alandiStorageStatus')).toContainText('Браузер подтвердил постоянное хранение');
  expect(await page.evaluate(() => window.__storagePersistRequests())).toBe(1);
});


test('folder export reports committed files when a later file write fails', async ({ page }) => {
  await page.addInitScript(() => {
    let closedWrites = 0;
    const makeDirectory = name => ({
      name,
      directories: new Map(),
      files: new Map(),
      async getDirectoryHandle(child, options = {}) {
        if (!this.directories.has(child)) {
          if (!options.create) throw new DOMException('Not found', 'NotFoundError');
          this.directories.set(child, makeDirectory(child));
        }
        return this.directories.get(child);
      },
      async getFileHandle(filename, options = {}) {
        if (!this.files.has(filename)) {
          if (!options.create) throw new DOMException('Not found', 'NotFoundError');
          const file = {
            name: filename,
            content: '',
            async createWritable() {
              const target = this;
              return {
                async write(value) { target.content = typeof value === 'string' ? value : new TextDecoder().decode(value); },
                async close() {
                  closedWrites += 1;
                  if (closedWrites === 2) throw new DOMException('Simulated device storage full', 'QuotaExceededError');
                },
                async abort() {}
              };
            }
          };
          this.files.set(filename, file);
        }
        return this.files.get(filename);
      },
      async queryPermission() { return 'granted'; }
    });
    window.__aLandiParent = makeDirectory('Downloads');
    window.showDirectoryPicker = async () => window.__aLandiParent;
  });
  await seedPortableData(page);
  await page.goto('/');
  await openTransferPanel(page);
  await page.locator('#alandiDirectoryButton').click();
  const status = page.locator('#alandiPortableStatus');
  await expect(status).toContainText('Папка заполнена частично');
  await expect(status).toContainText('файлов — 1');
  await expect(status).toHaveAttribute('data-state', 'warning');
});


test('folder picker runtime NotSupportedError falls back to ZIP', async ({ page }) => {
  await page.addInitScript(() => {
    window.showDirectoryPicker = async () => { throw new DOMException('Directory access is not supported here', 'NotSupportedError'); };
  });
  await seedPortableData(page);
  await page.goto('/');
  await openTransferPanel(page);
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#alandiDirectoryButton').click();
  const download = await downloadPromise;
  const archive = readZip(new Uint8Array(await readFile(await download.path())));
  expect(archive.has('aLandi/Backups/backup.json')).toBe(true);
  await expect(page.locator('#alandiPortableStatus')).toContainText('Выбор папки недоступен');
  await expect(page.locator('#alandiPortableStatus')).toContainText('ZIP-архив aLandi скачан');
});



test('unexpected folder picker failures are not mislabeled as storage quota exhaustion', async ({ page }) => {
  await page.addInitScript(() => {
    window.showDirectoryPicker = async () => { throw new DOMException('Unexpected picker failure', 'UnknownError'); };
  });
  await seedPortableData(page);
  await page.goto('/');
  await openTransferPanel(page);
  await page.locator('#alandiDirectoryButton').click();
  await expect(page.locator('#alandiPortableStatus')).toContainText('Не удалось выполнить перенос');
  await expect(page.locator('#alandiPortableStatus')).not.toContainText('Недостаточно места в хранилище');
  await expect(page.locator('#alandiPortableStatus')).toHaveAttribute('data-state', 'error');
});
