import { test, expect } from '@playwright/test';

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';

test('settings controls and exclusive provider surfaces remain operable', async ({ page }) => {
  page.on('dialog', dialog => dialog.accept());
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });

  await page.locator('#sidebar [data-action="toggle-settings"]').click();
  const modal = page.locator('#settingsModal');
  await expect(modal).toBeVisible();
  await expect.poll(() => page.evaluate(() => Boolean(window.AlandiLocalDirectory))).toBe(true);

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
  await expect(switcher.locator('button')).toHaveCount(2);
  await expect(page.locator('#providerHubPanel [data-provider-card]')).toHaveCount(7);
  await expect(page.locator('#providerHubPanel .provider-managed')).toHaveCount(4);
  await expect(page.locator('#providerHubPanel .provider-byok')).toHaveCount(2);
  await expect(page.locator('#providerHubPanel .provider-custom')).toHaveCount(1);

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
  expect(Number(await projectPanel.evaluate(el => getComputedStyle(el).zIndex))).toBeGreaterThanOrEqual(121);
  await page.keyboard.press('Escape');
  await expect(projectPanel).toBeHidden();
  await projectTrigger.click();
  await expect(projectPanel).toBeVisible();
  await projectPanel.locator('button:not([disabled])').last().focus();
  await page.keyboard.press('Tab');
  await expect(projectPanel).toBeHidden();
  await projectTrigger.click();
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

test('first paint exposes a compact Direct Chat before the app module hydrates', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.route('**/assets/js/landing-app.js*', route => route.abort());
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });

  const welcome = page.locator('#chatBox [data-static-welcome]');
  await expect(welcome).toBeVisible();
  expect(await page.locator('#alandi-stage1-interaction-fixes').evaluate(el => el.parentElement.tagName)).toBe('HEAD');
  const modeToolbarMetrics = await page.locator('#modeToolbar').evaluate(el => ({
    height: el.getBoundingClientRect().height,
    hintTop: el.querySelector('.mode-hint-row').getBoundingClientRect().top,
    selectorTop: el.querySelector('#modeFast').getBoundingClientRect().top
  }));
  expect(modeToolbarMetrics.height).toBeLessThanOrEqual(120);
  expect(modeToolbarMetrics.hintTop).toBeLessThan(modeToolbarMetrics.selectorTop);
  const preferenceStack = page.locator('.app-header .header-preference-stack');
  expect(await preferenceStack.evaluate(el => getComputedStyle(el).flexDirection)).toBe('column');
  expect(Math.round(await preferenceStack.evaluate(el => el.getBoundingClientRect().width))).toBe(24);
  expect(await page.locator('#homeThemeToggle').evaluate(el => getComputedStyle(el, '::after').display)).toBe('none');
  await welcome.locator('.chat-welcome-prompt').click();
  await expect(page.locator('#userInput')).toBeFocused();

  const chatMetrics = await page.locator('#chatBox').evaluate(el => ({
    clientHeight: el.clientHeight,
    scrollHeight: el.scrollHeight
  }));
  expect(chatMetrics.scrollHeight).toBeLessThanOrEqual(chatMetrics.clientHeight + 2);

  const controlSizes = await page.locator('#inputArea button').evaluateAll(elements =>
    elements.filter(element => element.getClientRects().length).map(element => {
      const rect = element.getBoundingClientRect();
      return { width: rect.width, height: rect.height };
    })
  );
  expect(controlSizes.length).toBeGreaterThanOrEqual(3);
  for (const size of controlSizes) {
    expect(Math.round(size.width)).toBe(44);
    expect(Math.round(size.height)).toBe(44);
  }
});

test('narrow-phone composer keeps the textarea anchored above equal-size controls', async ({ page }) => {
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

test('existing chats do not flash the empty welcome screen before hydration', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('ai_current_chat_state_v1', 'existing');
  });
  await page.route('**/assets/js/landing-app.js*', route => route.abort());
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#chatBox [data-static-welcome]')).toBeHidden();
  await expect(page.locator('#chatBox [data-static-chat-skeleton]')).toBeVisible();
});

test('agent and research choices use provider-style cards and compact nested actions', async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });

  await page.locator('#functionsMenuSummary').click();
  const researchCard = page.locator('#functionsMenu [data-function="research"]');
  await expect(researchCard).toBeVisible();
  const cardStyle = await researchCard.evaluate(el => ({
    minHeight: parseFloat(getComputedStyle(el).minHeight),
    radius: parseFloat(getComputedStyle(el).borderTopLeftRadius)
  }));
  expect(cardStyle.minHeight).toBeGreaterThanOrEqual(68);
  expect(cardStyle.radius).toBeGreaterThanOrEqual(12);

  await researchCard.click();
  const panel = page.locator('#functionPanelModal');
  await expect(panel).toBeVisible();
  const nestedAction = panel.locator('.function-panel-action').first();
  await expect(nestedAction).toBeVisible();
  expect(await nestedAction.evaluate(el => parseFloat(getComputedStyle(el).minHeight))).toBeGreaterThanOrEqual(48);

  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await page.locator('#functionsMenuSummary').click();
  await page.locator('#functionsMenu [data-function="agents"]').click();
  await expect(panel).toBeVisible();
});

test('paperclip opens the attachment menu directly on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });

  const trigger = page.locator('#attachTextButton');
  await trigger.click();
  const menu = page.locator('#attachmentMenu');
  await expect(menu).toBeVisible();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const bounds = await menu.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.y).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(844);
});
