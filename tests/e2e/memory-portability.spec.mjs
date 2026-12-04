import { test, expect } from '@playwright/test';

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';

async function seedMemoryStores(page, { privateItems = [], sharedItems = [], cache = [] } = {}) {
  await page.evaluate(async data => {
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('AI_Agent_DB_v87');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Could not open memory database.'));
    });
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(['memory','sharedMemory','cache'], 'readwrite');
      transaction.objectStore('memory').clear();
      transaction.objectStore('sharedMemory').clear();
      transaction.objectStore('cache').clear();
      for (const item of data.privateItems) transaction.objectStore('memory').put(item, item.id);
      for (const item of data.sharedItems) transaction.objectStore('sharedMemory').put(item, item.id);
      for (const item of data.cache) transaction.objectStore('cache').put(item.value, item.key);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error('Seed transaction failed.'));
      transaction.onabort = () => reject(transaction.error || new Error('Seed transaction aborted.'));
    });
    database.close();
  }, { privateItems, sharedItems, cache });
}

async function readMemoryStores(page) {
  return page.evaluate(async () => {
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('AI_Agent_DB_v87');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Could not open memory database.'));
    });
    const result = await new Promise((resolve, reject) => {
      const transaction = database.transaction(['memory','sharedMemory'], 'readonly');
      const privateRequest = transaction.objectStore('memory').getAll();
      const sharedRequest = transaction.objectStore('sharedMemory').getAll();
      let privateItems, sharedItems;
      const done = () => {
        if (privateItems && sharedItems) resolve({ privateItems, sharedItems });
      };
      privateRequest.onsuccess = () => { privateItems = privateRequest.result; done(); };
      sharedRequest.onsuccess = () => { sharedItems = sharedRequest.result; done(); };
      privateRequest.onerror = () => reject(privateRequest.error);
      sharedRequest.onerror = () => reject(sharedRequest.error);
      transaction.onerror = () => reject(transaction.error);
    });
    database.close();
    return result;
  });
}

test('portable memory export excludes keys and cache, then restores personal and shared facts', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('ai_api_key', 'API_SECRET_SENTINEL');
  });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.AlandiMemoryPortability)
    && Boolean(window.indexedDB));
  await page.waitForFunction(async () => (await indexedDB.databases())
    .some(item => item.name === 'AI_Agent_DB_v87' && item.version === 2));

  await seedMemoryStores(page, {
    privateItems: [{ id: 'private-roundtrip', fact: 'private memory round-trip sentinel', time: 1764806400000, scope: 'private-local' }],
    sharedItems: [{ id: 'shared-roundtrip', fact: 'shared memory round-trip sentinel', time: 1764806500000, scope: 'shared', promotedFromPrivateId: 'private-roundtrip' }],
    cache: [{ key: 'cache-key', value: { value: 'CACHE_SECRET_SENTINEL', expiresAt: Date.now() + 60000 } }]
  });

  const bundle = await page.evaluate(() => window.AlandiMemoryPortability.buildBundle());
  expect(bundle.schema_version).toBe(1);
  expect(bundle.records).toHaveLength(2);
  const serialized = JSON.stringify(bundle);
  expect(serialized).not.toContain('API_SECRET_SENTINEL');
  expect(serialized).not.toContain('CACHE_SECRET_SENTINEL');
  expect(bundle.records.map(record => record.scope_id).sort()).toEqual(['private-memory','shared-memory']);

  const initialPreview = await page.evaluate(value => window.AlandiMemoryPortability.previewImport(value), bundle);
  expect(initialPreview).toMatchObject({ total: 2, toAdd: 0, identical: 2, conflicts: [] });

  await seedMemoryStores(page, {
    privateItems: [{ id: 'private-roundtrip', fact: 'private memory round-trip sentinel', time: 1764806400000, scope: 'private-local' }]
  });
  const applied = await page.evaluate(value => window.AlandiMemoryPortability.importBundle(value), bundle);
  expect(applied).toEqual({ added: 1, identical: 1 });
  const restored = await readMemoryStores(page);
  expect(restored.privateItems).toEqual([
    { id: 'private-roundtrip', fact: 'private memory round-trip sentinel', time: 1764806400000, scope: 'private-local' }
  ]);
  expect(restored.sharedItems).toEqual([
    { id: 'shared-roundtrip', fact: 'shared memory round-trip sentinel', time: 1764806500000, scope: 'shared', promotedFromPrivateId: 'private-roundtrip' }
  ]);

  const repeatPreview = await page.evaluate(value => window.AlandiMemoryPortability.previewImport(value), bundle);
  expect(repeatPreview).toMatchObject({ total: 2, toAdd: 0, identical: 2, conflicts: [] });
});

test('tampering and divergent same-ID imports are rejected without partial writes', async ({ page }) => {
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(window.AlandiMemoryPortability));
  await page.waitForFunction(async () => (await indexedDB.databases())
    .some(item => item.name === 'AI_Agent_DB_v87' && item.version === 2));

  await seedMemoryStores(page, {
    privateItems: [{ id: 'private-conflict', fact: 'source branch value', time: 1764806400000, scope: 'private-local' }],
    sharedItems: [{ id: 'shared-conflict-bundle', fact: 'incoming shared value', time: 1764806500000, scope: 'shared' }]
  });
  const bundle = await page.evaluate(() => window.AlandiMemoryPortability.buildBundle());
  const tampered = structuredClone(bundle);
  tampered.records[0].payload.fact = 'tampered without resealing';
  const tamperResult = await page.evaluate(async value => {
    try { await window.AlandiMemoryPortability.validateBundle(value); return 'accepted'; }
    catch (error) { return String(error?.message || error); }
  }, tampered);
  expect(tamperResult).toContain('SHA-256');

  await seedMemoryStores(page, {
    privateItems: [{ id: 'private-conflict', fact: 'different local value', time: 1764806400000, scope: 'private-local' }]
  });
  const preview = await page.evaluate(value => window.AlandiMemoryPortability.previewImport(value), bundle);
  expect(preview.toAdd).toBe(1);
  expect(preview.identical).toBe(0);
  expect(preview.conflicts).toHaveLength(1);

  const result = await page.evaluate(async value => {
    try { await window.AlandiMemoryPortability.importBundle(value); return 'accepted'; }
    catch (error) { return String(error?.message || error); }
  }, bundle);
  expect(result).toContain('different content');
  const after = await readMemoryStores(page);
  expect(after.privateItems).toHaveLength(1);
  expect(after.privateItems[0].fact).toBe('different local value');
  expect(after.sharedItems).toHaveLength(0);
});
