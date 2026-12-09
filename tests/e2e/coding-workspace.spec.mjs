import { test, expect } from '@playwright/test';

async function setWorkspaceEditorValue(page, value) {
  await page.evaluate(text => {
    const host = document.querySelector('#editors .ace_editor');
    if (host && window.ace) {
      window.ace.edit(host).setValue(text, -1);
      return;
    }
    const textarea = document.querySelector('#editors textarea:not([hidden])');
    if (!textarea) throw new Error('Workspace editor is unavailable.');
    textarea.value = text;
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
}


test('aCodingi stages and writes a new nested project file only after reviewed approval', async ({ page }) => {
  await page.goto('/workspace/', { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const files = new Map();
    const makeDirectory = (name, parent = null) => ({
      kind: 'directory', name, parent, children: new Map(),
      async queryPermission(){ return 'granted'; },
      async requestPermission(){ return 'granted'; },
      async getDirectoryHandle(child, options = {}) {
        if (!this.children.has(child)) {
          if (!options.create) { const error = new Error('missing'); error.name = 'NotFoundError'; throw error; }
          this.children.set(child, makeDirectory(child, this));
        }
        const value = this.children.get(child);
        if (value.kind !== 'directory') { const error = new Error('not a directory'); error.name = 'TypeMismatchError'; throw error; }
        return value;
      },
      async getFileHandle(child, options = {}) {
        if (!this.children.has(child)) {
          if (!options.create) { const error = new Error('missing'); error.name = 'NotFoundError'; throw error; }
          const value = makeFile(child, this, '');
          this.children.set(child, value);
        }
        const value = this.children.get(child);
        if (value.kind !== 'file') { const error = new Error('not a file'); error.name = 'TypeMismatchError'; throw error; }
        return value;
      },
      async removeEntry(child) {
        if (!this.children.has(child)) { const error = new Error('missing'); error.name = 'NotFoundError'; throw error; }
        this.children.delete(child);
      },
      async *entries(){ for (const item of this.children.entries()) yield item; }
    });
    const makeFile = (name, parent, content) => ({
      kind:'file',name,parent,content,
      async queryPermission(){return 'granted';},
      async requestPermission(){return 'granted';},
      async getFile(){const value=this.content;return {size:new TextEncoder().encode(value).length,type:'text/plain',lastModified:0,async arrayBuffer(){return new TextEncoder().encode(value).buffer;}};},
      async createWritable(){const owner=this;return {async write(value){owner.content=String(value);},async close(){},async abort(){}};}
    });
    const provider = new window.AlandiBrowserLocalProvider.BrowserLocalProvider();
    provider.rootHandle = makeDirectory('project');
    const prepared = await provider.prepareBatch([{path:'src/main.js',operation:'create',content:'export const answer = 42;'}]);
    const beforeApproval = await provider.rootHandle.getDirectoryHandle('src').catch(error => null);
    const approval = await provider.commitBatch(prepared.id,{
      createRecoverySnapshot:true,
      confirm:async preview => preview.files.length===1&&preview.files[0].operation==='create'&&preview.files[0].path==='src/main.js'
    });
    const created = await provider.rootHandle.getDirectoryHandle('src').then(dir=>dir.getFileHandle('main.js'));
    return {beforeApproval:Boolean(beforeApproval),content:created.content,createdFiles:approval.createdFiles,filesWritten:approval.filesWritten};
  });
  expect(result.beforeApproval).toBe(false);
  expect(result.content).toBe('export const answer = 42;');
  expect(result.createdFiles).toEqual(['src/main.js']);
  expect(result.filesWritten).toBe(1);
});

test('aCodingi refuses a pre-existing path and does not overwrite it', async ({ page }) => {
  await page.goto('/workspace/', { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const makeFile = (name, content) => ({
      kind:'file',name,content,
      async queryPermission(){return 'granted';},
      async requestPermission(){return 'granted';},
      async getFile(){const value=this.content;return {size:value.length,async arrayBuffer(){return new TextEncoder().encode(value).buffer;}};}
    });
    const root={kind:'directory',name:'project',children:new Map([['main.js',makeFile('main.js','keep me')]]),
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getFileHandle(name,options={}){if(!this.children.has(name)){if(!options.create){const error=new Error('missing');error.name='NotFoundError';throw error;}this.children.set(name,makeFile(name,''));}return this.children.get(name);},
      async getDirectoryHandle(){const error=new Error('missing');error.name='NotFoundError';throw error;}};
    const provider=new window.AlandiBrowserLocalProvider.BrowserLocalProvider();provider.rootHandle=root;
    try{await provider.prepareBatch([{path:'main.js',operation:'create',content:'overwrite'}]);return {rejected:false,content:root.children.get('main.js').content};}
    catch(error){return {rejected:true,content:root.children.get('main.js').content,message:error.message};}
  });
  expect(result.rejected).toBe(true);
  expect(result.content).toBe('keep me');
});

test('aCodingi can still edit explicitly selected files without a folder root', async ({ page }) => {
  await page.goto('/workspace/', { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const file = {
      kind:'file',name:'selected.js',content:'before',
      async queryPermission(){return 'granted';},
      async requestPermission(){return 'granted';},
      async getFile(){const value=this.content;return {size:value.length,async arrayBuffer(){return new TextEncoder().encode(value).buffer;}};},
      async createWritable(){const owner=this;return {async write(value){owner.content=String(value);},async close(){},async abort(){}};}
    };
    const provider=new window.AlandiBrowserLocalProvider.BrowserLocalProvider();
    provider.fileHandles.set('@selected/selected.js',file);
    const prepared=await provider.prepareBatch([{path:'@selected/selected.js',handle:file,content:'after'}]);
    const result=await provider.commitBatch(prepared.id,{createRecoverySnapshot:true,confirm:async()=>true});
    return {content:file.content,written:result.filesWritten,created:result.createdFiles};
  });
  expect(result).toEqual({content:'after',written:1,created:[]});
});

test('aCodingi recovery removes newly created files and preserves the rest of the project', async ({ page }) => {
  await page.goto('/workspace/', { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const makeFile = (name,parent,content) => ({
      kind:'file',name,parent,content,
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getFile(){const value=this.content;return {size:new TextEncoder().encode(value).length,async arrayBuffer(){return new TextEncoder().encode(value).buffer;}};},
      async createWritable(){const owner=this;return {async write(value){owner.content=String(value);},async close(){},async abort(){}};}
    });
    const makeDir=(name,parent=null)=>({
      kind:'directory',name,parent,children:new Map(),
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getDirectoryHandle(key,options={}){if(!this.children.has(key)){if(!options.create){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.set(key,makeDir(key,this));}return this.children.get(key);},
      async getFileHandle(key,options={}){if(!this.children.has(key)){if(!options.create){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.set(key,makeFile(key,this,''));}return this.children.get(key);},
      async removeEntry(key){if(!this.children.has(key)){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.delete(key);},
      async *entries(){for(const pair of this.children.entries())yield pair;}
    });
    const root=makeDir('project');
    const existing=makeFile('README.md',root,'keep');
    root.children.set('README.md',existing);
    const provider=new window.AlandiBrowserLocalProvider.BrowserLocalProvider();provider.rootHandle=root;
    const prepared=await provider.prepareBatch([{path:'src/new.js',operation:'create',content:'export const x = 1;'}]);
    const committed=await provider.commitBatch(prepared.id,{createRecoverySnapshot:true,confirm:async()=>true});
    const dir=await root.getDirectoryHandle('src'),created=await dir.getFileHandle('new.js');
    created.content='changed after write';
    const restored=await provider.restoreBatch(committed.snapshotId,{rootHandle:root,confirm:async preview=>preview.files[0].operation==='create'});
    const missing=await dir.getFileHandle('new.js').then(()=>false).catch(error=>error.name==='NotFoundError');
    return {missing,readme:existing.content,removed:restored.removedCreatedFiles};
  });
  expect(result).toEqual({missing:true,readme:'keep',removed:1});
});

test('aCodingi refuses to overwrite a file created after the diff preview', async ({ page }) => {
  await page.goto('/workspace/', { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const makeFile=(name,parent,content)=>({kind:'file',name,parent,content,
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getFile(){const value=this.content;return {size:value.length,async arrayBuffer(){return new TextEncoder().encode(value).buffer;}};},
      async createWritable(){const owner=this;return {async write(value){owner.content=String(value);},async close(){},async abort(){}};}});
    const root={kind:'directory',name:'project',children:new Map(),
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getDirectoryHandle(name,options={}){if(!this.children.has(name)){if(!options.create){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.set(name,{kind:'directory',name,children:new Map(),async getFileHandle(file,opts={}){if(!this.children.has(file)){if(!opts.create){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.set(file,makeFile(file,this,''));}return this.children.get(file);},async getDirectoryHandle(){const e=new Error('missing');e.name='NotFoundError';throw e;}});}return this.children.get(name);},
      async getFileHandle(name,options={}){if(!this.children.has(name)){if(!options.create){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.set(name,makeFile(name,this,''));}return this.children.get(name);}};
    const provider=new window.AlandiBrowserLocalProvider.BrowserLocalProvider();provider.rootHandle=root;
    const prepared=await provider.prepareBatch([{path:'src/main.js',operation:'create',content:'new'}]);
    const directory=await root.getDirectoryHandle('src',{create:true});
    const existing=makeFile('main.js',directory,'do not overwrite');directory.children.set('main.js',existing);
    try{await provider.commitBatch(prepared.id,{createRecoverySnapshot:true,confirm:async()=>true});return {rejected:false,content:existing.content};}
    catch(error){return {rejected:true,content:existing.content,message:error.message};}
  });
  expect(result.rejected).toBe(true);
  expect(result.content).toBe('do not overwrite');
});

test('aCodingi blocks secret-bearing env file creation and oversized files', async ({ page }) => {
  await page.goto('/workspace/', { waitUntil: 'domcontentloaded' });
  const result=await page.evaluate(async()=>{
    const root={kind:'directory',name:'project',async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},async getDirectoryHandle(){const e=new Error('missing');e.name='NotFoundError';throw e;},async getFileHandle(){const e=new Error('missing');e.name='NotFoundError';throw e;}};
    const provider=new window.AlandiBrowserLocalProvider.BrowserLocalProvider();provider.rootHandle=root;
    const secret=await provider.prepareBatch([{path:'.env',operation:'create',content:'API_KEY=secret'}]).then(()=>false).catch(()=>true);
    const large=await provider.prepareBatch([{path:'large.txt',operation:'create',content:'x'.repeat(2097153)}]).then(()=>false).catch(()=>true);
    return {secret,large};
  });
  expect(result).toEqual({secret:true,large:true});
});

test('aCodingi UI creates a new nested file after explicit diff and recovery approval', async ({ page }) => {
  await page.addInitScript(() => {
    const makeFile=(name,parent,content)=>({kind:'file',name,parent,content,
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getFile(){const value=this.content;return {size:new TextEncoder().encode(value).length,type:'text/plain',lastModified:0,async arrayBuffer(){return new TextEncoder().encode(value).buffer;}};},
      async createWritable(){const owner=this;return {async write(value){owner.content=String(value);},async close(){},async abort(){}};}});
    const makeDir=(name,parent=null)=>({kind:'directory',name,parent,children:new Map(),
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getDirectoryHandle(key,options={}){if(!this.children.has(key)){if(!options.create){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.set(key,makeDir(key,this));}return this.children.get(key);},
      async getFileHandle(key,options={}){if(!this.children.has(key)){if(!options.create){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.set(key,makeFile(key,this,''));}return this.children.get(key);},
      async *entries(){for(const pair of this.children.entries())yield pair;},
      async removeEntry(key){if(!this.children.has(key)){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.delete(key);}
    });
    window.__aLandiMockWorkspaceRoot=makeDir('project');
    window.showDirectoryPicker=async()=>window.__aLandiMockWorkspaceRoot;
  });
  await page.goto('/workspace/', { waitUntil: 'domcontentloaded' });
  await page.locator('#chooseFolder').click();
  await expect(page.locator('#workspaceStatus')).toContainText('выбрана');
  await page.locator('#newFilePath').fill('src/index.js');
  await page.locator('#addNewFile').click();
  await expect(page.locator('#editors .ace_editor')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.ace?.version)).toBe('1.45.2');
  await expect.poll(() => page.evaluate(() => document.querySelector('#editors .ace_editor')?.dataset.aceMode)).toBe('javascript');
  await expect.poll(() => page.evaluate(() => {
    const node = document.querySelector('#editors .ace_editor');
    return node && window.ace.edit(node).session.getMode().$id;
  })).toBe('ace/mode/javascript');
  expect(await page.evaluate(() => new URL(window.ace.config.get('basePath')).origin === location.origin)).toBe(true);
  const source='export function greet(name) { return "Hello, " + name; }';
  await setWorkspaceEditorValue(page, source);
  await page.locator('#previewChanges').click();
  await expect(page.locator('#diffPanel')).toBeVisible();
  await expect(page.locator('#diffList')).toContainText('src/index.js');
  await page.locator('#recoveryConsent').check();
  await page.locator('#writeChanges').click();
  await expect(page.locator('#approvalDialog')).toBeVisible();
  await page.locator('#approveAction').click();
  await expect(page.locator('#workspaceStatus')).toContainText('Создано новых: 1');
  const saved=await page.evaluate(async()=>window.__aLandiMockWorkspaceRoot.getDirectoryHandle('src').then(dir=>dir.getFileHandle('index.js')).then(file=>file.content));
  expect(saved).toBe(source);
  await setWorkspaceEditorValue(page, source+'\\n// second edit');
  await page.locator('#previewChanges').click();
  await page.locator('#recoveryConsent').check();
  await page.locator('#writeChanges').click();
  await page.locator('#approveAction').click();
  const updated=await page.evaluate(async()=>window.__aLandiMockWorkspaceRoot.getDirectoryHandle('src').then(dir=>dir.getFileHandle('index.js')).then(file=>file.content));
  expect(updated).toBe(source+'\\n// second edit');
});


test('workspace file tree search, rename, delete and recovery stay local until approval', async ({ page }) => {
  await page.addInitScript(() => {
    const makeFile = (name, content) => ({
      kind:'file',name,content,
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getFile(){return new File([this.content],this.name,{type:'text/plain'});},
      async createWritable(){const owner=this;return {async write(value){owner.content=String(value);},async close(){},async abort(){}};}
    });
    const makeDirectory = (name) => ({
      kind:'directory',name,children:new Map(),
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getDirectoryHandle(key,options={}){if(!this.children.has(key)){if(!options.create){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.set(key,makeDirectory(key));}return this.children.get(key);},
      async getFileHandle(key,options={}){if(!this.children.has(key)){if(!options.create){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.set(key,makeFile(key,''));}return this.children.get(key);},
      async removeEntry(key){if(!this.children.has(key)){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.delete(key);},
      async *entries(){for(const pair of this.children.entries())yield pair;}
    });
    const root=makeDirectory('project'),src=makeDirectory('src');
    src.children.set('main.js',makeFile('main.js','export const value = 1;'));
    root.children.set('src',src);
    root.children.set('README.md',makeFile('README.md','# local project'));
    root.children.set('.env',makeFile('.env','SECRET=private'));
    window.__workspaceRoot=root;
    window.showDirectoryPicker=async()=>root;
  });
  await page.goto('/workspace/');
  await page.locator('#chooseFolder').click();
  await expect(page.locator('#fileList .tree-folder summary')).toContainText('src');
  await expect(page.locator('#fileList')).not.toContainText('.env');
  await page.locator('#fileSearch').fill('main.js');
  await expect(page.locator('#fileList .file-row')).toHaveCount(1);
  await page.locator('[data-action="rename-file"][data-path="src/main.js"]').click();
  await expect(page.locator('#renameDialog')).toBeVisible();
  await page.locator('#renameFilePath').fill('src/app.js');
  await page.locator('#confirmRename').click();
  await expect(page.locator('#pendingFileOperations')).toContainText('src/main.js');
  await expect(page.locator('#pendingFileOperations')).toContainText('src/app.js');
  const beforeRename = await page.evaluate(async () => {
    const dir=await window.__workspaceRoot.getDirectoryHandle('src');
    return {old:dir.children.has('main.js'),next:dir.children.has('app.js')};
  });
  expect(beforeRename).toEqual({old:true,next:false});
  await page.locator('#previewChanges').click();
  await expect(page.locator('#diffPanel')).toBeVisible();
  await page.locator('#recoveryConsent').check();
  await page.locator('#writeChanges').click();
  await expect(page.locator('#approvalDialog')).toBeVisible();
  await page.locator('#approveAction').click();
  await expect.poll(()=>page.evaluate(async()=>{
    const dir=await window.__workspaceRoot.getDirectoryHandle('src');
    return {old:dir.children.has('main.js'),next:dir.children.get('app.js')?.content||''};
  })).toEqual({old:false,next:'export const value = 1;'});

  await page.locator('#fileSearch').fill('README.md');
  await expect(page.locator('#fileList .file-row')).toHaveCount(1);
  await page.locator('[data-action="delete-file"][data-path="README.md"]').click();
  await expect(page.locator('#pendingFileOperations')).toContainText('README.md');
  expect(await page.evaluate(()=>window.__workspaceRoot.children.has('README.md'))).toBe(true);
  await page.locator('#previewChanges').click();
  await page.locator('#recoveryConsent').check();
  await page.locator('#writeChanges').click();
  await expect(page.locator('#approvalDialog')).toBeVisible();
  await page.locator('#approveAction').click();
  await expect.poll(()=>page.evaluate(()=>window.__workspaceRoot.children.has('README.md'))).toBe(false);

  const deleteSnapshot=page.locator('.recovery-row').filter({hasText:'README.md'}).first();
  await deleteSnapshot.locator('button').click();
  await expect(page.locator('#approvalDialog')).toBeVisible();
  await page.locator('#approveAction').click();
  await expect.poll(()=>page.evaluate(()=>window.__workspaceRoot.children.has('README.md'))).toBe(true);
  const restored=await page.evaluate(()=>window.__workspaceRoot.children.get('README.md').content);
  expect(restored).toBe('# local project');
});


test('aCodingi stages first-party starter templates locally and writes only after diff approval', async ({ page }) => {
  await page.addInitScript(() => {
    const makeFile=(name,parent,content)=>({kind:'file',name,parent,content,
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getFile(){const value=this.content;return {size:new TextEncoder().encode(value).length,type:'text/plain',lastModified:0,async arrayBuffer(){return new TextEncoder().encode(value).buffer;}};},
      async createWritable(){const owner=this;return {async write(value){owner.content=String(value);},async close(){},async abort(){}};}});
    const makeDir=(name,parent=null)=>({kind:'directory',name,parent,children:new Map(),
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getDirectoryHandle(key,options={}){if(!this.children.has(key)){if(!options.create){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.set(key,makeDir(key,this));}return this.children.get(key);},
      async getFileHandle(key,options={}){if(!this.children.has(key)){if(!options.create){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.set(key,makeFile(key,this,''));}return this.children.get(key);},
      async removeEntry(key){if(!this.children.has(key)){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.delete(key);},
      async *entries(){for(const pair of this.children.entries())yield pair;}
    });
    window.__starterRoot=makeDir('project');
    window.showDirectoryPicker=async()=>window.__starterRoot;
  });
  await page.goto('/workspace/');
  await page.locator('#chooseFolder').click();
  await page.locator('#starterTemplate').selectOption('static-web');
  await page.locator('#stageStarter').click();
  await expect(page.locator('#editors .editor')).toHaveCount(5);
  expect(await page.evaluate(()=>window.__starterRoot.children.size)).toBe(0);
  await page.locator('#previewChanges').click();
  await expect(page.locator('#diffPanel')).toBeVisible();
  await expect(page.locator('#diffList')).toContainText('src/main.js');
  await page.locator('#recoveryConsent').check();
  await page.locator('#writeChanges').click();
  await expect(page.locator('#approvalDialog')).toBeVisible();
  await page.locator('#approveAction').click();
  const result=await page.evaluate(async()=>{
    const root=window.__starterRoot;
    const read=async path=>{
      const parts=path.split('/');
      let dir=root;
      for(const part of parts.slice(0,-1))dir=await dir.getDirectoryHandle(part);
      return (await dir.getFileHandle(parts.at(-1))).content;
    };
    return {files:root.children.size,readme:await read('README.md'),script:await read('src/main.js')};
  });
  expect(result.files).toBe(4);
  expect(result.readme).toContain('No build step');
  expect(result.script).toContain('Edit src/main.js');
});

test('Coding Workspace activity stores only starter template metadata, never template contents', async ({ page }) => {
  await page.goto('/workspace/');
  const details=await page.evaluate(async()=>{
    const store=window.AlandiCodingWorkspaceStore;
    await store.ensureWorkspace('starter-metadata-test');
    await store.recordEvent('starter-metadata-test','starter_template_staged',{
      templateId:'static-web',templateVersion:'1.0.0',count:5,content:'private source must not persist'
    });
    const events=await store.listEvents('starter-metadata-test');
    return events.at(-1).details;
  });
  expect(details).toEqual({templateId:'static-web',templateVersion:'1.0.0',count:5});
});


test('aCodingi capability registry distinguishes implemented, deferred and unavailable tools', async ({ page }) => {
  await page.goto('/workspace/');
  const catalog=page.locator('#codingCapabilityCatalog');
  await expect(catalog).toBeVisible();
  expect(await catalog.evaluate(element=>element.open)).toBe(false);
  await catalog.locator('summary').click();
  const rows=page.locator('#codingCapabilityList .capability-row');
  await expect(rows).toHaveCount(11);
  await expect(rows.filter({has:page.getByText('Syntax editor and completion')})).toContainText('1.45.2');
  await expect(rows.filter({has:page.getByText('Workbox InjectManifest')})).toContainText('DEFER');
  await expect(rows.filter({has:page.getByText('Run, build and debug')})).toContainText('Unavailable');
  const data=await page.evaluate(()=>window.AlandiCodingCapabilities.list().map(item=>({id:item.id,status:item.status,verdict:item.verdict,url:item.url||null})));
  expect(data.find(item=>item.id==='syntax-editor')).toMatchObject({status:'available',verdict:'ADAPT'});
  expect(data.find(item=>item.id==='workbox-inject-manifest')).toMatchObject({status:'deferred',verdict:'DEFER'});
  expect(data.find(item=>item.id==='runtime-execution')).toMatchObject({status:'unavailable',verdict:'UNAVAILABLE'});
  const link=page.locator('#codingCapabilityList a[href*="ajaxorg/ace-builds"]');
  await expect(link).toHaveAttribute('rel','noopener noreferrer');
});
