import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';

async function chooseSearchMode(page, mode) {
  await page.locator('#searchModeSummary').click();
  await page.locator(`[data-action="select-search-mode"][data-search-mode="${mode}"]`).click();
}


async function prepareHuggingFaceAnthropicFallback(page, language) {
  const hfRequests=[],anthropicRequests=[],catalogRequests=[];
  await page.addInitScript(() => {
    localStorage.setItem('ai_api_provider','huggingface');
    localStorage.setItem('ai_cross_provider_fallback','true');
    sessionStorage.setItem('ai_api_key_huggingface','e2e-hf-primary-secret');
    sessionStorage.setItem('ai_api_key_anthropic','e2e-anthropic-alternate-secret');
  });
  await page.route('https://router.huggingface.co/**',async route=>{
    const request=route.request(),origin=request.headers().origin||'https://dorpnay.github.io';
    const cors={'access-control-allow-origin':origin,'access-control-allow-methods':'GET, POST, OPTIONS','access-control-allow-headers':'authorization,content-type','access-control-max-age':'600'};
    if(request.method()==='OPTIONS')return route.fulfill({status:204,headers:cors,body:''});
    if(request.method()==='GET'&&request.url().includes('/models')){catalogRequests.push({provider:'huggingface',authorization:request.headers().authorization||''});return route.fulfill({status:200,headers:cors,contentType:'application/json',body:JSON.stringify({data:[{id:'hf-e2e-model',object:'model'}]})});}
    if(request.method()==='POST'&&request.url().includes('/chat/completions')){
      const payload=request.postDataJSON?.()||{},isOwnerTurn=payload.messages?.some(message=>message.role==='user'&&JSON.stringify(message.content??'').includes('OWNER_FALLBACK_SENTINEL'));
      if(isOwnerTurn){hfRequests.push({url:request.url(),payload,authorization:request.headers().authorization||''});return route.fulfill({status:503,headers:cors,contentType:'application/json',body:JSON.stringify({error:{message:'Primary Hugging Face model route temporarily unavailable.'}})});}
      return route.fulfill({status:200,headers:cors,contentType:'application/json',body:JSON.stringify({model:'hf-e2e-model',choices:[{message:{role:'assistant',content:'OK'},finish_reason:'stop'}]})});
    }
    return route.fulfill({status:404,headers:cors,contentType:'application/json',body:'{}'});
  });
  await page.route('https://api.anthropic.com/**',async route=>{
    const request=route.request(),origin=request.headers().origin||'https://dorpnay.github.io';
    const cors={'access-control-allow-origin':origin,'access-control-allow-methods':'GET, POST, OPTIONS','access-control-allow-headers':'authorization,content-type,anthropic-version,anthropic-dangerous-direct-browser-access,x-api-key','access-control-max-age':'600'};
    if(request.method()==='OPTIONS')return route.fulfill({status:204,headers:cors,body:''});
    if(request.method()==='GET'&&request.url().includes('/v1/models')){catalogRequests.push({provider:'anthropic',authorization:request.headers().authorization||'',browserAccess:request.headers()['anthropic-dangerous-direct-browser-access']||''});return route.fulfill({status:200,headers:cors,contentType:'application/json',body:JSON.stringify({data:[{id:'claude-e2e-model',type:'model',display_name:'Claude E2E'}],has_more:false})});}
    if(request.method()==='POST'&&request.url().includes('/v1/messages')){
      const payload=request.postDataJSON?.()||{};anthropicRequests.push({url:request.url(),payload,apiKey:request.headers()['x-api-key']||'',browserAccess:request.headers()['anthropic-dangerous-direct-browser-access']||''});
      const events=[
        ['message_start',{type:'message_start',message:{id:'msg-e2e',type:'message',role:'assistant',model:'claude-e2e-model',content:[],usage:{input_tokens:4,output_tokens:0}}}],
        ['content_block_start',{type:'content_block_start',index:0,content_block:{type:'text',text:''}}],
        ['content_block_delta',{type:'content_block_delta',index:0,delta:{type:'text_delta',text:'Approved fallback answer.'}}],
        ['content_block_stop',{type:'content_block_stop',index:0}],
        ['message_delta',{type:'message_delta',delta:{stop_reason:'end_turn',stop_sequence:null},usage:{output_tokens:5}}],
        ['message_stop',{type:'message_stop'}]
      ].map(([event,data])=>'event: '+event+'\ndata: '+JSON.stringify(data)+'\n\n').join('');
      return route.fulfill({status:200,headers:{...cors,'content-type':'text/event-stream','cache-control':'no-cache'},body:events});
    }
    return route.fulfill({status:404,headers:cors,contentType:'application/json',body:'{}'});
  });
  await page.goto(APP_PATH,{waitUntil:'domcontentloaded'});
  await page.locator('#uiLanguage').selectOption(language);
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await expect(page.locator('[data-provider-status="huggingface"]')).toContainText(language==='en'?'Catalog':'Каталог',{timeout:15000});
  await expect(page.locator('[data-provider-status="anthropic"]')).toContainText(language==='en'?'Catalog':'Каталог',{timeout:15000});
  await page.locator('#settingsModal [data-action="close-settings"]').click();
  await expect(page.locator('#providerPreset')).toHaveValue('huggingface');
  await chooseSearchMode(page,'offline');
  return {hfRequests,anthropicRequests,catalogRequests};
}
test('transient provider failure retries once on the same model before streaming', async ({ page }) => {
  const requests=[];
  await page.addInitScript(()=>{
    localStorage.setItem('ai_api_provider','huggingface');
    localStorage.setItem('ai_model_name','hf-retry-e2e-model');
    sessionStorage.setItem('ai_api_key_huggingface','e2e-hf-retry-secret');
  });
  await page.route('https://router.huggingface.co/**',async route=>{
    const request=route.request(),origin=request.headers().origin||'https://dorpnay.github.io';
    const cors={'access-control-allow-origin':origin,'access-control-allow-methods':'GET, POST, OPTIONS','access-control-allow-headers':'authorization,content-type','access-control-max-age':'600'};
    if(request.method()==='OPTIONS')return route.fulfill({status:204,headers:cors,body:''});
    if(request.method()==='GET'&&request.url().includes('/models'))return route.fulfill({status:200,headers:cors,contentType:'application/json',body:JSON.stringify({data:[{id:'hf-retry-e2e-model'}]})});
    if(request.method()==='POST'&&request.url().includes('/chat/completions')){
      const payload=request.postDataJSON();requests.push({model:payload.model,authorization:request.headers().authorization||''});
      if(requests.length===1)return route.fulfill({status:503,headers:cors,contentType:'application/json',body:JSON.stringify({error:{message:'Temporary upstream unavailable'}})});
      return route.fulfill({status:200,headers:cors,contentType:'application/json',body:JSON.stringify({model:payload.model,choices:[{message:{role:'assistant',content:'Retry succeeded on the same route.'},finish_reason:'stop'}]})});
    }
    return route.fulfill({status:404,headers:cors,contentType:'application/json',body:'{}'});
  });
  await page.goto(APP_PATH,{waitUntil:'domcontentloaded'});
  await page.locator('#userInput').fill('Test one bounded retry.');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#chatBox')).toContainText('Retry succeeded on the same route.',{timeout:15000});
  expect(requests).toHaveLength(2);
  expect(requests.map(item=>item.model)).toEqual(['hf-retry-e2e-model','hf-retry-e2e-model']);
  expect(requests.every(item=>item.authorization==='Bearer e2e-hf-retry-secret')).toBe(true);
});

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';

async function prepareAlandiProviderRoute(page, language) {
  const routeUrl = APP_PATH + (APP_PATH.includes('?') ? '&' : '?') + 'preserveStorage=1';
  await page.goto(routeUrl, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem('ai_api_provider', 'alandi');
    sessionStorage.setItem('ai_api_key_alandi', 'e2e-aservi-private-key');
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#uiLanguage').selectOption(language);
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await expect(page.locator('#settingsModal')).toBeVisible();
  await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
  await expect(page.locator('#providerManagementSwitch [data-provider-management="aservi"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#cloudBaseUrl')).toBeVisible();
}





test('aServi and external model-provider modes expose six providers plus custom and stay exclusive', async ({ page }) => {
  page.on('dialog',dialog=>dialog.accept());
  await page.goto(APP_PATH,{waitUntil:'domcontentloaded'});
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  const switcher=page.locator('#providerManagementSwitch'),aservi=page.locator('#aserviSettingsGroup'),hub=page.locator('#providerHubPanel');
  await expect(switcher).toHaveAttribute('data-active-mode','aservi');
  await expect(aservi).toBeVisible();await expect(hub).toBeHidden();
  const initialLeft=await switcher.evaluate(el=>getComputedStyle(el,'::before').left);
  await switcher.locator('[data-provider-management="models"]').click();
  await expect(switcher).toHaveAttribute('data-active-mode','models');
  await expect(aservi).toBeHidden();await expect(hub).toBeVisible();
  const nextLeft=await switcher.evaluate(el=>getComputedStyle(el,'::before').left);
  expect(nextLeft).not.toBe(initialLeft);
  const providerIds=await hub.locator('[data-provider-card]').evaluateAll(cards=>cards.map(card=>card.dataset.provider));
  expect(providerIds).toEqual(['managed_openrouter','managed_kilo','managed_groq','managed_gemini','huggingface','anthropic','custom']);
  await expect(hub.locator('[data-provider-card]')).toHaveCount(7);
  const mainSize=await page.locator('#aserviSettingsGroup > summary').evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
  const nestedSize=await page.locator('#legacyProviderSettings > summary').evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
  expect(mainSize).toBeGreaterThan(nestedSize);
  const anthropic=hub.locator('[data-provider-card][data-provider="anthropic"]');
  await anthropic.click();
  await expect(page.locator('#providerPreset')).toHaveValue('anthropic');
  await expect(page.locator('#legacyProviderSettings')).toHaveAttribute('open','');
  await expect(page.locator('#anthropicBrowserNotice')).toBeVisible();
  await expect(anthropic).toHaveAttribute('aria-pressed','true');
  const activeOpacity=await anthropic.evaluate(el=>Number(getComputedStyle(el).opacity));
  const inactiveOpacity=await hub.locator('[data-provider-card][data-provider="managed_gemini"]').evaluate(el=>Number(getComputedStyle(el).opacity));
  expect(activeOpacity).toBeGreaterThan(inactiveOpacity);
  await switcher.locator('[data-provider-management="aservi"]').click();
  await expect(switcher).toHaveAttribute('data-active-mode','aservi');
  await expect(hub).toBeHidden();await expect(aservi).toHaveAttribute('open','');
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem('ai_api_provider'))).toBe('alandi');
});

test('Anthropic BYOK checks its model catalogue before storing the key and uses native streaming only for a real chat', async ({ page }) => {
  const catalogRequests=[],inferenceRequests=[];
  await page.route('https://api.anthropic.com/**',async route=>{
    const request=route.request(),origin=request.headers().origin||'https://dorpnay.github.io';
    const cors={'access-control-allow-origin':origin,'access-control-allow-methods':'GET, POST, OPTIONS','access-control-allow-headers':'authorization,content-type,anthropic-version,anthropic-dangerous-direct-browser-access,x-api-key','access-control-max-age':'600'};
    if(request.method()==='OPTIONS')return route.fulfill({status:204,headers:cors,body:''});
    if(request.method()==='GET'&&request.url().includes('/v1/models')){catalogRequests.push({authorization:request.headers().authorization||'',version:request.headers()['anthropic-version']||'',browserAccess:request.headers()['anthropic-dangerous-direct-browser-access']||''});return route.fulfill({status:200,headers:cors,contentType:'application/json',body:JSON.stringify({data:[{id:'claude-e2e-model',type:'model',display_name:'Claude E2E'}],has_more:false})});}
    if(request.method()==='POST'&&request.url().includes('/v1/messages')){inferenceRequests.push({payload:request.postDataJSON?.()||{},apiKey:request.headers()['x-api-key']||'',version:request.headers()['anthropic-version']||'',browserAccess:request.headers()['anthropic-dangerous-direct-browser-access']||''});
      const events=[['message_start',{type:'message_start',message:{id:'msg-native',role:'assistant',model:'claude-e2e-model',content:[],usage:{input_tokens:2,output_tokens:0}}}],['content_block_start',{type:'content_block_start',index:0,content_block:{type:'text',text:''}}],['content_block_delta',{type:'content_block_delta',index:0,delta:{type:'text_delta',text:'Anthropic adapter works.'}}],['content_block_stop',{type:'content_block_stop',index:0}],['message_delta',{type:'message_delta',delta:{stop_reason:'end_turn'},usage:{output_tokens:4}}],['message_stop',{type:'message_stop'}]].map(([event,data])=>'event: '+event+'\ndata: '+JSON.stringify(data)+'\n\n').join('');
      return route.fulfill({status:200,headers:{...cors,'content-type':'text/event-stream'},body:events});}
    return route.fulfill({status:404,headers:cors,contentType:'application/json',body:'{}'});
  });
  await page.goto(APP_PATH,{waitUntil:'domcontentloaded'});
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  page.on('dialog',dialog=>dialog.accept());
  await page.locator('#providerManagementSwitch [data-provider-management="models"]').click();
  await page.locator('#providerHubPanel [data-provider-card][data-provider="anthropic"]').click();
  await page.locator('#apiKey').fill('e2e-anthropic-secret');
  await expect(page.locator('[data-provider-status="anthropic"]')).toContainText('Каталог подтверждён',{timeout:15000});
  expect(catalogRequests.length).toBeGreaterThan(0);
  expect(catalogRequests.at(-1).authorization).toBe('Bearer e2e-anthropic-secret');
  expect(catalogRequests.at(-1).version).toBe('2023-06-01');
  expect(catalogRequests.at(-1).browserAccess).toBe('true');
  expect(await page.evaluate(()=>sessionStorage.getItem('ai_api_key_anthropic'))).toBe('e2e-anthropic-secret');
  expect(JSON.parse(await page.evaluate(()=>localStorage.getItem('ai_provider_connection_anthropic'))).method).toBe('model_catalog');
  await expect(page.locator('#quickModelSelect')).toHaveValue('claude-e2e-model');
  expect(inferenceRequests).toHaveLength(0);
  await page.locator('#settingsModal [data-action="close-settings"]').click();
  await chooseSearchMode(page,'offline');
  await page.locator('#userInput').fill('Test native Anthropic streaming.');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#chatBox')).toContainText('Anthropic adapter works.',{timeout:15000});
  expect(inferenceRequests).toHaveLength(1);
  expect(inferenceRequests[0].apiKey).toBe('e2e-anthropic-secret');
  expect(inferenceRequests[0].version).toBe('2023-06-01');
  expect(inferenceRequests[0].browserAccess).toBe('true');
  expect(inferenceRequests[0].payload.model).toBe('claude-e2e-model');
});

test('aServi route takes precedence over a stale provider selector', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await expect(page.locator('#settingsModal')).toBeVisible();
  await page.evaluate(() => {
    localStorage.setItem('ai_api_provider','alandi');
    const picker=document.querySelector('#providerPreset');
    if(picker)picker.value='gemini';
  });
  await page.locator('#settingsModal [data-action="close-settings"]').click();
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await expect(page.locator('#providerManagementSwitch')).toHaveAttribute('data-active-mode','aservi');
  await expect(page.locator('#providerManagementSwitch [data-provider-management="aservi"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#providerHubPanel')).toHaveAttribute('hidden','');
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem('ai_api_provider'))).toBe('alandi');
});

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (!location.search.includes('preserveStorage=1')) { localStorage.clear(); sessionStorage.clear(); } });
});

for (const language of ['ru', 'en']) {
  test('provider probe failure keeps credentials out of diagnostics (' + language + ')', async ({ page }) => {
    let releaseProbe, markProbeStarted;
    const probeStarted = new Promise(resolve => { markProbeStarted = resolve; });
    const probeGate = new Promise(resolve => { releaseProbe = resolve; });
    await page.route('https://api.example.test/v1/chat/completions', async route => {
      markProbeStarted();
      await probeGate;
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ error: { message: 'invalid credential e2e-provider-secret' } })
      });
    });
    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);
    await page.locator('.app-header [data-action="toggle-settings"]').click();
    page.on('dialog',dialog=>dialog.accept());
    await page.locator('#providerManagementSwitch [data-provider-management="models"]').click();
    await page.locator('#legacyProviderSettings > summary').click();
    await page.locator('#providerPreset').selectOption('custom');
    await page.locator('#baseUrl').fill('https://api.example.test/v1');
    await page.locator('#modelName').fill('e2e-provider-model');
    await page.locator('#apiKey').fill('e2e-provider-secret');
    await page.locator('[data-action="save-settings"]').click();

    const button = page.locator('[data-action="test-connection"]');
    await button.click();
    await probeStarted;
    try {
      await expect(button).toBeDisabled();
      await expect(button).toHaveAttribute('aria-busy', 'true');
    } finally {
      releaseProbe();
    }
    await expect(page.locator('#apiKeyStatus')).toContainText(
      language === 'en' ? 'Could not confirm the model (HTTP 401)' : 'Не удалось подтвердить модель (HTTP 401)'
    );
    await expect(page.locator('#apiKeyStatus')).not.toContainText('e2e-provider-secret');
    await expect(page.locator('#toast')).toContainText(
      language === 'en' ? 'Provider/model check failed.' : 'Проверка провайдера не пройдена.'
    );
    await expect(button).toBeEnabled();
    await expect(button).toHaveAttribute('aria-busy', 'false');
    await expect(button).toHaveText(language === 'en' ? 'Test connection and model' : 'Проверить соединение и модель');
  });
}

for (const language of ['ru', 'en']) {
  test('switching from aServi to an external provider requires explicit confirmation and rolls back on decline (' + language + ')', async ({ page }) => {
    await prepareAlandiProviderRoute(page, language);

    const dialogs = [];
    page.on('dialog', async dialog => {
      dialogs.push(dialog.message());
      await dialog.dismiss();
    });
    await page.locator('#providerManagementSwitch [data-provider-management="models"]').click();

    await expect(page.locator('#providerManagementSwitch [data-provider-management="aservi"]')).toHaveAttribute('aria-pressed','true');
    await expect.poll(() => page.evaluate(() => localStorage.getItem('ai_api_provider'))).toBe('alandi');
    await expect(page.locator('#cloudApiKey')).toHaveValue('e2e-aservi-private-key');
    expect(dialogs).toHaveLength(1);
    expect(dialogs[0]).toContain('OpenRouter');
    expect(dialogs[0]).toContain(language === 'en' ? 'Switching itself sends nothing' : 'Само переключение ничего не отправляет');
    expect(dialogs[0]).not.toContain('e2e-aservi-private-key');
  });

  test('settings profile import requires provider-route consent before any write (' + language + ')', async ({ page }) => {
    await prepareAlandiProviderRoute(page, language);

    const before = await page.evaluate(() => ({
      provider: localStorage.getItem('ai_api_provider'),
      model: localStorage.getItem('ai_model_name'),
      baseUrl: localStorage.getItem('ai_base_url'),
      systemPrompt: localStorage.getItem('ai_system_prompt')
    }));
    const dialogs = [];
    page.on('dialog', async dialog => {
      dialogs.push(dialog.message());
      await dialog.dismiss();
    });
    const profile = {
      format: 'ai-mobile-agent-settings',
      version: 1,
      settings: {
        provider: 'managed_gemini',
        model: 'gemini-3.8-flash',
        baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
        systemPrompt: '',
        mode: 'fast',
        search: true,
        multiAgent: false,
        offline: false
      }
    };
    await page.locator('#settingsProfileFile').setInputFiles({
      name: 'external-provider-profile.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(profile))
    });

    const after = await page.evaluate(() => ({
      provider: localStorage.getItem('ai_api_provider'),
      model: localStorage.getItem('ai_model_name'),
      baseUrl: localStorage.getItem('ai_base_url'),
      systemPrompt: localStorage.getItem('ai_system_prompt')
    }));
    expect(after).toEqual(before);
    expect(dialogs).toHaveLength(1);
    expect(dialogs[0]).toContain('Gemini');
    expect(dialogs[0]).toContain(language === 'en' ? 'Switching itself sends nothing' : 'Само переключение ничего не отправляет');
  });

  test('confirmed provider switch keeps credentials isolated (' + language + ')', async ({ page }) => {
    await prepareAlandiProviderRoute(page, language);

    const dialogs = [];
    page.on('dialog', async dialog => {
      dialogs.push(dialog.message());
      await dialog.accept();
    });
    await page.locator('#providerManagementSwitch [data-provider-management="models"]').click();
    await page.locator('#legacyProviderSettings > summary').click();

    await expect(page.locator('#providerPreset')).toHaveValue('managed_openrouter');
    await expect.poll(() => page.evaluate(() => localStorage.getItem('ai_api_provider'))).toBe('managed_openrouter');
    await expect(page.locator('#apiKey')).toHaveValue('');
    expect(await page.evaluate(() => sessionStorage.getItem('ai_api_key_alandi'))).toBe('e2e-aservi-private-key');
    expect(await page.evaluate(() => sessionStorage.getItem('ai_api_key_openrouter'))).toBeNull();
    expect(await page.evaluate(() => localStorage.getItem('ai_api_key_alandi'))).toBeNull();
    expect(await page.evaluate(() => localStorage.getItem('ai_api_key_openrouter'))).toBeNull();
    expect(dialogs).toHaveLength(1);
    expect(dialogs[0]).toContain('OpenRouter');
  });
}

test('aServi private gateway route works, stays local, and exposes cache status', async ({ page }) => {
  const chatPayloads = [];
  const cloudChatRequests = [];
  await page.route('https://alandi.example.test/healthz', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'ok' })
  }));
  await page.route('https://alandi.example.test/**', async route => {
    const request = route.request();
    const origin = request.headers().origin || 'https://dorpnay.github.io';
    if (request.url().endsWith('/healthz')) return route.fulfill({ status: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ status: 'ok' }) });
    const corsHeaders = {
      'access-control-allow-origin': origin,
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'authorization,content-type,cache-control,x-ai-cache-bypass',
      'access-control-expose-headers': 'X-AI-Cache',
      'access-control-max-age': '600'
    };
    if (request.method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: corsHeaders, body: '' });
    }
    if (request.url().includes('/v1/models')) {
      return route.fulfill({
        status: 200, headers: corsHeaders, contentType: 'application/json',
        body: JSON.stringify({ data: [{ id: 'qwen3.5:4b', context_length: 4096 }] })
      });
    }
    if (request.url().includes('/v1/chat/turns') && request.method() === 'POST') {
      const payload = request.postDataJSON();
      if (payload.request?.messages?.at(-1)?.content !== 'Reply with exactly OK.') chatPayloads.push(payload.request);
      return route.fulfill({
        status: 202, headers: corsHeaders, contentType: 'application/json',
        body: JSON.stringify({ turn_id: payload.turn_id, state: 'queued' })
      });
    }
    if (/\/v1\/chat\/turns\/[a-f0-9-]+\/stream(?:\?.*)?$/.test(request.url())) {
      const turnId = new URL(request.url()).pathname.split('/')[4];
      const frames = [
        'id: 1\ndata: ' + JSON.stringify({
          id: turnId, model: 'qwen3.5:4b',
          choices: [{ index: 0, delta: { content: 'aServi local gateway works.' }, finish_reason: null }]
        }) + '\n\n',
        'id: 2\ndata: ' + JSON.stringify({
          id: turnId, model: 'qwen3.5:4b',
          choices: [{ index: 0, delta: {}, finish_reason: 'stop' }]
        }) + '\n\n',
        'data: [DONE]\n\n'
      ].join('');
      return route.fulfill({
        status: 200,
        headers: { ...corsHeaders, 'content-type': 'text/event-stream', 'x-ai-cache': 'MISS', 'cache-control': 'no-store' },
        body: frames
      });
    }
    if (request.url().includes('/v1/chat/completions')) {
      const payload = request.postDataJSON();
      if (payload.messages?.at(-1)?.content !== 'Reply with exactly OK.') {
        return route.fulfill({ status: 409, headers: corsHeaders, contentType: 'application/json', body: '{}' });
      }
      return route.fulfill({
        status: 200,
        headers: { ...corsHeaders, 'x-ai-cache': 'MISS', 'cache-control': 'no-store' },
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'local-probe-test', object: 'chat.completion', model: 'qwen3.5:4b',
          choices: [{ index: 0, message: { role: 'assistant', content: 'OK' }, finish_reason: 'stop' }]
        })
      });
    }
    return route.fulfill({ status: 404, headers: corsHeaders, contentType: 'application/json', body: '{}' });
  });
  await page.route('https://generativelanguage.googleapis.com/**', async route => {
    if (/\/chat\/completions|\/responses|:generateContent|:streamGenerateContent/.test(route.request().url())) cloudChatRequests.push(route.request().url());
    return route.fulfill({
      status: 503, contentType: 'application/json',
      body: JSON.stringify({ error: { message: 'Cloud fallback must not be used in this test.' } })
    });
  });

  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await expect(page.locator('#aserviSettingsGroup')).toHaveAttribute('open', '');
  await expect(page.locator('#providerPreset option[value="alandi"]')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('ai_api_provider'))).toBe('alandi');
  await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
    await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
  await page.locator('#cloudModel').fill('qwen3.5:4b');
  await page.locator('#cloudApiKey').fill('e2e-alandi-placeholder-key-not-a-secret-0123456789');
  await page.locator('[data-action="connect-alandi-aservi"]').click();
  await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
  await page.locator('[data-action="close-settings"]').click();
  await chooseSearchMode(page, 'offline');
  // Enable fallback only after startup to avoid triggering unrelated model-catalog probes.
  await page.evaluate(() => {
    localStorage.setItem('ai_cross_provider_fallback', 'true');
    localStorage.setItem('ai_api_key_gemini', 'not-a-real-gemini-key');
  });
  await page.locator('#userInput').fill('Проверь локальный маршрут.');
  await page.locator('#sendBtn').click();

  await expect(page.locator('#chatBox')).toContainText('aServi local gateway works.', { timeout: 15000 });
  await expect(page.locator('#chatBox .message-model-meta').last()).toContainText('кэш MISS');
  expect(chatPayloads).toHaveLength(1);
  expect(chatPayloads[0].model).toBe('qwen3.5:4b');
  expect(chatPayloads[0].temperature).toBe(0);
  expect(cloudChatRequests).toEqual([]);
});

test('third-party provider fallback never switches to aServi', async ({ page }) => {
  const aServiChatRequests = [];
  const geminiChatRequests = [];
  await page.addInitScript(() => {
    localStorage.setItem('ai_api_provider', 'gemini');
    localStorage.setItem('ai_api_key_gemini', 'e2e-gemini-placeholder-key');
    localStorage.setItem('ai_api_key_alandi', 'e2e-aservi-placeholder-key');
    localStorage.setItem('ai_alandi_cloud_base_url', 'https://alandi.example.test/v1');
    localStorage.setItem('ai_alandi_cloud_model', 'qwen3.5:4b');
    localStorage.setItem('ai_cross_provider_fallback', 'true');
  });
  await page.route('https://alandi.example.test/**', async route => {
    const request = route.request();
    if (request.url().includes('/v1/chat/completions')) {
      aServiChatRequests.push(request.url());
      return route.fulfill({
        status: 200, contentType: 'application/json',
        body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'aServi fallback must not run.' } }] })
      });
    }
    return route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ data: [{ id: 'qwen3.5:4b', context_length: 4096 }] })
    });
  });
  await page.route('https://generativelanguage.googleapis.com/**', async route => {
    const url = route.request().url();
    if (/generateContent|streamGenerateContent|chat\/completions|\/responses/.test(url)) {
      geminiChatRequests.push(url);
      await new Promise(resolve => setTimeout(resolve, 250));
      return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: { message: 'Gemini unavailable for fallback isolation.' } }) });
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ models: [] }) });
  });

  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#providerPreset')).toHaveValue('gemini');
  await chooseSearchMode(page, 'offline');
  const failedGeminiRequest = page.waitForResponse(response =>
    response.url().includes('generativelanguage.googleapis.com') && /generateContent|streamGenerateContent|chat\/completions/.test(response.url())
  );
  await page.locator('#userInput').fill('Проверь запрет автоматического переключения на aServi.');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#stopBtn')).toBeVisible({ timeout: 5000 });
  await failedGeminiRequest;
  await expect(page.locator('#stopBtn')).toBeHidden({ timeout: 15000 });
  expect(geminiChatRequests.length).toBeGreaterThan(0);
  expect(aServiChatRequests).toEqual([]);
});


for (const language of ['ru', 'en']) {
  test('cross-provider fallback is not sent when exact per-request consent is declined (' + language + ')', async ({ page }) => {
    const {hfRequests,anthropicRequests}=await prepareHuggingFaceAnthropicFallback(page,language),dialogs=[];
    page.on('dialog',async dialog=>{dialogs.push(dialog.message());await dialog.dismiss();});
    await page.locator('#userInput').fill('OWNER_FALLBACK_SENTINEL: keep this request on the selected provider unless I approve.');
    await page.locator('#sendBtn').click();
    await expect(page.locator('#stopBtn')).toBeHidden({timeout:15000});
    expect(hfRequests).toHaveLength(2);expect(hfRequests.every(item=>item.payload.model==='hf-e2e-model')).toBe(true);expect(anthropicRequests).toEqual([]);expect(dialogs).toHaveLength(1);
    expect(dialogs[0]).toContain('Anthropic');expect(dialogs[0]).toContain(language==='en'?'Cost: UNKNOWN':'Стоимость: НЕИЗВЕСТНА');
    expect(dialogs[0]).toContain(language==='en'?'different provider':'другому провайдеру');
    expect(dialogs[0]).not.toContain('e2e-hf-primary-secret');expect(dialogs[0]).not.toContain('e2e-anthropic-alternate-secret');
  });
  test('cross-provider fallback sends only after exact per-request consent (' + language + ')', async ({ page }) => {
    const {hfRequests,anthropicRequests}=await prepareHuggingFaceAnthropicFallback(page,language),dialogs=[];
    page.on('dialog',async dialog=>{dialogs.push(dialog.message());await dialog.accept();});
    await page.locator('#userInput').fill('OWNER_FALLBACK_SENTINEL: approve this one transfer only.');
    await page.locator('#sendBtn').click();
    await expect(page.locator('#chatBox')).toContainText('Approved fallback answer.',{timeout:15000});
    expect(hfRequests).toHaveLength(2);expect(hfRequests.every(item=>item.payload.model==='hf-e2e-model')).toBe(true);expect(anthropicRequests).toHaveLength(1);
    expect(hfRequests[0].authorization).toBe('Bearer e2e-hf-primary-secret');
    expect(anthropicRequests[0].apiKey).toBe('e2e-anthropic-alternate-secret');
    expect(anthropicRequests[0].payload.messages.some(message=>message.role==='user'&&JSON.stringify(message.content||'').includes('OWNER_FALLBACK_SENTINEL'))).toBe(true);
    expect(dialogs).toHaveLength(1);expect(dialogs[0]).toContain(language==='en'?'Cost: UNKNOWN':'Стоимость: НЕИЗВЕСТНА');
    expect(dialogs[0]).not.toContain('e2e-hf-primary-secret');expect(dialogs[0]).not.toContain('e2e-anthropic-alternate-secret');
  });
}

for (const language of ['ru', 'en']) {
  test('opening aServi resets the selected external provider without sending data (' + language + ')', async ({ page }) => {
    page.on('dialog', dialog => dialog.accept());
    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);
    await page.locator('.app-header [data-action="toggle-settings"]').click();
    const aservi = page.locator('#aserviSettingsGroup');
    const thirdParty = page.locator('#legacyProviderSettings');
    const provider = page.locator('#providerPreset');
    await page.locator('#providerManagementSwitch [data-provider-management="models"]').click();
    await thirdParty.locator(':scope > summary').click();
    await page.locator('#providerHubPanel [data-provider-card][data-provider="managed_gemini"]').click();
    await expect(provider).toHaveValue('managed_gemini');
    await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
    await expect(aservi).toHaveAttribute('open', '');
    await expect(thirdParty).not.toHaveAttribute('open', '');
    await expect(provider).toHaveValue('');
  });
}

test('aServi and third-party settings disclosures are mutually exclusive', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('.app-header [data-action="toggle-settings"]').click();

  const aservi = page.locator('#aserviSettingsGroup');
  const thirdParty = page.locator('#legacyProviderSettings');
  const additional = page.locator('#additionalSettings');

  await expect(aservi).toHaveAttribute('open', '');
  await page.once('dialog',dialog=>dialog.accept());
  await page.locator('#providerManagementSwitch [data-provider-management="models"]').click();
  await expect(aservi).not.toHaveAttribute('open', '');
  await thirdParty.locator(':scope > summary').click();
  await expect(thirdParty).toHaveAttribute('open', '');
  await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
  await expect(aservi).toHaveAttribute('open', '');
  await expect(thirdParty).not.toHaveAttribute('open', '');

  if (!(await additional.evaluate(element => element.open))) {
    await additional.locator(':scope > summary').click();
  }
  await expect(additional).toHaveAttribute('open', '');
  await expect(thirdParty).not.toHaveAttribute('open', '');
  await expect(aservi).not.toHaveAttribute('open', '');

  await aservi.locator(':scope > summary').click();
  await expect(aservi).toHaveAttribute('open', '');
  await expect(additional).not.toHaveAttribute('open', '');
});

test('aServi web_search tool uses the private SearXNG gateway before external search', async ({ page }) => {
  const chatPayloads = [];
  const searchRequests = [];
  const externalSearchRequests = [];
  await page.route('https://alandi.example.test/**', async route => {
    const request = route.request();
    const origin = request.headers().origin || 'https://dorpnay.github.io';
    const cors = {
      'access-control-allow-origin': origin,
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'authorization,content-type',
      'access-control-max-age': '600'
    };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors, body: '' });
    if (request.url().endsWith('/healthz')) return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"status":"ok"}' });
    if (request.url().includes('/v1/models')) return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'qwen3.5:4b', context_length: 4096 }] }) });
    if (request.url().includes('/v1/search/web')) {
      searchRequests.push({ url: request.url(), authorization: request.headers().authorization });
      return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({
        provider: 'searxng', query: 'current Qwen documentation',
        results: [{ title: 'Official Qwen documentation', url: 'https://qwen.ai/docs', snippet: 'Official documentation result.' }], count: 1
      }) });
    }
    if (request.url().includes('/v1/chat/completions')) {
      const payload = request.postDataJSON();
      chatPayloads.push(payload);
      const isToolResult = payload.messages?.some(message => message.role === 'tool');
      const message = isToolResult
        ? { role: 'assistant', content: 'The official Qwen documentation was found.' }
        : { role: 'assistant', tool_calls: [{ id: 'call-web-1', type: 'function', function: { name: 'web_search', arguments: JSON.stringify({ query: 'current Qwen documentation' }) } }] };
      return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({
        id: 'aServi-search-test', object: 'chat.completion', model: 'qwen3.5:4b',
        choices: [{ index: 0, message, finish_reason: isToolResult ? 'stop' : 'tool_calls' }]
      }) });
    }
    return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{}' });
  });
  await page.route('https://api.tavily.com/**', route => { externalSearchRequests.push(route.request().url()); return route.abort(); });
  await page.route('https://*.wikipedia.org/**', route => { externalSearchRequests.push(route.request().url()); return route.abort(); });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
    await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
  await page.locator('#cloudModel').fill('qwen3.5:4b');
  await page.locator('#cloudApiKey').fill('e2e-alandi-search-placeholder-key-0123456789');
  await page.locator('[data-action="connect-alandi-aservi"]').click();
  await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
  await page.locator('[data-action="close-settings"]').click();
  await chooseSearchMode(page, 'normal');
  await page.locator('#userInput').fill('Найди официальную документацию Qwen.');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#chatBox')).toContainText('The official Qwen documentation was found.', { timeout: 15000 });
  expect(searchRequests).toHaveLength(1);
  expect(searchRequests[0].authorization).toBe('Bearer e2e-alandi-search-placeholder-key-0123456789');
  expect(searchRequests[0].url).toContain('q=current%20Qwen%20documentation');
  expect(chatPayloads.some(payload => payload.tools?.some(tool => tool.function?.name === 'web_search'))).toBe(true);
  expect(externalSearchRequests).toEqual([]);
});


test('deterministic calculator is available when Internet search is off', async ({ page }) => {
  const chatPayloads = [];
  const calculatorResults = [];
  await page.route('https://alandi.example.test/**', async route => {
    const request = route.request();
    const origin = request.headers().origin || 'https://dorpnay.github.io';
    const cors = {
      'access-control-allow-origin': origin,
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'authorization,content-type',
      'access-control-max-age': '600'
    };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors, body: '' });
    if (request.url().endsWith('/healthz')) return route.fulfill({
      status: 200, headers: cors, contentType: 'application/json', body: '{"status":"ok"}'
    });
    if (request.url().includes('/v1/models')) return route.fulfill({
      status: 200, headers: cors, contentType: 'application/json',
      body: JSON.stringify({ data: [{ id: 'qwen3.5:4b', context_length: 4096 }] })
    });
    if (request.url().includes('/v1/chat/completions')) {
      const payload = request.postDataJSON();
      chatPayloads.push(payload);
      const toolResult = payload.messages?.find(message => message.role === 'tool');
      if (toolResult) {
        calculatorResults.push(toolResult.content);
        return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({
          id: 'aServi-calculator-final', object: 'chat.completion', model: 'qwen3.5:4b',
          choices: [{ index: 0, message: { role: 'assistant', content: '56088' }, finish_reason: 'stop' }]
        }) });
      }
      return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({
        id: 'aServi-calculator-tool', object: 'chat.completion', model: 'qwen3.5:4b',
        choices: [{ index: 0, message: { role: 'assistant', tool_calls: [{
          id: 'call-calc-1', type: 'function',
          function: { name: 'calculate', arguments: JSON.stringify({ expression: '123 × 456 = 56088' }) }
        }] }, finish_reason: 'tool_calls' }]
      }) });
    }
    return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{}' });
  });

  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
  await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
  await page.locator('#cloudModel').fill('qwen3.5:4b');
  await page.locator('#cloudApiKey').fill('e2e-alandi-calculator-placeholder-key-0123456789');
  await page.locator('[data-action="connect-alandi-aservi"]').click();
  await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
  await page.locator('[data-action="close-settings"]').click();
  await chooseSearchMode(page, 'offline');
  await page.locator('#userInput').fill('Сколько будет 123 × 456?');
  await page.locator('#sendBtn').click();

  await expect(page.locator('#chatBox')).toContainText('56088', { timeout: 15000 });
  expect(chatPayloads[0].tools?.some(tool => tool.function?.name === 'calculate')).toBe(true);
  expect(chatPayloads[0].tools?.some(tool => tool.function?.name === 'web_search')).toBe(false);
  expect(calculatorResults).toEqual(['56088 = 56088']);
});

test('aServi keyless Tavily fallback is proxied by Gateway and attributed in chat', async ({ page }) => {
  const chatPayloads = [];
  const searchRequests = [];
  const externalSearchRequests = [];
  await page.route('https://alandi.example.test/**', async route => {
    const request = route.request();
    const origin = request.headers().origin || 'https://dorpnay.github.io';
    const cors = {
      'access-control-allow-origin': origin,
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'authorization,content-type',
      'access-control-max-age': '600'
    };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors, body: '' });
    if (request.url().endsWith('/healthz')) return route.fulfill({
      status: 200, headers: cors, contentType: 'application/json', body: '{"status":"ok"}'
    });
    if (request.url().includes('/v1/models')) return route.fulfill({
      status: 200, headers: cors, contentType: 'application/json',
      body: JSON.stringify({ data: [{ id: 'qwen3.5:4b', context_length: 4096 }] })
    });
    if (request.url().includes('/v1/search/web')) {
      searchRequests.push({ url: request.url(), authorization: request.headers().authorization });
      return route.fulfill({
        status: 200, headers: cors, contentType: 'application/json',
        body: JSON.stringify({
          provider: 'tavily-keyless', query: 'current Qwen documentation',
          results: [{
            title: 'Tavily [keyless] search documentation (official)',
            url: 'https://docs.example.test/keyless-search_(official)',
            snippet: 'Official keyless search result returned by the Gateway.'
          }],
          count: 1
        })
      });
    }
    if (request.url().includes('/v1/chat/completions')) {
      const payload = request.postDataJSON();
      const lastUserMessage = payload.messages?.filter(message => message.role === 'user').at(-1)?.content;
      if (lastUserMessage === 'Reply with exactly OK.') {
        return route.fulfill({
          status: 200, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ model: 'qwen3.5:4b', choices: [{ message: { role: 'assistant', content: 'OK' } }] })
        });
      }
      chatPayloads.push(payload);
      const hasToolResult = payload.messages?.some(message => message.role === 'tool');
      const message = hasToolResult
        ? { role: 'assistant', content: 'The Gateway returned a public search source.' }
        : { role: 'assistant', tool_calls: [{
            id: 'call-keyless-search-1', type: 'function',
            function: { name: 'web_search', arguments: JSON.stringify({ query: 'current Qwen documentation' }) }
          }] };
      return route.fulfill({
        status: 200, headers: cors, contentType: 'application/json',
        body: JSON.stringify({
          id: 'aServi-keyless-search-test', object: 'chat.completion', model: 'qwen3.5:4b',
          choices: [{ index: 0, message, finish_reason: hasToolResult ? 'stop' : 'tool_calls' }]
        })
      });
    }
    return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{}' });
  });
  await page.route('https://api.tavily.com/**', route => {
    externalSearchRequests.push(route.request().url());
    return route.abort();
  });
  await page.route('https://*.wikipedia.org/**', route => {
    externalSearchRequests.push(route.request().url());
    return route.abort();
  });
  await page.route('https://api.github.com/search/repositories**', route => {
    externalSearchRequests.push(route.request().url());
    return route.abort();
  });
  await page.route('https://hn.algolia.com/api/v1/search**', route => {
    externalSearchRequests.push(route.request().url());
    return route.abort();
  });

  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
    await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
  await page.locator('#cloudModel').fill('qwen3.5:4b');
  await page.locator('#cloudApiKey').fill('e2e-alandi-search-placeholder-key-0123456789');
  await page.locator('[data-action="connect-alandi-aservi"]').click();
  await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
  await page.locator('[data-action="close-settings"]').click();
  await chooseSearchMode(page, 'more');
  await expect(page.locator('#searchModeSummary')).toHaveAttribute('title', /Tavily/);
  await page.locator('#userInput').fill('Найди официальную документацию Qwen.');
  await page.locator('#sendBtn').click();

  await expect(page.locator('#chatBox')).toContainText('The Gateway returned a public search source.', { timeout: 15000 });
  await expect(page.locator('#chatBox')).toContainText('Источники поиска');
  await expect(page.locator('#chatBox')).toContainText('aServi / Tavily keyless');
  const sourceLink = page.locator('#chatBox a[href="https://docs.example.test/keyless-search_%28official%29"]');
  await expect(sourceLink).toBeVisible();
  await expect(sourceLink).toHaveText('Tavily [keyless] search documentation (official)');
  await expect(page.locator('#chatBox a[href="https://docs.example.test/keyless-search_(official)"]')).toHaveCount(0);
  expect(searchRequests).toHaveLength(1);
  expect(searchRequests[0].authorization).toBe('Bearer e2e-alandi-search-placeholder-key-0123456789');
  expect(searchRequests[0].url).toContain('q=current%20Qwen%20documentation');
  expect(searchRequests[0].url).toContain('depth=advanced');
  expect(searchRequests[0].url).toContain('limit=6');
  expect(chatPayloads.some(payload => payload.tools?.some(tool => tool.function?.name === 'web_search'))).toBe(true);
  expect(externalSearchRequests).toEqual([]);
});


test('aServi keyless search rate limit does not trigger client-side public fallback', async ({ page }) => {
  const chatPayloads = [];
  const searchRequests = [];
  const fallbackRequests = [];
  await page.route('https://alandi.example.test/**', async route => {
    const request = route.request();
    const cors = {
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, POST, OPTIONS',
      'access-control-allow-headers': 'authorization,content-type',
      'access-control-expose-headers': 'Retry-After',
      'access-control-max-age': '600'
    };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors, body: '' });
    if (request.url().endsWith('/healthz')) return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"status":"ok"}' });
    if (request.url().includes('/v1/models')) return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"data":[{"id":"qwen3.5:4b"}]}' });
    if (request.url().includes('/v1/search/web')) {
      searchRequests.push(request.url());
      return route.fulfill({
        status: 429, headers: { ...cors, 'retry-after': '37' },
        contentType: 'application/json', body: '{"detail":"Tavily keyless search limit reached"}'
      });
    }
    if (request.url().includes('/v1/chat/completions')) {
      const payload = request.postDataJSON();
      chatPayloads.push(payload);
      const hasToolResult = payload.messages?.some(message => message.role === 'tool');
      const message = hasToolResult
        ? { role: 'assistant', content: 'The Gateway rate limit was respected without another search provider.' }
        : { role: 'assistant', tool_calls: [{
            id: 'call-keyless-rate-limit', type: 'function',
            function: { name: 'web_search', arguments: JSON.stringify({ query: 'rate limit behavior' }) }
          }] };
      return route.fulfill({
        status: 200, headers: cors, contentType: 'application/json',
        body: JSON.stringify({ model: 'qwen3.5:4b', choices: [{ message, finish_reason: hasToolResult ? 'stop' : 'tool_calls' }] })
      });
    }
    return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{}' });
  });
  for (const pattern of [
    'https://api.tavily.com/**',
    'https://*.wikipedia.org/**',
    'https://api.github.com/search/repositories**',
    'https://hn.algolia.com/api/v1/search**'
  ]) {
    await page.route(pattern, route => {
      fallbackRequests.push(route.request().url());
      return route.abort();
    });
  }
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
    await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
  await page.locator('#cloudModel').fill('qwen3.5:4b');
  await page.locator('#cloudApiKey').fill('e2e-alandi-search-placeholder-key-0123456789');
  await page.locator('[data-action="connect-alandi-aservi"]').click();
  await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
  await page.locator('[data-action="close-settings"]').click();
  await chooseSearchMode(page, 'more');
  await page.locator('#userInput').fill('Проверь поведение лимита поиска.');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#chatBox')).toContainText('The Gateway rate limit was respected without another search provider.', { timeout: 15000 });
  expect(searchRequests).toHaveLength(1);
  const rateLimitToolResult = chatPayloads.flatMap(payload => payload.messages || []).filter(message => message.role === 'tool').map(message => String(message.content)).join('\n');
  expect(rateLimitToolResult, 'Gateway tool result: ' + rateLimitToolResult).toContain('Tavily keyless');
  expect(rateLimitToolResult, 'Retry-After must be visible to the client').toContain('37 с');
  expect(fallbackRequests).toEqual([]);
});


for (const language of ['ru', 'en']) {
  test('settings profile without explicit web permission keeps Direct Chat tool-free (' + language + ')', async ({ page }) => {
    const turnRequests = [];
    const streamRequests = [];
    const legacyCompletionRequests = [];
    await page.route('https://alandi.example.test/**', async route => {
      const request = route.request();
      const url = new URL(request.url());
      const cors = {
        'access-control-allow-origin': request.headers().origin || 'https://dorpnay.github.io',
        'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
        'access-control-allow-headers': 'authorization,content-type,cache-control,x-ai-cache-bypass,idempotency-key,x-chat-id,x-turn-id',
        'access-control-expose-headers': 'X-AI-Cache',
        'cache-control': 'no-store'
      };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors, body: '' });
      if (url.pathname === '/healthz') return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"status":"ok"}' });
      if (url.pathname === '/v1/models') return route.fulfill({
        status: 200, headers: cors, contentType: 'application/json',
        body: JSON.stringify({ data: [{ id: 'qwen3.5:4b', context_length: 4096 }] })
      });
      if (url.pathname === '/v1/chat/turns' && request.method() === 'POST') {
        const payload = request.postDataJSON();
        turnRequests.push(payload);
        return route.fulfill({
          status: 202, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ turn_id: payload.turn_id, state: 'queued' })
        });
      }
      if (/^\/v1\/chat\/turns\/[a-f0-9-]+\/stream$/.test(url.pathname)) {
        streamRequests.push(request.url());
        const turnId = url.pathname.split('/')[4];
        const frames = [
          'id: 1\ndata: ' + JSON.stringify({
            id: turnId, model: 'qwen3.5:4b',
            choices: [{ index: 0, delta: { content: 'Direct Chat stayed tool-free.' }, finish_reason: null }]
          }) + '\n\n',
          'id: 2\ndata: ' + JSON.stringify({
            id: turnId, model: 'qwen3.5:4b',
            choices: [{ index: 0, delta: {}, finish_reason: 'stop' }]
          }) + '\n\n',
          'data: [DONE]\n\n'
        ].join('');
        return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'text/event-stream' }, body: frames });
      }
      if (url.pathname === '/v1/chat/completions') {
        legacyCompletionRequests.push(request.postDataJSON());
        return route.fulfill({
          status: 200, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'Unexpected legacy tool route.' } }] })
        });
      }
      return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{}' });
    });

    await prepareAlandiProviderRoute(page, language);
    await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
    await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
    await page.locator('#cloudModel').fill('qwen3.5:4b');
    await page.locator('#cloudApiKey').fill('e2e-profile-default-placeholder-key-0123456789');
    await page.locator('[data-action="connect-alandi-aservi"]').click();
    await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');

    const profile = {
      format: 'ai-mobile-agent-settings',
      version: 1,
      settings: {
        provider: 'alandi',
        model: 'qwen3.5:4b',
        baseUrl: 'https://alandi.example.test/v1',
        systemPrompt: '',
        mode: 'fast',
        multiAgent: false
        // Version-1 profiles may omit both search and offline fields.
      }
    };
    await page.locator('#settingsProfileFile').setInputFiles({
      name: 'legacy-direct-default-profile.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(profile))
    });

    const importedState = await page.evaluate(() => {
      const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
      const currentId = localStorage.getItem('ai_current_chat_v87');
      const chat = chats.find(item => item.id === currentId);
      return {
        searchMode: chat?.searchMode,
        legacySearch: localStorage.getItem('ai_web_search'),
        legacyOffline: localStorage.getItem('ai_offline_mode'),
        checkbox: document.querySelector('#toggleSearch')?.checked
      };
    });
    expect(importedState).toEqual({
      searchMode: 'offline',
      legacySearch: 'false',
      legacyOffline: 'true',
      checkbox: false
    });

    await page.locator('[data-action="close-settings"]').click();
    await page.locator('#userInput').fill('Reply without any implicit web tools.');
    await page.locator('#sendBtn').click();
    await expect(page.locator('#chatBox')).toContainText('Direct Chat stayed tool-free.', { timeout: 15000 });

    expect(turnRequests).toHaveLength(1);
    expect(turnRequests[0].request.stream).toBe(true);
    expect(turnRequests[0].request.tools).toBeUndefined();
    expect(turnRequests[0].request.tool_choice).toBeUndefined();
    expect(turnRequests[0].request.messages.at(-1).content).toBe('Reply without any implicit web tools.');
    expect(streamRequests).toHaveLength(1);
    expect(legacyCompletionRequests).toEqual([]);
    await chooseSearchMode(page, 'normal');
    const originalChatId = await page.evaluate(() => localStorage.getItem('ai_current_chat_v87'));
    await page.locator('#appSidebarToggle').click();
    await page.locator('#chatSection [data-action="new-chat"]').click();
    const newChatId = await page.evaluate(() => localStorage.getItem('ai_current_chat_v87'));
    expect(newChatId).toBeTruthy();
    expect(newChatId).not.toBe(originalChatId);

    const isolatedState = await page.evaluate(({ originalChatId, newChatId }) => {
      const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
      return {
        originalSearchMode: chats.find(item => item.id === originalChatId)?.searchMode,
        newSearchMode: chats.find(item => item.id === newChatId)?.searchMode,
        checkbox: document.querySelector('#toggleSearch')?.checked,
        legacySearch: localStorage.getItem('ai_web_search')
      };
    }, { originalChatId, newChatId });
    expect(isolatedState).toEqual({
      originalSearchMode: 'normal',
      newSearchMode: 'offline',
      checkbox: false,
      legacySearch: 'true'
    });

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#chatBox')).toBeVisible();
    const afterReload = await page.evaluate(() => {
      const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
      const currentId = localStorage.getItem('ai_current_chat_v87');
      return {
        currentSearchMode: chats.find(item => item.id === currentId)?.searchMode,
        checkbox: document.querySelector('#toggleSearch')?.checked
      };
    });
    expect(afterReload).toEqual({ currentSearchMode: 'offline', checkbox: false });

    await page.locator('#appSidebarToggle').click();
    await page.locator('#chatList .chat-row[data-chat-id="' + originalChatId + '"] [data-action="switch-chat"]').click();
    const restoredOriginal = await page.evaluate(() => ({
      currentSearchMode: JSON.parse(localStorage.getItem('ai_chats_v87') || '[]')
        .find(item => item.id === localStorage.getItem('ai_current_chat_v87'))?.searchMode,
      checkbox: document.querySelector('#toggleSearch')?.checked
    }));
    expect(restoredOriginal).toEqual({ currentSearchMode: 'normal', checkbox: true });

  });
}

for (const language of ['ru', 'en']) {
  test('Direct Chat uses the durable server turn API (' + language + ')', async ({ page }) => {
    const turnRequests = [];
    const streamRequests = [];
    const legacyCompletionRequests = [];
    let persistedFingerprint = '';
    await page.route('https://alandi.example.test/**', async route => {
      const request = route.request();
      const url = new URL(request.url());
      const cors = {
        'access-control-allow-origin': request.headers().origin || 'https://dorpnay.github.io',
        'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
        'access-control-allow-headers': 'authorization,content-type,cache-control,x-ai-cache-bypass,idempotency-key,x-chat-id,x-turn-id',
        'access-control-expose-headers': 'X-AI-Cache',
        'access-control-max-age': '600',
        'cache-control': 'no-store'
      };
      if (request.method() === 'OPTIONS') {
        return route.fulfill({ status: 204, headers: cors, body: '' });
      }
      if (url.pathname === '/healthz') {
        return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"status":"ok"}' });
      }
      if (url.pathname === '/v1/models') {
        return route.fulfill({
          status: 200, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ data: [{ id: 'qwen3.5:4b', context_length: 4096 }] })
        });
      }
      if (url.pathname === '/v1/chat/turns' && request.method() === 'POST') {
        const payload = request.postDataJSON();
        turnRequests.push({ payload, headers: request.headers() });
        return route.fulfill({
          status: 202, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ turn_id: payload.turn_id, state: 'queued' })
        });
      }
      if (/^\/v1\/chat\/turns\/[a-f0-9-]+\/stream$/.test(url.pathname)) {
        streamRequests.push(request.url());
        persistedFingerprint = await page.evaluate(() => {
          const chatId = localStorage.getItem('ai_current_chat_v87');
          const item = JSON.parse(localStorage.getItem('alandi:chat:direct-turn:' + chatId) || 'null');
          return item?.fingerprint || '';
        });
        const turnId = url.pathname.split('/')[4];
        const frames = [
          'id: 1\ndata: ' + JSON.stringify({
            id: turnId, model: 'qwen3.5:4b',
            choices: [{ index: 0, delta: { content: 'Durable server turn works.' }, finish_reason: null }]
          }) + '\n\n',
          'id: 2\ndata: ' + JSON.stringify({
            id: turnId, model: 'qwen3.5:4b',
            choices: [{ index: 0, delta: {}, finish_reason: 'stop' }]
          }) + '\n\n',
          'data: [DONE]\n\n'
        ].join('');
        return route.fulfill({
          status: 200, headers: { ...cors, 'content-type': 'text/event-stream' }, body: frames
        });
      }
      if (url.pathname === '/v1/chat/completions') {
        const payload = request.postDataJSON();
        if (payload.messages?.at(-1)?.content === 'Use the durable server turn path.') {
          legacyCompletionRequests.push(request.url());
        }
        return route.fulfill({
          status: 200, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'Legacy path was used.' } }] })
        });
      }
      return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{}' });
    });

    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);
    await page.locator('.app-header [data-action="toggle-settings"]').click();
    await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
    await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
    await page.locator('#cloudModel').fill('qwen3.5:4b');
    await page.locator('#cloudApiKey').fill('e2e-durable-chat-placeholder-key-0123456789');
    await page.locator('[data-action="connect-alandi-aservi"]').click();
    await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
    await page.locator('[data-action="close-settings"]').click();
    await chooseSearchMode(page, 'offline');

    await page.locator('#userInput').fill('Use the durable server turn path.');
    await page.locator('#sendBtn').click();
    await expect(page.locator('#chatBox')).toContainText('Durable server turn works.', { timeout: 15000 });

    expect(turnRequests).toHaveLength(1);
    expect(turnRequests[0].payload.request.stream).toBe(true);
    expect(turnRequests[0].payload.request.messages.at(-1).content).toBe('Use the durable server turn path.');
    expect(turnRequests[0].payload.context_manifest).toMatchObject({
      version: 1,
      chatId: turnRequests[0].payload.chat_id,
      provider: 'alandi',
      model: 'qwen3.5:4b',
      attachmentCount: 0
    });
    expect(turnRequests[0].payload.context_manifest.sources.length).toBeGreaterThan(0);
    expect(JSON.stringify(turnRequests[0].payload.context_manifest)).not.toContain('Use the durable server turn path.');
    expect(JSON.stringify(turnRequests[0].payload.context_manifest)).not.toContain('PRIVATE_DIRECT_CHAT_PROMPT');
    expect(turnRequests[0].headers['x-chat-id']).toBe(turnRequests[0].payload.chat_id);
    expect(turnRequests[0].headers['x-turn-id']).toBe(turnRequests[0].payload.turn_id);
    expect(turnRequests[0].headers['idempotency-key']).toBe('chat-turn:' + turnRequests[0].payload.turn_id);
    expect(turnRequests[0].payload.turn_id).toMatch(/^[a-f0-9]{32}$/);
    expect(persistedFingerprint).toMatch(/^[a-f0-9]{64}$/);
    expect(persistedFingerprint).not.toContain('Use the durable server turn path.');
    expect(streamRequests).toHaveLength(1);
    expect(legacyCompletionRequests).toEqual([]);
  });
}



test('Direct Chat rejects a failed context digest instead of reusing a previous turn manifest', async ({ page }) => {
  let seedPosts = 0;
  let durablePosts = 0;
  let cacheKeyPosts = 0;
  let legacyPosts = 0;
  await page.addInitScript(() => {
    const subtle = window.crypto.subtle;
    const originalDigest = subtle.digest.bind(subtle);
    window.__failNextContextDigest = false;
    window.__failNextCacheKeyDigest = false;
    window.__seedNextStreamCacheDigest = false;
    const seedCacheEntry = async (key, value) => {
      const database = await new Promise((resolve, reject) => {
        const request = indexedDB.open('AI_Agent_DB_v87', 2);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('cache test database open failed'));
      });
      await new Promise((resolve, reject) => {
        const tx = database.transaction('cache', 'readwrite');
        tx.objectStore('cache').put(value, key);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error || new Error('cache sentinel write failed'));
        tx.onabort = () => reject(tx.error || new Error('cache sentinel write aborted'));
      });
      database.close();
    };
    Object.defineProperty(subtle, 'digest', {
      configurable: true,
      value: async (algorithm, data) => {
        const serialized = new TextDecoder().decode(data);
        if (window.__failNextContextDigest && serialized.startsWith('{"sourceId":')) {
          window.__failNextContextDigest = false;
          throw new Error('synthetic context source digest failure');
        }
        if (serialized.includes('"contextSources"') && window.__failNextCacheKeyDigest) {
          window.__failNextCacheKeyDigest = false;
          let hash = 2166136261;
          for (let i = 0; i < serialized.length; i++) hash = Math.imul(hash ^ serialized.charCodeAt(i), 16777619);
          const legacyKey = `fnv-${(hash >>> 0).toString(16)}-${serialized.length}`;
          await seedCacheEntry(legacyKey, 'STALE_CACHE_SENTINEL');
          throw new Error('synthetic cache key digest failure');
        }
        const digest = await originalDigest(algorithm, data);
        if (serialized.includes('"contextSources"') && window.__seedNextStreamCacheDigest) {
          window.__seedNextStreamCacheDigest = false;
          const sha256Key = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
          await seedCacheEntry(sha256Key, 'STALE_STREAM_CACHE_SENTINEL');
        }
        return digest;
      }
    });
  });
  await page.route('https://alandi.example.test/**', async route => {
    const request = route.request();
    const url = new URL(request.url());
    const cors = {
      'access-control-allow-origin': request.headers().origin || 'https://dorpnay.github.io',
      'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
      'access-control-allow-headers': 'authorization,content-type,cache-control,x-ai-cache-bypass,idempotency-key,x-chat-id,x-turn-id',
      'access-control-expose-headers': 'X-AI-Cache',
      'access-control-max-age': '600',
      'cache-control': 'no-store'
    };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors, body: '' });
    if (url.pathname === '/healthz') return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"status":"ok"}' });
    if (url.pathname === '/v1/models') return route.fulfill({
      status: 200, headers: cors, contentType: 'application/json',
      body: JSON.stringify({ data: [{ id: 'qwen3.5:4b', context_length: 4096 }] })
    });
    if (url.pathname === '/v1/chat/turns' && request.method() === 'POST') {
      const payload = request.postDataJSON();
      const messages = payload.request?.messages || [];
      const content = messages.map(message => String(message.content || '')).join('\n');
      if (content.includes('SEED_CONTEXT_MANIFEST')) seedPosts += 1;
      if (content.includes('INVALID_CONTEXT_DIGEST_SENTINEL')) durablePosts += 1;
      if (content.includes('CACHE_KEY_DIGEST_FAILURE_SENTINEL') || content.includes('STREAMING_CACHE_BYPASS_SENTINEL')) cacheKeyPosts += 1;
      return route.fulfill({ status: 422, headers: cors, contentType: 'application/json', body: JSON.stringify({ error: { code: 'invalid_context_manifest' } }) });
    }
    if (url.pathname === '/v1/chat/completions' && request.method() === 'POST') {
      const payload = request.postDataJSON();
      if (payload.messages?.some(message => message.role === 'user' && /INVALID_CONTEXT_DIGEST_SENTINEL|CACHE_KEY_DIGEST_FAILURE_SENTINEL|STREAMING_CACHE_BYPASS_SENTINEL/.test(String(message.content || '')))) legacyPosts += 1;
      return route.fulfill({ status: 200, headers: cors, contentType: 'application/json',
        body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'Unexpected legacy request.' } }] }) });
    }
    return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{}' });
  });

  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
    await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
  await page.locator('#cloudModel').fill('qwen3.5:4b');
  await page.locator('#cloudApiKey').fill('e2e-context-digest-placeholder-key-0123456789');
  await page.locator('[data-action="connect-alandi-aservi"]').click();
  await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
  await page.locator('[data-action="close-settings"]').click();
  await chooseSearchMode(page, 'offline');

  await page.locator('#userInput').fill('SEED_CONTEXT_MANIFEST');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#sendBtn')).toBeEnabled({ timeout: 15000 });
  expect(seedPosts).toBe(1);

  await page.evaluate(() => { window.__failNextContextDigest = true; });
  await page.locator('#userInput').fill('INVALID_CONTEXT_DIGEST_SENTINEL');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#sendBtn')).toBeEnabled({ timeout: 15000 });
  await expect(page.locator('#chatBox')).toContainText('INVALID_CONTEXT_DIGEST_SENTINEL');
  expect(durablePosts).toBe(0);
  expect(legacyPosts).toBe(0);

  await page.evaluate(() => { window.__failNextCacheKeyDigest = true; });
  await page.locator('#userInput').fill('CACHE_KEY_DIGEST_FAILURE_SENTINEL');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#sendBtn')).toBeEnabled({ timeout: 15000 });
  await expect(page.locator('#chatBox')).toContainText('CACHE_KEY_DIGEST_FAILURE_SENTINEL');
  await expect(page.locator('#chatBox')).not.toContainText('STALE_CACHE_SENTINEL');
  expect(cacheKeyPosts).toBe(1);
  expect(legacyPosts).toBe(0);

  await page.evaluate(() => { window.__seedNextStreamCacheDigest = true; });
  await page.locator('#userInput').fill('STREAMING_CACHE_BYPASS_SENTINEL');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#sendBtn')).toBeEnabled({ timeout: 15000 });
  await expect(page.locator('#chatBox')).toContainText('STREAMING_CACHE_BYPASS_SENTINEL');
  await expect(page.locator('#chatBox')).not.toContainText('STALE_STREAM_CACHE_SENTINEL');
  expect(cacheKeyPosts).toBe(2);
  expect(legacyPosts).toBe(0);
});

for (const language of ['ru', 'en']) {
  test('Direct Chat labels and preserves token-limited answers (' + language + ')', async ({ page }) => {
    const turnRequests = [];
    let legacyCompletionRequests = 0;
    await page.route('https://alandi.example.test/**', async route => {
      const request = route.request();
      const url = new URL(request.url());
      const cors = {
        'access-control-allow-origin': request.headers().origin || 'https://dorpnay.github.io',
        'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
        'access-control-allow-headers': 'authorization,content-type,cache-control,x-ai-cache-bypass,idempotency-key,x-chat-id,x-turn-id',
        'access-control-expose-headers': 'X-AI-Cache',
        'cache-control': 'no-store'
      };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors, body: '' });
      if (url.pathname === '/healthz') return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"status":"ok"}' });
      if (url.pathname === '/v1/models') return route.fulfill({
        status: 200, headers: cors, contentType: 'application/json',
        body: JSON.stringify({ data: [{ id: 'qwen3.5:4b', context_length: 4096 }] })
      });
      if (url.pathname === '/v1/chat/completions') return route.fulfill({
        status: 200, headers: cors, contentType: 'application/json',
        body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'OK' } }] })
      });
      if (url.pathname === '/v1/chat/turns' && request.method() === 'POST') {
        const payload = request.postDataJSON();
        turnRequests.push(payload);
        return route.fulfill({ status: 202, headers: cors, contentType: 'application/json', body: JSON.stringify({ turn_id: payload.turn_id, state: 'queued' }) });
      }
      if (/^\/v1\/chat\/turns\/[a-f0-9-]+\/stream$/.test(url.pathname)) {
        const turnId = url.pathname.split('/')[4];
        const frames = [
          'id: 1\ndata: ' + JSON.stringify({ id: turnId, model: 'qwen3.5:4b', choices: [{ index: 0, delta: { content: 'This answer reached the output limit.' }, finish_reason: null }] }) + '\n\n',
          'id: 2\ndata: ' + JSON.stringify({ id: turnId, model: 'qwen3.5:4b', choices: [{ index: 0, delta: {}, finish_reason: 'length' }] }) + '\n\n',
          'data: [DONE]\n\n'
        ].join('');
        return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'text/event-stream' }, body: frames });
      }
      if (url.pathname === '/v1/chat/completions') {
        const payload = request.postDataJSON();
        if (payload.messages?.at(-1)?.content === 'Reply with exactly OK.') {
          return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'OK' } }] }) });
        }
        legacyCompletionRequests += 1;
        return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'Legacy path was used.' } }] }) });
      }
      return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{}' });
    });

    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);
    await page.locator('.app-header [data-action="toggle-settings"]').click();
    await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
    await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
    await page.locator('#cloudModel').fill('qwen3.5:4b');
    await page.locator('#cloudApiKey').fill('e2e-truncated-chat-placeholder-key-0123456789');
    await page.locator('[data-action="connect-alandi-aservi"]').click();
    await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
    await page.locator('[data-action="close-settings"]').click();
    await chooseSearchMode(page, 'offline');

    await page.locator('#userInput').fill('Please return a bounded answer.');
    await page.locator('#sendBtn').click();
    await expect(page.locator('#chatBox')).toContainText('This answer reached the output limit.', { timeout: 15000 });
    const warning = page.locator('#chatBox .message-stream-state').last();
    await expect(warning).toContainText(language === 'en' ? 'Generation limit reached' : 'Достигнут лимит генерации');

    const saved = await page.evaluate(() => {
      const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
      const id = localStorage.getItem('ai_current_chat_v87');
      return chats.find(chat => chat.id === id);
    });
    expect(saved.messages.at(-1)).toMatchObject({
      role: 'assistant',
      content: 'This answer reached the output limit.',
      truncated: true
    });
    expect(turnRequests).toHaveLength(1);
    expect(legacyCompletionRequests).toBe(0);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#chatBox .message-stream-state').last()).toContainText(
      language === 'en' ? 'Generation limit reached' : 'Достигнут лимит генерации'
    );
  });
}

for (const language of ['ru', 'en']) {
  for (const lockMode of ['web-locks', 'indexeddb-fallback']) {
    test('Direct Chat broadcasts cross-tab turn status without sharing content (' + language + '; ' + lockMode + ')', async ({ page, context }) => {
    let releaseStream, markStreamStarted;
    const streamStarted = new Promise(resolve => { markStreamStarted = resolve; });
    const streamGate = new Promise(resolve => { releaseStream = resolve; });
    const turnPosts = [];
    if (lockMode === 'indexeddb-fallback') {
      await context.addInitScript(() => {
        Object.defineProperty(navigator, 'locks', { configurable: true, value: undefined });
        window.__alandiFallbackLockWriteAttempts = 0;
        const originalTransaction = IDBDatabase.prototype.transaction;
        IDBDatabase.prototype.transaction = function (...args) {
          if (this.name === 'alandi-direct-chat-locks-v1' && args[1] === 'readwrite') {
            window.__alandiFallbackLockWriteAttempts += 1;
          }
          return originalTransaction.apply(this, args);
        };
      });
    }
    await context.route('https://alandi.example.test/**', async route => {
      const request = route.request();
      const url = new URL(request.url());
      const origin = request.headers().origin || 'https://dorpnay.github.io';
      const cors = {
        'access-control-allow-origin': origin,
        'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
        'access-control-allow-headers': 'authorization,content-type,cache-control,x-ai-cache-bypass,idempotency-key,x-chat-id,x-turn-id',
        'access-control-expose-headers': 'X-AI-Cache',
        'cache-control': 'no-store'
      };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors, body: '' });
      if (url.pathname === '/healthz') return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"status":"ok"}' });
      if (url.pathname === '/v1/models') return route.fulfill({
        status: 200, headers: cors, contentType: 'application/json',
        body: JSON.stringify({ data: [{ id: 'qwen3.5:4b', context_length: 4096 }] })
      });
      if (url.pathname === '/v1/chat/turns' && request.method() === 'POST') {
        const payload = request.postDataJSON();
        turnPosts.push(payload);
        return route.fulfill({ status: 202, headers: cors, contentType: 'application/json', body: JSON.stringify({ turn_id: payload.turn_id, state: 'queued' }) });
      }
      if (/^\/v1\/chat\/turns\/[a-f0-9-]+\/stream$/.test(url.pathname)) {
        const turnId = url.pathname.split('/')[4];
        markStreamStarted();
        await streamGate;
        const frames = [
          'id: 1\ndata: ' + JSON.stringify({ id: turnId, model: 'qwen3.5:4b', choices: [{ index: 0, delta: { content: 'Cross-tab status stays content-free.' }, finish_reason: null }] }) + '\n\n',
          'id: 2\ndata: ' + JSON.stringify({ id: turnId, model: 'qwen3.5:4b', choices: [{ index: 0, delta: {}, finish_reason: 'stop' }] }) + '\n\n',
          'data: [DONE]\n\n'
        ].join('');
        return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'text/event-stream' }, body: frames });
      }
      return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{}' });
    });

    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);
    await page.locator('.app-header [data-action="toggle-settings"]').click();
    await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
    await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
    await page.locator('#cloudModel').fill('qwen3.5:4b');
    await page.locator('#cloudApiKey').fill('e2e-cross-tab-placeholder-key-0123456789');
    await page.locator('[data-action="connect-alandi-aservi"]').click();
    await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
    await page.locator('[data-action="close-settings"]').click();
    await chooseSearchMode(page, 'offline');

    const secondTab = await context.newPage();
    const preservedPath = APP_PATH + (APP_PATH.includes('?') ? '&' : '?') + 'preserveStorage=1';
    await secondTab.goto(preservedPath, { waitUntil: 'domcontentloaded' });
    await secondTab.locator('#uiLanguage').selectOption(language);
    await expect.poll(() => secondTab.evaluate(() => localStorage.getItem('ai_current_chat_v87'))).toBeTruthy();

    await page.locator('#userInput').fill('First tab request.');
    await page.locator('#sendBtn').click();
    await streamStarted;
    await expect(secondTab.locator('#toast')).toContainText(
      language === 'en' ? 'Direct Chat is running in another tab' : 'В другой вкладке выполняется Direct Chat'
    );

    await secondTab.locator('#userInput').fill('Second tab must not submit.');
    await secondTab.locator('#sendBtn').click();
    await expect(secondTab.locator('#toast')).toContainText(
      language === 'en' ? 'already has an active Direct Chat turn' : 'уже выполняется ход Direct Chat'
    );
    if (lockMode === 'indexeddb-fallback') {
      expect(await secondTab.evaluate(() => typeof navigator.locks?.request)).toBe('undefined');
      await expect.poll(() => secondTab.evaluate(() => window.__alandiFallbackLockWriteAttempts || 0)).toBeGreaterThan(0);
    }
    expect(turnPosts).toHaveLength(1);

    releaseStream();
    await expect(page.locator('#chatBox')).toContainText('Cross-tab status stays content-free', { timeout: 15000 });
    await expect(secondTab.locator('#toast')).toContainText(
      language === 'en' ? 'A Direct Chat turn finished in another tab' : 'Ход Direct Chat завершился в другой вкладке'
    );
    await expect(secondTab.locator('#chatBox')).toContainText('Cross-tab status stays content-free', { timeout: 15000 });
    await expect(secondTab.locator('#userInput')).toHaveValue('Second tab must not submit.');
    expect(JSON.stringify(turnPosts)).not.toContain('First tab request.');
    expect(JSON.stringify(turnPosts)).not.toContain('Cross-tab status stays content-free.');
    await secondTab.close();
    });
  }
}


for (const language of ['ru', 'en']) {
  test('Direct Chat resumes from its persisted SSE cursor without reposting (' + language + ')', async ({ page }) => {
    const turnPosts = [];
    const streamUrls = [];
    const statusUrls = [];
    await page.route('https://alandi.example.test/**', async route => {
      const request = route.request();
      const url = new URL(request.url());
      const cors = {
        'access-control-allow-origin': request.headers().origin || 'https://dorpnay.github.io',
        'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
        'access-control-allow-headers': 'authorization,content-type,cache-control,x-ai-cache-bypass,idempotency-key,x-chat-id,x-turn-id',
        'access-control-expose-headers': 'X-AI-Cache',
        'cache-control': 'no-store'
      };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors, body: '' });
      if (url.pathname === '/healthz') return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"status":"ok"}' });
      if (url.pathname === '/v1/models') return route.fulfill({
        status: 200, headers: cors, contentType: 'application/json',
        body: JSON.stringify({ data: [{ id: 'qwen3.5:4b', context_length: 4096 }] })
      });
      if (url.pathname === '/v1/chat/turns' && request.method() === 'POST') {
        const payload = request.postDataJSON();
        turnPosts.push(payload);
        return route.fulfill({
          status: 202, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ turn_id: payload.turn_id, chat_id: payload.chat_id, state: 'queued', last_event_seq: 0 })
        });
      }
      if (url.pathname.startsWith('/v1/chat/turns/') && url.pathname.endsWith('/stream')) {
        streamUrls.push(request.url());
        const turnId = url.pathname.split('/')[4];
        const cursor = url.searchParams.get('after_event_seq') || '0';
        const noOpFrame = (eventSeq) => 'id: ' + eventSeq + '\ndata: ' + JSON.stringify({
          id: turnId, model: 'qwen3.5:4b',
          choices: [{ index: 0, delta: {}, finish_reason: null }]
        }) + '\n\n';
        const frames = cursor === '0'
          ? [
              'id: 1\ndata: ' + JSON.stringify({
                id: turnId, model: 'qwen3.5:4b',
                choices: [{ index: 0, delta: { content: 'Recovered prefix' }, finish_reason: null }]
              }) + '\n\n',
              noOpFrame(2)
            ].join('')
          : [
              noOpFrame(2),
              'id: 3\ndata: ' + JSON.stringify({
                id: turnId, model: 'qwen3.5:4b',
                choices: [{ index: 0, delta: { content: ' and suffix' }, finish_reason: null }]
              }) + '\n\n',
              'id: 4\ndata: ' + JSON.stringify({
                id: turnId, model: 'qwen3.5:4b',
                choices: [{ index: 0, delta: {}, finish_reason: 'stop' }]
              }) + '\n\n',
              'data: [DONE]\n\n'
            ].join('');
        return route.fulfill({
          status: 200, headers: { ...cors, 'content-type': 'text/event-stream' }, body: frames
        });
      }
      if (url.pathname.startsWith('/v1/chat/turns/') && request.method() === 'GET') {
        statusUrls.push(request.url());
        const turnId = url.pathname.split('/')[4];
        return route.fulfill({
          status: 200, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ turn_id: turnId, state: 'succeeded', last_event_seq: 4, updated_at: 1760000000 })
        });
      }
      if (url.pathname === '/v1/chat/completions') {
        const payload = request.postDataJSON();
        const prompt = payload.messages?.at(-1)?.content;
        return route.fulfill({
          status: 200, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: prompt === 'Reply with exactly OK.' ? 'OK' : 'Legacy path was used.' } }] })
        });
      }
      return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{}' });
    });

    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);
    await page.locator('.app-header [data-action="toggle-settings"]').click();
    await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
    await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
    await page.locator('#cloudModel').fill('qwen3.5:4b');
    await page.locator('#cloudApiKey').fill('e2e-resume-cursor-placeholder-key-0123456789');
    await page.locator('[data-action="connect-alandi-aservi"]').click();
    await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
    await page.locator('[data-action="close-settings"]').click();
    await chooseSearchMode(page, 'offline');

    await page.locator('#userInput').fill('Resume from the durable event cursor.');
    await page.locator('#sendBtn').click();
    await expect(page.locator('#chatBox')).toContainText('Recovered prefix', { timeout: 15000 });
    await expect.poll(() => page.evaluate(() => {
      const chatId = localStorage.getItem('ai_current_chat_v87');
      const item = JSON.parse(localStorage.getItem('alandi:chat:direct-turn:' + chatId) || 'null');
      const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
      const chat = chats.find(entry => entry.id === chatId);
      return { cursor: item?.lastEventSeq, interrupted: chat?.messages?.at(-1)?.interrupted === true };
    })).toEqual({ cursor: 1, interrupted: true });

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#chatBox')).toContainText('Recovered prefix and suffix', { timeout: 15000 });
    await expect.poll(() => page.evaluate(() => {
      const chatId = localStorage.getItem('ai_current_chat_v87');
      const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
      return chats.find(entry => entry.id === chatId)?.messages?.at(-1);
    })).toMatchObject({
      role: 'assistant',
      content: 'Recovered prefix and suffix'
    });
    expect(streamUrls).toHaveLength(2);
    expect(new URL(streamUrls[0]).searchParams.get('after_event_seq')).toBe('0');
    expect(new URL(streamUrls[1]).searchParams.get('after_event_seq')).toBe('1');
    expect(statusUrls).toHaveLength(1);
    expect(turnPosts).toHaveLength(1);
    expect(JSON.stringify(turnPosts)).not.toContain('Resume from the durable event cursor.');
  });
}


for (const language of ['ru', 'en']) {
  test('Direct Chat resumes a pending turn when switching back to a non-current chat (' + language + ')', async ({ page }) => {
    const statusUrls = [];
    const streamUrls = [];
    const turnPosts = [];
    await page.route('https://alandi.example.test/**', async route => {
      const request = route.request();
      const url = new URL(request.url());
      const cors = {
        'access-control-allow-origin': request.headers().origin || 'https://dorpnay.github.io',
        'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
        'access-control-allow-headers': 'authorization,content-type,cache-control,x-ai-cache-bypass,idempotency-key,x-chat-id,x-turn-id',
        'access-control-expose-headers': 'X-AI-Cache',
        'cache-control': 'no-store'
      };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors, body: '' });
      if (url.pathname === '/healthz') return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"status":"ok"}' });
      if (url.pathname === '/v1/models') return route.fulfill({
        status: 200, headers: cors, contentType: 'application/json',
        body: JSON.stringify({ data: [{ id: 'qwen3.5:4b', context_length: 4096 }] })
      });
      if (url.pathname === '/v1/chat/turns' && request.method() === 'POST') {
        turnPosts.push(request.postDataJSON());
        return route.fulfill({ status: 202, headers: cors, contentType: 'application/json', body: '{"state":"queued"}' });
      }
      if (/^\/v1\/chat\/turns\/[a-f0-9-]+$/.test(url.pathname) && request.method() === 'GET') {
        statusUrls.push(request.url());
        const turnId = url.pathname.split('/')[4];
        return route.fulfill({
          status: 200, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ turn_id: turnId, state: 'succeeded', last_event_seq: 2, updated_at: 1760000000 })
        });
      }
      if (/^\/v1\/chat\/turns\/[a-f0-9-]+\/stream$/.test(url.pathname)) {
        streamUrls.push(request.url());
        const turnId = url.pathname.split('/')[4];
        const frames = [
          'id: 1\ndata: ' + JSON.stringify({
            id: turnId, model: 'qwen3.5:4b',
            choices: [{ index: 0, delta: { content: 'Recovered after switching back.' }, finish_reason: null }]
          }) + '\n\n',
          'id: 2\ndata: ' + JSON.stringify({
            id: turnId, model: 'qwen3.5:4b',
            choices: [{ index: 0, delta: {}, finish_reason: 'stop' }]
          }) + '\n\n',
          'data: [DONE]\n\n'
        ].join('');
        return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'text/event-stream' }, body: frames });
      }
      if (url.pathname === '/v1/chat/completions') {
        const payload = request.postDataJSON();
        return route.fulfill({
          status: 200, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: payload.messages?.at(-1)?.content === 'Reply with exactly OK.' ? 'OK' : 'Legacy path was used.' } }] })
        });
      }
      return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{}' });
    });

    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);
    await page.locator('.app-header [data-action="toggle-settings"]').click();
    await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
    await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
    await page.locator('#cloudModel').fill('qwen3.5:4b');
    await page.locator('#cloudApiKey').fill('e2e-chat-switch-placeholder-key-0123456789');
    await page.locator('[data-action="connect-alandi-aservi"]').click();
    await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
    await page.locator('[data-action="close-settings"]').click();
    await chooseSearchMode(page, 'offline');

    const originalChatId = await page.evaluate(() => localStorage.getItem('ai_current_chat_v87'));
    await page.locator('#appSidebarToggle').click();
    await page.locator('#chatSection [data-action="new-chat"]').click();
    const otherChatId = await page.evaluate(() => localStorage.getItem('ai_current_chat_v87'));
    expect(otherChatId).toBeTruthy();
    expect(otherChatId).not.toBe(originalChatId);

    await page.evaluate((chatId) => {
      const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
      const original = chats.find(chat => chat.id === chatId);
      if (!original) throw new Error('Original chat fixture was not persisted');
      original.messages.push({ role: 'user', content: 'A pending turn in a different chat.' });
      localStorage.setItem('ai_chats_v87', JSON.stringify(chats));
      localStorage.setItem('alandi:chat:direct-turn:' + chatId, JSON.stringify({
        turnId: 'a'.repeat(32),
        baseUrl: 'https://alandi.example.test/v1',
        fingerprint: '',
        lastEventSeq: 0
      }));
    }, originalChatId);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(350);
    expect(statusUrls).toHaveLength(0);

    await page.locator('#appSidebarToggle').click();
    await page.locator('#chatList .chat-row[data-chat-id="' + originalChatId + '"] [data-action="switch-chat"]').click();
    await expect(page.locator('#chatBox')).toContainText('Recovered after switching back.', { timeout: 15000 });

    expect(statusUrls).toHaveLength(1);
    expect(streamUrls).toHaveLength(1);
    expect(new URL(streamUrls[0]).searchParams.get('after_event_seq')).toBe('0');
    expect(turnPosts).toHaveLength(0);
    const saved = await page.evaluate((chatId) => {
      const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
      return chats.find(chat => chat.id === chatId)?.messages?.at(-1);
    }, originalChatId);
    expect(saved).toMatchObject({ role: 'assistant', content: 'Recovered after switching back.' });
    await expect.poll(() => page.evaluate((chatId) => localStorage.getItem('alandi:chat:direct-turn:' + chatId), originalChatId)).toBeNull();
  });
}



for (const language of ['ru', 'en']) {
  test('Direct Chat coalesces concurrent recovery requests for the same chat (' + language + ')', async ({ page }) => {
    let releaseStatus;
    let markStatusStarted;
    const statusStarted = new Promise(resolve => { markStatusStarted = resolve; });
    const statusGate = new Promise(resolve => { releaseStatus = resolve; });
    const statusUrls = [];
    const streamUrls = [];
    const turnPosts = [];
    await page.route('https://alandi.example.test/**', async route => {
      const request = route.request();
      const url = new URL(request.url());
      const cors = {
        'access-control-allow-origin': request.headers().origin || 'https://dorpnay.github.io',
        'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
        'access-control-allow-headers': 'authorization,content-type,cache-control,x-ai-cache-bypass,idempotency-key,x-chat-id,x-turn-id',
        'access-control-expose-headers': 'X-AI-Cache',
        'cache-control': 'no-store'
      };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors, body: '' });
      if (url.pathname === '/healthz') return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"status":"ok"}' });
      if (url.pathname === '/v1/models') return route.fulfill({
        status: 200, headers: cors, contentType: 'application/json',
        body: JSON.stringify({ data: [{ id: 'qwen3.5:4b', context_length: 4096 }] })
      });
      if (url.pathname === '/v1/chat/turns' && request.method() === 'POST') {
        turnPosts.push(request.postDataJSON());
        return route.fulfill({ status: 202, headers: cors, contentType: 'application/json', body: '{"state":"queued"}' });
      }
      if (/^\/v1\/chat\/turns\/[a-f0-9-]+$/.test(url.pathname) && request.method() === 'GET') {
        statusUrls.push(request.url());
        markStatusStarted();
        await statusGate;
        const turnId = url.pathname.split('/')[4];
        return route.fulfill({
          status: 200, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ turn_id: turnId, state: 'succeeded', last_event_seq: 2, updated_at: 1760000000 })
        });
      }
      if (/^\/v1\/chat\/turns\/[a-f0-9-]+\/stream$/.test(url.pathname)) {
        streamUrls.push(request.url());
        const turnId = url.pathname.split('/')[4];
        const frames = [
          'id: 1\ndata: ' + JSON.stringify({
            id: turnId, model: 'qwen3.5:4b',
            choices: [{ index: 0, delta: { content: 'Only one recovery stream.' }, finish_reason: null }]
          }) + '\n\n',
          'id: 2\ndata: ' + JSON.stringify({
            id: turnId, model: 'qwen3.5:4b',
            choices: [{ index: 0, delta: {}, finish_reason: 'stop' }]
          }) + '\n\n',
          'data: [DONE]\n\n'
        ].join('');
        return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'text/event-stream' }, body: frames });
      }
      if (url.pathname === '/v1/chat/completions') {
        const payload = request.postDataJSON();
        return route.fulfill({
          status: 200, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: payload.messages?.at(-1)?.content === 'Reply with exactly OK.' ? 'OK' : 'Legacy path was used.' } }] })
        });
      }
      return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{}' });
    });

    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);
    await page.locator('.app-header [data-action="toggle-settings"]').click();
    await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
    await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
    await page.locator('#cloudModel').fill('qwen3.5:4b');
    await page.locator('#cloudApiKey').fill('e2e-chat-recovery-guard-placeholder-key-0123456789');
    await page.locator('[data-action="connect-alandi-aservi"]').click();
    await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
    await page.locator('[data-action="close-settings"]').click();
    await chooseSearchMode(page, 'offline');

    const originalChatId = await page.evaluate(() => localStorage.getItem('ai_current_chat_v87'));
    await page.locator('#appSidebarToggle').click();
    await page.locator('#chatSection [data-action="new-chat"]').click();
    const otherChatId = await page.evaluate(() => localStorage.getItem('ai_current_chat_v87'));
    expect(otherChatId).toBeTruthy();
    expect(otherChatId).not.toBe(originalChatId);
    await page.evaluate((chatId) => {
      const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
      const original = chats.find(chat => chat.id === chatId);
      if (!original) throw new Error('Original chat fixture was not persisted');
      original.messages.push({ role: 'user', content: 'A pending turn while another chat is open.' });
      localStorage.setItem('ai_chats_v87', JSON.stringify(chats));
      localStorage.setItem('alandi:chat:direct-turn:' + chatId, JSON.stringify({
        turnId: 'b'.repeat(32), baseUrl: 'https://alandi.example.test/v1', fingerprint: '', lastEventSeq: 0
      }));
    }, originalChatId);

    await page.reload({ waitUntil: 'load' });
    expect(statusUrls).toHaveLength(0);

    await page.locator('#appSidebarToggle').click();
    await page.locator('#chatList .chat-row[data-chat-id="' + originalChatId + '"] [data-action="switch-chat"]').click();
    await statusStarted;

    await page.locator('#appSidebarToggle').click();
    await page.locator('#chatList .chat-row[data-chat-id="' + otherChatId + '"] [data-action="switch-chat"]').click();
    await page.locator('#appSidebarToggle').click();
    await page.locator('#chatList .chat-row[data-chat-id="' + originalChatId + '"] [data-action="switch-chat"]').click();
    expect(statusUrls).toHaveLength(1);

    releaseStatus();
    await expect(page.locator('#chatBox')).toContainText('Only one recovery stream.', { timeout: 15000 });
    expect(statusUrls).toHaveLength(1);
    expect(streamUrls).toHaveLength(1);
    expect(turnPosts).toHaveLength(0);
    await expect.poll(() => page.evaluate((chatId) => localStorage.getItem('alandi:chat:direct-turn:' + chatId), originalChatId)).toBeNull();
  });
}

for (const language of ['ru', 'en']) {
  for (const lockMode of ['web-locks', 'indexeddb-fallback', 'unavailable']) {
    test('Direct Chat serializes recovery across browser tabs (' + language + '; ' + lockMode + ')', async ({ page, context }) => {
    let releaseStatus;
    let markStatusStarted;
    const statusStarted = new Promise(resolve => { markStatusStarted = resolve; });
    const statusGate = new Promise(resolve => { releaseStatus = resolve; });
    const statusUrls = [];
    const streamUrls = [];
    const turnPosts = [];
    if (lockMode === 'indexeddb-fallback') {
      await context.addInitScript(() => {
        Object.defineProperty(navigator, 'locks', { configurable: true, value: undefined });
        window.__alandiFallbackLockWriteAttempts = 0;
        const originalTransaction = IDBDatabase.prototype.transaction;
        IDBDatabase.prototype.transaction = function (...args) {
          if (this.name === 'alandi-direct-chat-locks-v1' && args[1] === 'readwrite') {
            window.__alandiFallbackLockWriteAttempts += 1;
          }
          return originalTransaction.apply(this, args);
        };
      });
    }
    await context.route('https://alandi.example.test/**', async route => {
      const request = route.request();
      const url = new URL(request.url());
      const cors = {
        'access-control-allow-origin': request.headers().origin || 'https://dorpnay.github.io',
        'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
        'access-control-allow-headers': 'authorization,content-type,cache-control,x-ai-cache-bypass,idempotency-key,x-chat-id,x-turn-id',
        'access-control-expose-headers': 'X-AI-Cache',
        'cache-control': 'no-store'
      };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors, body: '' });
      if (url.pathname === '/healthz') return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"status":"ok"}' });
      if (url.pathname === '/v1/models') return route.fulfill({
        status: 200, headers: cors, contentType: 'application/json',
        body: JSON.stringify({ data: [{ id: 'qwen3.5:4b', context_length: 4096 }] })
      });
      if (url.pathname === '/v1/chat/turns' && request.method() === 'POST') {
        turnPosts.push(request.postDataJSON());
        return route.fulfill({ status: 202, headers: cors, contentType: 'application/json', body: '{"state":"queued"}' });
      }
      if (/^\/v1\/chat\/turns\/[a-f0-9-]+$/.test(url.pathname) && request.method() === 'GET') {
        statusUrls.push(request.url());
        markStatusStarted();
        await statusGate;
        const turnId = url.pathname.split('/')[4];
        return route.fulfill({
          status: 200, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ turn_id: turnId, state: 'succeeded', last_event_seq: 2, updated_at: 1760000000 })
        });
      }
      if (/^\/v1\/chat\/turns\/[a-f0-9-]+\/stream$/.test(url.pathname)) {
        streamUrls.push(request.url());
        const turnId = url.pathname.split('/')[4];
        const frames = [
          'id: 1\ndata: ' + JSON.stringify({
            id: turnId, model: 'qwen3.5:4b',
            choices: [{ index: 0, delta: { content: 'Only one cross-tab recovery stream.' }, finish_reason: null }]
          }) + '\n\n',
          'id: 2\ndata: ' + JSON.stringify({
            id: turnId, model: 'qwen3.5:4b',
            choices: [{ index: 0, delta: {}, finish_reason: 'stop' }]
          }) + '\n\n',
          'data: [DONE]\n\n'
        ].join('');
        return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'text/event-stream' }, body: frames });
      }
      if (url.pathname === '/v1/chat/completions') {
        const payload = request.postDataJSON();
        return route.fulfill({
          status: 200, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: payload.messages?.at(-1)?.content === 'Reply with exactly OK.' ? 'OK' : 'Legacy path was used.' } }] })
        });
      }
      return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{}' });
    });

    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);
    await page.locator('.app-header [data-action="toggle-settings"]').click();
    await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
    await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
    await page.locator('#cloudModel').fill('qwen3.5:4b');
    await page.locator('#cloudApiKey').fill('e2e-cross-tab-recovery-placeholder-key-0123456789');
    await page.locator('[data-action="connect-alandi-aservi"]').click();
    await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
    await page.locator('[data-action="close-settings"]').click();
    await chooseSearchMode(page, 'offline');

    const originalChatId = await page.evaluate(() => localStorage.getItem('ai_current_chat_v87'));
    await page.locator('#appSidebarToggle').click();
    await page.locator('#chatSection [data-action="new-chat"]').click();
    const otherChatId = await page.evaluate(() => localStorage.getItem('ai_current_chat_v87'));
    expect(otherChatId).toBeTruthy();
    expect(otherChatId).not.toBe(originalChatId);
    await page.evaluate((chatId) => {
      const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
      const original = chats.find(chat => chat.id === chatId);
      if (!original) throw new Error('Original chat fixture was not persisted');
      original.messages.push({ role: 'user', content: 'Recover the same pending turn in two tabs.' });
      localStorage.setItem('ai_chats_v87', JSON.stringify(chats));
      localStorage.setItem('alandi:chat:direct-turn:' + chatId, JSON.stringify({
        turnId: 'd'.repeat(32), baseUrl: 'https://alandi.example.test/v1', fingerprint: '', lastEventSeq: 0
      }));
    }, originalChatId);

    if (lockMode === 'unavailable') {
      await page.evaluate(() => {
        Object.defineProperty(navigator, 'locks', { configurable: true, value: undefined });
        Object.defineProperty(window, 'indexedDB', { configurable: true, value: undefined });
      });
      if (!(await page.locator('#chatList').isVisible())) await page.locator('#appSidebarToggle').click();
      await page.locator('#chatList .chat-row[data-chat-id="' + originalChatId + '"] [data-action="switch-chat"]').click();
      await expect(page.locator('body')).toContainText(
        language === 'en'
          ? 'Could not coordinate chat recovery across tabs. Reopen the conversation to retry.'
          : 'Не удалось согласовать восстановление диалога между вкладками. Повтори открытие чата.',
        { timeout: 5000 }
      );
      expect(statusUrls).toHaveLength(0);
      expect(streamUrls).toHaveLength(0);
      expect(turnPosts).toHaveLength(0);
      expect(await page.evaluate((chatId) => localStorage.getItem('alandi:chat:direct-turn:' + chatId), originalChatId)).toBeTruthy();
      return;
    }

    await page.reload({ waitUntil: 'domcontentloaded' });
    const secondTab = await context.newPage();
    const preservedPath = APP_PATH + (APP_PATH.includes('?') ? '&' : '?') + 'preserveStorage=1';
    await secondTab.goto(preservedPath, { waitUntil: 'domcontentloaded' });
    await secondTab.locator('#uiLanguage').selectOption(language);
    expect(statusUrls).toHaveLength(0);

    await page.locator('#appSidebarToggle').click();
    await page.locator('#chatList .chat-row[data-chat-id="' + originalChatId + '"] [data-action="switch-chat"]').click();
    await statusStarted;

    await secondTab.locator('#appSidebarToggle').click();
    await secondTab.locator('#chatList .chat-row[data-chat-id="' + originalChatId + '"] [data-action="switch-chat"]').click();
    const lockName = 'alandi:direct-turn:' + originalChatId;
    if (lockMode === 'web-locks') {
      await expect.poll(() => secondTab.evaluate(async (name) => {
        const snapshot = await navigator.locks.query();
        return snapshot.pending.filter(lock => lock.name === name).length;
      }, lockName)).toBe(1);
    } else {
      await expect.poll(() => secondTab.evaluate(() => window.__alandiFallbackLockWriteAttempts || 0)).toBeGreaterThan(0);
      const activeLease = await secondTab.evaluate(async key => {
        const database = await new Promise((resolve, reject) => {
          const request = indexedDB.open('alandi-direct-chat-locks-v1', 1);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
        return new Promise((resolve, reject) => {
          const transaction = database.transaction('leases', 'readonly');
          const request = transaction.objectStore('leases').get(key);
          request.onsuccess = () => resolve(request.result || null);
          request.onerror = () => reject(request.error);
          transaction.oncomplete = () => database.close();
        });
      }, lockName);
      expect(activeLease?.owner).toBeTruthy();
      expect(activeLease?.expiresAt).toBeGreaterThan(Date.now());
    }
    expect(statusUrls).toHaveLength(1);

    releaseStatus();
    await expect(page.locator('#chatBox')).toContainText('Only one cross-tab recovery stream.', { timeout: 15000 });
    if (lockMode === 'web-locks') {
      await expect.poll(() => secondTab.evaluate(async (name) => {
        const snapshot = await navigator.locks.query();
        return snapshot.held.filter(lock => lock.name === name).length
          + snapshot.pending.filter(lock => lock.name === name).length;
      }, lockName)).toBe(0);
    } else {
      await expect.poll(() => secondTab.evaluate(async key => {
        const database = await new Promise((resolve, reject) => {
          const request = indexedDB.open('alandi-direct-chat-locks-v1', 1);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
        return new Promise((resolve, reject) => {
          const transaction = database.transaction('leases', 'readonly');
          const request = transaction.objectStore('leases').get(key);
          request.onsuccess = () => resolve(request.result || null);
          request.onerror = () => reject(request.error);
          transaction.oncomplete = () => database.close();
        });
      }, lockName)).toBeNull();
    }
    expect(statusUrls).toHaveLength(1);
    expect(streamUrls).toHaveLength(1);
    expect(turnPosts).toHaveLength(0);
    await expect.poll(() => page.evaluate((chatId) => localStorage.getItem('alandi:chat:direct-turn:' + chatId), originalChatId)).toBeNull();
    await secondTab.close();
    });
  }
}

for (const language of ['ru', 'en']) {
  test('Direct Chat preserves replayed partial output when the Gateway reports an interrupted turn (' + language + ')', async ({ page }) => {
    const statusUrls = [];
    const streamUrls = [];
    const turnPosts = [];
    await page.route('https://alandi.example.test/**', async route => {
      const request = route.request();
      const url = new URL(request.url());
      const cors = {
        'access-control-allow-origin': request.headers().origin || 'https://dorpnay.github.io',
        'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
        'access-control-allow-headers': 'authorization,content-type,cache-control,x-ai-cache-bypass,idempotency-key,x-chat-id,x-turn-id',
        'access-control-expose-headers': 'X-AI-Cache',
        'cache-control': 'no-store'
      };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors, body: '' });
      if (url.pathname === '/healthz') return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"status":"ok"}' });
      if (url.pathname === '/v1/models') return route.fulfill({
        status: 200, headers: cors, contentType: 'application/json',
        body: JSON.stringify({ data: [{ id: 'qwen3.5:4b', context_length: 4096 }] })
      });
      if (url.pathname === '/v1/chat/turns' && request.method() === 'POST') {
        turnPosts.push(request.postDataJSON());
        return route.fulfill({ status: 202, headers: cors, contentType: 'application/json', body: '{"state":"queued"}' });
      }
      if (/^\/v1\/chat\/turns\/[a-f0-9-]+$/.test(url.pathname) && request.method() === 'GET') {
        statusUrls.push(request.url());
        const turnId = url.pathname.split('/')[4];
        return route.fulfill({
          status: 200, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ turn_id: turnId, state: 'failed', last_event_seq: 2, updated_at: 1760000000 })
        });
      }
      if (/^\/v1\/chat\/turns\/[a-f0-9-]+\/stream$/.test(url.pathname)) {
        streamUrls.push(request.url());
        const turnId = url.pathname.split('/')[4];
        const frames = [
          'id: 1\ndata: ' + JSON.stringify({
            id: turnId, model: 'qwen3.5:4b',
            choices: [{ index: 0, delta: { content: 'Recovered partial before restart.' }, finish_reason: null }]
          }) + '\n\n',
          'id: 2\ndata: ' + JSON.stringify({
            error: { message: 'turn_interrupted', code: 'turn_interrupted', type: 'turn_error', terminal: true }
          }) + '\n\n'
        ].join('');
        return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'text/event-stream' }, body: frames });
      }
      if (url.pathname === '/v1/chat/completions') {
        const payload = request.postDataJSON();
        return route.fulfill({
          status: 200, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: payload.messages?.at(-1)?.content === 'Reply with exactly OK.' ? 'OK' : 'Legacy path was used.' } }] })
        });
      }
      return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{}' });
    });

    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);
    await page.locator('.app-header [data-action="toggle-settings"]').click();
    await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
    await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
    await page.locator('#cloudModel').fill('qwen3.5:4b');
    await page.locator('#cloudApiKey').fill('e2e-chat-partial-replay-placeholder-key-0123456789');
    await page.locator('[data-action="connect-alandi-aservi"]').click();
    await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
    await page.locator('[data-action="close-settings"]').click();
    await chooseSearchMode(page, 'offline');

    const originalChatId = await page.evaluate(() => localStorage.getItem('ai_current_chat_v87'));
    await page.locator('#appSidebarToggle').click();
    await page.locator('#chatSection [data-action="new-chat"]').click();
    const otherChatId = await page.evaluate(() => localStorage.getItem('ai_current_chat_v87'));
    expect(otherChatId).toBeTruthy();
    expect(otherChatId).not.toBe(originalChatId);
    await page.evaluate((chatId) => {
      const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
      const original = chats.find(chat => chat.id === chatId);
      if (!original) throw new Error('Original chat fixture was not persisted');
      original.messages.push({ role: 'user', content: 'Recover the server-side partial output.' });
      localStorage.setItem('ai_chats_v87', JSON.stringify(chats));
      localStorage.setItem('alandi:chat:direct-turn:' + chatId, JSON.stringify({
        turnId: 'c'.repeat(32), baseUrl: 'https://alandi.example.test/v1', fingerprint: '', lastEventSeq: 0
      }));
    }, originalChatId);

    await page.reload({ waitUntil: 'load' });
    expect(statusUrls).toHaveLength(0);
    await page.locator('#appSidebarToggle').click();
    await page.locator('#chatList .chat-row[data-chat-id="' + originalChatId + '"] [data-action="switch-chat"]').click();

    await expect(page.locator('#chatBox')).toContainText('Recovered partial before restart.', { timeout: 15000 });
    expect(statusUrls).toHaveLength(2);
    expect(streamUrls).toHaveLength(1);
    expect(turnPosts).toHaveLength(0);
    const saved = await page.evaluate((chatId) => {
      const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
      return chats.find(chat => chat.id === chatId)?.messages?.at(-1);
    }, originalChatId);
    expect(saved).toMatchObject({
      role: 'assistant',
      content: 'Recovered partial before restart.',
      error: true,
      interrupted: true
    });
    await expect.poll(() => page.evaluate((chatId) => localStorage.getItem('alandi:chat:direct-turn:' + chatId), originalChatId)).toBeNull();
  });
}

for (const language of ['ru', 'en']) {
  test('Direct Chat recovers a durably accepted turn after an ambiguous create response (' + language + ')', async ({ page }) => {
    const turnPosts = [];
    const statusUrls = [];
    const streamUrls = [];
    await page.route('https://alandi.example.test/**', async route => {
      const request = route.request();
      const url = new URL(request.url());
      const cors = {
        'access-control-allow-origin': request.headers().origin || 'https://dorpnay.github.io',
        'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
        'access-control-allow-headers': 'authorization,content-type,cache-control,x-ai-cache-bypass,idempotency-key,x-chat-id,x-turn-id',
        'access-control-expose-headers': 'X-AI-Cache',
        'cache-control': 'no-store'
      };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors, body: '' });
      if (url.pathname === '/healthz') return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: '{"status":"ok"}' });
      if (url.pathname === '/v1/models') return route.fulfill({
        status: 200, headers: cors, contentType: 'application/json',
        body: JSON.stringify({ data: [{ id: 'qwen3.5:4b', context_length: 4096 }] })
      });
      if (url.pathname === '/v1/chat/turns' && request.method() === 'POST') {
        turnPosts.push(request.postDataJSON());
        // Simulate a lost/invalid accepted response after the Gateway committed the turn.
        return route.fulfill({
          status: 503, headers: cors, contentType: 'application/json',
          body: '{"error":{"code":"response_unavailable","message":"Accepted turn response could not be serialized"}}'
        });
      }
      if (/^\/v1\/chat\/turns\/[a-f0-9-]+$/.test(url.pathname) && request.method() === 'GET') {
        statusUrls.push(request.url());
        const turnId = url.pathname.split('/')[4];
        return route.fulfill({
          status: 200, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ turn_id: turnId, state: 'succeeded', last_event_seq: 2, updated_at: 1760000000 })
        });
      }
      if (/^\/v1\/chat\/turns\/[a-f0-9-]+\/stream$/.test(url.pathname)) {
        streamUrls.push(request.url());
        const turnId = url.pathname.split('/')[4];
        const frames = [
          'id: 1\ndata: ' + JSON.stringify({
            id: turnId, model: 'qwen3.5:4b',
            choices: [{ index: 0, delta: { content: 'Recovered after an ambiguous create response.' }, finish_reason: null }]
          }) + '\n\n',
          'id: 2\ndata: ' + JSON.stringify({
            id: turnId, model: 'qwen3.5:4b',
            choices: [{ index: 0, delta: {}, finish_reason: 'stop' }]
          }) + '\n\n',
          'data: [DONE]\n\n'
        ].join('');
        return route.fulfill({ status: 200, headers: { ...cors, 'content-type': 'text/event-stream' }, body: frames });
      }
      if (url.pathname === '/v1/chat/completions') {
        const payload = request.postDataJSON();
        return route.fulfill({
          status: 200, headers: cors, contentType: 'application/json',
          body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: payload.messages?.at(-1)?.content === 'Reply with exactly OK.' ? 'OK' : 'Legacy path was used.' } }] })
        });
      }
      return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{}' });
    });

    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);
    await page.locator('.app-header [data-action="toggle-settings"]').click();
    await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
    await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
    await page.locator('#cloudModel').fill('qwen3.5:4b');
    await page.locator('#cloudApiKey').fill('e2e-ambiguous-turn-placeholder-key-0123456789');
    await page.locator('[data-action="connect-alandi-aservi"]').click();
    await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
    await page.locator('[data-action="close-settings"]').click();
    await chooseSearchMode(page, 'offline');

    await page.locator('#userInput').fill('Do not duplicate this potentially accepted turn.');
    await page.locator('#sendBtn').click();
    await expect.poll(() => page.evaluate(() => {
      const chatId = localStorage.getItem('ai_current_chat_v87');
      return localStorage.getItem('alandi:chat:direct-turn:' + chatId);
    })).not.toBeNull();
    expect(turnPosts).toHaveLength(1);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('#chatBox')).toContainText('Recovered after an ambiguous create response.', { timeout: 15000 });
    expect(turnPosts).toHaveLength(1);
    expect(statusUrls).toHaveLength(1);
    expect(streamUrls).toHaveLength(1);
    const saved = await page.evaluate(() => {
      const chatId = localStorage.getItem('ai_current_chat_v87');
      const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
      return chats.find(chat => chat.id === chatId)?.messages?.at(-1);
    });
    expect(saved).toMatchObject({
      role: 'assistant',
      content: 'Recovered after an ambiguous create response.'
    });
    await expect.poll(() => page.evaluate(() => {
      const chatId = localStorage.getItem('ai_current_chat_v87');
      return localStorage.getItem('alandi:chat:direct-turn:' + chatId);
    })).toBeNull();
  });
}



for (const language of ['ru', 'en']) {
  test('managed provider disconnect is tab-scoped and preserves Gateway credentials (' + language + ')', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('ai_api_provider', 'managed_groq');
      localStorage.setItem('ai_api_key_alandi', 'gateway-session-token-not-a-provider-key');
    });
    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);
    await page.locator('.app-header [data-action="toggle-settings"]').click();
    const disconnect = page.locator('#disconnectSelectedProvider');
    await expect(disconnect).toBeVisible();
    await expect(page.locator('#providerDisconnectHint')).toContainText(
      language === 'en' ? 'server-side key remains' : 'Серверный ключ останется'
    );
    let confirmation = '';
    page.once('dialog', async dialog => { confirmation = dialog.message(); await dialog.accept(); });
    await disconnect.click();
    await expect(page.locator('#providerPreset')).toHaveValue('');
    await expect.poll(() => page.evaluate(() => localStorage.getItem('ai_api_provider'))).toBe('alandi');
    const credentials = await page.evaluate(() => ({
      gateway: sessionStorage.getItem('ai_api_key_alandi'),
      providerMarker: localStorage.getItem('ai_provider_connection_managed_groq')
    }));
    expect(credentials.gateway).toBe('gateway-session-token-not-a-provider-key');
    expect(credentials.providerMarker).toBe('');
    expect(confirmation).toContain(language === 'en' ? 'server-side key will remain' : 'Серверный ключ останется');
  });

  test('Hugging Face disconnect removes only its tab-scoped BYOK key (' + language + ')', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('ai_api_provider', 'huggingface');
      localStorage.setItem('ai_api_key_huggingface', 'hf-tab-key-not-real');
    });
    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);
    await page.locator('.app-header [data-action="toggle-settings"]').click();
    const disconnect = page.locator('#disconnectSelectedProvider');
    await expect(disconnect).toBeVisible();
    await expect(page.locator('#providerDisconnectHint')).toContainText(
      language === 'en' ? 'Remove the Hugging Face key' : 'Удалить ключ Hugging Face'
    );
    page.once('dialog', dialog => dialog.accept());
    await disconnect.click();
    await expect(page.locator('#providerPreset')).toHaveValue('');
    const credentials = await page.evaluate(() => ({
      huggingFace: sessionStorage.getItem('ai_api_key_huggingface'),
      gateway: sessionStorage.getItem('ai_api_key_alandi'),
      provider: localStorage.getItem('ai_api_provider')
    }));
    expect(credentials.huggingFace).toBeNull();
    expect(credentials.gateway).toBeNull();
    expect(credentials.provider).toBe('alandi');
  });

  test('xAI disconnect removes only its tab-scoped BYOK key (' + language + ')', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('ai_api_provider', 'xai');
      localStorage.setItem('ai_api_key_xai', 'xai-tab-key-not-real');
    });
    await page.route('**/api.x.ai/v1/**', route => route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ data: [{ id: 'grok-4.7' }] })
    }));
    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);
    await page.locator('.app-header [data-action="toggle-settings"]').click();
    const disconnect = page.locator('#disconnectSelectedProvider');
    await expect(disconnect).toBeVisible();
    await expect(page.locator('#providerDisconnectHint')).toContainText(
      language === 'en' ? 'Remove the xAI key' : 'Удалить ключ xAI'
    );
    page.once('dialog', dialog => dialog.accept());
    await disconnect.click();
    await expect(page.locator('#providerPreset')).toHaveValue('');
    const credentials = await page.evaluate(() => ({
      xai: sessionStorage.getItem('ai_api_key_xai'),
      gateway: sessionStorage.getItem('ai_api_key_alandi'),
      provider: localStorage.getItem('ai_api_provider')
    }));
    expect(credentials.xai).toBeNull();
    expect(credentials.gateway).toBeNull();
    expect(credentials.provider).toBe('alandi');
  });
}


for (const language of ['ru', 'en']) {
  test('disconnect confirmation can be declined without changing provider state (' + language + ')', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('ai_api_provider', 'managed_groq');
      localStorage.setItem('ai_api_key_alandi', 'gateway-session-token-not-a-provider-key');
    });
    await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
    await page.locator('#uiLanguage').selectOption(language);
    await page.locator('.app-header [data-action="toggle-settings"]').click();
    const before = await page.evaluate(() => ({
      provider: localStorage.getItem('ai_api_provider'),
      gatewayKey: sessionStorage.getItem('ai_api_key_alandi')
    }));
    page.once('dialog', dialog => dialog.dismiss());
    await page.locator('#disconnectSelectedProvider').click();
    await expect(page.locator('#providerPreset')).toHaveValue('managed_groq');
    const after = await page.evaluate(() => ({
      provider: localStorage.getItem('ai_api_provider'),
      gatewayKey: sessionStorage.getItem('ai_api_key_alandi')
    }));
    expect(after).toEqual(before);
  });
}


test('opening Provider Hub reuses a fresh managed model catalog within its TTL', async ({ page }) => {
  const modelCatalogRequests = [];
  await page.addInitScript(() => {
    localStorage.setItem('ai_api_provider', 'managed_groq');
    localStorage.setItem('ai_alandi_cloud_base_url', 'https://gateway.test/v1');
    localStorage.setItem('ai_api_key_alandi', 'gateway-session-token-not-a-provider-key');
    localStorage.setItem('ai_provider_model_catalog_fingerprint_v1_managed_groq', '');
    localStorage.setItem('ai_provider_model_catalog_stale_v1_managed_groq', 'false');
    localStorage.setItem('ai_provider_model_catalog_v1_managed_groq', JSON.stringify({
      provider: 'managed_groq',
      baseUrl: 'https://gateway.test/v1/providers/groq',
      keyFingerprint: '',
      fetchedAt: Date.now(),
      models: [{ id: 'llama-3.3-70b-versatile', label: 'Cached Groq model' }]
    }));
  });
  await page.route('https://gateway.test/v1/providers', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ data: [{ id: 'groq', configured: true }] })
  }));
  await page.route('https://gateway.test/v1/providers/groq/models', route => {
    modelCatalogRequests.push(route.request().url());
    return route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ data: [{ id: 'fresh-groq-model' }] })
    });
  });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await expect(page.locator('[data-provider-status="groq"]')).toContainText('ключ задан');
  await expect.poll(() => modelCatalogRequests.length).toBe(0);
  await expect(page.locator('#modelPreset')).toContainText('Cached Groq model');
});

test('a verified Managed provider keeps its live catalog status after Provider Hub refresh', async ({ page }) => {
  const gatewayKey = 'gateway-session-token-for-status-regression';
  const keyFingerprint = createHash('sha256').update(gatewayKey).digest('hex');
  const providerBaseUrl = 'https://gateway.test/v1/providers/groq';

  await page.addInitScript(({ gatewayKey, keyFingerprint, providerBaseUrl }) => {
    localStorage.setItem('ai_api_provider', 'managed_groq');
    localStorage.setItem('ai_alandi_cloud_base_url', 'https://gateway.test/v1');
    sessionStorage.setItem('ai_api_key_alandi', gatewayKey);
    localStorage.setItem('ai_provider_connection_managed_groq', JSON.stringify({
      ok: true, keyFingerprint, baseUrl: providerBaseUrl, method: 'model_catalog'
    }));
    localStorage.setItem('ai_provider_model_catalog_stale_v1_managed_groq', 'false');
    localStorage.setItem('ai_provider_model_catalog_v1_managed_groq', JSON.stringify({
      provider: 'managed_groq',
      baseUrl: providerBaseUrl,
      keyFingerprint,
      fetchedAt: Date.now(),
      models: [{ id: 'llama-3.3-70b-versatile', label: 'Cached Groq model' }]
    }));
  }, { gatewayKey, keyFingerprint, providerBaseUrl });

  await page.route('https://gateway.test/v1/providers', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ data: [{ id: 'groq', configured: true }] })
  }));
  await page.route('https://gateway.test/v1/providers/*/models', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ data: [{ id: 'llama-3.3-70b-versatile' }] })
  }));

  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('.app-header [data-action="toggle-settings"]').click();

  const status = page.locator('[data-provider-status="groq"]');
  await expect(status).toHaveAttribute('data-state', 'connected');
  await expect(status).toContainText('Каталог моделей подтверждён');
});


test('aServi Direct Chat sends the built-in evidence-first dialogue contract to the selected model', async ({ page }) => {
  const turnRequests=[];
  await page.route('https://alandi.example.test/**',async route=>{
    const request=route.request(),url=new URL(request.url());
    const cors={
      'access-control-allow-origin':request.headers().origin||'https://dorpnay.github.io',
      'access-control-allow-methods':'GET, POST, OPTIONS',
      'access-control-allow-headers':'authorization,content-type,cache-control,x-ai-cache-bypass,idempotency-key,x-chat-id,x-turn-id',
      'access-control-expose-headers':'X-AI-Cache',
      'access-control-max-age':'600',
      'cache-control':'no-store'
    };
    if(request.method()==='OPTIONS')return route.fulfill({status:204,headers:cors,body:''});
    if(url.pathname==='/healthz')return route.fulfill({status:200,headers:cors,contentType:'application/json',body:'{"status":"ok"}'});
    if(url.pathname==='/v1/models')return route.fulfill({status:200,headers:cors,contentType:'application/json',body:JSON.stringify({data:[{id:'huihui_ai/qwen3.5-abliterated:4B',context_length:4096}]})});
    if(url.pathname==='/v1/chat/completions'&&request.method()==='POST')return route.fulfill({status:200,headers:cors,contentType:'application/json',body:JSON.stringify({id:'probe',object:'chat.completion',choices:[{index:0,message:{role:'assistant',content:'OK'},finish_reason:'stop'}]})});
    if(url.pathname==='/v1/chat/turns'&&request.method()==='POST'){
      const payload=request.postDataJSON();turnRequests.push(payload);
      return route.fulfill({status:202,headers:cors,contentType:'application/json',body:JSON.stringify({turn_id:payload.turn_id,state:'queued'})});
    }
    if(/^\/v1\/chat\/turns\/[a-f0-9-]+\/stream$/.test(url.pathname)){
      const turnId=url.pathname.split('/')[4];
      const frames=[
        'id: 1\ndata: '+JSON.stringify({id:turnId,model:'huihui_ai/qwen3.5-abliterated:4B',choices:[{index:0,delta:{content:'Готово.'},finish_reason:null}]})+'\n\n',
        'id: 2\ndata: '+JSON.stringify({id:turnId,model:'huihui_ai/qwen3.5-abliterated:4B',choices:[{index:0,delta:{},finish_reason:'stop'}]})+'\n\n',
        'data: [DONE]\n\n'
      ].join('');
      return route.fulfill({status:200,headers:{...cors,'content-type':'text/event-stream'},body:frames});
    }
    return route.fulfill({status:404,headers:cors,contentType:'application/json',body:'{}'});
  });

  await page.goto(APP_PATH,{waitUntil:'domcontentloaded'});
  await page.locator('.app-header [data-action="toggle-settings"]').click();
  await page.locator('#providerManagementSwitch [data-provider-management="aservi"]').click();
  await page.locator('#cloudBaseUrl').fill('https://alandi.example.test/v1');
  await page.locator('#cloudModel').fill('huihui_ai/qwen3.5-abliterated:4B');
  await page.locator('#cloudApiKey').fill('e2e-dialogue-contract-placeholder-key-0123456789');
  await page.locator('[data-action="connect-alandi-aservi"]').click();
  await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state','connected');
  await page.locator('[data-action="close-settings"]').click();
  await chooseSearchMode(page,'offline');
  await page.locator('#userInput').fill('Объясни кратко, как проверять сомнительные утверждения.');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#chatBox')).toContainText('Готово.',{timeout:15000});
  await page.locator('#modeDeep').click();
  await page.locator('#userInput').fill('Проверь режим тщательной работы.');
  await page.locator('#sendBtn').click();
  await expect.poll(() => turnRequests.length,{timeout:15000}).toBe(2);
  await expect(page.locator('#chatBox')).toContainText('Проверь режим тщательной работы.',{timeout:15000});

  expect(turnRequests).toHaveLength(2);
  const fastRequest=turnRequests[0].request,deepRequest=turnRequests[1].request;
  expect(fastRequest.model).toBe('huihui_ai/qwen3.5-abliterated:4B');
  expect(fastRequest.temperature).toBe(0);
  expect(fastRequest.reasoning_effort).toBe('none');
  expect(deepRequest.model).toBe(fastRequest.model);
  expect(deepRequest.reasoning_effort).toBe('high');
  for(const request of [fastRequest,deepRequest]){
    const system=String(request.messages?.[0]?.content||'');
    expect(system).toContain('Ты — aLandi');
    expect(system).toContain('Достоверность: не выдумывай факты');
    expect(system).toContain('Критическое мышление: не соглашайся ради вежливости');
    expect(system).toContain('начинай с ясной коррекции');
    expect(system).toContain('Точные вычисления: если в запросе доступен инструмент calculate');
    expect(system).toContain('Answer in the language of the latest user message');
  }
  expect(String(deepRequest.messages?.[0]?.content||'')).toContain('Планирование:');
});
