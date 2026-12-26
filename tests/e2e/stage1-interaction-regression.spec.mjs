import { test, expect } from '@playwright/test';

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';

test('settings controls and exclusive provider surfaces remain operable', async ({ page }) => {
  page.on('dialog', dialog => dialog.accept());
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });

  await page.locator('.app-header [data-action="toggle-settings"]').click();
  const modal = page.locator('#settingsModal');
  await expect(modal).toBeVisible();

  const appearance = page.locator('#settingsAppearanceGroup');
  await appearance.locator(':scope > summary').click();
  await expect(appearance).toHaveAttribute('open', '');
  await page.locator('#uiMotion').selectOption('reduced');
  await expect(page.locator('#uiMotion')).toHaveValue('reduced');

  const switcher = page.locator('#providerManagementSwitch');
  await switcher.locator('[data-provider-management="models"]').click();
  await expect(switcher).toHaveAttribute('data-active-mode', 'models');
  await expect(page.locator('#providerHubPanel')).toBeVisible();
  const hubProviderIds = await page.locator('#providerHubPanel [data-provider-card]').evaluateAll(nodes => nodes.map(node => node.dataset.provider));
  expect(hubProviderIds).toEqual(['managed_openrouter', 'managed_kilo', 'managed_groq', 'managed_gemini', 'huggingface', 'anthropic', 'custom']);
  await expect(page.locator('#aserviSettingsGroup')).toBeHidden();

  await page.locator('#providerHubPanel [data-provider-card][data-provider="anthropic"]').click();
  await expect(page.locator('#providerPreset')).toHaveValue('anthropic');
  await expect(page.locator('#legacyProviderSettings')).toHaveAttribute('open', '');

  await switcher.locator('[data-provider-management="aservi"]').click();
  await expect(switcher).toHaveAttribute('data-active-mode', 'aservi');
  await expect(page.locator('#providerHubPanel')).toBeHidden();
  await expect(page.locator('#aserviSettingsGroup')).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('ai_api_provider'))).toBe('alandi');
});

test('project and chat action menus stay in the viewport and their actions are clickable', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });

  await page.locator('#sidebar [data-action="open-project-create"]').click();
  await page.locator('#projectCreateNameInput').fill('Menu regression project');
  await page.locator('#projectCreateModal [data-action="create-project"]').click();
  await expect(page.locator('#projectCreateModal')).toBeHidden();

  const sidebar = page.locator('#sidebar');
  if (!(await sidebar.isVisible())) await page.locator('#appSidebarToggle').click();
  const projectTrigger = page.locator('#projectNavigationList .project-row-menu summary').first();
  await projectTrigger.click();
  const projectPanel = page.locator('.project-row-menu-panel[data-portal-open="true"]');
  await expect(projectPanel).toBeVisible();
  const projectBounds = await projectPanel.boundingBox();
  expect(projectBounds).not.toBeNull();
  expect(projectBounds.x).toBeGreaterThanOrEqual(0);
  expect(projectBounds.y).toBeGreaterThanOrEqual(0);
  expect(projectBounds.x + projectBounds.width).toBeLessThanOrEqual(1280);
  expect(projectBounds.y + projectBounds.height).toBeLessThanOrEqual(820);
  await projectPanel.locator('[data-action="open-project-settings"]').click();
  await expect(page.locator('#projectSettingsModal')).toBeVisible();
  await page.locator('#projectSettingsModal [data-action="close-project-settings"]').click();
  await expect(page.locator('#projectSettingsModal')).toBeHidden();

  const chatTrigger = page.locator('#chatList .chat-row-menu summary').first();
  await chatTrigger.click();
  const chatPanel = page.locator('.chat-row-menu-panel[data-portal-open="true"]');
  await expect(chatPanel).toBeVisible();
  await chatPanel.evaluate(el => { el.scrollTop = el.scrollHeight; });
  const moveAction = chatPanel.locator('[data-action="chat-project"]');
  await moveAction.scrollIntoViewIfNeeded();
  await expect(moveAction).toBeVisible();
  await moveAction.click();
  await expect(page.locator('#chatActionModal')).toBeVisible();
  await page.locator('#chatActionModal [data-action="chat-action-cancel"]').click();
  await expect(page.locator('#chatActionModal')).toBeHidden();
});

test('mobile header layers the clock hands over the chat title and attachment opens one menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });

  const project = page.locator('#activeProjectTitle');
  const chat = page.locator('#activeChatTitle');
  const clock = page.locator('#aLandiClock');
  const hand = page.locator('#clockMinute');
  const chatBounds = await chat.boundingBox();
  const projectBounds = await project.boundingBox();
  const clockBounds = await clock.boundingBox();
  expect(chatBounds).not.toBeNull();
  expect(clockBounds).not.toBeNull();
  expect(chatBounds.x + chatBounds.width).toBeGreaterThan(clockBounds.x);
  expect(chatBounds.y).toBeGreaterThan(clockBounds.y);
  expect(chatBounds.y).toBeLessThan(clockBounds.y + clockBounds.height);
  if (projectBounds) expect(projectBounds.x + projectBounds.width).toBeLessThanOrEqual(clockBounds.x + 2);

  const layers = await page.evaluate(() => ({
    chat: getComputedStyle(document.querySelector('#activeChatTitle')).zIndex,
    hand: getComputedStyle(document.querySelector('#clockMinute')).zIndex,
    handBlend: getComputedStyle(document.querySelector('#clockMinute')).mixBlendMode
  }));
  expect(Number(layers.hand)).toBeGreaterThan(Number(layers.chat));
  expect(layers.handBlend).toBe('difference');

  await page.locator('#attachTextButton').click();
  const attachmentMenu = page.locator('#attachmentMenu');
  await expect(attachmentMenu).toBeVisible();
  await expect(attachmentMenu).toBeInViewport();
  await expect(page.locator('#attachTextButton')).toBeInViewport();
  const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(documentWidth).toBeLessThanOrEqual(390);
  await expect(attachmentMenu.locator('[data-action="choose-media"]')).toBeVisible();
  await expect(attachmentMenu.locator('[data-action="choose-any-file"]')).toBeVisible();
});

test('mobile empty-chat welcome keeps the Direct Chat path inside the first viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });

  const welcome = page.locator('#chatBox .chat-welcome-shell');
  const hero = page.locator('#chatBox .chat-welcome-hero');
  const newChat = page.locator('#chatBox .chat-welcome-new-chat');
  await expect(welcome).toBeVisible();
  await expect(hero).toBeVisible();
  await expect(page.locator('.chat-welcome-prompt')).toBeVisible();
  await expect(page.locator('#modeToolbar')).toBeVisible();
  await expect(page.locator('#composerFooter')).toBeVisible();
  await expect(page.locator('#chatBox .chat-welcome-side')).toBeHidden();
  await expect(page.locator('.chat-welcome-quick-actions')).toBeHidden();
  await expect(page.locator('.chat-welcome-features')).toBeHidden();
  await expect(newChat).toBeVisible();
  for (const viewport of [{ width: 320, height: 740 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    const metrics = await page.evaluate(() => {
      const rect = selector => {
        const bounds = document.querySelector(selector).getBoundingClientRect();
        return { top: bounds.top, bottom: bounds.bottom, height: bounds.height, left: bounds.left, right: bounds.right };
      };
      return {
        hero: rect('#chatBox .chat-welcome-hero'),
        newChat: rect('#chatBox .chat-welcome-new-chat'),
        toolbar: rect('#modeToolbar'),
        composer: rect('#composerFooter'),
        innerWidth,
        innerHeight,
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
        chatScrollHeight: document.querySelector('#chatBox').scrollHeight,
        chatClientHeight: document.querySelector('#chatBox').clientHeight
      };
    });
    expect(metrics.hero.height).toBeLessThanOrEqual(220);
    expect(metrics.newChat.height).toBeGreaterThanOrEqual(32);
    expect(metrics.newChat.top).toBeGreaterThanOrEqual(metrics.toolbar.bottom - 1);
    expect(metrics.newChat.bottom).toBeLessThanOrEqual(metrics.composer.top + 1);
    expect(metrics.composer.bottom).toBeLessThanOrEqual(metrics.innerHeight + 1);
    expect(metrics.newChat.left).toBeGreaterThanOrEqual(0);
    expect(metrics.newChat.right).toBeLessThanOrEqual(metrics.innerWidth);
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
    expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.innerHeight + 1);
    expect(metrics.chatScrollHeight).toBeLessThanOrEqual(metrics.chatClientHeight + 2);
  }
});

test('static Direct Chat welcome reserves the hydrated mobile welcome geometry', async ({ page, browser }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/assets/js/landing-app.js', route => route.abort());
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#chatBox [data-chat-boot-shell]')).toBeVisible();
  await expect(page.locator('#userInput')).toBeVisible();
  const bootMetrics = await page.evaluate(() => {
    const box = document.querySelector('#chatBox').getBoundingClientRect();
    const hero = document.querySelector('#chatBox .chat-welcome-hero').getBoundingClientRect();
    return { box: { top: box.top, height: box.height }, hero: { top: hero.top, height: hero.height } };
  });

  const hydratedPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await hydratedPage.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await hydratedPage.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(hydratedPage.locator('#chatBox .chat-welcome-shell')).toBeVisible();
  const hydratedMetrics = await hydratedPage.evaluate(() => {
    const box = document.querySelector('#chatBox').getBoundingClientRect();
    const hero = document.querySelector('#chatBox .chat-welcome-hero').getBoundingClientRect();
    return { box: { top: box.top, height: box.height }, hero: { top: hero.top, height: hero.height } };
  });
  expect(Math.abs(bootMetrics.box.top - hydratedMetrics.box.top)).toBeLessThanOrEqual(2);
  expect(Math.abs(bootMetrics.box.height - hydratedMetrics.box.height)).toBeLessThanOrEqual(2);
  expect(Math.abs(bootMetrics.hero.top - hydratedMetrics.hero.top)).toBeLessThanOrEqual(2);
  expect(Math.abs(bootMetrics.hero.height - hydratedMetrics.hero.height)).toBeLessThanOrEqual(2);
  await hydratedPage.close();
});

test('narrow-phone composer keeps the textarea anchored above equal 44px controls', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });

  const input = page.locator('#userInput');
  const before = await input.boundingBox();
  expect(before).not.toBeNull();
  expect(await page.locator('#inputArea').evaluate(el => getComputedStyle(el).display)).toBe('grid');

  const controls = await Promise.all([
    '#contextPickerButton', '#attachTextButton', '#voiceUnavailableButton', '#sendBtn'
  ].map(selector => page.locator(selector).boundingBox()));
  for (const rect of controls) {
    expect(rect).not.toBeNull();
    expect(Math.round(rect.width)).toBe(44);
    expect(Math.round(rect.height)).toBe(44);
    expect(Math.abs(rect.y - controls[0].y)).toBeLessThanOrEqual(1);
  }
  expect(controls[0].y).toBeGreaterThanOrEqual(before.y + before.height + 4);

  await input.click();
  const after = await input.boundingBox();
  expect(after).not.toBeNull();
  expect(Math.abs(after.x - before.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(1);

  const footer = await page.locator('#composerFooter').boundingBox();
  expect(footer).not.toBeNull();
  expect(footer.y + footer.height).toBeLessThanOrEqual(700);
  const chatMetrics = await page.locator('#chatBox').evaluate(el => ({ scrollHeight: el.scrollHeight, clientHeight: el.clientHeight }));
  expect(chatMetrics.scrollHeight).toBeLessThanOrEqual(chatMetrics.clientHeight + 2);
});
