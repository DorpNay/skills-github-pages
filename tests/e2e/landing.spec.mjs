import { test, expect } from '@playwright/test';

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';

test('the only public product route is the current aLandi app at root', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#sidebar')).toBeAttached();
  await expect(page.locator('#chatBox')).toBeVisible();
  await expect(page.locator('meta[name="alandi-build-revision"]')).toHaveAttribute('content', /^[0-9a-f]{40}$/);
  await expect(page.locator('a[href*="/landing/"]')).toHaveCount(0);

  const landingUrl = new URL('landing/', page.url()).toString();
  const landingResponse = await page.request.get(landingUrl);
  expect(landingResponse.status()).toBe(404);

  const landingCssUrl = new URL('assets/css/landing.css', page.url()).toString();
  const landingCssResponse = await page.request.get(landingCssUrl);
  expect(landingCssResponse.status()).toBe(404);
});

test('root application has no horizontal overflow at common mobile, tablet and desktop widths', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    expect(dimensions.document, 'horizontal overflow at ' + width + 'px').toBeLessThanOrEqual(dimensions.viewport);
  }
});


test('header keeps the local clock anchored when project and chat names grow', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const baseline = await page.evaluate(() => {
      const rect = selector => {
        const el = document.querySelector(selector);
        const box = el.getBoundingClientRect();
        return { left: box.left, right: box.right, top: box.top, width: box.width, height: box.height };
      };
      return {
        header: rect('.app-header'),
        title: rect('.header-chat-title'),
        clock: rect('#aLandiClock'),
        wordmark: rect('#brandWordmark'),
        preferences: rect('.header-preferences'),
        agentSummary: rect('#agentWorkSummary'),
        viewport: document.documentElement.clientWidth
      };
    });
    await page.evaluate(() => {
      const project = document.querySelector('#activeProjectTitle');
      const chat = document.querySelector('#activeChatTitle');
      project.textContent = 'Project name intentionally made very long to verify stable header geometry and title truncation';
      chat.textContent = 'Conversation title intentionally made very long so the clock and settings controls stay in their fixed positions';
    });
    const expanded = await page.evaluate(() => {
      const rect = selector => {
        const el = document.querySelector(selector);
        const box = el.getBoundingClientRect();
        return { left: box.left, right: box.right, top: box.top, width: box.width, height: box.height };
      };
      return {
        header: rect('.app-header'),
        title: rect('.header-chat-title'),
        project: rect('#activeProjectTitle'),
        chat: rect('#activeChatTitle'),
        clock: rect('#aLandiClock'),
        wordmark: rect('#brandWordmark'),
        preferences: rect('.header-preferences'),
        agentSummary: rect('#agentWorkSummary'),
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
        projectStyle: getComputedStyle(document.querySelector('#activeProjectTitle')),
        chatStyle: getComputedStyle(document.querySelector('#activeChatTitle'))
      };
    });
    expect(Math.abs(expanded.clock.left - baseline.clock.left), 'clock moved after title growth at ' + width + 'px').toBeLessThanOrEqual(1);
    expect(Math.abs(expanded.clock.width - baseline.clock.width)).toBeLessThanOrEqual(1);
    expect(expanded.title.right).toBeLessThanOrEqual(expanded.clock.left + 1);
    expect(expanded.clock.right).toBeLessThanOrEqual(expanded.wordmark.left + 1);
    expect(expanded.wordmark.right).toBeLessThanOrEqual(expanded.preferences.left + 1);
    expect(expanded.preferences.right).toBeLessThanOrEqual(expanded.header.right + 1);
    expect(expanded.agentSummary.width).toBeGreaterThanOrEqual(44);
    expect(expanded.agentSummary.height).toBeGreaterThanOrEqual(44);
    if (width <= 420) expect(expanded.agentSummary.width).toBeLessThanOrEqual(45);
    expect(expanded.projectStyle.textOverflow).toBe('ellipsis');
    expect(expanded.projectStyle.whiteSpace).toBe('nowrap');
    expect(expanded.chatStyle.textOverflow).toBe('ellipsis');
    expect(expanded.chatStyle.whiteSpace).toBe('nowrap');
    expect(expanded.document, 'header overflow at ' + width + 'px').toBeLessThanOrEqual(expanded.viewport);
  }
});

