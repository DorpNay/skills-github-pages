import { test, expect } from '@playwright/test';

test('provider hub exposes six routes and switches through the existing provider contract', async ({ page }) => {
  page.on('dialog', dialog => dialog.accept());
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.chat-welcome-prompt-copy')).toHaveText('Новый чат · начать работу');
  await expect(page.locator('.chat-welcome-quick-actions')).toHaveCount(1);
  await expect(page.locator('.chat-welcome-quick-actions')).not.toHaveAttribute('open', '');
  const initialChatCount = await page.locator('#chatList .chat-row').count();
  await page.locator('.chat-welcome-prompt').click();
  await expect.poll(() => page.locator('#chatList .chat-row').count()).toBe(initialChatCount + 1);
  await expect(page.locator('.chat-welcome-quick-actions')).toHaveCount(1);
  await page.locator('.chat-welcome-quick-actions > summary').click();
  await expect(page.locator('.chat-welcome-quick-actions')).toHaveAttribute('open', '');
  await expect(page.locator('#brandIdentity')).toHaveAttribute('data-logo-variant', 'wordmark');
  await expect(page.locator('#brandLogoSwitch')).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.chat-welcome-actions')).toHaveCSS('display', 'none');
  await page.setViewportSize({ width: 1280, height: 900 });
  const modeStrip = page.locator('#sharedModeSwitcher .shared-mode-strip');
  await expect(modeStrip).toBeVisible();
  await expect(page.locator('#sharedModeSelect')).toHaveCount(0);
  await modeStrip.click();
  await expect(page.locator('#sharedModeSwitcher')).toHaveClass(/is-expanded/);
  await expect(page.locator('#sharedModeChoices [data-shared-mode]')).toHaveCount(3);
  await page.locator('#sharedModeChoices [data-shared-mode="coding"]').click();
  await expect(page.locator('body')).toHaveAttribute('data-app-mode', 'coding');
  await expect(page.locator('#sharedModeSwitcher .shared-mode-strip-text')).toHaveText('aCodingi');
  await modeStrip.click();
  await page.locator('#sharedModeChoices [data-shared-mode="alandi"]').click();
  await expect(page.locator('body')).toHaveAttribute('data-app-mode', 'alandi');

  const functionsMenu = page.locator('#functionsMenu');
  await functionsMenu.locator(':scope > summary').click();
  await functionsMenu.locator('[data-function="agents"]').click();
  await expect(page.locator('#functionPanelModal')).toBeVisible();
  await expect(page.locator('#functionPanelBack')).toBeVisible();
  await page.locator('#functionPanelBack').click();
  await expect(page.locator('#functionPanelModal')).toBeHidden();
  await expect(functionsMenu).toHaveAttribute('open', '');

  await page.locator('.app-header [data-action="toggle-settings"]').click();
  const primaryTabs = page.locator('#settingsPrimaryTabs');
  await expect(primaryTabs.locator(':scope > details')).toHaveCount(2);
  const coreSettings = page.locator('#additionalSettings');
  const appearanceSettings = page.locator('#settingsAppearanceGroup');
  await appearanceSettings.locator(':scope > summary').click();
  await expect(appearanceSettings).toHaveAttribute('open', '');
  await expect(coreSettings).not.toHaveAttribute('open', '');
  await coreSettings.locator(':scope > summary').click();
  await expect(coreSettings).toHaveAttribute('open', '');
  await expect(appearanceSettings).not.toHaveAttribute('open', '');
  const settings = page.locator('#legacyProviderSettings');
  if (!(await settings.evaluate(element => element.open))) {
    await settings.locator(':scope > summary').click();
  }

  const cards = page.locator('#providerHubGrid [data-provider]');
  await expect(cards).toHaveCount(6);
  await expect(page.locator('#providerHubGrid')).toBeVisible();

  for (const provider of ['gemini', 'groq', 'openrouter', 'huggingface', 'kilo', 'nvidia']) {
    await expect(page.locator(`#providerHubGrid [data-provider="${provider}"]`)).toBeVisible();
  }

  await page.locator('#providerHubGrid [data-provider="gemini"]').click();
  await expect(page.locator('#providerPreset')).toHaveValue('gemini');
  await expect(page.locator('#providerHubGrid [data-provider="gemini"]')).toHaveAttribute('aria-pressed', 'true');

  await page.locator('#providerHubGrid [data-provider="openrouter"]').click();
  await expect(page.locator('#providerPreset')).toHaveValue('openrouter');
  await expect(page.locator('#providerHubGrid [data-provider="openrouter"]')).toHaveAttribute('aria-pressed', 'true');

  await page.locator('#providerHubGrid [data-provider="kilo"]').click();
  await expect(page.locator('#providerPreset')).toHaveValue('kilo');
  await expect(page.locator('#apiKeyShell')).toBeHidden();
  await expect(page.locator('.provider-hub-key-hint')).toContainText(/без пользовательского ключа|does not require/i);

  const routeTabs = page.locator('#providerRouteTabs button');
  await expect(routeTabs).toHaveCount(2);
  await routeTabs.nth(0).click();
  await expect(page.locator('#providerPreset')).toHaveValue('');
  await expect(routeTabs.nth(0)).toHaveAttribute('aria-pressed', 'true');
  await routeTabs.nth(1).click();
  await expect(page.locator('#legacyProviderSettings')).toHaveAttribute('open', '');
  await expect(page.locator('#providerPreset')).toHaveValue('');
  await page.locator('#providerHubGrid [data-provider="gemini"]').click();
  await expect(page.locator('#providerPreset')).toHaveValue('gemini');

  await expect(page.locator('[data-i18n="modeLabel"]')).toHaveText('Режим:');
  await expect(page.locator('#quickModelPickerWrap').locator('xpath=ancestor::*[contains(concat(" ", normalize-space(@class), " "), " mode-hint-row ")]')).toHaveCount(1);
  await expect(page.locator('#searchModeMenu').locator('xpath=ancestor::*[contains(concat(" ", normalize-space(@class), " "), " text-xs ")]').locator('#modeFast')).toHaveCount(1);
  await expect(page.locator('.header-preference-stack')).toHaveCSS('flex-direction', 'column');

  const memoryGroup = page.locator('#memorySettingsGroup');
  await expect(memoryGroup).toBeVisible();
  expect(await page.locator('#memoryPanel').evaluate(element => Boolean(element.closest('#sidebar')))).toBe(false);
  await memoryGroup.locator(':scope > summary').click();
  await expect(page.locator('#memoryInput')).toBeVisible();
  await expect(page.locator('#memoryToolsDetails > summary')).toBeHidden();
  await expect(page.locator('#currentProjectSelect')).toHaveCSS('display', 'none');
  await page.locator('#settingsModal [data-action="close-settings"]').click();

  const scrollBefore = await page.evaluate(() => {
    const box = document.querySelector('#chatBox');
    box.replaceChildren(...Array.from({ length: 36 }, (_, index) => {
      const row = document.createElement('p');
      row.textContent = 'Scroll preservation row ' + index + ' · '.repeat(12);
      return row;
    }));
    box.scrollTop = 140;
    const input = document.querySelector('#userInput');
    input.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    input.focus();
    window.visualViewport?.dispatchEvent(new Event('resize'));
    return 140;
  });
  await expect.poll(() => page.locator('#chatBox').evaluate(element => element.scrollTop)).toBe(scrollBefore);
});
