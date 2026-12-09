import { test, expect } from '@playwright/test';

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';


test('agent status is a compact translucent popover outside the header and project context is last', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const agent = page.locator('#agentWorkMenu');
  await expect(agent).toBeAttached();
  expect(await agent.evaluate(el => el.closest('.app-header'))).toBeNull();
  const dock = await page.locator('.agent-work-dock').evaluate(el => ({ top:getComputedStyle(el).top, bottom:getComputedStyle(el).bottom, left:el.getBoundingClientRect().left }));
  expect(dock.top).toBe('auto');
  expect(Number.parseFloat(dock.bottom)).toBeGreaterThan(0);
  expect(dock.left).toBeLessThan(24);
  await expect(page.locator('.header-preferences > *')).toHaveCount(3);
  await expect(page.locator('#twoModelToolbar')).toBeHidden();
  const context = page.locator('#projectContextGroup');
  await expect(context).toBeAttached();
  await expect(context).not.toHaveAttribute('open', '');
  await expect(page.locator('#projectMemoryGroup')).not.toHaveAttribute('open', '');
  await expect(page.locator('#projectDataGroup')).not.toHaveAttribute('open', '');
  const order = await page.evaluate(() => {
    const profile=document.querySelector('#projectProfileGroup'),memory=document.querySelector('#projectMemoryGroup'),sources=document.querySelector('#projectSourcesDetails'),data=document.querySelector('#projectDataGroup'),context=document.querySelector('#projectContextGroup');
    return [profile,memory,sources,data].every(el => Boolean(el.compareDocumentPosition(context)&Node.DOCUMENT_POSITION_FOLLOWING));
  });
  expect(order).toBeTruthy();
  const summaryHeight=await context.locator('summary').evaluate(el=>parseFloat(getComputedStyle(el).minHeight));
  expect(summaryHeight).toBeLessThanOrEqual(33);
});

test('message action icons use compact visual geometry without losing accessible names', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    const row = document.createElement('div');
    row.className = 'message-actions';
    row.innerHTML = '<button aria-label="Copy message" title="Copy message">⧉</button><button aria-label="Open message" title="Open message">⤢</button>';
    document.querySelector('#chatBox').append(row);
  });
  for (const button of await page.locator('#chatBox .message-actions button').all()) {
    const box = await button.boundingBox();
    expect(box.width).toBeLessThanOrEqual(34);
    expect(box.height).toBeLessThanOrEqual(34);
    await expect(button).toHaveAttribute('aria-label', /.+/);
  }
});

test('compact navigation, unified attachment and context disclosure stay coherent', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#sidebar [data-action="open-notebook-mode"]')).toHaveCount(0);
  await expect(page.locator('#attachTextButton')).toHaveCount(1);
  await expect(page.locator('#attachTextButton')).toHaveAttribute('aria-label', /файл|file|вложение|attach/i);
  await expect(page.locator('#requestContextMenu h3')).toHaveText(/Контекст запроса|Request context/i);
  await expect(page.locator('#lastContextSummary')).toBeHidden();
  const title = page.locator('#activeChatTitle');
  await expect(title).toBeVisible();
  const titleStyle = await title.evaluate(el => ({ overflowX:getComputedStyle(el).overflowX, whiteSpace:getComputedStyle(el).whiteSpace, textOverflow:getComputedStyle(el).textOverflow }));
  expect(titleStyle.overflowX).toBe('auto');
  expect(titleStyle.whiteSpace).toBe('nowrap');
  expect(titleStyle.textOverflow).toBe('clip');
  expect(await page.locator('#agentWorkMenu').evaluate(el => el.closest('.app-header'))).toBeNull();
  await page.locator('#attachTextButton').click();
  await expect(page.locator('#attachmentMenu')).toBeVisible();
  await expect(page.locator('#attachmentMenu [data-action="choose-media"]')).toBeVisible();
  await expect(page.locator('#attachmentMenu [data-action="choose-any-file"]')).toBeVisible();
});

test('research and agent panels distinguish available workflow from planned capability catalogue', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('#functionsMenuSummary').click();
  await page.locator('#functionsMenu [data-function="research"]').click();
  await expect(page.locator('#researchFunctionSettings')).toBeVisible();
  await expect(page.locator('.research-pipeline li')).toHaveCount(4);
  await expect(page.locator('.research-pipeline')).toContainText('План');
  await expect(page.locator('#researchMethodRoadmapDetails')).not.toHaveAttribute('open', '');
  await page.locator('#functionPanelModal [data-action="close-function-panel"]').click();
  await page.locator('#functionsMenuSummary').click();
  await page.locator('#functionsMenu [data-function="agents"]').click();
  await expect(page.locator('#agentFunctionSettings')).toBeVisible();
  await expect(page.locator('#agentRuntimePanel')).toBeVisible();
  await expect(page.locator('#agentBlueprintGroup')).toBeVisible();
  await expect(page.locator('#agentTopologyRoadmapDetails')).not.toHaveAttribute('open', '');
  await expect(page.locator('#agentRuntimeStart')).toBeDisabled();
  expect(await page.locator('.research-pipeline').evaluate(el => getComputedStyle(el).display)).toBe('grid');
  expect(await page.locator('.agent-topology-grid').evaluate(el => getComputedStyle(el).display)).toBe('grid');
});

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

test('root application has no horizontal overflow across the responsive acceptance matrix', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  for (const [width, height] of [[320, 844], [360, 844], [390, 844], [640, 844], [768, 1024], [1024, 768], [1280, 900], [1440, 900], [844, 390]]) {
    await page.setViewportSize({ width, height });
    const dimensions = await page.evaluate(() => {
      const viewport = document.documentElement.clientWidth;
      const headerPreferences = document.querySelector('.app-header .header-preferences');
      const headerPreferencesRight = headerPreferences
        ? Math.round(headerPreferences.getBoundingClientRect().right * 100) / 100
        : null;
      const headerPreferenceControls = headerPreferences
        ? [...headerPreferences.children].map(element => {
          const rect = element.getBoundingClientRect();
          return {
            id: element.id || element.querySelector('select, summary')?.id || element.getAttribute('aria-label') || element.tagName.toLowerCase(),
            width: Math.round(rect.width * 100) / 100,
            height: Math.round(rect.height * 100) / 100,
            accessibleName: element.getAttribute('aria-label')
              || element.querySelector('select, summary')?.getAttribute('aria-label')
              || element.innerText.trim()
          };
        })
        : [];
      const offenders = [...document.querySelectorAll('body *')].map(element => {
        const rect = element.getBoundingClientRect();
        return {
          tag: element.tagName.toLowerCase(),
          id: element.id || null,
          className: typeof element.className === 'string' ? element.className.slice(0, 100) : null,
          left: Math.round(rect.left * 100) / 100,
          right: Math.round(rect.right * 100) / 100,
          width: Math.round(rect.width * 100) / 100
        };
      }).filter(item => item.width > 0 && (item.left < -0.5 || item.right > viewport + 0.5)).slice(0, 12);
      return { viewport, document: document.documentElement.scrollWidth, headerPreferencesRight, headerPreferenceControls, offenders };
    });
    expect(
      dimensions.document,
      'horizontal overflow at ' + width + 'x' + height + 'px; offending elements: ' + JSON.stringify(dimensions.offenders)
    ).toBeLessThanOrEqual(dimensions.viewport);
    expect(dimensions.headerPreferencesRight, 'header preferences must exist at ' + width + 'px').not.toBeNull();
    expect(
      dimensions.headerPreferencesRight,
      'header preferences exceed viewport at ' + width + 'x' + height + 'px'
    ).toBeLessThanOrEqual(dimensions.viewport);
    expect(dimensions.headerPreferenceControls).toHaveLength(3);
    for (const control of dimensions.headerPreferenceControls) {
      expect(control.width, 'header control is visually too narrow: ' + JSON.stringify(control)).toBeGreaterThanOrEqual(28);
      expect(control.height, 'header control is visually too short: ' + JSON.stringify(control)).toBeGreaterThanOrEqual(36);
      expect(control.accessibleName, 'header control has no accessible name: ' + JSON.stringify(control)).toBeTruthy();
    }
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
        agentDock: rect('.agent-work-dock'),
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
        agentDock: rect('.agent-work-dock'),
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
    expect(expanded.agentDock.left).toBeGreaterThanOrEqual(0);
    expect(expanded.agentDock.right).toBeLessThanOrEqual(expanded.viewport);
    expect(expanded.agentSummary.width).toBeLessThanOrEqual(45);
    expect(expanded.agentSummary.height).toBeLessThanOrEqual(45);
    expect(await page.locator('#agentWorkMenu').evaluate(el => el.closest('.app-header'))).toBeNull();
    expect(expanded.projectStyle.textOverflow).toBe('ellipsis');
    expect(expanded.projectStyle.textTransform).toBe('uppercase');
    expect(expanded.projectStyle.whiteSpace).toBe('nowrap');
    expect(expanded.chatStyle.textOverflow).toBe('clip');
    expect(expanded.chatStyle.overflowX).toBe('auto');
    expect(expanded.chatStyle.whiteSpace).toBe('nowrap');
    if (width === 320) {
      const chatTitle = page.locator('#activeChatTitle');
      await chatTitle.focus();
      await page.keyboard.press('ArrowRight');
      expect(await chatTitle.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
    }
    expect(expanded.document, 'header overflow at ' + width + 'px').toBeLessThanOrEqual(expanded.viewport);
  }
});



test('final compact shell keeps the header stable and project settings secondary', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const agent = page.locator('#agentWorkMenu');
  expect(await agent.evaluate(el => el.closest('.app-header'))).toBeNull();
  await expect(page.locator('#projectContextGroup')).not.toHaveAttribute('open', '');
  const order = await page.evaluate(() => {
    const profile = document.querySelector('#projectProfileGroup');
    const context = document.querySelector('#projectContextGroup');
    return Boolean(profile.compareDocumentPosition(context) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(order).toBeTruthy();
  for (const width of [320, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const geometry = await page.evaluate(() => {
      const box = selector => {
        const rect = document.querySelector(selector).getBoundingClientRect();
        return { width: rect.width, right: rect.right, top: rect.top, bottom: rect.bottom };
      };
      return {
        viewport: document.documentElement.clientWidth,
        header: box('.app-header'),
        menu: box('#appSidebarToggle'),
        clock: box('.clock-face'),
        settings: box('[data-action="toggle-settings"]'),
        agent: box('#agentWorkSummary'),
        dock: box('.agent-work-dock')
      };
    });
    expect(geometry.header.right).toBeLessThanOrEqual(geometry.viewport + 0.5);
    expect(geometry.menu.width).toBeLessThanOrEqual(32);
    expect(geometry.clock.width).toBeLessThanOrEqual(36);
    expect(geometry.settings.width).toBeLessThanOrEqual(32);
    expect(geometry.agent.width).toBeLessThanOrEqual(34);
    expect(geometry.dock.top).toBeGreaterThanOrEqual(geometry.header.bottom);
    expect(geometry.dock.right).toBeLessThanOrEqual(geometry.viewport + 0.5);
    expect(geometry.dock.left).toBeLessThan(geometry.viewport / 2);
  }
});
