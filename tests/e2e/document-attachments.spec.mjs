import { readFile } from 'node:fs/promises';
import { readZip } from '../../assets/js/portable-archive.mjs';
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

test.beforeEach(async ({ page }) => {
  await page.route('https://api.example.test/healthz', route => route.fulfill({
    status: 200, headers: { 'access-control-allow-origin': route.request().headers().origin || 'http://127.0.0.1:4173' }, contentType: 'application/json', body: JSON.stringify({ status: 'ok' })
  }));
  await page.route('https://api.example.test/v1/chat/completions', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ model: 'e2e-probe-model', choices: [{ message: { role: 'assistant', content: 'OK' } }] })
  }));
});

import { test, expect } from '@playwright/test';

async function chooseSearchMode(page, mode) {
  await page.locator('#searchModeSummary').click();
  await page.locator(`[data-action="select-search-mode"][data-search-mode="${mode}"]`).click();
}


test('PDF attachment is extracted only by the configured aLandi gateway before model submission', async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ data: [{ id: 'e2e-local-model' }] })
  }));

  let extractionRequest = null;
  let submittedUserContent = '';
  await page.route('https://api.example.test/v1/capabilities', async route => {
    expect(route.request().headers().authorization).toBe('Bearer ' + 'd'.repeat(64));
    await route.fulfill({
      status: 200, contentType: 'application/json',
      headers: { 'Cache-Control': 'no-store' },
      body: JSON.stringify({ search: { searxng: false }, audio: { transcription: false, speech: false }, documents: { extraction: true, format_capabilities: [{ id: 'extract.pdf', operation: 'model_facing_extraction', extensions: ['.pdf'], available: true, status: 'available', limits: { max_input_bytes: 8388608 } }] } })
    });
  });
  await page.route(/https:\/\/api\.example\.test\/v1\/documents\/extract\?filename=brief\.pdf$/, async route => {
    extractionRequest = {
      authorization: route.request().headers().authorization,
      contentType: route.request().headers()['content-type'],
      body: (await route.request().postDataBuffer()).toString()
    };
    await route.fulfill({
      status: 200, contentType: 'application/json',
      headers: { 'Cache-Control': 'no-store' },
      body: JSON.stringify({ filename: 'brief.pdf', parser: 'local-pypdf', characters: 31, text: 'Extracted private report content.' })
    });
  });
  await page.route('https://api.example.test/v1/chat/completions', async route => {
    const payload = route.request().postDataJSON();
    if (payload.messages?.at(-1)?.content !== 'Reply with exactly OK.') {
      submittedUserContent = payload.messages.filter(message => message.role === 'user').map(message => message.content).join('\n');
    }
    await route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'Document summary ready.' }, finish_reason: 'stop' }] })
    });
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'e2e-local-model', 'd'.repeat(64));
  await chooseSearchMode(page, 'offline');

  await page.locator('[data-action="attach-text-file"]').click();
  await page.locator('[data-action="choose-any-file"]').click();
  await page.locator('#textAttachmentInput').setInputFiles({
    name: 'brief.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-test fixture')
  });
  await expect(page.locator('#draftAttachments')).toContainText('brief.pdf');
  await page.locator('#userInput').fill('Summarize the attached report.');
  await page.locator('#sendBtn').click();

  await expect.poll(() => submittedUserContent).toContain('Extracted private report content.');
  expect(extractionRequest).toEqual({
    authorization: 'Bearer ' + 'd'.repeat(64),
    contentType: 'application/pdf',
    body: '%PDF-test fixture'
  });
  expect(submittedUserContent).toContain('недоверенные справочные данные');
  expect(submittedUserContent).toContain('Summarize the attached report.');
  await expect(page.locator('#chatBox')).toContainText('Document summary ready.');

  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await page.locator('#alandiLocalLibrary > summary').click();
  await expect(page.locator('#alandiLocalLibraryList')).toContainText('brief.pdf');
  const libraryActionBoxes = await page.locator('#alandiLocalLibraryList button').evaluateAll(buttons => buttons.map(button => {
    const box = button.getBoundingClientRect();
    return { width: box.width, height: box.height, label: button.getAttribute('aria-label') };
  }));
  expect(libraryActionBoxes.length).toBe(2);
  expect(libraryActionBoxes.every(box => box.width >= 44 && box.height >= 44 && box.label.includes('brief.pdf'))).toBe(true);
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#alandiLocalLibraryList [data-library-action="download"]').click();
  const download = await downloadPromise;
  expect((await readFile(await download.path())).toString()).toBe('%PDF-test fixture');

  const zipPromise = page.waitForEvent('download');
  await page.locator('#alandiZipExportButton').click();
  const zipDownload = await zipPromise;
  const archive = readZip(new Uint8Array(await readFile(await zipDownload.path())));
  const archivedPdf = [...archive.keys()].find(path => path.startsWith('aLandi/Library/attachments/') && path.endsWith('/brief.pdf'));
  expect(archivedPdf).toBeTruthy();
  expect(Buffer.from(archive.get(archivedPdf)).toString()).toBe('%PDF-test fixture');

  const libraryState = await page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('alandi-chat-attachments-v1', 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const record = await new Promise((resolve, reject) => {
      const tx = db.transaction('attachments', 'readonly');
      const request = tx.objectStore('attachments').getAll();
      request.onsuccess = () => resolve((request.result || []).find(item => item.name === 'brief.pdf') || null);
      request.onerror = () => reject(request.error);
      tx.oncomplete = () => db.close();
    });
    return { isLibraryItem: record?.isLibraryItem === true, chatTitle: record?.chatTitle || '' };
  });
  expect(libraryState.isLibraryItem).toBe(true);

  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#draftAttachments')).not.toContainText('brief.pdf');
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await page.locator('#alandiLocalLibrary > summary').click();
  await expect(page.locator('#alandiLocalLibraryList')).toContainText('brief.pdf');

  page.once('dialog', dialog => dialog.accept());
  await page.locator('#alandiLocalLibraryList [data-library-action="delete"]').click();
  await expect(page.locator('#alandiLocalLibraryList')).not.toContainText('brief.pdf');

  await page.once('dialog', dialog => dialog.accept());
  await page.locator('#alandiPortableImportFile').setInputFiles({
    name: 'aLandi-backup.zip',
    mimeType: 'application/zip',
    buffer: await readFile(await zipDownload.path())
  });
  await expect(page.locator('#alandiPortableStatus')).toContainText('Восстановлено вложений: 1');
  await page.locator('#alandiLocalLibraryRefresh').click();
  await expect(page.locator('#alandiLocalLibraryList')).toContainText('brief.pdf');

  const attachmentIndexBytes = archive.get('aLandi/Library/attachments-index.json');
  const attachmentIndex = JSON.parse(new TextDecoder().decode(attachmentIndexBytes));
  const pdfIndex = attachmentIndex.attachments.find(item => item.name === 'brief.pdf');
  expect(pdfIndex).toBeTruthy();
  expect(pdfIndex.isLibraryItem).toBe(true);
  const archiveEntries = [...archive.entries()].map(([path, bytes]) => [path, Array.from(bytes)]);
  await page.evaluate(async ({ key, entries }) => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('alandi-chat-attachments-v1', 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise((resolve, reject) => {
      const tx = db.transaction('attachments', 'readwrite');
      const store = tx.objectStore('attachments');
      const request = store.get(key);
      request.onsuccess = () => {
        const record = request.result;
        record.file = new Blob(['local newer copy'], { type: 'application/pdf' });
        store.put(record);
      };
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onerror = () => reject(tx.error);
    });
  }, { key: pdfIndex.chatId + ':' + pdfIndex.id, entries: archiveEntries });
  const dbForOrphan = await page.evaluate(async ({ key }) => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('alandi-chat-attachments-v1', 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return new Promise((resolve, reject) => {
      const tx = db.transaction('attachments', 'readwrite');
      tx.objectStore('attachments').delete(key);
      tx.oncomplete = () => { db.close(); resolve(true); };
      tx.onerror = () => reject(tx.error);
    });
  }, { key: pdfIndex.chatId + ':' + pdfIndex.id });
  expect(dbForOrphan).toBe(true);
  const orphanRestored = await page.evaluate(async ({ item, entries }) => {
    const map = new Map(entries.map(([path, bytes]) => [path, new Uint8Array(bytes)]));
    return window.AlandiLocalDirectory.restoreLocalAttachments([item, item], map, new Set());
  }, { item: pdfIndex, entries: archiveEntries });
  expect(orphanRestored).toBe(1);
  await page.locator('#alandiLocalLibraryRefresh').click();
  await expect(page.locator('#alandiLocalLibraryList')).toContainText('brief.pdf');

  const restoredAgain = await page.evaluate(async ({ item, entries }) => {
    const map = new Map(entries.map(([path, bytes]) => [path, new Uint8Array(bytes)]));
    return window.AlandiLocalDirectory.restoreLocalAttachments([item], map, new Set());
  }, { item: pdfIndex, entries: archiveEntries });
  expect(restoredAgain).toBe(0);
  const preservedLocalCopy = await page.evaluate(async key => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('alandi-chat-attachments-v1', 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return new Promise((resolve, reject) => {
      const tx = db.transaction('attachments', 'readonly');
      const request = tx.objectStore('attachments').get(key);
      request.onsuccess = () => resolve(request.result?.file?.text() || '');
      request.onerror = () => reject(request.error);
      tx.oncomplete = () => db.close();
    }).then(value => value);
  }, pdfIndex.chatId + ':' + pdfIndex.id);
  expect(preservedLocalCopy).toBe('local newer copy');
});


test('unavailable document format is rejected before file bytes leave the browser', async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'e2e-local-model' }] })
  }));
  let extractionRequests = 0;
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({ documents: { extraction: true, format_capabilities: [{
      id: 'extract.pdf', operation: 'model_facing_extraction', extensions: ['.pdf'],
      available: false, status: 'unavailable', unavailable_reason: 'PDF adapter is disabled',
      limits: { max_input_bytes: 8388608 }
    }] } })
  }));
  await page.route('https://api.example.test/v1/documents/extract**', async route => {
    extractionRequests += 1;
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ text: 'must not be reached' }) });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'e2e-local-model', 'd'.repeat(64));
  await chooseSearchMode(page, 'offline');
  await page.locator('[data-action="attach-text-file"]').click();
  await page.locator('[data-action="choose-any-file"]').click();
  await page.locator('#textAttachmentInput').setInputFiles({
    name: 'unavailable.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF fixture')
  });
  await page.locator('#userInput').fill('Summarize this document.');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#toast')).toContainText('Байты файла не отправлялись');
  expect(extractionRequests).toBe(0);
});

test('oversized document is rejected from the Gateway format limit before upload', async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'e2e-local-model' }] })
  }));
  let extractionRequests = 0;
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({ documents: { extraction: true, format_capabilities: [{
      id: 'extract.pdf', operation: 'model_facing_extraction', extensions: ['.pdf'],
      available: true, status: 'available', limits: { max_input_bytes: 4 }
    }] } })
  }));
  await page.route('https://api.example.test/v1/documents/extract**', async route => {
    extractionRequests += 1;
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ text: 'must not be reached' }) });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'e2e-local-model', 'd'.repeat(64));
  await chooseSearchMode(page, 'offline');
  await page.locator('[data-action="attach-text-file"]').click();
  await page.locator('[data-action="choose-any-file"]').click();
  await page.locator('#textAttachmentInput').setInputFiles({
    name: 'large.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF this is larger than four bytes')
  });
  await page.locator('#userInput').fill('Summarize this document.');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#toast')).toContainText('Файл превышает лимит Gateway');
  expect(extractionRequests).toBe(0);
});


test('Project Sources stages multiple files locally and requires explicit confirmation before Gateway upload', async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'e2e-local-model' }] })
  }));
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({ documents: { extraction: true }, rag: { enabled: true } })
  }));
  await page.route('https://api.example.test/v1/rag/documents**', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ count: 0, documents: [] })
  }));
  let uploadRequests = 0;
  await page.route('https://api.example.test/v1/documents/extract**', async route => {
    uploadRequests += 1;
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ text: 'unexpected before confirmation' }) });
  });
  await page.route('https://api.example.test/v1/rag/ingest', async route => {
    uploadRequests += 1;
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) });
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'e2e-local-model', 'd'.repeat(64));
  await page.locator('[data-action="toggle-sidebar"]').click();
  await page.locator('#projectPanel [data-action="open-project-create"]').click();
  await page.locator('#projectCreateNameInput').fill('Staged source project');
  await page.locator('#projectCreateModal [data-action="create-project"]').click();
  const projectId = await page.evaluate(() => JSON.parse(localStorage.getItem('ai_projects_v1') || '[]').find(project => project.name === 'Staged source project')?.id || '');
  expect(projectId).not.toBe('');
  const sidebar = page.locator('#sidebar');
  if (await sidebar.evaluate(element => element.classList.contains('-translate-x-full'))) await page.locator('[data-action="toggle-sidebar"]').click();
  const navigation = page.locator('#projectNavigationList');
  if (await navigation.evaluate(element => element.classList.contains('hidden'))) await page.locator('#projectNavToggle').click();
  const row = page.locator('#projectNavigationList .project-nav-item[data-project-id="' + projectId + '"]');
  await row.locator('summary').click();
  await row.locator('[data-action="open-project-settings"]').click();
  await expect(page.locator('#projectSettingsModal')).toBeVisible();
  await page.locator('#projectSourcesDetails > summary').click();
  await page.locator('#projectSourceFileInput').setInputFiles([
    { name: 'alpha.txt', mimeType: 'text/plain', buffer: Buffer.from('alpha source text') },
    { name: 'beta.md', mimeType: 'text/markdown', buffer: Buffer.from('# Beta source') }
  ]);
  await expect(page.locator('#projectSourceStaging')).toBeVisible();
  await expect(page.locator('#projectSourceStagingList')).toContainText('alpha.txt');
  await expect(page.locator('#projectSourceStagingList')).toContainText('beta.md');
  await expect(page.locator('#projectSourceStagingList')).toContainText('SHA-256');
  expect(uploadRequests).toBe(0);
  page.once('dialog', dialog => dialog.dismiss());
  await page.locator('#projectSourcesImportButton').click();
  await expect(page.locator('#projectSourceStagingList')).toContainText('alpha.txt');
  expect(uploadRequests).toBe(0);
  await page.locator('#uiLanguage').selectOption('en');
  await expect(page.locator('#projectSourcesImportButton')).toContainText('Import staged files');
  await page.locator('#projectSourceStagingList [data-action="remove-project-source-staged-file"]').first().click();
  await expect(page.locator('#projectSourceStagingList')).not.toContainText('alpha.txt');
  await expect(page.locator('#projectSourceStagingList')).toContainText('beta.md');
  await page.locator('#projectSourcesClearButton').click();
  await expect(page.locator('#projectSourceStaging')).toBeHidden();
  expect(uploadRequests).toBe(0);
});


test('Office source is explicitly converted locally before scoped Project Sources import', async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ data: [{ id: 'e2e-local-model' }] })
  }));
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({
      documents: { extraction: true, conversion: { available: true, status: 'available' }, format_capabilities: [{ id: 'extract.docx', operation: 'model_facing_extraction', extensions: ['.docx'], available: true, status: 'available', limits: { max_input_bytes: 8388608 } }] },
      rag: { enabled: true }
    })
  }));
  await page.route('https://api.example.test/v1/rag/documents**', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ count: 0, documents: [] })
  }));

  let conversionCalls = 0;
  let conversionSource = null;
  await page.route('https://api.example.test/v1/documents/convert?filename=quarterly.docx', async route => {
    conversionCalls += 1;
    conversionSource = (await route.request().postDataBuffer()).toString();
    await route.fulfill({
      status: 200,
      contentType: 'application/pdf',
      headers: { 'Cache-Control': 'no-store', 'X-aLandi-Converter': 'LibreOffice' },
      body: Buffer.from('%PDF-1.7\\nlocal e2e PDF\\n')
    });
  });
  let extractionCalls = 0;
  let extractedFilename = '';
  await page.route('https://api.example.test/v1/documents/extract?filename=quarterly.pdf', async route => {
    extractionCalls += 1;
    extractedFilename = new URL(route.request().url()).searchParams.get('filename') || '';
    await route.fulfill({
      status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
      body: JSON.stringify({ filename: 'quarterly.pdf', parser: 'local-pypdf', characters: 22, text: 'Quarterly report body.' })
    });
  });
  let ingested = null;
  const artifactUploads = [];
  await page.route(/\/v1\/rag\/documents\/[^/]+\/artifacts\//, async route => {
    artifactUploads.push({
      url: route.request().url(),
      method: route.request().method(),
      body: (await route.request().postDataBuffer()).toString(),
      contentType: route.request().headers()['content-type']
    });
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'stored' }) });
  });
  await page.route('https://api.example.test/v1/rag/ingest', async route => {
    ingested = route.request().postDataJSON();
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) });
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'e2e-local-model', 'd'.repeat(64));
  await page.locator('[data-action="toggle-sidebar"]').click();
  await page.locator('#projectPanel [data-action="open-project-create"]').click();
  await page.locator('#projectCreateNameInput').fill('Office conversion project');
  await page.locator('#projectCreateModal [data-action="create-project"]').click();
  const projectId = await page.evaluate(() => JSON.parse(localStorage.getItem('ai_projects_v1') || '[]').find(project => project.name === 'Office conversion project')?.id || '');
  expect(projectId).not.toBe('');
  const sidebar = page.locator('#sidebar');
  if (await sidebar.evaluate(element => element.classList.contains('-translate-x-full'))) await page.locator('[data-action="toggle-sidebar"]').click();
  const navigation = page.locator('#projectNavigationList');
  if (await navigation.evaluate(element => element.classList.contains('hidden'))) await page.locator('#projectNavToggle').click();
  const row = page.locator('#projectNavigationList .project-nav-item[data-project-id="' + projectId + '"]');
  await row.locator('summary').click();
  await row.locator('[data-action="open-project-settings"]').click();
  await expect(page.locator('#projectSettingsModal')).toBeVisible();
  await page.locator('#projectSourcesDetails > summary').click();
  await page.locator('#projectSourceFileInput').setInputFiles({
    name: 'quarterly.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    buffer: Buffer.from('PK fake OOXML test bytes')
  });
  await expect(page.locator('#projectSourceStagingList')).toContainText('quarterly.docx');
  const convertButton = page.locator('#projectSourceStagingList [data-action="convert-project-source-staged-file"]');
  await expect(convertButton).toBeEnabled();
  expect(conversionCalls).toBe(0);

  await convertButton.click();
  await expect(page.locator('#projectSourceStagingList')).toContainText('quarterly.docx → quarterly.pdf');
  expect(conversionCalls).toBe(1);
  expect(conversionSource).toBe('PK fake OOXML test bytes');
  expect(extractionCalls).toBe(0);
  expect(ingested).toBeNull();
  await expect(page.locator('#projectSourcesImportButton')).toBeEnabled();
  page.once('dialog', dialog => dialog.accept());
  await page.locator('#projectSourcesImportButton').click();

  await expect.poll(() => ingested).not.toBeNull();
  expect(extractedFilename).toBe('quarterly.pdf');
  expect(ingested.scope).toBe('project');
  expect(ingested.scope_id).toBe(projectId);
  expect(ingested.metadata.original_name).toBe('quarterly.docx');
  expect(ingested.metadata.derived_name).toBe('quarterly.pdf');
  expect(ingested.metadata.artifact_id).toMatch(/^sha256:[a-f0-9]{64}$/);
  expect(ingested.metadata.artifact_kind).toBe('converted_document');
  expect(ingested.metadata.artifact_schema_version).toBe(1);
  expect(ingested.metadata.parent_artifact_id).toMatch(/^sha256:[a-f0-9]{64}$/);
  expect(ingested.metadata.parent_artifact_id).toBe('sha256:'+ingested.metadata.conversion_source_sha256);
  expect(ingested.metadata.derivation).toMatchObject({ operation: 'office_to_pdf', engine: 'LibreOffice', source_artifact_id: ingested.metadata.parent_artifact_id, output_sha256: ingested.metadata.sha256, target_mime_type: 'application/pdf' });
  expect(ingested.metadata.conversion_source_sha256).toMatch(/^[a-f0-9]{64}$/);
  expect(ingested.metadata.conversion_output_sha256).toBe(ingested.metadata.sha256);
  expect(ingested.metadata.conversion_engine).toBe('LibreOffice');
  await expect.poll(() => artifactUploads.length).toBe(2);
  expect(artifactUploads.map(item => item.method)).toEqual(['PUT', 'PUT']);
  expect(artifactUploads[0].body).toBe('PK fake OOXML test bytes');
  expect(artifactUploads[1].body).toContain('%PDF-1.7');
  expect(artifactUploads[0].url).toContain(ingested.metadata.parent_artifact_id.replace(':','%3A'));
  expect(artifactUploads[1].url).toContain(ingested.metadata.artifact_id.replace(':','%3A'));
});


test('File Library unifies local attachments with scoped aServi project sources and artifacts', async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'e2e-local-model' }] })
  }));
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({ documents: { extraction: true }, rag: { enabled: true } })
  }));
  const artifactId = 'sha256:' + 'a'.repeat(64);
  let sourceDeleted = false;
  let deleteRequest = null;
  await page.route('https://api.example.test/v1/rag/documents**', async route => {
    const request = route.request();
    if (request.method() === 'DELETE') {
      deleteRequest = { url: request.url(), authorization: request.headers().authorization };
      sourceDeleted = true;
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ deleted: true }) });
    }
    return route.fulfill({
      status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
      body: JSON.stringify(sourceDeleted ? { count: 0, documents: [] } : {
        count: 1,
        documents: [{
          document_id: 'doc-1',
          chunk_count: 2,
          metadata: {
            original_name: 'remote-brief.pdf',
            size_bytes: 16,
            parser: 'local-pypdf',
            sha256: 'b'.repeat(64),
            imported_at: '2026-12-20T00:00:00Z'
          },
          artifacts: [{ artifact_id: artifactId, role: 'original', size_bytes: 16 }]
        }]
      })
    });
  });
  await page.route(/https:\/\/api\.example\.test\/v1\/rag\/documents\/doc-1\/artifacts\//, async route => {
    expect(route.request().headers().authorization).toBe('Bearer ' + 'd'.repeat(64));
    await route.fulfill({
      status: 200, contentType: 'application/pdf',
      headers: { 'Cache-Control': 'no-store', 'Content-Disposition': "attachment; filename*=UTF-8''remote-brief.pdf" },
      body: Buffer.from('%PDF-remote-library-artifact')
    });
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'e2e-local-model', 'd'.repeat(64));
  await page.locator('[data-action="toggle-sidebar"]').click();
  await page.locator('#projectPanel [data-action="open-project-create"]').click();
  await page.locator('#projectCreateNameInput').fill('Unified Library Project');
  await page.locator('#projectCreateModal [data-action="create-project"]').click();
  const projectId = await page.evaluate(() => JSON.parse(localStorage.getItem('ai_projects_v1') || '[]').find(project => project.name === 'Unified Library Project')?.id || '');
  expect(projectId).not.toBe('');

  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await page.locator('#alandiLocalLibrary > summary').click();
  const projectSelect = page.locator('#alandiProjectLibraryProject');
  await expect(projectSelect.locator('option')).toContainText('Unified Library Project');
  await projectSelect.selectOption(projectId);
  await expect(page.locator('#alandiProjectLibraryList')).toContainText('remote-brief.pdf');
  await expect(page.locator('#alandiProjectLibraryList')).toContainText('local-pypdf');
  const remoteButtons = page.locator('#alandiProjectLibraryList [data-project-library-action]');
  await expect(remoteButtons).toHaveCount(2);

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#alandiProjectLibraryList [data-project-library-action="download"]').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('remote-brief.pdf');
  expect((await readFile(await download.path())).toString()).toBe('%PDF-remote-library-artifact');

  page.once('dialog', dialog => dialog.accept());
  await page.locator('#alandiProjectLibraryList [data-project-library-action="delete"]').click();
  await expect(page.locator('#alandiProjectLibraryList')).toContainText('В этом проекте пока нет удалённых источников.');
  expect(deleteRequest).toMatchObject({ authorization: 'Bearer ' + 'd'.repeat(64) });
  const deletedUrl = new URL(deleteRequest.url);
  expect(deletedUrl.searchParams.get('scope')).toBe('project');
  expect(deletedUrl.searchParams.get('scope_id')).toBe(projectId);
  expect(deletedUrl.pathname).toBe('/v1/rag/documents/doc-1');
});
