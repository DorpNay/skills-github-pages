import { test, expect } from '@playwright/test';

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';
const markdownAssetsCached = page => page.evaluate(async () => {
  const paths = ['assets/js/vendor/marked-18.0.14.min.js', 'assets/js/vendor/purify-3.4.16.min.js'];
  const names = await caches.keys();
  for (const name of names) {
    const cache = await caches.open(name);
    const hits = await Promise.all(paths.map(path => cache.match(new URL(path, location.href).href)));
    if (hits.every(Boolean)) return true;
  }
  return false;
});

test('app shell is available offline after its first successful visit', async ({ page, context }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.offlineShell)).toBe('registered');
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await expect(page.locator('#chatBox')).toBeVisible();
  await expect.poll(() => markdownAssetsCached(page)).toBe(true);
  expect(await page.evaluate(() => typeof window.marked)).toBe('undefined');
  expect(await page.evaluate(() => typeof window.DOMPurify)).toBe('undefined');
  const rootRevision = await page.locator('meta[name="alandi-build-revision"]').getAttribute('content');
  expect(rootRevision).toMatch(/^[0-9a-f]{40}$/);
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#chatBox')).toBeVisible();
  await expect(page.locator('#sidebar')).toBeAttached();
  await expect.poll(() => markdownAssetsCached(page)).toBe(true);
  expect(await page.evaluate(() => typeof window.marked)).toBe('undefined');
  expect(await page.evaluate(() => typeof window.DOMPurify)).toBe('undefined');
  await expect(page.locator('link[href*="tailwind.generated.css"]')).toHaveCount(1);
  const offlineState = await page.evaluate(() => ({ controlled: Boolean(navigator.serviceWorker.controller) }));
  expect(offlineState.controlled).toBe(true);
  expect(rootRevision).toMatch(/^[0-9a-f]{40}$/);
  await context.setOffline(false);
});

test('service worker update waits for explicit user confirmation', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller))).toBe(true);
  await page.locator('#uiLanguage').selectOption('en');
  await page.evaluate(async () => {
    window.__alandiUpdateMessage = null;
    await window.AlandiOfflineShell.checkForUpdate({
      waiting: { postMessage(message) { window.__alandiUpdateMessage = message; } }
    });
  });
  await expect(page.locator('#alandiUpdatePrompt')).toBeVisible();
  await expect(page.locator('#alandiUpdatePrompt')).toContainText('A new aLandi version is ready.');
  const apply = page.locator('#alandiUpdatePrompt [data-action="apply-shell-update"]');
  await expect(apply).toHaveText('Update now');
  await apply.click();
  await expect.poll(() => page.evaluate(() => window.__alandiUpdateMessage?.type)).toBe('ALANDI_APPLY_UPDATE');
  await expect(apply).toBeDisabled();
  const workerScript = await page.request.get(new URL('sw.js', page.url()).toString());
  expect(await workerScript.text()).toContain("event.waitUntil(self.skipWaiting())");
});


test('Offline Core displays browser storage state and requests persistence only after an explicit click', async ({ page }) => {
  await page.addInitScript(() => {
    const storage = navigator.storage;
    if (!storage) return;
    window.__persistRequests = 0;
    window.__persistentGranted = false;
    Object.defineProperty(storage, 'persist', {
      configurable: true,
      value: async () => { window.__persistRequests += 1; window.__persistentGranted = true; return true; }
    });
    Object.defineProperty(storage, 'persisted', {
      configurable: true,
      value: async () => window.__persistentGranted
    });
  });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-action="toggle-settings"]').click();
  await expect(page.locator('#settingsModal')).toBeVisible();
  await expect(page.locator('#offlineCoreSettings')).toBeAttached();
  await expect(page.locator('#offlineNetworkValue')).not.toHaveText('');
  await expect(page.locator('#offlineStorageValue')).not.toHaveText('');
  expect(await page.evaluate(() => window.__persistRequests)).toBe(0);
  await page.locator('#uiLanguage').selectOption('en');
  await expect(page.locator('#offlineCoreSettings h3')).toHaveText('Offline Core · on-device storage');
  await expect(page.locator('#offlineCorePersistButton')).toHaveText('Request persistent storage on this device');
  await page.locator('#offlineCorePersistButton').click();
  await expect(page.locator('#offlineCoreStatus')).toContainText('The browser granted persistent storage.');
  expect(await page.evaluate(() => window.__persistRequests)).toBe(1);
  await expect(page.locator('#offlineCorePersistButton')).toBeHidden();
});


test('Offline Core lists missing shell resources and repairs them only after an explicit click', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller))).toBe(true);
  await expect.poll(() => page.locator('#offlineShellValue').getAttribute('data-cache-ready')).toBe('true');
  await page.locator('[data-action="toggle-settings"]').click();
  await expect(page.locator('#settingsModal')).toBeVisible();
  await page.evaluate(async () => {
    const workerUrl = new URL(navigator.serviceWorker.controller.scriptURL);
    const revision = workerUrl.searchParams.get('v') || 'dev';
    const cache = await caches.open('alandi-shell-' + revision.slice(0, 16));
    await cache.delete(new URL('assets/js/vendor/purify-3.4.16.min.js', location.href).href);
    window.dispatchEvent(new Event('online'));
  });
  await expect(page.locator('#offlineShellValue')).toHaveAttribute('data-cache-ready', 'false');
  await expect(page.locator('#offlineShellMissingPaths')).toContainText('purify-3.4.16.min.js');
  const repair = page.locator('#offlineCoreRepairButton');
  await expect(repair).toBeVisible();
  await repair.click();
  await expect(page.locator('#offlineShellValue')).toHaveAttribute('data-cache-ready', 'true');
  await expect(page.locator('#offlineShellMissingPaths')).toBeHidden();
  await expect(page.locator('#offlineCoreStatus')).toContainText('Offline shell repaired.');
});
