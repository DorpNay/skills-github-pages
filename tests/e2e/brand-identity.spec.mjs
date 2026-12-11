import { test, expect } from '@playwright/test';

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';

for (const language of ['ru', 'en']) {
  test('approved aLandi brand assets and persistent mark/wordmark control (' + language + ')', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);

    const welcome = page.locator('.chat-welcome-hero');
    await expect(welcome).toBeVisible();
    await expect(welcome.locator('.chat-welcome-emblem use')).toHaveAttribute(
      'href',
      'assets/brand/alandi-logos.svg#alandi-welcome-mark'
    );

    const logoUrl = new URL('assets/brand/alandi-logos.svg', page.url()).toString();
    const logoResponse = await page.request.get(logoUrl);
    expect(logoResponse.status()).toBe(200);
    const logoSource = await logoResponse.text();
    expect(logoSource).toContain('id="alandi-welcome-mark"');
    expect(logoSource).toContain('id="alandi-mark"');
    expect(logoSource).toContain('id="alandi-wordmark"');

    await expect(page.locator('#brandMarkSymbol')).toHaveAttribute('src', 'assets/brand/alandi-emblem.png');
    await expect(page.locator('#brandMarkSymbolFallback use')).toHaveAttribute(
      'href',
      'assets/brand/alandi-logos.svg#alandi-mark'
    );
    await expect.poll(() => page.locator('#brandMarkSymbol').evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);

    const switcher = page.locator('#brandLogoSwitch');
    await expect(switcher).toBeVisible();
    await expect(switcher).toHaveAttribute('aria-pressed', 'false');
    await expect(switcher).toHaveAttribute(
      'aria-label',
      language === 'en' ? 'Switch to the aLandi wordmark' : 'Переключить на текстовый логотип aLandi'
    );

    await switcher.click();
    await expect(page.locator('#brandIdentity')).toHaveAttribute('data-logo-variant', 'wordmark');
    await expect(switcher).toHaveAttribute('aria-pressed', 'true');
    await expect(switcher).toHaveAttribute(
      'aria-label',
      language === 'en' ? 'Switch to the aLandi emblem' : 'Переключить на эмблему aLandi'
    );

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);
    await expect(page.locator('#brandIdentity')).toHaveAttribute('data-logo-variant', 'wordmark');
    await expect(page.locator('#brandLogoSwitch')).toHaveAttribute('aria-pressed', 'true');

    await page.locator('#brandLogoSwitch').click();
    await expect(page.locator('#brandIdentity')).toHaveAttribute('data-logo-variant', 'mark');
    await expect(page.locator('#brandLogoSwitch')).toHaveAttribute('aria-pressed', 'false');
  });
}

test('header emblem falls back to the original SVG mark when the PNG asset fails', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.route('**/assets/brand/alandi-emblem.png', route => route.abort('failed'));
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });

  await expect(page.locator('#brandMarkSymbol')).toBeHidden();
  const fallback = page.locator('#brandMarkSymbolFallback');
  await expect(fallback).toBeVisible();
  await expect(fallback.locator('use')).toHaveAttribute(
    'href',
    'assets/brand/alandi-logos.svg#alandi-mark'
  );
});
