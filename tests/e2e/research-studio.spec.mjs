import { test, expect } from '@playwright/test';

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';

test('welcome quick actions are compact and collapsed until requested', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const quick = page.locator('#chatBox .chat-welcome-quick-actions');
  await expect(quick).toBeVisible();
  await expect(quick).not.toHaveAttribute('open', '');
  await expect(quick.locator('summary')).toHaveText('Быстрые действия');
  await expect(quick.locator('.chat-welcome-action')).toHaveCount(4);
  await quick.locator('summary').click();
  await expect(quick).toHaveAttribute('open', '');
  await expect(quick.locator('.chat-welcome-action')).toHaveCount(4);
});

test('retired Research Studio stays absent while owner-approved Functions menu is present', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#researchStudioModal')).toHaveCount(0);
  await expect(page.locator('[data-action="open-research-studio"]')).toHaveCount(0);

  const menu = page.locator('#functionsMenu');
  await expect(menu).toBeVisible();
  await page.locator('#functionsMenuSummary').click();
  await expect(menu.locator('.toolbar-menu-option')).toHaveCount(4);
  const tileLayout = await menu.locator('.toolbar-menu-panel').evaluate(el => {
    const style = getComputedStyle(el);
    const first = el.querySelector('.toolbar-menu-option');
    return {
      display: style.display,
      columns: style.gridTemplateColumns.trim().split(/\s+/).length,
      tileHeight: first.getBoundingClientRect().height
    };
  });
  expect(tileLayout.display).toBe('grid');
  expect(tileLayout.columns).toBe(2);
  expect(tileLayout.tileHeight).toBeGreaterThanOrEqual(100);
  await expect(page.locator('#modeToolbar [data-i18n="modeLabel"]')).toHaveCount(0);
  await expect(menu.locator('[data-function="agents"]')).toBeVisible();
  await expect(menu.locator('[data-function="research"]')).toBeVisible();
  await expect(menu.locator('[data-function="skills"]')).toBeVisible();
  await expect(menu.locator('[data-function="connectors"]')).toBeVisible();
});

test('Functions menu opens Agents and Skills and keeps Research method separate from Thorough effort', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const menu = page.locator('#functionsMenu');
  await page.locator('#functionsMenuSummary').click();

  await menu.locator('[data-function="agents"]').click();
  await expect(page.locator('#functionPanelModal')).toBeVisible();
  await expect(page.locator('#agentFunctionSettings')).toBeVisible();
  await expect(page.locator('#skillFunctionSettings')).toBeHidden();
  await expect(page.locator('#functionPanelBack')).toBeVisible();
  await expect(page.locator('#functionPanelBack')).toContainText('Функции');
  await page.locator('#functionPanelBack').click();
  await expect(page.locator('#functionPanelModal')).toBeHidden();
  await expect(menu).toHaveAttribute('open', '');
  await menu.locator('[data-function="agents"]').click();
  await expect(page.locator('#functionPanelModal')).toBeVisible();
  await page.locator('#functionPanelModal [data-action="close-function-panel"]').first().click();
  await expect(page.locator('#functionPanelModal')).toBeHidden();

  await page.locator('#functionsMenuSummary').click();
  await menu.locator('[data-function="skills"]').click();
  await expect(page.locator('#functionPanelModal')).toBeVisible();
  await expect(page.locator('#skillFunctionSettings')).toBeVisible();
  await expect(page.locator('#agentFunctionSettings')).toBeHidden();
  await page.locator('#functionPanelModal [data-action="close-function-panel"]').first().click();
  await expect(page.locator('#functionPanelModal')).toBeHidden();

  await page.locator('#functionsMenuSummary').click();
  await menu.locator('[data-function="research"]').click();
  const modal = page.locator('#functionPanelModal');
  const researchPanel = page.locator('#researchFunctionSettings');
  await expect(modal).toBeVisible();
  await expect(researchPanel).toBeVisible();
  await expect(page.locator('#functionPanelBack')).toBeVisible();
  const method = researchPanel.locator('#deepResearchMethodSelect');
  await expect(method).toHaveValue('none');
  await method.selectOption('multi_step_evidence_report');
  await expect(method).toHaveValue('multi_step_evidence_report');
  await expect(researchPanel.locator('#researchMethodStatus')).toContainText('Метод выбран для этого чата');
  await modal.locator('[data-action="close-function-panel"]').first().click();
  await expect(modal).toBeHidden();
  await page.locator('#modeDeep').click();
  await expect(page.locator('#modeDeep')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('ai_processing_mode'))).toBe('deep');
  await page.locator('#functionsMenuSummary').click();
  await menu.locator('[data-function="research"]').click();
  await expect(modal).toBeVisible();
  await expect(researchPanel.locator('#deepResearchMethodSelect')).toHaveValue('multi_step_evidence_report');
  await expect(page.locator('#chatBox .message')).toHaveCount(0);
});
