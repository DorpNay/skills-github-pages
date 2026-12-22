import { test, expect } from '@playwright/test';

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
});

test('Deep multimodal skill is injected and image attachments reach the first-party Gateway', async ({ page }) => {
  let receivedSystem = '';
  let receivedImageParts = 0;
  const cors = {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'authorization,content-type'
  };
  await page.route('https://api.example.test/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors, body: '' });
    if (url.pathname === '/healthz') return route.fulfill({
      status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ status: 'ok' })
    });
    if (url.pathname === '/v1/capabilities') return route.fulfill({
      status: 200, headers: cors, contentType: 'application/json',
      body: JSON.stringify({ search: { searxng: false }, documents: { extraction: true }, audio: { transcription: true, speech: true } })
    });
    if (url.pathname === '/v1/models') return route.fulfill({
      status: 200, headers: cors, contentType: 'application/json',
      body: JSON.stringify({ data: [{ id: 'e2e-multimodal-model' }] })
    });
    if (url.pathname === '/v1/chat/completions') {
      const payload = request.postDataJSON();
      receivedSystem = payload.messages.filter(message => message.role === 'system')
        .map(message => String(message.content || '')).join('\n\n');
      const lastUserMessage = [...payload.messages].reverse().find(message => message.role === 'user');
      receivedImageParts = Array.isArray(lastUserMessage?.content)
        ? lastUserMessage.content.filter(part => part?.type === 'image_url').length : 0;
      return route.fulfill({
        status: 200, headers: cors, contentType: 'application/json',
        body: JSON.stringify({
          model: 'e2e-multimodal-model',
          choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Проверим поддерживаемые пути Stage 1 без установки новых моделей.' } }]
        })
      });
    }
    return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{}' });
  });

  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  const gatewayGroup = page.locator('#aserviSettingsGroup');
  if (!(await gatewayGroup.evaluate(element => element.open))) await gatewayGroup.locator(':scope > summary').click();
  await page.locator('#cloudBaseUrl').fill('https://api.example.test/v1');
  await page.locator('#cloudModel').fill('e2e-multimodal-model');
  await page.locator('#cloudApiKey').fill('not-a-real-key');
  await page.locator('[data-action="connect-alandi-aservi"]').click();
  await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
  await page.locator('#settingsModal .settings-header-actions [data-action="close-settings"]').click();

  await page.locator('#searchModeSummary').click();
  await page.locator('[data-action="select-search-mode"][data-search-mode="offline"]').click();
  await page.locator('#modeDeep').click();
  await page.locator('#mediaAttachmentInput').setInputFiles({
    name: 'tiny.png', mimeType: 'image/png',
    buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/g5cAAAAASUVORK5CYII=', 'base64')
  });
  await expect(page.locator('#draftAttachments')).toContainText('tiny.png');
  await page.locator('#userInput').fill('Опиши прикреплённое изображение, если модель поддерживает vision; сравни Qwen3-ASR-0.6B и GLM-OCR для распознавания речи и сложных документов.');
  await page.locator('#sendBtn').click();

  await expect(page.locator('#chatBox')).toContainText('Проверим поддерживаемые пути Stage 1', { timeout: 15000 });
  expect(receivedSystem).toContain('PDF/document attachments');
  expect(receivedSystem).toContain('MediaRecorder/MediaDevices');
  expect(receivedSystem).toContain('SpeechRecognition');
  expect(receivedSystem).toContain('browser SpeechSynthesis');
  expect(receivedSystem).toContain('Image attachments: the composer accepts images and forwards them to the selected model as OpenAI-style `image_url` parts.');
  expect(receivedSystem).toContain('Video attachments: the client samples frames and forwards up to eight frames as `image_url` parts.');
  expect(receivedSystem).toContain('A dedicated OCR/VLM service, guaranteed document/image OCR quality');
  expect(receivedImageParts).toBe(1);
  expect(receivedSystem).not.toContain('Current UI has no finished image/PDF upload or microphone capture');
});
