import { test, expect } from '@playwright/test';

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';

test('initial layout keeps body height CSS-driven until an editable keyboard is active', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => document.body.style.height)).toBe('');
});

test('request status overlays the composer without resizing the chat area', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 823 });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const chat = page.locator('#chatBox');
  const status = page.locator('#searchStatus');
  await expect(chat).toBeVisible();
  const before = await chat.boundingBox();
  await status.evaluate(element => element.classList.remove('hidden'));
  await expect(status).toBeVisible();
  await expect(status).toHaveCSS('position', 'absolute');
  expect(await status.evaluate(element => element.parentElement?.id)).toBe('composerFooter');
  const after = await chat.boundingBox();
  expect(Math.abs(after.y - before.y)).toBeLessThan(0.5);
  expect(Math.abs(after.height - before.height)).toBeLessThan(0.5);
});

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
  await page.evaluate(() => {
    document.querySelector('.app-header [data-action="toggle-settings"]')
      .dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await expect(page.locator('#settingsModal')).toBeVisible();
  await expect(chatPanel).toBeHidden();
  await page.locator('[data-action="close-settings"]').click();
  await chatTrigger.click();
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

test('mobile header layers clock hands over the chat title and the clip opens the native file picker directly', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });

  const project = page.locator('#activeProjectTitle');
  const chat = page.locator('#activeChatTitle');
  const clock = page.locator('#aLandiClock');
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

  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.locator('#attachTextButton').click()
  ]);
  expect(await chooser.element().evaluate(element => element.id)).toBe('textAttachmentInput');
  expect(chooser.isMultiple()).toBe(true);
  await expect(page.locator('#attachmentMenu')).toHaveCount(0);
  await expect(page.locator('#attachTextButton')).toHaveAttribute('aria-expanded', 'false');
  const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(documentWidth).toBeLessThanOrEqual(390);
});

test('opening a dialog closes transient composer overlays before interaction', async ({ page }) => {
  page.on('dialog', dialog => dialog.accept());
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('#voiceUnavailableButton').click();
  await expect(page.locator('#voiceMenu')).toBeVisible();
  await page.evaluate(() => {
    document.querySelector('.app-header [data-action="toggle-settings"]')
      .dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await expect(page.locator('#settingsModal')).toBeVisible();
  await expect(page.locator('#voiceMenu')).toBeHidden();
  await expect(page.locator('#composerPopoverScrim')).toBeHidden();
  await page.locator('#providerManagementSwitch [data-provider-management="models"]').click();
  await expect(page.locator('#providerManagementSwitch')).toHaveAttribute('data-active-mode', 'models');
  await expect(page.locator('#providerHubPanel')).toBeVisible();
  await page.locator('[data-action="close-settings"]').click();

  await page.locator('#voiceUnavailableButton').click();
  await expect(page.locator('#voiceMenu')).toBeVisible();
  await page.evaluate(() => {
    document.querySelector('#functionsMenu [data-action="open-function-panel"][data-function="research"]')
      .dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await expect(page.locator('#functionPanelModal')).toBeVisible();
  await expect(page.locator('#voiceMenu')).toBeHidden();
  await expect(page.locator('#composerPopoverScrim')).toBeHidden();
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

test('welcome screen stays chat-first and removes duplicate or inert action panels', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#chatBox .chat-welcome-shell')).toBeVisible();
  await expect(page.locator('#chatWelcomeTitle')).toHaveText(/С чего начнём\?|What shall we do\?/);
  await expect(page.locator('.chat-welcome-quick-actions')).toHaveCount(0);
  await expect(page.locator('.chat-welcome-action')).toHaveCount(0);
  await expect(page.locator('.chat-welcome-features')).toHaveCount(0);
  await expect(page.locator('.chat-welcome-side > .chat-welcome-side-card')).toHaveCount(2);
  await expect(page.locator('.chat-welcome-new-chat')).toHaveAccessibleName(/Новый чат|New chat/);
});

test('icon-only primary controls expose their controlled surfaces and usable hit targets', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#contextPickerButton')).toHaveAttribute('aria-controls', 'composerPlusMenu');
  await expect(page.locator('#attachTextButton')).toHaveAttribute('aria-controls', 'textAttachmentInput');
  await expect(page.locator('#voiceUnavailableButton')).toHaveAttribute('aria-controls', 'voiceMenu');
  await expect(page.locator('.app-header [data-action="toggle-settings"]')).toHaveAttribute('aria-controls', 'settingsModal');
  const targets = await page.locator('#contextPickerButton,#attachTextButton,#voiceUnavailableButton').evaluateAll(nodes =>
    nodes.map(node => { const rect = node.getBoundingClientRect(); return { width: rect.width, height: rect.height }; })
  );
  expect(targets).toHaveLength(3);
  for (const target of targets) {
    expect(target.width).toBeGreaterThanOrEqual(44);
    expect(target.height).toBeGreaterThanOrEqual(44);
  }
});

test('explicit reduced motion is global even when the operating system allows motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await page.locator('#settingsAppearanceGroup > summary').click();
  await page.locator('#uiMotion').selectOption('reduced');
  const motion = await page.evaluate(() => ({
    preference: document.documentElement.dataset.motion,
    transition: getComputedStyle(document.querySelector('.chat-welcome-new-chat')).transitionDuration,
    scroll: getComputedStyle(document.documentElement).scrollBehavior
  }));
  expect(motion.preference).toBe('reduced');
  expect(motion.scroll).toBe('auto');
  expect(motion.transition.split(',').every(value => Number.parseFloat(value) <= 0.001)).toBe(true);
});

test('automatic motion follows the operating-system reduced-motion preference', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const motion = await page.evaluate(() => ({
    preference: document.documentElement.dataset.motion,
    transition: getComputedStyle(document.querySelector('.chat-welcome-new-chat')).transitionDuration,
    scroll: getComputedStyle(document.documentElement).scrollBehavior
  }));
  expect(motion.preference).toBe('auto');
  expect(motion.scroll).toBe('auto');
  expect(motion.transition.split(',').every(value => Number.parseFloat(value) <= 0.001)).toBe(true);
});


test('custom agent blueprint textareas keep explicit accessible names in Russian and English', async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });

  await page.locator('#functionsMenu > summary').click();
  await page.locator('#functionsMenu [data-action="open-function-panel"][data-function="agents"]').click();
  const panel = page.locator('#functionPanelModal');
  await expect(panel).toBeVisible();
  await page.locator('#agentRolePreset').selectOption('custom');
  const scenario = page.locator('#agentTeamCustomScenario');
  const roles = page.locator('#agentCustomRoles');
  await expect(scenario).toBeVisible();
  await expect(roles).toBeVisible();
  await expect(scenario).toHaveAttribute('aria-label', 'Опиши сценарий команды');
  await expect(roles).toHaveAttribute('aria-label', 'Роли и обязанности, по одной на строку');

  await page.locator('#uiLanguage').selectOption('en');
  await expect(scenario).toHaveAttribute('aria-label', 'Describe the team scenario');
  await expect(roles).toHaveAttribute('aria-label', 'Roles and responsibilities, one per line');
  await expect(scenario).toHaveAttribute('placeholder', 'Describe the team scenario');
  await expect(roles).toHaveAttribute('placeholder', 'Roles and responsibilities, one per line');
});
