import { test, expect } from '@playwright/test';

test('Browser Local previews exact multi-file diffs, requires approval, and restores snapshots', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.addScriptTag({ url: '/assets/js/browser-local-provider.js' });

  const result = await page.evaluate(async () => {
    const { BrowserLocalProvider } = window.AlandiBrowserLocalProvider;
    class MockFileHandle {
      constructor(name, content) { this.kind = 'file'; this.name = name; this.content = content; }
      async queryPermission() { return 'granted'; }
      async getFile() { return new File([this.content], this.name, { type: 'text/plain' }); }
      async createWritable() {
        let staged = '';
        return {
          write: async value => { staged = String(value); },
          close: async () => { this.content = staged; },
          abort: async () => {}
        };
      }
    }
    class MockDirectoryHandle {
      constructor(entries) { this.kind = 'directory'; this.name = 'workspace'; this.items = entries; }
      async queryPermission() { return 'granted'; }
      async *entries() { for (const entry of this.items) yield entry; }
      async getFileHandle(name) { return this.items.find(([key]) => key === name)?.[1]; }
      async getDirectoryHandle(name) { return this.items.find(([key]) => key === name)?.[1]; }
    }

    const first = new MockFileHandle('a.txt', 'alpha\nbeta\n');
    const second = new MockFileHandle('b.txt', 'one\ntwo\n');
    const root = new MockDirectoryHandle([['a.txt', first], ['b.txt', second]]);
    const provider = new BrowserLocalProvider();
    provider.rootHandle = root;

    const listed = await provider.listFiles();
    const read = await provider.readFiles(['a.txt', 'b.txt']);
    const prepared = await provider.prepareBatch([
      { path: 'a.txt', content: 'alpha\nchanged\n' },
      { path: 'b.txt', content: 'one\nupdated\n' }
    ]);
    const beforeApproval = [first.content, second.content];
    const exactDiff = prepared.files[0].diff;
    let rejected = false;
    try {
      await provider.commitBatch(prepared.id, {
        createRecoverySnapshot: true,
        confirm: async preview => preview.files.length === 2 && false
      });
    } catch (error) { rejected = /not confirmed/.test(error.message); }
    const afterRejectedApproval = [first.content, second.content];

    const result = await provider.commitBatch(prepared.id, {
      createRecoverySnapshot: true,
      confirm: async preview => preview.files.length === 2 &&
        preview.createsLocalRecoveryCopy === true &&
        preview.storage.includes('not uploaded')
    });
    const afterWrite = [first.content, second.content];
    const restored = await provider.restoreBatch(result.snapshotId, {
      rootHandle: root,
      confirm: async preview => preview.files.length === 2 &&
        preview.files.every(file => file.diff.includes('restored/'))
    });

    return {
      listed: listed.map(file => file.path),
      read: read.map(file => file.text),
      beforeApproval,
      exactDiff,
      rejected,
      afterRejectedApproval,
      afterWrite,
      restored: [first.content, second.content],
      restoredCount: restored.filesRestored,
      snapshots: (await provider.listRecoverySnapshots()).length
    };
  });

  expect(result.listed).toEqual(['a.txt', 'b.txt']);
  expect(result.read).toEqual(['alpha\nbeta\n', 'one\ntwo\n']);
  expect(result.beforeApproval).toEqual(['alpha\nbeta\n', 'one\ntwo\n']);
  expect(result.exactDiff).toContain('-beta');
  expect(result.exactDiff).toContain('+changed');
  expect(result.rejected).toBe(true);
  expect(result.afterRejectedApproval).toEqual(result.beforeApproval);
  expect(result.afterWrite).toEqual(['alpha\nchanged\n', 'one\nupdated\n']);
  expect(result.restored).toEqual(result.beforeApproval);
  expect(result.restoredCount).toBe(2);
  expect(result.snapshots).toBe(1);
});

test('Browser Local refuses a write when a file changes after diff preview', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.addScriptTag({ url: '/assets/js/browser-local-provider.js' });

  const result = await page.evaluate(async () => {
    const { BrowserLocalProvider } = window.AlandiBrowserLocalProvider;
    const file = {
      kind: 'file', name: 'note.txt', content: 'before',
      async queryPermission() { return 'granted'; },
      async getFile() { return new File([this.content], this.name); },
      async createWritable() {
        let staged = '';
        return { write: async value => { staged = String(value); }, close: async () => { this.content = staged; } };
      }
    };
    const provider = new BrowserLocalProvider();
    const prepared = await provider.prepareBatch([{ path: 'note.txt', handle: file, content: 'after' }]);
    file.content = 'changed elsewhere';
    let message = '';
    try {
      await provider.commitBatch(prepared.id, {
        createRecoverySnapshot: true,
        confirm: async () => true
      });
    } catch (error) { message = error.message; }
    return { message, content: file.content };
  });

  expect(result.message).toContain('changed after diff preview');
  expect(result.content).toBe('changed elsewhere');
});


test('Coder Workspace UI edits a user-selected file only after diff and recovery approval', async ({ page }) => {
  await page.addInitScript(() => {
    class MockFileHandle {
      constructor(name, content) { this.kind = 'file'; this.name = name; this.content = content; }
      async queryPermission() { return 'granted'; }
      async getFile() { return new File([this.content], this.name, { type: 'text/plain' }); }
      async createWritable() {
        let staged = '';
        return {
          write: async value => { staged = String(value); },
          close: async () => { this.content = staged; },
          abort: async () => {}
        };
      }
    }
    class MockDirectoryHandle {
      constructor(entries) { this.kind = 'directory'; this.name = 'owner-selected'; this.items = entries; }
      async queryPermission() { return 'granted'; }
      async *entries() { for (const entry of this.items) yield entry; }
      async getFileHandle(name) { return this.items.find(([key]) => key === name)?.[1]; }
      async getDirectoryHandle(name) { return this.items.find(([key]) => key === name)?.[1]; }
    }
    const file = new MockFileHandle('notes.md', '# Original\\nKeep this line.\\n');
    const root = new MockDirectoryHandle([['notes.md', file]]);
    window.__mockWorkspace = { file, root };
    window.FileSystemFileHandle = MockFileHandle;
    window.showDirectoryPicker = async () => root;
  });

  await page.goto('/workspace/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Выбрать папку' }).click();
  await expect(page.locator('#fileList')).toContainText('notes.md');
  await page.locator('#fileList input[data-path="notes.md"]').check();
  await page.getByRole('button', { name: 'Открыть выбранные' }).click();

  const editor = page.locator('textarea[data-path="notes.md"]');
  await expect(editor).toHaveValue('# Original\\nKeep this line.\\n');
  await editor.fill('# Updated\\nKeep this line.\\n');
  await page.getByRole('button', { name: 'Подготовить diff' }).click();
  await expect(page.locator('#diffPanel')).toBeVisible();
  await expect(page.locator('#diffList')).toContainText('-# Original');
  await expect(page.locator('#diffList')).toContainText('+# Updated');
  await expect.poll(() => page.evaluate(() => window.__mockWorkspace.file.content))
    .toBe('# Original\\nKeep this line.\\n');

  await page.locator('#recoveryConsent').check();
  await page.getByRole('button', { name: 'Подтвердить запись файлов' }).click();
  await expect(page.locator('#approvalDialog')).toBeVisible();
  await expect(page.locator('#approvalDiffs')).toContainText('-# Original');
  await page.getByRole('button', { name: 'Записать файлы' }).click();
  await expect(page.locator('#workspaceStatus')).toContainText('Записано файлов: 1');
  await expect.poll(() => page.evaluate(() => window.__mockWorkspace.file.content))
    .toBe('# Updated\\nKeep this line.\\n');

  await page.getByRole('button', { name: 'Восстановить' }).click();
  await expect(page.locator('#approvalDialog')).toBeVisible();
  await page.getByRole('button', { name: 'Восстановить файлы' }).click();
  await expect(page.locator('#workspaceStatus')).toContainText('Восстановлено файлов: 1');
  await expect.poll(() => page.evaluate(() => window.__mockWorkspace.file.content))
    .toBe('# Original\\nKeep this line.\\n');
});


test('Browser Local recovers a partially written batch when automatic rollback also fails', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.addScriptTag({ url: '/assets/js/browser-local-provider.js' });

  const result = await page.evaluate(async () => {
    const { BrowserLocalProvider } = window.AlandiBrowserLocalProvider;
    class MockFileHandle {
      constructor(name, content, failCommit = false) {
        this.kind = 'file';
        this.name = name;
        this.content = content;
        this.writes = 0;
        this.failCommit = failCommit;
      }
      async queryPermission() { return 'granted'; }
      async getFile() { return new File([this.content], this.name, { type: 'text/plain' }); }
      async createWritable() {
        const attempt = ++this.writes;
        let staged = '';
        return {
          write: async value => { staged = String(value); },
          close: async () => {
            if (this.failCommit && attempt === 1) {
              this.content = staged.slice(0, 4);
              throw new Error('simulated partial write');
            }
            if (this.failCommit && attempt === 2) throw new Error('simulated rollback failure');
            this.content = staged;
          },
          abort: async () => {}
        };
      }
    }

    const first = new MockFileHandle('a.txt', 'before-a');
    const second = new MockFileHandle('b.txt', 'before-b', true);
    const root = {
      kind: 'directory',
      name: 'workspace',
      async queryPermission() { return 'granted'; },
      async getFileHandle(name) { return name === 'a.txt' ? first : name === 'b.txt' ? second : null; }
    };
    const provider = new BrowserLocalProvider();
    provider.rootHandle = root;
    const prepared = await provider.prepareBatch([
      { path: 'a.txt', handle: first, content: 'after-a' },
      { path: 'b.txt', handle: second, content: 'after-b' }
    ]);

    let failure = '';
    let snapshotId = '';
    try {
      await provider.commitBatch(prepared.id, {
        createRecoverySnapshot: true,
        confirm: async () => true
      });
    } catch (error) {
      failure = error.message;
      snapshotId = error.recoverySnapshotId || '';
    }
    const afterFailedWrite = [first.content, second.content];
    let preview = null;
    const restored = await provider.restoreBatch(snapshotId, {
      rootHandle: root,
      confirm: async value => { preview = value; return true; }
    });
    return {
      failure,
      snapshotId,
      afterFailedWrite,
      conflicts: preview.conflicts,
      conflictFlags: preview.files.map(file => file.conflict),
      restored,
      finalContents: [first.content, second.content]
    };
  });

  expect(result.failure).toContain('rollback was incomplete');
  expect(result.snapshotId).toBeTruthy();
  expect(result.afterFailedWrite).toEqual(['before-a', 'afte']);
  expect(result.conflicts).toEqual(['b.txt']);
  expect(result.conflictFlags).toEqual([false, true]);
  expect(result.restored.filesRestored).toBe(1);
  expect(result.restored.conflicts).toBe(1);
  expect(result.finalContents).toEqual(['before-a', 'before-b']);
});


test('Browser Local bounds directory depth and total entries', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.addScriptTag({ url: '/assets/js/browser-local-provider.js' });

  const result = await page.evaluate(async () => {
    const { BrowserLocalProvider } = window.AlandiBrowserLocalProvider;
    const file = { kind: 'file', name: 'note.txt', async getFile() {
      return new File(['note'], 'note.txt', { type: 'text/plain' });
    } };
    const nested = {
      kind: 'directory',
      async *entries() { yield ['note.txt', file]; }
    };
    const deepRoot = {
      kind: 'directory',
      async queryPermission() { return 'granted'; },
      async *entries() { yield ['nested', nested]; }
    };
    const depthProvider = new BrowserLocalProvider({ maxDepth: 0 });
    depthProvider.rootHandle = deepRoot;
    let depthMessage = '';
    try { await depthProvider.listFiles(); } catch (error) { depthMessage = error.message; }

    const entryRoot = {
      kind: 'directory',
      async queryPermission() { return 'granted'; },
      async *entries() { yield ['a.txt', file]; yield ['b.txt', file]; }
    };
    const entryProvider = new BrowserLocalProvider({ maxEntries: 1 });
    entryProvider.rootHandle = entryRoot;
    let entriesMessage = '';
    try { await entryProvider.listFiles(); } catch (error) { entriesMessage = error.message; }

    const invalidRoot = {
      kind: 'directory',
      async queryPermission() { return 'granted'; },
      async *entries() { yield ['bad\\name.txt', file]; }
    };
    const invalidProvider = new BrowserLocalProvider();
    invalidProvider.rootHandle = invalidRoot;
    let invalidMessage = '';
    try { await invalidProvider.listFiles(); } catch (error) { invalidMessage = error.message; }
    return { depthMessage, entriesMessage, invalidMessage };
  });

  expect(result.depthMessage).toContain('maximum depth');
  expect(result.entriesMessage).toContain('more than 1 entries');
  expect(result.invalidMessage).toContain('invalid entry name');
});

test('Browser Local refuses a restore if a file changes while the confirmation dialog is open', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.addScriptTag({ url: '/assets/js/browser-local-provider.js' });

  const result = await page.evaluate(async () => {
    const { BrowserLocalProvider } = window.AlandiBrowserLocalProvider;
    const file = {
      kind: 'file', name: 'note.txt', content: 'before',
      async queryPermission() { return 'granted'; },
      async getFile() { return new File([this.content], this.name, { type: 'text/plain' }); },
      async createWritable() {
        let staged = '';
        return {
          write: async value => { staged = String(value); },
          close: async () => { this.content = staged; },
          abort: async () => {}
        };
      }
    };
    const root = {
      kind: 'directory', name: 'workspace',
      async queryPermission() { return 'granted'; },
      async getFileHandle() { return file; }
    };
    const provider = new BrowserLocalProvider();
    provider.rootHandle = root;
    const prepared = await provider.prepareBatch([{ path: 'note.txt', handle: file, content: 'after' }]);
    const committed = await provider.commitBatch(prepared.id, {
      createRecoverySnapshot: true,
      confirm: async () => true
    });
    let message = '';
    try {
      await provider.restoreBatch(committed.snapshotId, {
        rootHandle: root,
        confirm: async () => {
          file.content = 'changed while confirming';
          return true;
        }
      });
    } catch (error) { message = error.message; }
    return { message, content: file.content };
  });

  expect(result.message).toContain('changed after restore preview');
  expect(result.content).toBe('changed while confirming');
});

test('Browser Local restores legacy recovery snapshots without beforeHash metadata', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.addScriptTag({ url: '/assets/js/browser-local-provider.js' });

  const result = await page.evaluate(async () => {
    const { BrowserLocalProvider } = window.AlandiBrowserLocalProvider;
    const file = {
      kind: 'file', name: 'legacy.txt', content: 'original',
      async queryPermission() { return 'granted'; },
      async getFile() { return new File([this.content], this.name, { type: 'text/plain' }); },
      async createWritable() {
        let staged = '';
        return {
          write: async value => { staged = String(value); },
          close: async () => { this.content = staged; },
          abort: async () => {}
        };
      }
    };
    const root = {
      kind: 'directory', name: 'workspace',
      async queryPermission() { return 'granted'; },
      async getFileHandle() { return file; }
    };
    const provider = new BrowserLocalProvider();
    provider.rootHandle = root;
    const prepared = await provider.prepareBatch([{ path: 'legacy.txt', handle: file, content: 'updated' }]);
    const committed = await provider.commitBatch(prepared.id, {
      createRecoverySnapshot: true,
      confirm: async () => true
    });

    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('alandi-browser-local-recovery-v1', 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise((resolve, reject) => {
      const tx = db.transaction('snapshots', 'readwrite');
      const store = tx.objectStore('snapshots');
      const request = store.get(committed.snapshotId);
      request.onsuccess = () => {
        const snapshot = request.result;
        delete snapshot.files[0].beforeHash;
        store.put(snapshot);
      };
      request.onerror = () => reject(request.error);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    db.close();

    const restored = await provider.restoreBatch(committed.snapshotId, {
      rootHandle: root,
      confirm: async preview => preview.files.length === 1
    });
    return { restored, content: file.content };
  });

  expect(result.restored.filesRestored).toBe(1);
  expect(result.content).toBe('original');
});


test('Browser Local scopes recovery snapshots to their Coding Project and rejects cross-project restore', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.addScriptTag({ url: '/assets/js/browser-local-provider.js' });
  const result = await page.evaluate(async () => {
    const { BrowserLocalProvider } = window.AlandiBrowserLocalProvider;
    const file = {
      kind: 'file', name: 'project.txt', content: 'original',
      async queryPermission() { return 'granted'; },
      async getFile() { return new File([this.content], this.name, { type: 'text/plain' }); },
      async createWritable() {
        let staged = '';
        return { write: async value => { staged = String(value); }, close: async () => { this.content = staged; } };
      }
    };
    const root = {
      kind: 'directory', name: 'same-folder-name',
      async queryPermission() { return 'granted'; },
      async getFileHandle() { return file; }
    };
    const provider = new BrowserLocalProvider(); provider.rootHandle = root;
    const prepared = await provider.prepareBatch([{ path: 'project.txt', handle: file, content: 'updated' }]);
    const committed = await provider.commitBatch(prepared.id, {
      workspaceId: 'coding-project-alpha', createRecoverySnapshot: true, confirm: async () => true
    });
    const alpha = await provider.listRecoverySnapshots('coding-project-alpha');
    const beta = await provider.listRecoverySnapshots('coding-project-beta');
    let crossProjectError = '';
    try {
      await provider.restoreBatch(committed.snapshotId, {
        workspaceId: 'coding-project-beta', rootHandle: root, confirm: async () => true
      });
    } catch (error) { crossProjectError = error.message; }
    return { alphaCount: alpha.length, betaCount: beta.length, crossProjectError, fileContent: file.content };
  });
  expect(result.alphaCount).toBe(1);
  expect(result.betaCount).toBe(0);
  expect(result.crossProjectError).toContain('different Coding Project');
  expect(result.fileContent).toBe('updated');
});


test('Browser Local deletes only after approval, snapshots the file, and restores it', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.addScriptTag({ url: '/assets/js/browser-local-provider.js' });
  const result = await page.evaluate(async () => {
    const makeFile = (name, parent, content) => ({
      kind:'file',name,parent,content,
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getFile(){return new File([this.content],this.name,{type:'text/plain'});},
      async createWritable(){const owner=this;return {async write(value){owner.content=String(value);},async close(){},async abort(){}};}
    });
    const makeDir = (name,parent=null) => ({
      kind:'directory',name,parent,children:new Map(),
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getDirectoryHandle(key,options={}){if(!this.children.has(key)){if(!options.create){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.set(key,makeDir(key,this));}return this.children.get(key);},
      async getFileHandle(key,options={}){if(!this.children.has(key)){if(!options.create){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.set(key,makeFile(key,this,''));}return this.children.get(key);},
      async removeEntry(key){if(!this.children.has(key)){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.delete(key);},
      async *entries(){for(const pair of this.children.entries())yield pair;}
    });
    const root=makeDir('project'),src=makeDir('src',root),original=makeFile('main.js',src,'export const answer = 42;');
    root.children.set('src',src);src.children.set('main.js',original);
    const { BrowserLocalProvider } = window.AlandiBrowserLocalProvider;
    const provider=new BrowserLocalProvider();provider.rootHandle=root;
    await provider.listFiles();
    const prepared=await provider.prepareBatch([{path:'src/main.js',operation:'delete'}]);
    let rejected=false;
    try{await provider.commitBatch(prepared.id,{createRecoverySnapshot:true,workspaceId:'coding-alpha',confirm:async()=>false});}
    catch(error){rejected=/not confirmed/.test(error.message);}
    const beforeApproval=await src.getFileHandle('main.js').then(file=>file.content);
    const committed=await provider.commitBatch(prepared.id,{createRecoverySnapshot:true,workspaceId:'coding-alpha',confirm:async()=>true});
    const missing=await src.getFileHandle('main.js').then(()=>false).catch(error=>error.name==='NotFoundError');
    const restored=await provider.restoreBatch(committed.snapshotId,{rootHandle:root,workspaceId:'coding-alpha',confirm:async preview=>preview.files[0].operation==='delete'});
    const restoredContent=await src.getFileHandle('main.js').then(file=>file.content);
    return {rejected,beforeApproval,missing,restoredContent,filesDeleted:committed.deletedFiles,recreated:restored.recreatedDeletedFiles};
  });
  expect(result).toEqual({
    rejected:true,beforeApproval:'export const answer = 42;',missing:true,
    restoredContent:'export const answer = 42;',filesDeleted:['src/main.js'],recreated:1
  });
});

test('Browser Local rolls back a staged rename if deleting the original fails', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.addScriptTag({ url: '/assets/js/browser-local-provider.js' });
  const result = await page.evaluate(async () => {
    const makeFile=(name,parent,content)=>({kind:'file',name,parent,content,
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getFile(){return new File([this.content],this.name,{type:'text/plain'});},
      async createWritable(){const owner=this;return {async write(value){owner.content=String(value);},async close(){},async abort(){}};}});
    const root={kind:'directory',name:'project',children:new Map(),
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getFileHandle(name,options={}){if(!this.children.has(name)){if(!options.create){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.set(name,makeFile(name,this,''));}return this.children.get(name);},
      async removeEntry(name){if(name==='old.js')throw new Error('simulated delete failure');if(!this.children.has(name)){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.delete(name);},
      async *entries(){for(const pair of this.children.entries())yield pair;}
    };
    root.children.set('old.js',makeFile('old.js',root,'const x = 1;'));
    const provider=new BrowserLocalProvider();provider.rootHandle=root;await provider.listFiles();
    const prepared=await provider.prepareBatch([
      {path:'new.js',operation:'create',content:'const x = 1;'},
      {path:'old.js',operation:'delete'}
    ]);
    let failed=false,snapshotId='';
    try{await provider.commitBatch(prepared.id,{createRecoverySnapshot:true,confirm:async()=>true});}
    catch(error){failed=/Write failed/.test(error.message);snapshotId=error.recoverySnapshotId||'';}
    const oldContent=await root.getFileHandle('old.js').then(file=>file.content);
    const newMissing=await root.getFileHandle('new.js').then(()=>false).catch(error=>error.name==='NotFoundError');
    return {failed,oldContent,newMissing,snapshotId:Boolean(snapshotId)};
  });
  expect(result).toEqual({failed:true,oldContent:'const x = 1;',newMissing:true,snapshotId:true});
});

test('Browser Local refuses to delete a file changed after the reviewed diff', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.addScriptTag({ url: '/assets/js/browser-local-provider.js' });
  const result = await page.evaluate(async () => {
    const file={kind:'file',name:'main.js',content:'before',
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getFile(){return new File([this.content],this.name,{type:'text/plain'});}};
    const root={kind:'directory',name:'project',children:new Map([['main.js',file]]),
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getFileHandle(name){if(!this.children.has(name)){const e=new Error('missing');e.name='NotFoundError';throw e;}return this.children.get(name);},
      async removeEntry(name){this.children.delete(name);},
      async *entries(){for(const pair of this.children.entries())yield pair;}
    };
    const provider=new BrowserLocalProvider();provider.rootHandle=root;await provider.listFiles();
    const prepared=await provider.prepareBatch([{path:'main.js',operation:'delete'}]);
    file.content='changed elsewhere';
    let rejected=false,message='';
    try{await provider.commitBatch(prepared.id,{createRecoverySnapshot:true,confirm:async()=>true});}
    catch(error){rejected=true;message=error.message;}
    return {rejected,message,content:file.content,stillPresent:root.children.has('main.js')};
  });
  expect(result.rejected).toBe(true);
  expect(result.message).toContain('changed after diff preview');
  expect(result.content).toBe('changed elsewhere');
  expect(result.stillPresent).toBe(true);
});


test('Browser Local excludes secret, VCS and dependency paths from enumeration', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.addScriptTag({ url: '/assets/js/browser-local-provider.js' });
  const result = await page.evaluate(async () => {
    const makeFile=(name,content)=>({kind:'file',name,content,
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getFile(){return new File([this.content],this.name,{type:'text/plain'});}});
    const makeDir=name=>({kind:'directory',name,children:new Map(),
      async queryPermission(){return 'granted';},async requestPermission(){return 'granted';},
      async getDirectoryHandle(key,options={}){if(!this.children.has(key)){if(!options.create){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.set(key,makeDir(key));}return this.children.get(key);},
      async getFileHandle(key,options={}){if(!this.children.has(key)){if(!options.create){const e=new Error('missing');e.name='NotFoundError';throw e;}this.children.set(key,makeFile(key,''));}return this.children.get(key);},
      async *entries(){for(const pair of this.children.entries())yield pair;}
    });
    const root=makeDir('project'),git=makeDir('.git'),deps=makeDir('node_modules'),src=makeDir('src');
    git.children.set('config',makeFile('config','token=private'));
    deps.children.set('library.js',makeFile('library.js','module'));
    src.children.set('main.js',makeFile('main.js','export {};'));
    root.children.set('.env',makeFile('.env','SECRET=private'));
    root.children.set('.env.example',makeFile('.env.example','PUBLIC=example'));
    root.children.set('.npmrc',makeFile('.npmrc','//registry/:_authToken=private'));
    root.children.set('.git',git);root.children.set('node_modules',deps);root.children.set('src',src);
    const provider=new BrowserLocalProvider();provider.rootHandle=root;
    const files=await provider.listFiles();
    let secretReadRejected=false;
    try{await provider.readFiles(['.env']);}catch(error){secretReadRejected=true;}
    return {paths:files.map(file=>file.path),secretReadRejected};
  });
  expect(result).toEqual({paths:['.env.example','src/main.js'],secretReadRejected:true});
});
