import { test, expect } from '@playwright/test';

const ROOT = process.env.LIVE_SITE_URL ? './' : '/';
const NOTEBOOK = process.env.LIVE_SITE_URL ? './notebook/' : '/notebook/';
const CODER = process.env.LIVE_SITE_URL ? './workspace/' : '/workspace/';

test('aCodingi and aNoteBooki are reachable without sidebar mode shortcuts', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  await page.goto(ROOT, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#sidebar a[href*="/workspace/"]')).toHaveCount(1);
  await expect(page.locator('#workspaceSection')).not.toHaveAttribute('open', '');
  await expect(page.locator('#sidebar [data-action="open-notebook-mode"]')).toHaveCount(0);
  await expect(page.locator('#sidebar .shared-mode-nav-shortcut')).toHaveCount(0);
  await expect(page.locator('#sharedModeSelect')).toBeVisible();
  await expect(page.locator('#sharedModeSelect option[value="notebook"]')).toHaveCount(1);
  await page.locator('#sharedModeSelect').selectOption('notebook');
  await expect(page.locator('body')).toHaveAttribute('data-app-mode', 'notebook');
  await expect(page.locator('#notebookModePanel')).toBeVisible();
  await page.goto(CODER, { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveTitle(/aCodingi/);
  await expect(page.getByRole('heading', { name: /aCodingi/ })).toBeVisible();
  await expect(page.locator('#chooseFolder')).toBeVisible();
  await expect(page.locator('#writeChanges')).toBeDisabled();
  await page.goto(NOTEBOOK, { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveTitle(/aNoteBooki/);
  await expect(page.getByRole('heading', { name: 'aNoteBooki' })).toBeVisible();
  expect(errors).toEqual([]);
});
