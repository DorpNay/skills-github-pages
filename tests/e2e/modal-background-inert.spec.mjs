import { test, expect } from '@playwright/test';

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';

test('modal dialog makes background inert and restores focus to its opener', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const opener = page.locator('[data-action="toggle-settings"]:visible').first();
  const dialog = page.locator('#settingsModal');

  await opener.click();
  await expect(dialog).toBeVisible();
  await expect.poll(() => opener.evaluate(element => Boolean(element.closest('[inert]')))).toBe(true);
  await expect.poll(() => dialog.evaluate(element => element.contains(document.activeElement))).toBe(true);

  const backgroundFocusBlocked = await opener.evaluate(element => {
    element.focus({ preventScroll: true });
    return document.activeElement !== element;
  });
  expect(backgroundFocusBlocked).toBe(true);

  await dialog.locator('[data-action="close-settings"]').click();
  await expect(dialog).toBeHidden();
  await expect.poll(() => opener.evaluate(element => Boolean(element.closest('[inert]')))).toBe(false);
  await expect(opener).toBeFocused();
});
