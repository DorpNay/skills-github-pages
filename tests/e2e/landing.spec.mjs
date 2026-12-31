import { test, expect } from '@playwright/test';

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';

test('root runtime and critical styles are same-origin cacheable assets', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const assets = await page.evaluate(() => ({
    module: [...document.querySelectorAll('script[type="module"][src]')].map(node => ({ src: node.getAttribute('src'), origin: new URL(node.src).origin })),
    stylesheet: [...document.querySelectorAll('link[rel="stylesheet"]')].map(node => ({ href: node.getAttribute('href'), origin: new URL(node.href).origin }))
  }));
  const origin = new URL(page.url()).origin;
  expect(assets.module).toContainEqual({ src: 'assets/js/landing-app.js', origin });
  const preload = page.locator('link[rel="modulepreload"][href="assets/js/landing-app.js"]');
  await expect(preload).toHaveCount(1);
  expect(await preload.evaluate(node => new URL(node.href).origin)).toBe(origin);
  expect(assets.stylesheet).toContainEqual({ href: 'assets/css/landing-app.css', origin });
  expect((await page.request.get(new URL('assets/js/landing-app.js', page.url()).toString())).status()).toBe(200);
  expect((await page.request.get(new URL('assets/css/landing-app.css', page.url()).toString())).status()).toBe(200);
  const worker = await page.request.get(new URL('sw.js', page.url()).toString());
  expect(worker.status()).toBe(200);
  const workerSource = await worker.text();
  expect(workerSource).toContain("'assets/js/landing-app.js'");
  expect(workerSource).toContain("'assets/css/landing-app.css'");
});

test('root Direct Chat is ready immediately after DOMContentLoaded', async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#chatBox')).toBeVisible();
  await expect(page.locator('.chat-welcome-prompt')).toBeVisible();
  await expect(page.locator('#userInput')).toBeVisible();
  await expect(page.locator('#userInput')).toBeEnabled();
  await expect(page.locator('#userInput')).toHaveAttribute('placeholder', /.+/);
  await expect(page.locator('script[type="module"][src="assets/js/landing-app.js"]')).toHaveCount(1);
});

test('empty-chat welcome exposes an explicit new-chat action without replacing composer focus', async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('script[type="module"][src="assets/js/landing-app.js"]')).toHaveCount(1);
  const prompt = page.locator('.chat-welcome-prompt');
  const create = page.locator('.chat-welcome-new-chat');
  await expect(prompt).toBeVisible();
  await expect(create).toBeVisible();
  await prompt.click();
  await expect(page.locator('#userInput')).toBeFocused();
  await expect(create).toHaveAttribute('data-action', 'new-chat');
  const before = Number(await page.locator('#chatSectionCount').textContent());
  await create.click();
  await expect.poll(async () => Number(await page.locator('#chatSectionCount').textContent())).toBe(before + 1);
  await expect(page.locator('#activeChatTitle')).toContainText(/Новый (?:личный )?чат|New chat/);
  await expect(page.locator('.chat-welcome-new-chat')).toBeVisible();
});

test('mobile first-use layout keeps header, welcome action and composer in one viewport',async({page})=>{
  await page.addInitScript(()=>{localStorage.clear();sessionStorage.clear();});
  await page.goto(APP_PATH,{waitUntil:'domcontentloaded'});
  for(const viewport of [{width:320,height:740},{width:390,height:844}]){
    await page.setViewportSize(viewport);
    const metrics=await page.evaluate(()=>{
      const rect=selector=>{const r=document.querySelector(selector).getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height};};
      return {header:rect('.app-header'),toolbar:rect('#modeToolbar'),welcome:rect('.chat-welcome-new-chat'),composer:rect('#composerFooter'),scrollHeight:document.documentElement.scrollHeight,scrollWidth:document.documentElement.scrollWidth,innerHeight,innerWidth};
    });
    expect(metrics.header.top).toBeGreaterThanOrEqual(0);
    expect(metrics.toolbar.top).toBeGreaterThanOrEqual(metrics.header.bottom-1);
    expect(metrics.composer.bottom).toBeLessThanOrEqual(metrics.innerHeight+1);
    expect(metrics.welcome.top).toBeLessThan(metrics.composer.top);
    expect(metrics.welcome.bottom).toBeLessThanOrEqual(metrics.composer.top+1);
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
    expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.innerHeight+1);
  }
});

test('voice menu identifies the configured Gateway as the audio processing endpoint', async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('#voiceUnavailableButton').click();
  const menu = page.locator('#voiceMenu');
  await expect(menu).toBeVisible();
  await expect(menu.locator('[data-i18n="voiceChatHelp"]')).toHaveText('Через свой aLandi Gateway · по очереди');
  await expect(menu.locator('[data-i18n="voiceMessageHelp"]')).toHaveText('Записать → расшифровать на своём Gateway → отредактировать');
  await page.locator('#uiLanguage').selectOption('en');
  await expect(menu.locator('[data-i18n="voiceChatHelp"]')).toHaveText('Through your aLandi Gateway · one turn at a time');
  await expect(menu.locator('[data-i18n="voiceMessageHelp"]')).toHaveText('Record → transcribe on your Gateway → edit');
  await expect(menu.locator('[data-i18n="voiceStatusSendingAudio"]')).toHaveCount(0);
});

test('welcome new-chat action localizes and fits narrow viewport', async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const create = page.locator('.chat-welcome-new-chat');
  await expect(create).toHaveAccessibleName('Новый чат');
  await page.locator('#uiLanguage').selectOption('en');
  await expect(create).toHaveAccessibleName('New chat');
  await expect(create).toContainText('New chat');
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(create).toBeVisible();
    const box = await create.boundingBox();
    expect(box).toBeTruthy();
    expect(box.height).toBeGreaterThanOrEqual(40);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
  }
});




test('landing accessible names, heading order and deferred Offline Core controller stay correct', async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.chat-welcome-prompt')).toHaveAccessibleName(/Задайте вопрос/);
  await expect(page.locator('.chat-welcome-new-chat')).toHaveAccessibleName('Новый чат');
  await expect(page.locator('#projectlessNavButton')).toHaveAccessibleName(/Без проекта/);
  await expect(page.locator('#projectlessChatCount')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('#requestContextCount')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('#searchModeSummary')).toHaveAccessibleName(/Веб: выкл/);

  const headingLevels = await page.locator('#chatBox h1, #chatBox h2, #chatBox h3, #chatBox h4, #chatBox h5, #chatBox h6')
    .evaluateAll(nodes => nodes.filter(node => node.getClientRects().length).map(node => Number(node.tagName.slice(1))));
  for (let index = 1; index < headingLevels.length; index += 1) {
    expect(headingLevels[index]).toBeLessThanOrEqual(headingLevels[index - 1] + 1);
  }
  const unnamedGenericLabels = await page.locator('div[aria-label]:not([role]), span[aria-label]:not([role])').count();
  expect(unnamedGenericLabels).toBe(0);

  const offlineControllerLoaded = () => page.evaluate(() => performance.getEntriesByType('resource')
    .some(entry => entry.name.includes('/offline-core-ui.js')));
  expect(await offlineControllerLoaded()).toBe(false);
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await page.locator('#offlineCoreSettings > summary').click();
  await expect.poll(offlineControllerLoaded).toBe(true);
});

test('project summary belongs to project context and source controls remain inside project settings', async ({page})=>{
  await page.goto(APP_PATH,{waitUntil:'domcontentloaded'});
  const project=page.locator('#projectSettingsModal #projectContextGroup');
  const chat=page.locator('#projectSettingsModal #chatContextGroup');
  const sources=page.locator('#projectSettingsModal #projectSourcesDetails');
  await expect(project.locator('#projectSummary')).toHaveCount(1);
  await expect(chat.locator('#projectSummary')).toHaveCount(0);
  await expect(sources).toBeAttached();
  await expect(sources).not.toHaveAttribute('open','');
  await expect(sources.locator('[data-i18n="projectSourcesStorageNotice"]')).toContainText('оригинальные/производные файлы');
  await expect(sources.locator('[data-i18n="projectSourcesContextNotice"]')).toContainText('aLandi Gateway');
  await expect(sources.locator('[data-i18n="projectSourcesContextNotice"]')).toContainText('Managed/BYOK');
  await expect(page.locator('#sidebar #projectSourcesDetails')).toHaveCount(0);
});

test('Project Sources storage and privacy disclosure is localized in English', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ai_ui_language_v1', 'en'));
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const sources = page.locator('#projectSettingsModal #projectSourcesDetails');
  await expect(sources.locator('[data-i18n="projectSourcesStorageNotice"]')).toContainText('original/derived files');
  await expect(sources.locator('[data-i18n="projectSourcesContextNotice"]')).toContainText('Managed/BYOK providers');
  await expect(sources.locator('[data-i18n="projectSourcesContextNotice"]')).toContainText('untrusted reference data');
});

test('project dialogs use the shared Tiffany design system and workspace stays a collapsed card after chats', async ({ page }) => {
  await page.goto(APP_PATH,{waitUntil:'domcontentloaded'});
  const workspace=page.locator('#workspaceSection');
  await expect(workspace).toBeAttached();
  await expect(workspace).not.toHaveAttribute('open','');
  const order=await page.evaluate(()=>{const p=document.querySelector('#projectPanel'),c=document.querySelector('#chatSection'),w=document.querySelector('#workspaceSection');return [p,c,w].map(x=>Array.from(x.parentElement.children).indexOf(x));});
  expect(order[0]).toBeLessThan(order[1]);
  expect(order[1]).toBeLessThan(order[2]);
  const create=page.locator('#projectCreateModal');
  await page.locator('#sidebar [data-action="open-project-create"]').click();
  await expect(create).toBeVisible();
  const createMetrics=await create.locator('input,textarea,select').first().evaluate(el=>({height:el.getBoundingClientRect().height,radius:getComputedStyle(el).borderRadius,bg:getComputedStyle(el).backgroundColor}));
  expect(createMetrics.height).toBeGreaterThanOrEqual(40);
  expect(createMetrics.radius).toBe('10px');
  await expect(page.locator('#projectSettingsModal')).toBeHidden();
  await page.locator('#projectCreateModal [data-action="close-project-create"]').click();
  await expect(create).toBeHidden();
  await page.locator('#workspaceNavToggle').click();
  await expect(workspace).toHaveAttribute('open','');
  await page.locator('#workspaceNavToggle').click();
  await expect(workspace).not.toHaveAttribute('open','');
});


test('quick model selector changes the actual configured model without opening settings',async({page})=>{
 await page.addInitScript(()=>{localStorage.setItem('ai_api_provider','gemini');localStorage.setItem('ai_model_name','gemini-3.8-flash');});
 await page.goto(APP_PATH,{waitUntil:'domcontentloaded'});
 const quick=page.locator('#quickModelSelect');
 await expect(quick).toBeVisible();
 await expect(quick).toHaveValue('gemini-3.8-flash');
 await quick.selectOption('gemini-3.6-flash');
 await expect(page.locator('#modelName')).toHaveValue('gemini-3.6-flash');
 expect(await page.evaluate(()=>localStorage.getItem('ai_model_name'))).toBe('gemini-3.6-flash');
 await expect(page.locator('#settingsModal')).toBeHidden();
});
test('AgentRun is not a primary composer button and unimplemented web-page tile is absent',async({page})=>{
 await page.goto(APP_PATH,{waitUntil:'domcontentloaded'});
 await expect(page.locator('#executionModeToggle')).toBeHidden();
 await expect(page.locator('#composerPlusMenu .composer-tool-coming')).toHaveCount(0);
 await expect(page.locator('#composerPlusMenu [data-action="toggle-agent-run-mode"]')).toHaveCount(0);
 await expect(page.locator('#composerPlusMenu [data-action="open-function-panel"][data-function="agents"]')).toHaveCount(0);
});

test('agent status stays outside the header and project/chat context are separate disclosures', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const agent=page.locator('#agentWorkMenu');
  await expect(agent).toBeAttached();
  expect(await agent.evaluate(el=>el.closest('.app-header'))).toBeNull();
  const dock=await page.locator('.agent-work-dock').evaluate(el=>({top:getComputedStyle(el).top,bottom:getComputedStyle(el).bottom,left:el.getBoundingClientRect().left}));
  expect(dock.top).toBe('auto');
  expect(Number.parseFloat(dock.bottom)).toBeGreaterThan(0);
  expect(dock.left).toBeLessThan(24);
  await expect(page.locator('.header-preferences > *')).toHaveCount(3);
  expect(await page.locator('.header-preference-stack').evaluate(el=>getComputedStyle(el).flexDirection)).toBe('column');
  expect(await page.locator('#currentProjectSelect').evaluate(el=>getComputedStyle(el).display)).toBe('none');
  expect(await page.locator('#projectDataGroup [data-action="detach-current-chat"]').evaluate(el=>getComputedStyle(el).display)).toBe('none');
  await expect(page.locator('#twoModelToolbar')).toBeVisible();
  await expect(page.locator('#twoModelToggle')).toHaveAttribute('aria-pressed','false');
  const headerMetrics=await page.evaluate(()=>{
    const header=document.querySelector('.app-header'),title=document.querySelector('#activeChatTitle'),logo=document.querySelector('#brandIdentity');
    const h=header.getBoundingClientRect(),t=title.getBoundingClientRect(),l=logo.getBoundingClientRect();
    return {height:h.height,titlePosition:getComputedStyle(title).position,titleWithin:t.left>=h.left&&t.right<=h.right,logoWidth:l.width,logoHeight:l.height};
  });
  expect(headerMetrics.height).toBeLessThanOrEqual(76);
  expect(headerMetrics.titlePosition).toBe('static');
  expect(headerMetrics.titleWithin).toBe(true);
  expect(headerMetrics.logoWidth).toBeGreaterThan(0);
  expect(headerMetrics.logoHeight).toBeGreaterThan(0);
  const projectContext=page.locator('#projectContextGroup'),chatContext=page.locator('#chatContextGroup');
  await expect(projectContext).toBeAttached();
  await expect(chatContext).toBeAttached();
  await expect(projectContext).not.toHaveAttribute('open','');
  await expect(chatContext).not.toHaveAttribute('open','');
  await expect(projectContext.locator('#projectSummary')).toHaveCount(1);
  await expect(chatContext.locator('#projectSummary')).toHaveCount(0);
  await expect(page.locator('#projectMemoryGroup')).not.toHaveAttribute('open','');
  await expect(page.locator('#projectDataGroup')).not.toHaveAttribute('open','');
  for(const selector of ['#offlineCoreSettings > summary','#settingsPrivacyGroup > summary','#settingsTransferGroup > summary','#settingsAppearanceGroup > summary']){
    const summary=page.locator(selector);
    await expect(summary).toBeVisible();
    expect(await summary.evaluate(el=>getComputedStyle(el).fontSize)).toBe('12px');
    expect((await summary.boundingBox()).height).toBeLessThanOrEqual(46);
  }
  const order=await page.evaluate(()=>{
    const profile=document.querySelector('#projectProfileGroup'),memory=document.querySelector('#projectMemoryGroup'),sources=document.querySelector('#projectSourcesDetails'),data=document.querySelector('#projectDataGroup'),project=document.querySelector('#projectContextGroup'),chat=document.querySelector('#chatContextGroup');
    const before=(a,b)=>Boolean(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING);
    return [before(profile,project),before(memory,project),before(sources,project),before(data,project),before(project,chat)].every(Boolean);
  });
  expect(order).toBeTruthy();
  for(const context of [projectContext,chatContext]){
    const height=await context.locator('summary').evaluate(el=>parseFloat(getComputedStyle(el).minHeight));
    expect(height).toBeGreaterThanOrEqual(42);
    expect(height).toBeLessThanOrEqual(46);
  }
  if(await page.evaluate(()=>matchMedia('(min-width:768px) and (pointer:fine)').matches)){
    for(const selector of ['#modeFast','#searchModeSummary','#inputArea .composer-tool','#sendBtn']){
      const box=await page.locator(selector).first().boundingBox();
      expect(box.height,selector+' should be visually compact').toBeLessThanOrEqual(36);
    }
  }
});

test('Workspace is a collapsed tile after Projects and Chats; project sources live only in project settings', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const workspace=page.locator('#workspaceSection');
  await expect(workspace).toBeAttached();
  await expect(workspace).not.toHaveAttribute('open','');
  const order=await page.evaluate(()=>{
    const project=document.querySelector('#projectPanel'),chat=document.querySelector('#chatSection'),workspace=document.querySelector('#workspaceSection');
    const before=(a,b)=>Boolean(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING);
    return before(project,chat)&&before(chat,workspace)&&getComputedStyle(workspace).position==='static';
  });
  expect(order).toBeTruthy();
  await expect(workspace.locator('#workspaceNavigationContent')).toBeHidden();
  await workspace.locator('summary').click();
  await expect(workspace).toHaveAttribute('open','');
  await expect(workspace.locator('[data-action="open-function-panel"][data-function="agents"]')).toBeVisible();
  await expect(workspace.locator('.coding-workspace-link')).toHaveCount(0);
  await expect(page.locator('#modeToolbar')).toBeVisible();
  await expect(workspace.locator('#sidebarOfflineToggle')).toBeVisible();
  await workspace.locator('summary').click();
  await expect(workspace).not.toHaveAttribute('open','');
  await expect(page.locator('#sidebar [data-action="open-project-sources"]')).toHaveCount(0);
  await expect(page.locator('#sidebar .shared-mode-nav-shortcut')).toHaveCount(0);
  await expect(page.locator('#sidebar [data-shared-mode="notebook"]')).toHaveCount(0);
  await expect(page.locator('#composerPlusMenu [data-action="open-project-sources"]')).toHaveCount(0);
  await expect(page.locator('.chat-welcome-feature')).toHaveCount(3);
  await expect(page.locator('.chat-welcome-feature').filter({hasText:/Источники|Sources/})).toHaveCount(0);
  const sources=page.locator('#projectSettingsModal #projectSourcesDetails');
  await expect(sources).toHaveCount(1);
  await expect(sources).not.toHaveAttribute('open','');
  await expect(page.locator('#projectSettingsModal #chatContextGroup [data-action="open-chat-context-from-settings"]')).toHaveCount(1);
});

test('project creation and project settings are separate, consistently sized dialogs', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('#projectPanel [data-action="open-project-create"]').click();
  await expect(page.locator('#projectCreateModal')).toBeVisible();
  await expect(page.locator('#projectSettingsModal')).toBeHidden();
  await expect(page.locator('#projectCreateModal h2')).toHaveText(/Создать проект|Create project/);
  const field=page.locator('#projectCreateNameInput');
  const geometry=await field.evaluate(el=>({width:el.getBoundingClientRect().width,minHeight:getComputedStyle(el).minHeight,fontSize:getComputedStyle(el).fontSize}));
  expect(geometry.width).toBeGreaterThan(180);
  expect(parseFloat(geometry.minHeight)).toBeGreaterThanOrEqual(42);
  expect(geometry.fontSize).toBe('14px');
  await page.locator('#projectCreateModal [data-action="close-project-create"]').click();
  await expect(page.locator('#projectCreateModal')).toBeHidden();
  await expect(page.locator('#projectSettingsModal h2')).toHaveText(/Настройки проекта|Project settings/);
});


test('manual project bundle import always creates a fresh project ID', async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('#projectPanel [data-action="open-project-create"]').click();
  await page.locator('#projectCreateNameInput').fill('Seed project');
  await page.locator('#projectCreateModal [data-action="create-project"]').click();
  const seedId=await page.evaluate(()=>JSON.parse(localStorage.getItem('ai_projects_v1')||'[]').find(project=>project.name==='Seed project')?.id||'');
  expect(seedId).not.toBe('');
  const navigation=page.locator('#projectNavigationList');
  if(await navigation.evaluate(el=>el.classList.contains('hidden')))await page.locator('#projectNavToggle').click();
  const row=page.locator('#projectNavigationList .project-nav-item[data-project-id="'+seedId+'"]');
  await row.locator('summary').click();
  await row.locator('[data-action="open-project-settings"]').click();
  await expect(page.locator('#projectSettingsModal')).toBeVisible();
  await page.locator('#projectDataGroup > summary').click();
  const bundle={
    format:'alandi-project-bundle',
    version:1,
    portableImport:true,
    project:{id:'portable-source-id',kind:'general',name:'Portable source project',description:'',instructions:'',memoryScope:'project-only',memory:[]},
    chats:[]
  };
  await page.locator('#importProjectFile').setInputFiles({
    name:'portable-project.json',
    mimeType:'application/json',
    buffer:Buffer.from(JSON.stringify(bundle))
  });
  await expect(page.locator('#toast')).toContainText('Импортировано чатов в проект');
  const imported=await page.evaluate(()=>JSON.parse(localStorage.getItem('ai_projects_v1')||'[]').find(project=>project.name==='Portable source project'));
  expect(imported).toBeTruthy();
  expect(imported.id).not.toBe('portable-source-id');
  expect(imported.id).not.toBe(seedId);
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
  expect(titleStyle.textOverflow).toBe('ellipsis');
  expect(await page.locator('#agentWorkMenu').evaluate(el => el.closest('.app-header'))).toBeNull();
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.locator('#attachTextButton').click()
  ]);
  expect(await chooser.element().evaluate(element => element.id)).toBe('textAttachmentInput');
  expect(chooser.isMultiple()).toBe(true);
  await expect(page.locator('#attachmentMenu')).toHaveCount(0);
  await expect(page.locator('#attachTextButton')).toHaveAttribute('aria-expanded', 'false');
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
        ? [...headerPreferences.querySelectorAll('select, button')].map(element => {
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
      const menuPanel = document.querySelector('.chat-row-menu-panel');
      const menuDiagnostics = menuPanel ? {
        inlineLeft: menuPanel.style.left, inlineTop: menuPanel.style.top,
        offsetParent: menuPanel.offsetParent?.id || menuPanel.offsetParent?.className || null,
        ancestors: (() => { const values = []; for (let node = menuPanel.parentElement; node && values.length < 8; node = node.parentElement) { const style = getComputedStyle(node), rect = node.getBoundingClientRect(); values.push({ id: node.id || null, className: typeof node.className === 'string' ? node.className.slice(0, 70) : null, left: Math.round(rect.left * 100) / 100, transform: style.transform, translate: style.translate, willChange: style.willChange, contain: style.contain }); } return values; })()
      } : null;
      return { viewport, document: document.documentElement.scrollWidth, headerPreferencesRight, headerPreferencesHeight: headerPreferences?.getBoundingClientRect().height ?? null, headerPreferenceStackDirection: getComputedStyle(document.querySelector('.header-preference-stack')).flexDirection, headerPreferenceControls, offenders, menuDiagnostics };
    });
    expect(
      dimensions.document,
      'horizontal overflow at ' + width + 'x' + height + 'px; offending elements: ' + JSON.stringify(dimensions.offenders) + '; menu: ' + JSON.stringify(dimensions.menuDiagnostics)
    ).toBeLessThanOrEqual(dimensions.viewport);
    expect(dimensions.headerPreferencesRight, 'header preferences must exist at ' + width + 'px').not.toBeNull();
    expect(
      dimensions.headerPreferencesRight,
      'header preferences exceed viewport at ' + width + 'x' + height + 'px'
    ).toBeLessThanOrEqual(dimensions.viewport);
    expect(dimensions.headerPreferencesHeight, 'stacked header preferences should remain compact at ' + width + 'px').toBeGreaterThanOrEqual(60);
    expect(dimensions.headerPreferencesHeight, 'stacked header preferences should not dominate the header at ' + width + 'px').toBeLessThanOrEqual(72);
    expect(dimensions.headerPreferenceStackDirection, 'language and theme should be stacked vertically at ' + width + 'px').toBe('column');
    expect(dimensions.headerPreferenceControls).toHaveLength(3);
    for (const control of dimensions.headerPreferenceControls) {
      expect(control.height, 'header control should be visually compact: ' + JSON.stringify(control)).toBeLessThanOrEqual(36);
      expect(control.height, 'header control must remain comfortably tappable').toBeGreaterThanOrEqual(30);
      expect(control.accessibleName, 'header control has no accessible name: ' + JSON.stringify(control)).toBeTruthy();
    }
    const compactPreferences=dimensions.headerPreferenceControls.filter(control=>['uiLanguage','homeThemeToggle'].includes(control.id));
    expect(compactPreferences).toHaveLength(2);
    for(const control of compactPreferences){
      expect(control.width, 'language and theme controls should be half-width: ' + JSON.stringify(control)).toBeGreaterThanOrEqual(22);
      expect(control.width, 'language and theme controls should stay compact: ' + JSON.stringify(control)).toBeLessThanOrEqual(26);
    }
    const settingsControl=dimensions.headerPreferenceControls.find(control=>control.accessibleName==='Настройки'||control.accessibleName==='Settings');
    expect(settingsControl?.width,'settings control should remain distinct from compact language/theme controls').toBeGreaterThanOrEqual(28);
  }
});


test('project title leads into a fixed clock while the chat title crosses beneath its face', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const baseline = await page.evaluate(() => {
      const rect = selector => {
        const box = document.querySelector(selector).getBoundingClientRect();
        return { left: box.left, right: box.right, top: box.top, width: box.width, height: box.height };
      };
      return { clock: rect('#aLandiClock'), preferences: rect('.header-preferences') };
    });
    await page.evaluate(() => {
      document.querySelector('#activeProjectTitle').textContent =
        'Project name with enough words to verify the compact first-line title boundary';
      document.querySelector('#activeChatTitle').textContent =
        'Conversation title continues under the clock face and remains readable across the clock hands and digital time';
    });
    const layout = await page.evaluate(() => {
      const rect = selector => {
        const box = document.querySelector(selector).getBoundingClientRect();
        return { left: box.left, right: box.right, top: box.top, width: box.width, height: box.height };
      };
      const project = document.querySelector('#activeProjectTitle');
      const chat = document.querySelector('#activeChatTitle');
      const digital = document.querySelector('#clockDigital');
      const hand = document.querySelector('#clockMinute');
      return {
        header: rect('.app-header'), project: rect('#activeProjectTitle'), chat: rect('#activeChatTitle'),
        clock: rect('#aLandiClock'), face: rect('.clock-face'), preferences: rect('.header-preferences'),
        projectStyle: getComputedStyle(project), chatStyle: getComputedStyle(chat),
        digitalZ: Number(getComputedStyle(digital).zIndex), handZ: Number(getComputedStyle(hand).zIndex),
        chatZ: Number(getComputedStyle(chat).zIndex), faceBackground: getComputedStyle(document.querySelector('.clock-face')).backgroundColor,
        brandDisplay: getComputedStyle(document.querySelector('#brandWordmark')).display,
        document: document.documentElement.scrollWidth, viewport: document.documentElement.clientWidth
      };
    });
    expect(Math.abs(layout.clock.left - baseline.clock.left), 'clock moved after title growth at ' + width + 'px').toBeLessThanOrEqual(1);
    expect(Math.abs(layout.clock.width - baseline.clock.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(layout.preferences.left - baseline.preferences.left)).toBeLessThanOrEqual(1);
    expect(layout.chat.left, 'chat title should be a visibly indented subline').toBeGreaterThan(layout.project.left+3);
    expect(layout.chat.left).toBeLessThanOrEqual(layout.project.left+12);
    expect(layout.project.right, 'project title must stop before the clock').toBeLessThanOrEqual(layout.clock.left + 1);
    expect(layout.chat.right, 'chat title must continue across the clock but stop before controls').toBeGreaterThan(layout.clock.left + 1);
    expect(layout.chat.right).toBeLessThanOrEqual(layout.preferences.left + 1);
    expect(layout.chatStyle.mixBlendMode).toBe('difference');
    expect(layout.chatStyle.whiteSpace).toBe('nowrap');
    expect(layout.chatStyle.overflowX).toBe('auto');
    expect(layout.projectStyle.textOverflow).toBe('ellipsis');
    expect(layout.projectStyle.textTransform).toBe('uppercase');
    expect(layout.digitalZ).toBeGreaterThan(layout.chatZ);
    expect(layout.handZ).toBeGreaterThan(layout.chatZ);
    expect(layout.faceBackground).toBe('rgba(0, 0, 0, 0)');
    expect(layout.brandDisplay).toBe('none');
    if (width === 320) {
      const chatTitle = page.locator('#activeChatTitle');
      await chatTitle.focus();
      await page.keyboard.press('ArrowRight');
      expect(await chatTitle.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
    }
    expect(layout.document, 'header overflow at ' + width + 'px').toBeLessThanOrEqual(layout.viewport);
  }
});

test('sidebar uses compact section geometry and gives expanded chats the remaining space', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('#appSidebarToggle').click();
  const projectToggle = page.locator('#projectNavToggle');
  const chatToggle = page.locator('#chatNavToggle');
  await expect(projectToggle).toHaveAttribute('aria-expanded', 'false');
  await expect(chatToggle).toHaveAttribute('aria-expanded', 'true');
  const metrics = await page.evaluate(() => {
    const box = selector => {
      const el = document.querySelector(selector);
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      return { width:r.width,height:r.height,flexGrow:style.flexGrow,overflowY:style.overflowY };
    };
    return {
      project:box('#projectPanel'),chats:box('#chatSection'),chatList:box('#chatList'),
      projectToggle:box('#projectNavToggle'),chatToggle:box('#chatNavToggle'),
      projectCreate:box('#projectPanel [data-action="open-project-create"]'),chatCreate:box('#chatSection [data-action="new-chat"]')
    };
  });
  expect(metrics.projectToggle.height).toBeLessThanOrEqual(34);
  expect(metrics.chatToggle.height).toBeLessThanOrEqual(34);
  expect(metrics.projectCreate.width).toBeLessThanOrEqual(34);
  expect(metrics.chatCreate.width).toBeLessThanOrEqual(34);
  expect(metrics.chats.flexGrow).toBe('1');
  expect(metrics.chatList.overflowY).toBe('auto');
  await projectToggle.click();
  await expect(projectToggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#projectNavigationList')).not.toHaveClass(/hidden/);
  expect((await page.locator('#projectNavigationList').evaluate(el=>getComputedStyle(el).overflowY))).toBe('auto');
  const expanded = await page.evaluate(() => ({
    projectGrow:getComputedStyle(document.querySelector('#projectPanel')).flexGrow,
    chatGrow:getComputedStyle(document.querySelector('#chatSection')).flexGrow,
    projectHeading:getComputedStyle(document.querySelector('#projectNavToggle')).fontSize,
    chatHeading:getComputedStyle(document.querySelector('#chatNavToggle')).fontSize,
    chatRow:(()=>{
      let button=document.querySelector('#chatList .chat-row [data-action="switch-chat"]');
      if(!button){
        const row=document.createElement('div');row.className='chat-row';
        button=document.createElement('button');button.type='button';button.dataset.action='switch-chat';
        row.append(button);document.querySelector('#chatList').append(row);
      }
      return getComputedStyle(button).fontSize;
    })()
  }));
  expect(expanded.projectGrow).toBe('0');
  expect(expanded.chatGrow).toBe('1');
  expect(parseFloat(expanded.projectHeading)).toBeGreaterThan(parseFloat(expanded.chatRow));
  expect(parseFloat(expanded.chatHeading)).toBeGreaterThan(parseFloat(expanded.chatRow));
  await page.setViewportSize({width:390,height:844});
  expect(await projectToggle.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  expect(await chatToggle.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
});
test('compact explanatory disclosures stay collapsed and follow the selected UI language', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const first = page.locator('.compact-explainer summary').first();
  await expect(first).toHaveText('Личная память локальна и блокирует внешние маршруты');
  await expect(page.locator('.compact-explainer')).toHaveCount(17);
  for (const disclosure of await page.locator('.compact-explainer').all()) {
    await expect(disclosure).not.toHaveAttribute('open', '');
  }
  await page.locator('#uiLanguage').selectOption('en');
  await expect(first).toHaveText('Personal memory is local and blocks external routes');
  await page.locator('#uiLanguage').selectOption('ru');
  await expect(first).toHaveText('Личная память локальна и блокирует внешние маршруты');
});
test('voice popover scrim blocks background gestures and dismisses accessibly', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const trigger = page.locator('#voiceUnavailableButton');
  const menu = page.locator('#voiceMenu');
  const scrim = page.locator('#composerPopoverScrim');
  await trigger.click();
  await expect(menu).toBeVisible();
  await expect(scrim).toBeVisible();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  expect(await scrim.evaluate(el => getComputedStyle(el).touchAction)).toBe('none');
  await expect(menu.locator('button').first()).toBeFocused();
  await scrim.click({ position: { x: 20, y: 20 } });
  await expect(menu).toBeHidden();
  await expect(scrim).toBeHidden();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(scrim).toBeHidden();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();
});

test('settings prioritize layout and system prompt while advanced groups stay collapsed', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-action="toggle-settings"]').click();
  const primary = page.locator('#additionalSettings');
  await expect(primary).toHaveAttribute('open', '');
  await expect(page.locator('#layoutFeaturesGroup')).toBeVisible();
  await expect(page.locator('#composerPosition')).toBeVisible();
  await expect(page.locator('#systemPromptInput')).toBeVisible();
  for (const selector of [
    '#offlineCoreSettings',
    '#settingsPrivacyGroup',
    '#settingsTransferGroup',
    '#aserviSettingsGroup',
    '#legacyProviderSettings',
    '#settingsAppearanceGroup'
  ]) {
    await expect(page.locator(selector)).not.toHaveAttribute('open', '');
  }
  const order = await page.evaluate(() => {
    const root = document.querySelector('#settingsModal .settings-surface');
    const ids = ['additionalSettings','aserviSettingsGroup','legacyProviderSettings','settingsAppearanceGroup'];
    return ids.map(id => [...root.children].findIndex(el => el.id === id));
  });
  expect(order.every(index => index >= 0)).toBeTruthy();
  expect(order).toEqual([...order].sort((a,b)=>a-b));
});

test('composer viewport resize preserves the reader position away from the bottom', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const chat = page.locator('#chatBox');
  await chat.evaluate(el => {
    el.replaceChildren();
    for (let i = 0; i < 30; i++) {
      const row = document.createElement('div');
      row.textContent = 'Scroll anchor fixture ' + i;
      row.style.height = '72px';
      row.style.minHeight = '72px';
      el.appendChild(row);
    }
    el.scrollTop = 240;
  });
  await expect.poll(() => chat.evaluate(el => el.scrollTop)).toBe(240);
  await page.evaluate(() => window.dispatchEvent(new Event('resize')));
  await expect.poll(() => chat.evaluate(el => el.scrollTop)).toBe(240);
});

test('generic hover controls do not run decorative glow animations', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  for (const selector of ['#functionsMenu > summary', '#inputArea .composer-tool', '.app-header .header-icon']) {
    const control = page.locator(selector).first();
    await expect(control).toBeVisible();
    await control.hover();
    const names = await control.evaluate(el => ({
      animation: getComputedStyle(el).animationName,
      after: getComputedStyle(el, '::after').animationName
    }));
    expect(names.animation).not.toMatch(/alandi-edge-breathe|alandi-neon-breathe|tiffany-orbit-spin/);
    expect(names.after).not.toMatch(/tiffany-orbit-spin/);
  }
});

test('navigation, chat and settings controls share a compact visual scale', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('#appSidebarToggle').click();
  const sidebarClose = page.locator('#sidebar [data-action="close-sidebar"]');
  await expect(sidebarClose).toBeVisible();
  const sidebarBox = await sidebarClose.boundingBox();
  expect(sidebarBox.width).toBeLessThanOrEqual(34);
  expect(sidebarBox.height).toBeLessThanOrEqual(34);
  expect(await sidebarClose.evaluate(el => getComputedStyle(el, '::before').width)).not.toBe('auto');
  await sidebarClose.click();
  await page.locator('[data-action="toggle-settings"]').click();
  const settingsActions = page.locator('#settingsModal .settings-header-actions button');
  await expect(settingsActions).toHaveCount(2);
  const saveBox = await settingsActions.first().boundingBox();
  const closeBox = await settingsActions.last().boundingBox();
  expect(saveBox.width).toBeLessThanOrEqual(76);
  expect(saveBox.height).toBeLessThanOrEqual(34);
  expect(closeBox.width).toBeLessThanOrEqual(34);
  expect(closeBox.height).toBeLessThanOrEqual(34);
  const field = page.locator('#settingsModal input:not([type=checkbox]):visible').first();
  if (await field.count()) {
    expect((await field.boundingBox()).height).toBeLessThanOrEqual(36);
  }
  await page.locator('[data-action="close-settings"]').click();
  const composerBoxes=await page.locator('#inputArea .composer-tool:visible,#sendBtn:visible').evaluateAll(elements=>elements.map(el=>{const r=el.getBoundingClientRect();return {id:el.id,width:r.width,height:r.height};}));
  expect(composerBoxes.length).toBeGreaterThanOrEqual(4);
  for(const box of composerBoxes){expect(box.width,box.id+' should match the composer control size').toBe(44);expect(box.height,box.id+' should match the composer control size').toBe(44);}
  const language=await page.locator('#uiLanguage').boundingBox(),theme=await page.locator('#homeThemeToggle').boundingBox();
  expect(language.width).toBeLessThanOrEqual(24);expect(theme.width).toBeLessThanOrEqual(24);
  const languageHit=await page.locator('.app-header .header-language').evaluate(el=>parseFloat(getComputedStyle(el,'::before').width));
  const themeHit=await page.locator('#homeThemeToggle').evaluate(el=>parseFloat(getComputedStyle(el,'::before').width));
  expect(languageHit).toBeGreaterThanOrEqual(34);expect(themeHit).toBeGreaterThanOrEqual(34);
  const disclosures = page.locator('.compact-explainer');
  await expect(disclosures).toHaveCount(17);
  for (const disclosure of await disclosures.all()) {
    await expect(disclosure).not.toHaveAttribute('open', '');
    await expect(disclosure.locator('summary')).toBeVisible();
    await expect(disclosure.locator('p')).toBeHidden();
  }
});



test('all secondary menu choices share the compact visual scale while retaining coarse-pointer hit areas', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    const fixtures = [
      ['attachment', '#attachmentMenu', 'composer-popover-option'],
      ['context', '#requestContextMenu', 'request-project-choice'],
      ['voice', '#voiceMenu', 'voice-menu-option'],
      ['toolbar', '#searchModeMenu', 'toolbar-menu-option']
    ];
    for (const [id, selector, className] of fixtures) {
      const host = document.querySelector(selector);
      if (!host) throw new Error('Missing menu host: ' + selector);
      const disclosure = host.closest('details');
      if (disclosure) disclosure.open = true;
      host.hidden = false;
      host.classList.remove('hidden');
      host.style.setProperty('display', 'block', 'important');
      host.style.setProperty('position', 'fixed', 'important');
      host.style.setProperty('left', '0', 'important');
      host.style.setProperty('top', '0', 'important');
      host.style.setProperty('width', '260px', 'important');
      host.style.setProperty('visibility', 'hidden', 'important');
      host.style.setProperty('pointer-events', 'none', 'important');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = className;
      button.dataset.compactFixture = id;
      button.textContent = id;
      button.style.width = '220px';
      host.append(button);
    }
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const id of ['attachment', 'context', 'voice', 'toolbar']) {
    const button = page.locator('[data-compact-fixture="' + id + '"]');
    const geometry = await button.evaluate(el => {
      const style = getComputedStyle(el), rect = el.getBoundingClientRect();
      const hit = getComputedStyle(el, '::before');
      return {
        height: rect.height,
        fontSize: style.fontSize,
        hitWidth: Number.parseFloat(hit.width),
        hitHeight: Number.parseFloat(hit.height),
        hitPosition: hit.position,
        hitInset: hit.inset
      };
    });
    expect(geometry.height, id + ' menu option should be visually compact').toBeGreaterThan(0);
    expect(geometry.height, id + ' menu option should be visually compact').toBeLessThanOrEqual(36);
    expect(parseFloat(geometry.fontSize), id + ' menu text should use compact type').toBeLessThanOrEqual(11);
    expect(geometry.hitPosition, id + ' hit region should be positioned independently').toBe('absolute');
    expect(geometry.hitWidth, id + ' hit region should span the option').toBeGreaterThanOrEqual(220);
    expect(geometry.hitHeight, id + ' hit region should preserve a 44px target').toBeGreaterThanOrEqual(44);
    expect(geometry.hitInset, id + ' hit region should extend beyond the visual control').toMatch(/-7px/);
  }
});


test('toolbar aligns Web beside Fast/Thorough and keeps the model picker on the next row',async({page})=>{
  await page.goto(APP_PATH,{waitUntil:'domcontentloaded'});
  for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
    await page.setViewportSize(viewport);
    const layout=await page.evaluate(()=>{
      const rect=id=>{const r=document.querySelector(id).getBoundingClientRect();return{x:r.x,y:r.y,right:r.right,width:r.width,height:r.height};};
      return {fast:rect('#modeFast'),deep:rect('#modeDeep'),web:rect('#searchModeSummary'),model:rect('#quickModelSelect'),functions:rect('#functionsMenuSummary')};
    });
    expect(layout.web.x).toBeGreaterThan(layout.deep.right-1);
    expect(Math.abs(layout.web.y-layout.fast.y)).toBeLessThanOrEqual(3);
    expect(layout.model.y).toBeGreaterThan(layout.web.y);
    expect(Math.abs(layout.functions.y-layout.fast.y)).toBeLessThanOrEqual(3);
    expect(layout.web.right).toBeLessThanOrEqual(viewport.width);
  }
});

test('project title disclosure expands on activation and closes on outside interaction',async({page})=>{
  await page.goto(APP_PATH,{waitUntil:'domcontentloaded'});
  const title=page.locator('#activeProjectTitle');
  await title.evaluate(el=>{el.textContent='A deliberately long project title used to verify the expandable header label';});
  await expect(title).toHaveAttribute('role','button');
  await expect(title).toHaveAttribute('aria-expanded','false');
  await title.click();
  await expect(title).toHaveAttribute('aria-expanded','true');
  await expect(title).toHaveClass(/is-expanded/);
  await page.locator('#activeChatTitle').click();
  await expect(title).toHaveAttribute('aria-expanded','false');
  await expect(title).not.toHaveClass(/is-expanded/);
});

test('expanded Workspace stays in its own scroll area and never overlays chat navigation',async({page})=>{
  await page.goto(APP_PATH,{waitUntil:'domcontentloaded'});
  await page.locator('#workspaceNavToggle').click();
  const metrics=await page.locator('#workspaceNavigationContent').evaluate(el=>({
    position:getComputedStyle(el).position,
    overflowY:getComputedStyle(el).overflowY,
    maxHeight:getComputedStyle(el).maxHeight,
    chatOrder:Array.from(el.parentElement.parentElement.children).indexOf(document.querySelector('#chatSection')),
    workspaceOrder:Array.from(el.parentElement.parentElement.children).indexOf(document.querySelector('#workspaceSection'))
  }));
  expect(metrics.position).not.toBe('fixed');
  expect(metrics.overflowY).toBe('auto');
  expect(metrics.maxHeight).not.toBe('none');
  expect(metrics.chatOrder).toBeLessThan(metrics.workspaceOrder);
});


test('global memory is accessed from aLandi settings, not the general sidebar',async({page})=>{
  await page.goto(APP_PATH,{waitUntil:'domcontentloaded'});
  await expect(page.locator('#sidebar #memoryPanel')).toHaveCount(0);
  await expect(page.locator('#settingsModal #memoryPanel')).toHaveCount(1);
  await page.locator('#sidebar [data-action="toggle-settings"]').click();
  await expect(page.locator('#settingsModal')).toBeVisible();
  const memory=page.locator('#settingsModal #memoryPanel');
  await expect(memory.locator('#memoryToolsDetails')).toBeAttached();
  await memory.locator('#memoryToolsDetails > summary').click();
  await expect(memory.locator('#globalMemoryDetails')).toBeVisible();
  await expect(memory.locator('#personalMemoryDetails')).toBeVisible();
});


test('Markdown runtime loads on demand when assistant content is present', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.clear();
    sessionStorage.clear();
    const stamp = new Date().toISOString();
    const id = 'markdown-lazy-e2e-chat';
    localStorage.setItem('ai_chats_v87', JSON.stringify([{
      id, title: 'Markdown lazy test', createdAt: stamp, updatedAt: stamp,
      messages: [{ role: 'assistant', content: '**Lazy Markdown**', createdAt: stamp, updatedAt: stamp }]
    }]));
    localStorage.setItem('ai_current_chat_v87', id);
  });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => Boolean(window.marked?.parse && window.DOMPurify?.sanitize))).toBe(true);
  await expect(page.locator('#chatBox strong')).toHaveText('Lazy Markdown');
});

test('chat changes from another browser tab merge without dropping the local draft', async ({ page, context }) => {
  await page.addInitScript(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem('ai_ui_language_v1', 'ru');
    const now = new Date().toISOString();
    localStorage.setItem('ai_chats_v87', JSON.stringify([{
      id: 'cross-tab-local-chat',
      title: 'Local tab chat',
      messages: [],
      createdAt: now,
      updatedAt: now,
      draft: '',
      projectId: null,
      projectMemoryEnabled: false,
      executionMode: 'direct',
      privateMemoryUsed: false
    }]));
    localStorage.setItem('ai_current_chat_v87', 'cross-tab-local-chat');
  });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('#userInput').fill('Черновик первой вкладки');

  const secondTab = await context.newPage();
  await secondTab.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await secondTab.evaluate(() => {
    const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
    const now = new Date(Date.now() + 1000).toISOString();
    chats.push({
      id: 'cross-tab-remote-chat',
      title: 'Remote tab chat',
      messages: [],
      createdAt: now,
      updatedAt: now,
      draft: '',
      projectId: null,
      projectMemoryEnabled: false,
      executionMode: 'direct',
      privateMemoryUsed: false
    });
    localStorage.setItem('ai_chats_v87', JSON.stringify(chats));
  });

  await expect(page.locator('#chatList')).toContainText('Remote tab chat');
  await expect(page.locator('#userInput')).toHaveValue('Черновик первой вкладки');
  const merged = await page.evaluate(() => JSON.parse(localStorage.getItem('ai_chats_v87') || '[]').map(chat => chat.id));
  expect(merged).toContain('cross-tab-local-chat');
  expect(merged).toContain('cross-tab-remote-chat');
  await secondTab.close();
});

test('project updates from another browser tab reconcile into the navigation', async ({ page, context }) => {
  await page.addInitScript(() => {
    localStorage.clear();
    sessionStorage.clear();
    const now = new Date().toISOString();
    localStorage.setItem('ai_projects_v1', JSON.stringify([{
      id: 'cross-tab-project',
      kind: 'general',
      name: 'Shared project',
      description: '',
      instructions: '',
      memoryScope: 'project-only',
      memory: [],
      createdAt: now,
      updatedAt: now
    }]));
  });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const secondTab = await context.newPage();
  await secondTab.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await secondTab.evaluate(() => {
    const projects = JSON.parse(localStorage.getItem('ai_projects_v1') || '[]');
    const now = new Date(Date.now() + 1000).toISOString();
    projects[0].name = 'Updated from other tab';
    projects[0].updatedAt = now;
    projects.push({
      id: 'cross-tab-new-project',
      kind: 'general',
      name: 'Remote new project',
      description: '',
      instructions: '',
      memoryScope: 'project-only',
      memory: [],
      createdAt: now,
      updatedAt: now
    });
    localStorage.setItem('ai_projects_v1', JSON.stringify(projects));
  });
  await expect(page.locator('#projectNavigationList')).toContainText('Updated from other tab');
  await expect(page.locator('#projectNavigationList')).toContainText('Remote new project');
  await expect.poll(async () => secondTab.evaluate(() =>
    JSON.parse(localStorage.getItem('ai_projects_v1') || '[]').map(project => project.id)
  )).toContain('cross-tab-new-project');
  await secondTab.close();
});

for (const locale of ['ru', 'en']) {
  test(`Direct Chat error copy and live announcements stay localized (${locale})`, async ({ page }) => {
    await page.addInitScript(language => {
      localStorage.clear();
      localStorage.setItem('ai_ui_language_v1', language);
      localStorage.setItem('ai_alandi_cloud_base_url', 'http://127.0.0.1:4173/v1');
      localStorage.setItem('ai_api_key_alandi', 'e2e-gateway-placeholder-key');
      localStorage.setItem('ai_base_url', 'http://127.0.0.1:4173/v1');
      localStorage.setItem('ai_api_key', 'e2e-gateway-placeholder-key');
      localStorage.setItem('ai_api_provider', 'alandi');
      localStorage.setItem('ai_model_name', 'huihui_ai/qwen3.5-abliterated:4B');
      localStorage.setItem('ai_web_search_preset_v1', 'offline');
      localStorage.setItem('ai_web_search', 'false');
    }, locale);
    await page.route('http://127.0.0.1:4173/v1/chat/completions', route =>
      route.fulfill({ status: 503, json: { detail: 'upstream temporarily unavailable' } })
    );
    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#userInput').fill('Keep this request in the conversation history.');
    await page.locator('#sendBtn').click();

    const errorCopy = locale === 'en'
      ? 'Request failed (HTTP 503). Check provider settings and connection. Your original text was preserved.'
      : 'Запрос не выполнен (HTTP 503). Проверьте настройки провайдера и подключение. Исходный текст сохранён.';
    const announcement = locale === 'en'
      ? 'Response failed. See the error message.'
      : 'Ответ не получен. Проверьте сообщение об ошибке.';
    await expect(page.locator('#chatBox')).toContainText(errorCopy);
    await expect(page.locator('#chatBox')).toContainText('Keep this request in the conversation history.');
    await expect(page.locator('#chatAnnouncement')).toHaveAttribute('role', 'status');
    await expect(page.locator('#chatAnnouncement')).toHaveAttribute('aria-live', 'polite');
    await expect(page.locator('#chatAnnouncement')).toContainText(announcement);
  });
}
