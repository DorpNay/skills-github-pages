import { test, expect } from '@playwright/test';
const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';
const NOTEBOOK_PATH = process.env.LIVE_SITE_URL ? './notebook/' : '/notebook/';

test('root mode selector opens aNoteBooki without a sidebar shortcut', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#sidebar [data-action="open-notebook-mode"]')).toHaveCount(0);
  await expect(page.locator('#sidebar .shared-mode-nav-shortcut')).toHaveCount(0);
  await expect(page.locator('#sidebar [data-shared-mode="notebook"]')).toHaveCount(0);
  await expect(page.locator('#sidebar [data-i18n-aria-label="notebookOpenAria"]')).toHaveCount(0);
  await expect(page.locator('#sidebar [data-i18n="notebookLinkDescriptor"]')).toHaveCount(0);
  await expect(page.locator('#sharedModeStrip')).toBeVisible();
  await page.locator('#sharedModeStrip').click();
  await page.locator('#sharedModeSwitcher [data-shared-mode="notebook"]').click();
  await expect(page).toHaveURL(/#mode=notebook$/);
  await expect(page.locator('body')).toHaveAttribute('data-app-mode', 'notebook');
  await expect(page.locator('#notebookModePanel')).toBeVisible();
  await expect(page.locator('#projectPanel')).toBeHidden();
  await expect(page.locator('#chatBox')).toBeVisible();
});

test('aNoteBooki persists notes and URL references locally with project/chat provenance', async ({ page }) => {
  let sourceFetches = 0;
  await page.addInitScript(() => {
    localStorage.setItem('ai_ui_language_v1', 'en');
    localStorage.setItem('ai_ui_theme_v2', 'light');
    localStorage.setItem('ai_projects_v1', JSON.stringify([{ id: 'project-notebook-1', name: 'Notebook Project' }, { id: 'project-notebook-2', name: 'Other Project' }]));
    localStorage.setItem('ai_chats_v87', JSON.stringify([{ id: 'chat-notebook-1', title: 'Notebook Development Chat', projectId: 'project-notebook-1', messages: [] }, { id: 'chat-other', title: 'Other Project Chat', projectId: 'project-notebook-2', messages: [] }]));
  });
  await page.route('https://example.com/**', route => { sourceFetches++; return route.abort(); });
  await page.goto(NOTEBOOK_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1')).toHaveText('aNoteBooki');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('#pageDescription')).toContainText('private workspace');
  await expect(page.locator('#notebookProject')).toContainText('Notebook Project');
  await expect(page.locator('#notebookChat')).toContainText('Notebook Development Chat');

  await page.locator('#newNotebookName').fill('Research notebook');
  await page.locator('#createNotebookButton').click();
  await expect(page.locator('#activeNotebookTitle')).toHaveText('Research notebook');
  await page.locator('#notebookProject').selectOption('project-notebook-1');
  await expect(page.locator('#notebookChat option[value="chat-other"]')).toHaveCount(0);
  await page.locator('#notebookChat').selectOption('chat-notebook-1');
  await page.locator('#saveLinksButton').click();
  await expect(page.locator('#scopeStatus')).toContainText('Links saved');

  await page.locator('#noteTitle').fill('Verified finding');
  await page.locator('#noteBody').fill('A concise note with an explicit project and chat scope.');
  await page.locator('#saveNoteButton').click();
  await expect(page.locator('#notebookItems')).toContainText('Verified finding');
  await page.locator('#sourceTitle').fill('Credentialed reference');
  await page.locator('#sourceUrl').fill('https://user:secret@example.com/private');
  await page.locator('#saveSourceButton').click();
  await expect(page.locator('#globalStatus')).toContainText('URL credentials are not allowed.');
  await expect(page.locator('#notebookItems')).not.toContainText('Credentialed reference');

  await page.locator('#sourceTitle').fill('Example reference');
  await page.locator('#sourceUrl').fill('https://example.com/reference');
  await page.locator('#saveSourceButton').click();
  await expect(page.locator('#notebookItems')).toContainText('Example reference');
  await page.locator('#sourceFiles').setInputFiles({ name: 'research-notes.md', mimeType: 'text/markdown', buffer: Buffer.from('# Research\n\nEvidence stays local.') });
  await page.locator('#importFilesButton').click();
  await expect(page.locator('#notebookItems')).toContainText('research-notes.md');
  const fileRecord = await page.evaluate(async () => { const notebook=(await window.AlandiNotebookStore.listNotebooks())[0]; return (await window.AlandiNotebookStore.listItems(notebook.id)).find(item=>item.type==='source_file'); });
  expect(fileRecord.sha256).toMatch(/^[a-f0-9]{64}$/);
  expect(fileRecord.provenance.originalBytesRetained).toBe(false);
  expect(fileRecord.extractedText).toContain('Evidence stays local.');
  await page.locator('#sourceFiles').setInputFiles([{ name: 'would-be-partial.md', mimeType: 'text/markdown', buffer: Buffer.from('Should not persist.') }, { name: 'unsupported.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7') }]);
  await page.locator('#importFilesButton').click();
  await expect(page.locator('#globalStatus')).toContainText('Supported text formats');
  const noPartialImport = await page.evaluate(async () => { const n=(await window.AlandiNotebookStore.listNotebooks())[0]; return (await window.AlandiNotebookStore.listItems(n.id)).some(x=>x.fileName==='would-be-partial.md'); });
  expect(noPartialImport).toBe(false);
  expect(sourceFetches).toBe(0);

  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#activeNotebookTitle')).toHaveText('Research notebook');
  await expect(page.locator('#notebookItems')).toContainText('Verified finding');
  await expect(page.locator('#notebookItems')).toContainText('Example reference');
  await expect(page.locator('#notebookItems')).toContainText('research-notes.md');
  await expect(page.locator('#notebookProject')).toHaveValue('project-notebook-1');
  await expect(page.locator('#notebookChat')).toHaveValue('chat-notebook-1');
  const audit = await page.evaluate(async () => {
    const notebook = (await window.AlandiNotebookStore.listNotebooks())[0];
    return { notebook, items: await window.AlandiNotebookStore.listItems(notebook.id), events: await window.AlandiNotebookStore.listEvents(notebook.id) };
  });
  expect(audit.notebook.schemaVersion).toBe(1);
  expect(audit.notebook.autoTransfer).toBe(false);
  expect(audit.items.some(x => x.type === 'note' && x.provenance.kind === 'user_authored')).toBe(true);
  expect(audit.items.some(x => x.type === 'source_reference' && x.provenance.fetched === false)).toBe(true);
  expect(audit.events.some(x => x.type === 'notebook_scope_updated')).toBe(true);
});


test('Notebook answers source questions with local, selectable, traceable evidence only', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ai_ui_language_v1', 'en'));
  await page.goto(NOTEBOOK_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('#newNotebookName').fill('Evidence notebook');
  await page.locator('#createNotebookButton').click();
  await page.locator('#sourceFiles').setInputFiles({ name: 'climate-research.md', mimeType: 'text/markdown', buffer: Buffer.from('# Carbon capture\n\nDirect air capture removes carbon dioxide from ambient air. It requires energy and geological storage for durable removal.\n\nOcean alkalinity enhancement increases seawater capacity to absorb carbon dioxide.') });
  await page.locator('#importFilesButton').click();
  await expect(page.locator('#sourcePicker')).toContainText('climate-research.md');
  await page.locator('#sourcePicker input').check();
  await page.locator('#sourceQuestion').fill('What does direct air capture remove?');
  let requests = 0;
  page.on('request', request => { if (/rag|chat\/completions|responses/i.test(request.url())) requests++; });
  await page.locator('#askSourcesButton').click();
  await expect(page.locator('#sourceChatLog')).toContainText('Direct air capture removes carbon dioxide from ambient air.');
  await expect(page.locator('#sourceChatLog')).toContainText('[1] climate-research.md');
  await expect(page.locator('#sourceChatStatus')).toContainText('Matching passages');
  expect(requests).toBe(0);
  await page.locator('#sourcePicker input').uncheck();
  await page.locator('#askSourcesButton').click();
  await expect(page.locator('#sourceChatStatus')).toContainText('Select at least one uploaded source.');
});

test('Notebook asks aServi only with explicitly selected excerpts and persists source evidence', async ({ page }) => {
  const outbound=[];
  await page.addInitScript(()=>{
    localStorage.setItem('ai_ui_language_v1','en');
    localStorage.setItem('ai_alandi_cloud_base_url','https://gateway.example.test/v1');
    localStorage.setItem('ai_alandi_cloud_model','notebook-e2e-model');
    localStorage.setItem('ai_api_key_alandi','notebook-e2e-key');
  });
  await page.route('https://gateway.example.test/**',async route=>{
    const request=route.request(),origin=request.headers().origin||'https://dorpnay.github.io';
    const cors={'access-control-allow-origin':origin,'access-control-allow-methods':'GET, POST, OPTIONS','access-control-allow-headers':'authorization,content-type','access-control-max-age':'600'};
    if(request.method()==='OPTIONS')return route.fulfill({status:204,headers:cors,body:''});
    if(request.url().endsWith('/v1/chat/completions')){outbound.push({authorization:request.headers().authorization,payload:request.postDataJSON()});return route.fulfill({status:200,headers:cors,contentType:'application/json',body:JSON.stringify({choices:[{message:{role:'assistant',content:'The selected pilot report recorded 42 participants [E1].'}}]})});}
    return route.fulfill({status:404,headers:cors,contentType:'application/json',body:'{}'});
  });
  page.on('dialog',dialog=>dialog.accept());
  await page.goto(NOTEBOOK_PATH,{waitUntil:'domcontentloaded'});
  await page.locator('#newNotebookName').fill('aServi source chat');
  await page.locator('#createNotebookButton').click();
  await page.locator('#noteTitle').fill('Selected pilot report');
  await page.locator('#noteBody').fill('The selected pilot report recorded 42 participants and used a twelve-week evaluation.');
  await page.locator('#saveNoteButton').click();
  await page.locator('#noteTitle').fill('Unselected budget note');
  await page.locator('#noteBody').fill('Unrelated budget allocation was 9000 units.');
  await page.locator('#saveNoteButton').click();
  const sourceId=await page.evaluate(async()=>{const n=(await window.AlandiNotebookStore.listNotebooks())[0];return(await window.AlandiNotebookStore.listItems(n.id)).find(x=>x.title==='Selected pilot report').id;});
  await page.locator('#sourcePicker label').filter({hasText:'Selected pilot report'}).locator('input').check();
  await page.locator('#sourceQuestion').fill('How many participants joined the pilot?');
  await page.locator('#askSourcesAiButton').click();
  await expect(page.locator('#sourceChatLog')).toContainText('42 participants');
  expect(outbound).toHaveLength(1);
  expect(outbound[0].authorization).toBe('Bearer notebook-e2e-key');
  expect(outbound[0].payload.model).toBe('notebook-e2e-model');
  expect(outbound[0].payload.tools).toBeUndefined();
  const sent=JSON.stringify(outbound[0].payload.messages);
  expect(sent).toContain('42 participants');
  expect(sent).not.toContain('9000 units');
  const turn=await page.evaluate(async()=>{const n=(await window.AlandiNotebookStore.listNotebooks())[0];return(await window.AlandiNotebookStore.listItems(n.id)).find(x=>x.type==='source_chat_turn');});
  expect(turn.selectedSourceIds).toEqual([sourceId]);
  expect(turn.evidence).toHaveLength(1);
  expect(turn.evidence[0].quote).toContain('42 participants');
  expect(turn.citationStatus).toBe('ids_resolved');
  expect(turn.citationValidationLevel).toBe('exact_evidence_id_membership_only');
  expect(turn.claimVerification).toBe('not_performed');
  const unresolvedTurn=await page.evaluate(async({sourceId,turn})=>{
    const notebook=(await window.AlandiNotebookStore.listNotebooks())[0];
    return window.AlandiNotebookStore.addSourceChatTurn(notebook.id,{
      question:'Does the selected report prove a different fact?',
      answer:'This unrelated claim is attributed to the source [E99].',
      model:'notebook-e2e-model',selectedSourceIds:[sourceId],
      selectedSourceHashes:turn.selectedSourceHashes,evidence:turn.evidence
    });
  },{sourceId,turn});
  expect(unresolvedTurn.citationStatus).toBe('unresolved');
  expect(unresolvedTurn.invalidCitationIds).toEqual(['E99']);
  expect(unresolvedTurn.claimVerification).toBe('not_performed');
  const reportDownloadPromise=page.waitForEvent('download');
  await page.locator('#exportEvidenceButton').click();
  const reportDownload=await reportDownloadPromise;
  expect(reportDownload.suggestedFilename()).toContain('anotebooki-evidence-');
  const reportStream=await reportDownload.createReadStream();
  let reportText=''; for await (const chunk of reportStream) reportText+=chunk.toString('utf8');
  const evidenceReport=JSON.parse(reportText);
  expect(evidenceReport.schema).toBe('alandi.notebook.evidence-report');
  expect(evidenceReport.schemaVersion).toBe(1);
  expect(evidenceReport.summary).toMatchObject({turnCount:2,currentEvidenceTurns:2,staleEvidenceTurns:0,unresolvedCitationTurns:1});
  expect(evidenceReport.turns[0].selectedSources[0].sha256).toMatch(/^[a-f0-9]{64}$/);
  expect(evidenceReport.turns[0].evidence[0].quote).toContain('42 participants');
  expect(evidenceReport.turns.some(x=>x.citationStatus==='ids_resolved'&&x.claimVerification==='not_performed')).toBe(true);
  expect(evidenceReport.turns.some(x=>x.citationStatus==='unresolved'&&x.invalidCitationIds.includes('E99'))).toBe(true);
  expect(reportText).not.toContain('9000 units');
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(page.locator('#sourceChatLog')).toContainText('The selected pilot report recorded 42 participants');
  await page.evaluate(id=>window.AlandiNotebookStore.deleteItem(id),sourceId);
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(page.locator('#sourceChatLog')).toContainText('Evidence is stale');
  const staleReportDownloadPromise=page.waitForEvent('download');
  await page.locator('#exportEvidenceButton').click();
  const staleReportDownload=await staleReportDownloadPromise,staleStream=await staleReportDownload.createReadStream();
  let staleText=''; for await (const chunk of staleStream) staleText+=chunk.toString('utf8');
  const staleReport=JSON.parse(staleText);
  expect(staleReport.summary.staleEvidenceTurns).toBe(2);
  expect(staleReport.turns.every(x=>x.evidenceCurrent===false)).toBe(true);
});


test('Notebook imports a verified local Kiwix article with archive provenance into local evidence', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('ai_ui_language_v1', 'en');
    localStorage.setItem('ai_alandi_cloud_base_url', 'https://api.example.test/v1');
    localStorage.setItem('ai_api_key_alandi', 'test-local-gateway-key');
    localStorage.setItem('ai_alandi_cloud_model', 'qwen3.5:4b');
  });
  const cors = {
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'authorization,content-type',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-max-age': '600'
  };
  await page.route('**/v1/**', async route => {
    const request = route.request();
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const path = new URL(request.url()).pathname;
    if (path.endsWith('/knowledge/kiwix/packs')) {
      return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({
        provider: 'kiwix', enabled: true, rag_enabled: true, availability: 'not_verified',
        packs: [{ id: 'wikipedia-en-full', title: 'Wikipedia English full', filename: 'wikipedia_en_all_nopic.zim',
          language_codes: ['eng'], size_bytes: 52690706555, sha256: 'a'.repeat(64), snapshot_date: '2026-06-17',
          content_license: 'Wikipedia text: CC BY-SA 4.0 and GFDL terms.', source_catalog_url: 'https://library.kiwix.org/catalog/v2/entries?category=wikipedia',
          availability: 'not_verified' }]
      }) });
    }
    if (path.endsWith('/knowledge/kiwix/search')) {
      return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({
        provider: 'kiwix', query: 'Apple', count: 1, pack: { id: 'wikipedia-en-full' },
        results: [{ title: 'Apple', article_path: 'A/Apple', source_uri: 'kiwix://wikipedia-en-full/A/Apple' }]
      }) });
    }
    if (path.endsWith('/knowledge/kiwix/article')) {
      return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({
        provider: 'kiwix',
        pack: { id: 'wikipedia-en-full', snapshot_date: '2026-06-17', language_codes: ['eng'],
          content_license: 'Wikipedia text: CC BY-SA 4.0 and GFDL terms.',
          source_catalog_url: 'https://library.kiwix.org/catalog/v2/entries?category=wikipedia',
          filename: 'wikipedia_en_all_nopic_2026-06.zim', size_bytes: 52690706555, sha256: 'a'.repeat(64) },
        article: { title: 'Apple', article_path: 'A/Apple', source_uri: 'https://en.wikipedia.org/wiki/Apple',
          source_uri_verified: true, text: 'Apple is a fruit and a widely cultivated tree. Apple trees produce edible fruit.',
          character_count: 78, raw_sha256: 'b'.repeat(64), raw_size_bytes: 2048, raw_content_type: 'text/html',
          untrusted_content: true, authors: [], item_license_url: 'https://creativecommons.org/licenses/by-sa/4.0/',
          truncated: false, indexable: true, indexing_block_reason: null,
          corpus_license: 'Wikipedia text: CC BY-SA 4.0 and GFDL terms.', snapshot_date: '2026-06-17',
          source_catalog_url: 'https://library.kiwix.org/catalog/v2/entries?category=wikipedia' }
      }) });
    }
    return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: JSON.stringify({ detail: 'Unexpected route' }) });
  });
  await page.goto(NOTEBOOK_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('#newNotebookName').fill('Offline knowledge');
  await page.locator('#createNotebookButton').click();
  await page.locator('#loadKiwixPacksButton').click();
  await expect(page.locator('#kiwixPack')).toBeEnabled();
  await page.locator('#kiwixPack').selectOption('wikipedia-en-full');
  await page.locator('#kiwixQuery').fill('Apple');
  await page.locator('#kiwixSearchButton').click();
  await expect(page.locator('#kiwixResults')).toContainText('Apple');
  await page.locator('#kiwixResults button').click();
  await expect(page.locator('#notebookItems')).toContainText('Apple');
  const rejectedLicense = await page.evaluate(async () => {
    const notebook = (await window.AlandiNotebookStore.listNotebooks())[0];
    const article = { title: 'Unsafe', text: 'Should not persist', source_uri: 'https://en.wikipedia.org/wiki/Unsafe',
      source_uri_verified: true, indexable: true, truncated: false, raw_sha256: 'c'.repeat(64),
      raw_size_bytes: 20, corpus_license: 'Public domain' };
    const pack = { id: 'wikipedia-en-full', filename: 'wikipedia.zim', size_bytes: 100,
      sha256: 'd'.repeat(64), content_license: 'Public domain' };
    try { await window.AlandiNotebookStore.addKiwixArticle(notebook.id, article, pack); return false; }
    catch { return true; }
  });
  expect(rejectedLicense).toBe(true);
  const rejectedHost = await page.evaluate(async () => {
    const notebook = (await window.AlandiNotebookStore.listNotebooks())[0];
    const article = { title: 'Unsafe', text: 'Should not persist', source_uri: 'https://outside.example/Unsafe',
      source_uri_verified: true, indexable: true, truncated: false, raw_sha256: 'e'.repeat(64),
      raw_size_bytes: 20, corpus_license: 'Wikipedia text: CC BY-SA 4.0 and GFDL terms.' };
    const pack = { id: 'wikipedia-en-full', filename: 'wikipedia.zim', size_bytes: 100,
      sha256: 'f'.repeat(64), content_license: 'Wikipedia text: CC BY-SA 4.0 and GFDL terms.' };
    try { await window.AlandiNotebookStore.addKiwixArticle(notebook.id, article, pack); return false; }
    catch { return true; }
  });
  expect(rejectedHost).toBe(true);
  const saved = await page.evaluate(async () => {
    const notebook = (await window.AlandiNotebookStore.listNotebooks())[0];
    return (await window.AlandiNotebookStore.listItems(notebook.id)).find(item => item.sourceType === 'kiwix');
  });
  expect(saved.sourceUri).toBe('https://en.wikipedia.org/wiki/Apple');
  expect(saved.sourceRecord.license).toContain('CC BY-SA 4.0');
  expect(saved.sourceRecord.provenance.source_archive_sha256).toBe('a'.repeat(64));
  expect(saved.provenance.originalBytesRetained).toBe(false);
  await page.locator('#sourcePicker input').check();
  await page.locator('#sourceQuestion').fill('What is Apple?');
  await page.locator('#askSourcesButton').click();
  await expect(page.locator('#sourceChatLog')).toContainText('Apple is a fruit');
});


test('Notebook previews Stack Exchange articles without indexing unverified per-post rights', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('ai_ui_language_v1', 'en');
    localStorage.setItem('ai_alandi_cloud_base_url', 'https://api.example.test/v1');
    localStorage.setItem('ai_api_key_alandi', 'test-local-gateway-key');
  });
  const cors = {
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'authorization,content-type',
    'access-control-allow-methods': 'GET,POST,OPTIONS'
  };
  await page.route('**/v1/**', async route => {
    const request = route.request();
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const path = new URL(request.url()).pathname;
    if (path.endsWith('/knowledge/kiwix/packs')) {
      return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({
        provider: 'kiwix', enabled: true, rag_enabled: true, availability: 'not_verified',
        packs: [{ id: 'stackoverflow-en-full', title: 'Stack Overflow English', filename: 'stackoverflow.com_en_all.zim',
          language_codes: ['eng'], size_bytes: 114855633696, sha256: 'a'.repeat(64), snapshot_date: '2026-07-01',
          content_license: 'User-contributed posts use per-post CC BY-SA versions; preserve author attribution, source URL and license notices.',
          source_catalog_url: 'https://library.kiwix.org/catalog/v2/entries?category=stackoverflow', availability: 'not_verified' }]
      }) });
    }
    if (path.endsWith('/knowledge/kiwix/search')) {
      return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({
        provider: 'kiwix', query: 'example', count: 1, pack: { id: 'stackoverflow-en-full' },
        results: [{ title: 'Example question', article_path: 'questions/1/example', source_uri: 'kiwix://stackoverflow-en-full/questions/1/example' }]
      }) });
    }
    if (path.endsWith('/knowledge/kiwix/article')) {
      return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({
        provider: 'kiwix',
        pack: { id: 'stackoverflow-en-full', snapshot_date: '2026-07-01', language_codes: ['eng'],
          content_license: 'User-contributed posts use per-post CC BY-SA versions; preserve author attribution, source URL and license notices.',
          source_catalog_url: 'https://library.kiwix.org/catalog/v2/entries?category=stackoverflow',
          filename: 'stackoverflow.com_en_all.zim', size_bytes: 114855633696, sha256: 'a'.repeat(64) },
        article: { title: 'Example question', article_path: 'questions/1/example',
          source_uri: 'https://stackoverflow.com/questions/1/example', source_uri_verified: true,
          text: 'Example post body. Per-post license and attribution are not yet verified.',
          raw_sha256: 'b'.repeat(64), raw_size_bytes: 1024, raw_content_type: 'text/html',
          untrusted_content: true, authors: ['Example author'],
          item_license_url: null, truncated: false, indexable: false,
          indexing_block_reason: 'item_level_license_and_attribution_not_verified' }
      }) });
    }
    return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: JSON.stringify({ detail: 'Unexpected route' }) });
  });
  await page.goto(NOTEBOOK_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('#newNotebookName').fill('Stack Overflow preview');
  await page.locator('#createNotebookButton').click();
  await page.locator('#loadKiwixPacksButton').click();
  await page.locator('#kiwixPack').selectOption('stackoverflow-en-full');
  await page.locator('#kiwixQuery').fill('example');
  await page.locator('#kiwixSearchButton').click();
  await page.locator('#kiwixResults button').click();
  await expect(page.locator('.kiwix-preview')).toContainText('Example post body.');
  await expect(page.locator('.kiwix-preview')).toContainText('Preview only');
  const stored = await page.evaluate(async () => {
    const notebook = (await window.AlandiNotebookStore.listNotebooks())[0];
    return (await window.AlandiNotebookStore.listItems(notebook.id)).some(item => item.sourceType === 'kiwix');
  });
  expect(stored).toBe(false);
});

test('Notebook backup import creates an isolated copy and remaps source evidence links', async ({ page }) => {
  await page.goto(NOTEBOOK_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('#newNotebookName').fill('Portable source notebook');
  await page.locator('#createNotebookButton').click();
  await page.locator('#noteTitle').fill('Portable evidence');
  const sourceText = 'A portable source contains a stable fact for evidence transfer.';
  await page.locator('#noteBody').fill(sourceText);
  await page.locator('#saveNoteButton').click();
  const sourceId = await page.evaluate(async text => {
    const notebook = (await window.AlandiNotebookStore.listNotebooks())[0];
    const item = (await window.AlandiNotebookStore.listItems(notebook.id)).find(value => value.type === 'note');
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    const sha256 = Array.from(new Uint8Array(digest), part => part.toString(16).padStart(2, '0')).join('');
    await window.AlandiNotebookStore.addSourceChatTurn(notebook.id, {
      question: 'What is the stable fact?',
      answer: 'The source contains a stable fact [E1].',
      model: 'portable-e2e',
      selectedSourceIds: [item.id],
      selectedSourceHashes: { [item.id]: sha256 },
      evidence: [{ id: 'E1', sourceId: item.id, sourceHash: sha256, startOffset: 0,
        endOffset: Array.from(text).length, quote: text }]
    });
    await window.AlandiNotebookStore.updateNotebook(notebook.id, {
      projectId: 'project-from-another-device',
      chatId: 'chat-from-another-device'
    });
    return item.id;
  }, sourceText);
  const exported = await page.evaluate(async () => {
    const notebook = (await window.AlandiNotebookStore.listNotebooks())[0];
    return window.AlandiNotebookStore.exportNotebook(notebook.id);
  });
  expect(exported.notebook.id).toBeTruthy();
  expect(exported.items).toHaveLength(2);
  const imported = await page.evaluate(bundle => window.AlandiNotebookStore.importNotebook(bundle), exported);
  expect(imported.notebook.id).not.toBe(exported.notebook.id);
  expect(imported.notebook.projectId).toBeNull();
  expect(imported.notebook.chatId).toBeNull();
  expect(imported.notebook.autoTransfer).toBe(false);
  expect(imported.itemCount).toBe(2);
  const importedNote = imported.items.find(item => item.type === 'note');
  const importedTurn = imported.items.find(item => item.type === 'source_chat_turn');
  expect(importedNote.id).not.toBe(sourceId);
  expect(importedNote.notebookId).toBe(imported.notebook.id);
  expect(importedNote.body).toContain('stable fact');
  expect(importedTurn.selectedSourceIds).toEqual([importedNote.id]);
  expect(importedTurn.selectedSourceHashes[importedNote.id]).toMatch(/^[a-f0-9]{64}$/);
  expect(importedTurn.evidence[0].sourceId).toBe(importedNote.id);
  expect(importedTurn.evidence[0].quote).toBe(sourceText);
  const notebooks = await page.evaluate(() => window.AlandiNotebookStore.listNotebooks());
  expect(notebooks.filter(item => item.title === 'Portable source notebook')).toHaveLength(2);
});

test('Notebook lifecycle supports rename, reversible archive and restore without deleting sources', async ({ page }) => {
  await page.goto(NOTEBOOK_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('#newNotebookName').fill('Lifecycle notebook');
  await page.locator('#createNotebookButton').click();
  await page.locator('#noteTitle').fill('Retained note');
  await page.locator('#noteBody').fill('This note must survive archive and restore.');
  await page.locator('#saveNoteButton').click();
  await page.locator('#renameNotebookTitle').fill('Renamed lifecycle notebook');
  await page.locator('#renameNotebookButton').click();
  await expect(page.locator('#activeNotebookTitle')).toHaveText('Renamed lifecycle notebook');
  await page.locator('#archiveNotebookButton').click();
  await expect(page.locator('#notebookList')).not.toContainText('Renamed lifecycle notebook');
  const archivedGuards = await page.evaluate(async () => {
    const archived = (await window.AlandiNotebookStore.listArchivedNotebooks())[0];
    let renameRejected = false, duplicateArchiveRejected = false, addRejected = false, updateRejected = false, deleteRejected = false;
    const items = await window.AlandiNotebookStore.listItems(archived.id);
    try { await window.AlandiNotebookStore.renameNotebook(archived.id, 'Should not rename while archived'); } catch { renameRejected = true; }
    try { await window.AlandiNotebookStore.archiveNotebook(archived.id); } catch { duplicateArchiveRejected = true; }
    try { await window.AlandiNotebookStore.addNote(archived.id, 'Forbidden', 'Archived notebooks are read-only.'); } catch { addRejected = true; }
    try { await window.AlandiNotebookStore.updateNotebook(archived.id, { projectId: 'unexpected' }); } catch { updateRejected = true; }
    try { await window.AlandiNotebookStore.deleteItem(items[0].id); } catch { deleteRejected = true; }
    const events = await window.AlandiNotebookStore.listEvents(archived.id);
    return { renameRejected, duplicateArchiveRejected, addRejected, updateRejected, deleteRejected,
      itemCount: (await window.AlandiNotebookStore.listItems(archived.id)).length, originalItemCount: items.length,
      events: events.map(event => event.type) };
  });
  expect(archivedGuards.renameRejected).toBe(true);
  expect(archivedGuards.duplicateArchiveRejected).toBe(true);
  expect(archivedGuards.addRejected).toBe(true);
  expect(archivedGuards.updateRejected).toBe(true);
  expect(archivedGuards.deleteRejected).toBe(true);
  expect(archivedGuards.itemCount).toBe(archivedGuards.originalItemCount);
  expect(archivedGuards.events).toContain('notebook_renamed');
  expect(archivedGuards.events).toContain('notebook_archived');
  await page.locator('#toggleArchivedButton').click();
  const archivedRow = page.locator('#archivedNotebookList .notebook-row').filter({ hasText: 'Renamed lifecycle notebook' });
  await expect(archivedRow).toBeVisible();
  await archivedRow.locator('button').click();
  await expect(page.locator('#notebookList')).toContainText('Renamed lifecycle notebook');
  const restoreGuard = await page.evaluate(async () => {
    const notebook = (await window.AlandiNotebookStore.listNotebooks()).find(item => item.title === 'Renamed lifecycle notebook');
    try { await window.AlandiNotebookStore.restoreNotebook(notebook.id); return false; } catch { return true; }
  });
  expect(restoreGuard).toBe(true);
  const retained = await page.evaluate(async () => {
    const notebook = (await window.AlandiNotebookStore.listNotebooks()).find(item => item.title === 'Renamed lifecycle notebook');
    return (await window.AlandiNotebookStore.listItems(notebook.id)).some(item => item.title === 'Retained note');
  });
  expect(retained).toBe(true);
});


test('Notebook archive and item writes remain atomic across tabs', async ({ page }) => {
  const peer = await page.context().newPage();
  await Promise.all([
    page.goto(NOTEBOOK_PATH, { waitUntil: 'domcontentloaded' }),
    peer.goto(NOTEBOOK_PATH, { waitUntil: 'domcontentloaded' })
  ]);

  const outcomes = [];
  for (let index = 0; index < 8; index += 1) {
    const notebookId = await page.evaluate(async index => {
      const notebook = await window.AlandiNotebookStore.createNotebook('Concurrent archive ' + index);
      await window.AlandiNotebookStore.addNote(notebook.id, 'Seed note', 'Keep this source after archiving.');
      return notebook.id;
    }, index);

    const [archiveSucceeded, addSucceeded] = await Promise.all([
      page.evaluate(id => window.AlandiNotebookStore.archiveNotebook(id).then(() => true, () => false), notebookId),
      peer.evaluate(id => window.AlandiNotebookStore.addNote(id, 'Concurrent note', 'This write must serialize with archive.').then(() => true, () => false), notebookId)
    ]);
    const snapshot = await page.evaluate(async id => {
      const notebook = await window.AlandiNotebookStore.getNotebook(id);
      const items = await window.AlandiNotebookStore.listItems(id);
      return {
        archived: Boolean(notebook && notebook.archivedAt),
        seedRetained: items.some(item => item.title === 'Seed note'),
        concurrentWriteRetained: items.some(item => item.title === 'Concurrent note')
      };
    }, notebookId);
    outcomes.push({ archiveSucceeded, addSucceeded, ...snapshot });
  }

  await peer.close();
  expect(outcomes.every(result =>
    result.archiveSucceeded && result.archived && result.seedRetained
      && result.concurrentWriteRetained === result.addSucceeded
  )).toBe(true);
});
