import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { readZip } from '../../assets/js/portable-archive.mjs';

async function seedPortableData(page) {
  await page.addInitScript(() => {
    const project = {
      id: 'project-portable', name: 'Portable project', kind: 'general',
      description: 'Transfer test', instructions: '', memoryScope: 'project-only',
      memory: [], createdAt: '2026-12-11T00:00:00.000Z', updatedAt: '2026-12-11T00:00:00.000Z'
    };
    const chat = {
      id: 'chat-portable', title: 'Portable chat', projectId: project.id,
      messages: [{ role: 'user', content: 'Portable hello' }]
    };
    localStorage.setItem('ai_ui_language_v1', 'ru');
    localStorage.setItem('ai_projects_v1', JSON.stringify([project]));
    localStorage.setItem('ai_chats_v87', JSON.stringify([chat]));
    localStorage.setItem('ai_current_chat_v87', chat.id);
    localStorage.setItem('PORTABLE_TEST_SECRET', 'PORTABLE_SECRET_SENTINEL');
  });
}

async function openTransferPanel(page) {
  await page.locator('[data-action="toggle-settings"]').click();
  await page.locator('#settingsTransferGroup > summary').click();
  await expect(page.locator('#alandiPortableWorkspace')).toBeVisible();
}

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

test('ZIP fallback exports and imports chats, projects and memory without credentials', async ({ browser }) => {
  const sourceContext = await browser.newContext({ acceptDownloads: true });
  const sourcePage = await sourceContext.newPage();
  await seedPortableData(sourcePage);
  await sourcePage.goto('/');
  await openTransferPanel(sourcePage);

  const downloadPromise = sourcePage.waitForEvent('download');
  await sourcePage.locator('#alandiZipExportButton').click();
  const download = await downloadPromise;
  const archivePath = await download.path();
  const archiveBuffer = await readFile(archivePath);
  const entries = readZip(new Uint8Array(archiveBuffer));
  const backupBytes = entries.get('aLandi/Backups/backup.json');
  expect(backupBytes).toBeTruthy();
  const backupText = new TextDecoder().decode(backupBytes);
  const snapshot = JSON.parse(backupText);
  expect(snapshot.chats.some(chat => chat.title === 'Portable chat')).toBe(true);
  expect(snapshot.projects.some(project => project.name === 'Portable project')).toBe(true);
  expect(backupText).not.toContain('PORTABLE_SECRET_SENTINEL');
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
  expect(restored.projects.filter(project => project.id === 'project-portable' && project.name === 'Portable project')).toHaveLength(1);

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
  await sourceContext.close();
  await targetContext.close();
});