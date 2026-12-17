import { test, expect } from '@playwright/test';

test('provider hub exposes six routes and switches through the existing provider contract', async ({ page }) => {
  page.on('dialog', dialog => dialog.accept());
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('.app-header [data-action="toggle-settings"]').click();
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
});
