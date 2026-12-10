import { test, expect } from '@playwright/test';

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';
const SOURCE_CHAT_ID = 'e2e-message-edit-source';
const SOURCE_MESSAGES = [
  { id: 'e2e-user-1', role: 'user', content: 'First question stays in the source.' },
  { id: 'e2e-assistant-1', role: 'assistant', content: 'First answer stays in the source.' },
  { id: 'e2e-user-2', role: 'user', content: 'Original request to revise.' }
];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(({ chatId, messages }) => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem('ai_ui_language_v1', 'ru');
    localStorage.setItem('ai_chats_v87', JSON.stringify([{
      id: chatId,
      title: 'Message edit source',
      messages,
      draft: '',
      projectId: null,
      projectMemoryEnabled: false,
      executionMode: 'direct',
      privateMemoryUsed: false,
      processingMode: 'fast',
      searchMode: 'offline',
      deepResearchMethod: 'none',
      multiAgentEnabled: false,
      agentRuntimeStrategy: 'single',
      skillPreset: 'auto'
    }]));
    localStorage.setItem('ai_current_chat_v87', chatId);
  }, { chatId: SOURCE_CHAT_ID, messages: SOURCE_MESSAGES });

  // Keep the regression local and fail closed if the app attempts an external request.
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue();
    return route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"external requests disabled in this test"}' });
  });
});

test('message edit dialog is localized, keyboard accessible, validates input and resets between chat actions', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });

  const edit = page.locator('#chatBox [data-message-index="2"] [data-action="edit-message"]');
  await expect(edit).toBeVisible();
  await edit.click();

  const modal = page.locator('#chatActionModal');
  const field = page.locator('#chatActionMessage');
  await expect(modal).toBeVisible();
  await expect(page.locator('#chatActionTitle')).toHaveText('Изменить сообщение');
  await expect(field).toHaveValue('Original request to revise.');
  await expect(field).toBeFocused();
  await expect(page.locator('#chatActionHelp')).toContainText('Исходный диалог останется без изменений');

  await field.press('Escape');
  await expect(modal).toBeHidden();
  await expect(edit).toBeFocused();

  await edit.click();
  await field.fill('   ');
  await page.locator('#chatActionForm [type="submit"]').click();
  await expect(modal).toBeVisible();
  await expect(field).toBeFocused();
  await expect.poll(() => page.evaluate(id => {
    const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
    return chats.filter(chat => chat.branchParentChatId === id).length;
  }, SOURCE_CHAT_ID)).toBe(0);

  await page.locator('[data-action="chat-action-cancel"]').last().click();
  await expect(modal).toBeHidden();

  await page.locator('[data-action="toggle-sidebar"]').click();
  const chatRow = page.locator('#chatList [data-chat-id="' + SOURCE_CHAT_ID + '"]');
  await chatRow.locator('.chat-row-menu summary').click();
  await chatRow.locator('[data-action="chat-rename"]').click();
  await expect(modal).toBeVisible();
  await expect(page.locator('#chatActionTitle')).toHaveText('Переименовать чат');
  await expect(field).toBeHidden();
  await expect(page.locator('#chatActionName')).toBeVisible();
  await expect(page.locator('#chatActionName')).toBeFocused();

  await page.locator('[data-action="chat-action-cancel"]').last().click();
  await expect(modal).toBeHidden();

  await page.locator('#uiLanguage').selectOption('en');
  await page.evaluate(() => localStorage.setItem('ai_ui_language_v1', 'en'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#chatBox [data-message-index="2"] [data-action="edit-message"]').click();
  await expect(page.locator('#chatActionTitle')).toHaveText('Edit message');
  await expect(page.locator('#chatActionHelp')).toContainText('The original chat stays unchanged');
  await expect(field).toBeFocused();
});

test('editing a user turn creates a separate branch and preserves the complete source conversation', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const edit = page.locator('#chatBox [data-message-index="2"] [data-action="edit-message"]');
  await edit.click();

  const field = page.locator('#chatActionMessage');
  await field.fill('Revised request with a different constraint.');
  await page.locator('#chatActionForm [type="submit"]').click();

  await expect.poll(() => page.evaluate(sourceId => {
    const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
    return chats.some(chat => chat.branchParentChatId === sourceId && chat.branchParentMessageIndex === 2);
  }, SOURCE_CHAT_ID)).toBe(true);

  const state = await page.evaluate(sourceId => {
    const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
    const source = chats.find(chat => chat.id === sourceId);
    const branch = chats.find(chat => chat.branchParentChatId === sourceId);
    return {
      source: source?.messages?.map(message => message.content),
      branch: branch?.messages?.slice(0, 3).map(message => message.content),
      branchProjectMemoryEnabled: branch?.projectMemoryEnabled,
      branchParentMessageIndex: branch?.branchParentMessageIndex,
      currentChatId: localStorage.getItem('ai_current_chat_v87')
    };
  }, SOURCE_CHAT_ID);

  expect(state.source).toEqual(SOURCE_MESSAGES.map(message => message.content));
  expect(state.branch).toEqual([
    SOURCE_MESSAGES[0].content,
    SOURCE_MESSAGES[1].content,
    'Revised request with a different constraint.'
  ]);
  expect(state.branchProjectMemoryEnabled).toBe(false);
  expect(state.branchParentMessageIndex).toBe(2);
  expect(state.currentChatId).not.toBe(SOURCE_CHAT_ID);
});
