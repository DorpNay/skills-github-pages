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
    status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'ok' })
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
