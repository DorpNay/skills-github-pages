import { test, expect } from '@playwright/test';

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';

for (const language of ['ru', 'en']) {
  for (const failureStage of ['reset', 'write']) {
    test('Direct Chat fails closed when context manifest ' + failureStage + ' persistence fails (' + language + ')', async ({ page }) => {
      let turnRequests = 0;
      await page.route('https://api.example.test/v1/models', route => route.fulfill({
        status: 200, contentType: 'application/json',
        body: JSON.stringify({ data: [{ id: 'context-persist-model', context_length: 8192 }] })
      }));
      await page.route('https://api.example.test/v1/chat/completions', async route => {
        turnRequests += 1;
        await route.fulfill({
          status: 200, contentType: 'application/json',
          body: JSON.stringify({ model: 'context-persist-model', choices: [{ message: { role: 'assistant', content: 'Unexpected request.' } }] })
        });
      });

      await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
      await page.evaluate(locale => {
        const manifest = {
          version: 1, createdAt: 1, chatId: 'manifest-persist-chat', provider: 'alandi', model: 'context-persist-model',
          contextWindowTokens: 8192, outputReserveTokens: 2048, estimatedInputTokens: 100, inputBudgetTokens: 6144,
          usagePercent: 2, textCharacters: 125, attachmentCount: 0, historyExcludedMessages: 0, historyExcludedTurns: 0,
          historyExcludedCharacters: 0, contextBudgetExceededChars: 0,
          estimateMethod: 'characters/1.25; provider tokenizer unavailable', sources: []
        };
        localStorage.clear();
        localStorage.setItem('ai_ui_language_v1', locale);
        localStorage.setItem('ai_chats_v87', JSON.stringify([{
          id: 'manifest-persist-chat', title: 'Manifest persistence', messages: [], lastContextManifest: manifest
        }]));
        localStorage.setItem('ai_current_chat_v87', 'manifest-persist-chat');
        const originalSetItem = Storage.prototype.setItem;
        window.__failManifestStage = null;
        Storage.prototype.setItem = function(key, value) {
          if (key === 'ai_chats_v87' && window.__failManifestStage) {
            const row = JSON.parse(String(value)).find(chat => chat.id === 'manifest-persist-chat');
            const shouldFail = window.__failManifestStage === 'reset'
              ? row?.lastContextManifest === null
              : Boolean(row?.lastContextManifest && row.lastContextManifest.createdAt > 1);
            if (shouldFail) {
              window.__failManifestStage = null;
              throw new DOMException('Injected manifest persistence failure', 'QuotaExceededError');
            }
          }
          return originalSetItem.call(this, key, value);
        };
      }, language);
      await page.reload({ waitUntil: 'domcontentloaded' });

      await page.getByRole('button', { name: language === 'en' ? 'Settings' : 'Настройки', exact: true }).click();
      if (!(await page.locator('#legacyProviderSettings').evaluate(element => element.open))) {
        await page.locator('#legacyProviderSettings > summary').click();
      }
      await page.locator('#providerPreset').selectOption('custom');
      await page.locator('#baseUrl').fill('https://api.example.test/v1');
      await page.locator('#modelName').fill('context-persist-model');
      await page.locator('#apiKey').fill('context-persist-test-key');
      await page.locator('[data-action="save-settings"]').click();
      await page.locator('[data-action="refresh-model-catalog"]').click();
      await expect(page.locator('#modelCatalogStatus')).toContainText(
        language === 'en' ? '1 text models' : '1 текстовых моделей'
      );
      await page.locator('[data-action="close-settings"]').click();

      await page.evaluate(stage => {
        document.getElementById('toast')?.classList.add('hidden');
        window.__failManifestStage = stage;
      }, failureStage);
      await page.locator('#userInput').fill('MANIFEST_PERSISTENCE_GUARD');
      await page.locator('#sendBtn').click();
      await expect(page.locator('#sendBtn')).toBeEnabled();
      await expect(page.locator('#chatBox')).toContainText('MANIFEST_PERSISTENCE_GUARD');
      await expect(page.locator('#toast')).toBeVisible();
      expect(turnRequests).toBe(0);
    });
  }
}

test('known model context window bounds retained conversation history', async ({ page }) => {
  let sent = null;
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ data: [{ id: 'small-window-model', context_length: 4096 }] })
  }));
  await page.route('https://api.example.test/v1/chat/completions', async route => {
    const messages = route.request().postDataJSON().messages;
    // Ignore the settings connectivity probe; only capture the actual user turn.
    const isUserTurn = messages.some(message =>
      message.role === 'user' && String(message.content || '').includes('LATEST_TURN')
    );
    if (isUserTurn) sent = messages;
    await route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({
        model: 'small-window-model',
        choices: [{ message: { role: 'assistant', content: isUserTurn ? 'Context trimming verified.' : 'OK' } }]
      })
    });
  });

  const history = Array.from({ length: 8 }, (_, i) => [
    { role: 'user', content: 'OLD_TURN_' + i + ' ' + 'x'.repeat(650) },
    { role: 'assistant', content: 'OLD_REPLY_' + i + ' ' + 'y'.repeat(200) }
  ]).flat();
  await page.addInitScript(items => {
    localStorage.clear();
    localStorage.setItem('ai_chats_v87', JSON.stringify([{ id: 'budget-chat', title: 'Budget', messages: items }]));
    localStorage.setItem('ai_current_chat_v87', 'budget-chat');
  }, history);
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#chatBox')).toContainText('OLD_TURN_7');
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await page.locator('#legacyProviderSettings > summary').click();
  await page.locator('#providerPreset').selectOption('custom');
  await page.locator('#baseUrl').fill('https://api.example.test/v1');
  await page.locator('#modelName').fill('small-window-model');
  await page.locator('#apiKey').fill('test-key');
  await page.locator('[data-action="save-settings"]').click();
  await page.locator('[data-action="refresh-model-catalog"]').click();
  await expect(page.locator('#modelCatalogStatus')).toContainText('1 текстовых моделей');
  await page.locator('[data-action="close-settings"]').click();

  await page.locator('#userInput').fill('LATEST_TURN');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#chatBox')).toContainText('Context trimming verified.');
  await expect.poll(() => sent).not.toBeNull();
  const combined = sent.filter(m => m.role !== 'system').map(m => String(m.content || '')).join('\n');
  expect(combined).not.toContain('OLD_TURN_0');
  expect(combined).toContain('OLD_TURN_7');
  expect(combined).toContain('LATEST_TURN');
  expect(combined.length).toBeLessThanOrEqual(3500);
});

test('large model context retains history beyond the old global caps', async ({ page }) => {
  let sent = null;
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ data: [{ id: 'large-window-model', context_length: 131072 }] })
  }));
  await page.route('https://api.example.test/v1/chat/completions', async route => {
    const messages = route.request().postDataJSON().messages;
    // Ignore the settings connectivity probe; only capture the actual user turn.
    const isUserTurn = messages.some(message =>
      message.role === 'user' && String(message.content || '').includes('LATEST_TURN')
    );
    if (isUserTurn) sent = messages;
    await route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({
        model: 'large-window-model',
        choices: [{ message: { role: 'assistant', content: isUserTurn ? 'Large context retained.' : 'OK' } }]
      })
    });
  });

  const history = Array.from({ length: 40 }, (_, i) => [
    { role: 'user', content: 'OLD_TURN_' + i + ' ' + 'x'.repeat(700) },
    { role: 'assistant', content: 'OLD_REPLY_' + i + ' ' + 'y'.repeat(200) }
  ]).flat();
  await page.addInitScript(items => {
    localStorage.clear();
    localStorage.setItem('ai_chats_v87', JSON.stringify([{ id: 'large-budget-chat', title: 'Large budget', messages: items }]));
    localStorage.setItem('ai_current_chat_v87', 'large-budget-chat');
  }, history);
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#chatBox')).toContainText('OLD_TURN_0');
  await expect(page.locator('#chatBox')).toContainText('OLD_TURN_39');
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await page.locator('#legacyProviderSettings > summary').click();
  await page.locator('#providerPreset').selectOption('custom');
  await page.locator('#baseUrl').fill('https://api.example.test/v1');
  await page.locator('#modelName').fill('large-window-model');
  await page.locator('#apiKey').fill('test-key');
  await page.locator('[data-action="save-settings"]').click();
  await page.locator('[data-action="refresh-model-catalog"]').click();
  await expect(page.locator('#modelCatalogStatus')).toContainText('1 текстовых моделей');
  await page.locator('[data-action="close-settings"]').click();

  await page.locator('#userInput').fill('LATEST_TURN');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#chatBox')).toContainText('Large context retained.');
  await expect.poll(() => sent).not.toBeNull();
  const retained = sent.filter(message => message.role !== 'system').map(message => String(message.content || '')).join('\n');
  expect(retained).toContain('OLD_TURN_0');
  expect(retained).toContain('OLD_TURN_39');
  expect(retained).toContain('LATEST_TURN');
  expect(retained.length).toBeGreaterThan(24000);
});


for (const language of ['ru', 'en']) {
  test('context manifest records only the active chat scope and renders an approximate meter (' + language + ')', async ({ page }) => {
    const requests = [];
    await page.addInitScript((locale) => {
      localStorage.clear();
      localStorage.setItem('ai_ui_language_v1', locale);
      localStorage.setItem('ai_chats_v87', JSON.stringify([
        { id: 'active-context-chat', title: 'Active', messages: [
          { role: 'user', content: 'ACTIVE_CHAT_SENTINEL' },
          { role: 'assistant', content: 'ACTIVE_CHAT_REPLY' }
        ] },
        { id: 'other-context-chat', title: 'Other', messages: [
          { role: 'user', content: 'OTHER_CHAT_PRIVATE_SENTINEL' }
        ] }
      ]));
      localStorage.setItem('ai_current_chat_v87', 'active-context-chat');
    }, language);
    await page.route('https://api.example.test/v1/models', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ data: [{ id: 'context-provenance-model', context_length: 8192 }] })
    }));
    await page.route('https://api.example.test/v1/chat/completions', async route => {
      const body = route.request().postDataJSON();
      requests.push(body);
      await route.fulfill({
        status: 200, contentType: 'application/json',
        body: JSON.stringify({
          model: 'context-provenance-model',
          choices: [{ message: { role: 'assistant', content: 'Context manifest recorded.' }, finish_reason: 'stop' }]
        })
      });
    });

    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: language === 'en' ? 'Settings' : 'Настройки', exact: true }).click();
    if (!(await page.locator('#legacyProviderSettings').evaluate(element => element.open))) {
      await page.locator('#legacyProviderSettings > summary').click();
    }
    await page.locator('#providerPreset').selectOption('custom');
    await page.locator('#baseUrl').fill('https://api.example.test/v1');
    await page.locator('#modelName').fill('context-provenance-model');
    await page.locator('#apiKey').fill('context-test-key');
    await page.locator('[data-action="save-settings"]').click();
    await page.locator('[data-action="refresh-model-catalog"]').click();
    await expect(page.locator('#modelCatalogStatus')).toContainText(
      language === 'en' ? '1 text models' : '1 текстовых моделей'
    );
    await page.locator('[data-action="close-settings"]').click();

    await page.locator('#userInput').fill('Create the request context manifest.');
    await page.locator('#sendBtn').click();
    await expect(page.locator('#chatBox')).toContainText('Context manifest recorded.');
    expect(requests).toHaveLength(1);
    const outbound = JSON.stringify(requests[0].messages);
    expect(outbound).toContain('ACTIVE_CHAT_SENTINEL');
    expect(outbound).not.toContain('OTHER_CHAT_PRIVATE_SENTINEL');

    const saved = await page.evaluate(() => {
      const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
      return chats.find(chat => chat.id === 'active-context-chat')?.lastContextManifest || null;
    });
    expect(saved).not.toBeNull();
    expect(saved.chatId).toBe('active-context-chat');
    expect(saved.model).toBe('context-provenance-model');
    expect(saved.estimatedInputTokens).toBeGreaterThan(0);
    expect(saved.estimateMethod).toContain('tokenizer unavailable');
    expect(saved.sources.some(source => source.id.startsWith('chat:active-context-chat:message:'))).toBeTruthy();
    expect(saved.sources.every(source => typeof source.digest === 'string' && source.digest.length > 0)).toBeTruthy();
    expect(JSON.stringify(saved)).not.toContain('ACTIVE_CHAT_SENTINEL');
    expect(JSON.stringify(saved)).not.toContain('OTHER_CHAT_PRIVATE_SENTINEL');
    expect(saved.sources.every(source => source.scope !== 'chat:other-context-chat')).toBeTruthy();

    await page.locator('#contextPickerButton').click();
    await expect(page.locator('#contextUsageMeter')).toContainText(
      language === 'en' ? 'Approx.' : 'Приблизительно'
    );
    await expect(page.locator('#contextSourceList')).toContainText('active-context-chat');
  });
}


for (const language of ['ru', 'en']) {
  test('actual Direct Chat request persists omitted-history and current-turn budget markers (' + language + ')', async ({ page }) => {
    let sentBody = null;
    const history = Array.from({ length: 8 }, (_, index) => [
      { role: 'user', content: 'OLDER_PRIVATE_SENTINEL_' + index + ' ' + 'u'.repeat(900) },
      { role: 'assistant', content: 'OLDER_REPLY_' + index + ' ' + 'a'.repeat(500) }
    ]).flat();

    await page.addInitScript(({ locale, items }) => {
      localStorage.clear();
      localStorage.setItem('ai_ui_language_v1', locale);
      localStorage.setItem('ai_chats_v87', JSON.stringify([
        { id: 'integrated-budget-chat', title: 'Integrated budget', messages: items }
      ]));
      localStorage.setItem('ai_current_chat_v87', 'integrated-budget-chat');
    }, { locale: language, items: history });

    await page.route('https://api.example.test/v1/models', route => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ data: [{ id: 'integrated-small-window-model', context_length: 4096 }] })
    }));
    await page.route('https://api.example.test/v1/chat/completions', async route => {
      const body = route.request().postDataJSON();
      if (body.messages.some(message =>
        message.role === 'user' && String(message.content || '').includes('CURRENT_TURN_OVER_BUDGET')
      )) sentBody = body;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          model: 'integrated-small-window-model',
          choices: [{
            message: { role: 'assistant', content: 'Integrated context manifest saved.' },
            finish_reason: 'stop'
          }]
        })
      });
    });

    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: language === 'en' ? 'Settings' : 'Настройки', exact: true }).click();
    if (!(await page.locator('#legacyProviderSettings').evaluate(element => element.open))) {
      await page.locator('#legacyProviderSettings > summary').click();
    }
    await page.locator('#providerPreset').selectOption('custom');
    await page.locator('#baseUrl').fill('https://api.example.test/v1');
    await page.locator('#modelName').fill('integrated-small-window-model');
    await page.locator('#apiKey').fill('integrated-context-test-key');
    await page.locator('[data-action="save-settings"]').click();
    await page.locator('[data-action="refresh-model-catalog"]').click();
    await expect(page.locator('#modelCatalogStatus')).toContainText(
      language === 'en' ? '1 text models' : '1 текстовых моделей'
    );
    await page.locator('[data-action="close-settings"]').click();

    const currentPrompt = 'CURRENT_TURN_OVER_BUDGET ' + 'c'.repeat(20000);
    await page.locator('#userInput').fill(currentPrompt);
    await page.locator('#sendBtn').click();
    await expect(page.locator('#chatBox')).toContainText('Integrated context manifest saved.');
    await expect.poll(() => sentBody).not.toBeNull();

    const outbound = JSON.stringify(sentBody.messages);
    expect(outbound).toContain('CURRENT_TURN_OVER_BUDGET');
    expect(outbound).not.toContain('OLDER_PRIVATE_SENTINEL_0');

    const saved = await page.evaluate(() => {
      const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
      return chats.find(chat => chat.id === 'integrated-budget-chat')?.lastContextManifest || null;
    });
    expect(saved).not.toBeNull();
    expect(saved.chatId).toBe('integrated-budget-chat');
    expect(saved.model).toBe('integrated-small-window-model');
    expect(saved.historyExcludedMessages).toBe(16);
    expect(saved.historyExcludedTurns).toBe(8);
    expect(saved.historyExcludedCharacters).toBeGreaterThan(0);
    expect(saved.contextBudgetExceededChars).toBeGreaterThan(0);

    const compaction = saved.sources.find(source => source.kind === 'history_compaction');
    expect(compaction).toMatchObject({
      id: 'chat:integrated-budget-chat:history-budget',
      scope: 'chat:integrated-budget-chat',
      truncated: true,
      messageCount: 16
    });
    expect(JSON.stringify(saved)).not.toContain('OLDER_PRIVATE_SENTINEL_0');
    expect(JSON.stringify(saved)).not.toContain('CURRENT_TURN_OVER_BUDGET');

    await page.locator('#contextPickerButton').click();
    const meter = page.locator('#contextUsageMeter');
    await expect(meter).toContainText(
      language === 'en' ? 'older messages omitted' : 'исключено старых сообщений'
    );
    await expect(meter).toContainText(
      language === 'en' ? 'current turn exceeds estimated history budget by' : 'текущий запрос превышает оценочный бюджет истории на'
    );
    await expect(page.locator('#contextSourceList')).toContainText('history_compaction');
    await expect(page.locator('#contextSourceList')).toContainText(language === 'en' ? 'compacted' : 'сжато');
  });
}
