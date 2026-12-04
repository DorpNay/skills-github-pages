import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const WORKER_SOURCE = readFileSync(new URL('../../assets/js/python-worker.mjs', import.meta.url), 'utf8');

async function routeWorkerSource(page) {
  await page.route('**/assets/js/python-worker.mjs', route => route.fulfill({
    status: 200,
    contentType: 'text/javascript',
    body: WORKER_SOURCE
  }));
}

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';
const PYODIDE_LOCAL_PATH = '**/assets/vendor/pyodide/0.29.5/pyodide.mjs';
const PYODIDE_CDN_PATH = 'https://cdn.jsdelivr.net/pyodide/v0.29.5/full/pyodide.mjs';

function runtimeStub() {
  return `
let stdout = null;
export async function loadPyodide({ indexURL }) {
  self.__alandiPyodideIndexURL = indexURL;
  return {
    setStdout(handler) { stdout = handler?.batched || null; },
    setStderr() {},
    async runPythonAsync(code) {
      if (code === 'busy') {
        const end = Date.now() + 500;
        while (Date.now() < end) {}
        return 7;
      }
      if (code === 'print-worker-ok') {
        stdout?.('worker-local-ok');
        return undefined;
      }
      if (code === 'print-large') {
        for (let index = 0; index < 100; index += 1) stdout?.('x'.repeat(1000));
        return undefined;
      }
      return 42;
    }
  };
}`;
}

async function appendPythonBlock(page, source) {
  await page.evaluate(code => {
    const block = document.createElement('div');
    block.className = 'code-block';
    const pre = document.createElement('pre');
    const codeNode = document.createElement('code');
    codeNode.className = 'language-python';
    codeNode.textContent = code;
    pre.appendChild(codeNode);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'code-action';
    button.dataset.action = 'run-python';
    button.textContent = '▶ Запустить';
    const output = document.createElement('pre');
    output.dataset.codeOutput = '';
    output.className = 'hidden';
    block.append(pre, button, output);
    document.querySelector('#chatBox').appendChild(block);
    button.click();
  }, source);
}

test('Python executes in a local module worker and leaves the UI event loop responsive', async ({ browser }) => {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const page = await context.newPage();
  const cdnRequests = [];
  await routeWorkerSource(page);
  await page.route(PYODIDE_LOCAL_PATH, route => route.fulfill({
    status: 200,
    contentType: 'text/javascript',
    body: runtimeStub()
  }));
  await page.route('https://cdn.jsdelivr.net/**', route => {
    cdnRequests.push(route.request().url());
    return route.abort();
  });

  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#chatBox')).toBeVisible();
  await page.evaluate(() => {
    window.__alandiWorkerResponsive = false;
    window.addEventListener('alandi-python-run-started', () => {
      setTimeout(() => { window.__alandiWorkerResponsive = true; }, 0);
    }, { once: true });
  });
  await appendPythonBlock(page, 'busy');
  const output = page.locator('[data-code-output]').last();
  await expect(output).toHaveText('7', { timeout: 10000 });
  expect(await page.evaluate(() => window.__alandiWorkerResponsive)).toBe(true);
  expect(cdnRequests).toHaveLength(0);
  await expect(page.locator('#pyStatus')).toContainText('локально');
  await context.close();
});

test('Python refuses remote runtime fallback when offline and no local runtime exists', async ({ browser }) => {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const page = await context.newPage();
  const cdnRequests = [];
  await routeWorkerSource(page);
  await page.route(PYODIDE_LOCAL_PATH, route => route.fulfill({ status: 404, body: 'not installed' }));
  await page.route('https://cdn.jsdelivr.net/**', route => {
    cdnRequests.push(route.request().url());
    return route.abort();
  });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await context.setOffline(true);
  await appendPythonBlock(page, 'print-worker-ok');
  await expect(page.locator('[data-code-output]').last()).toContainText('локальная среда не установлена', { timeout: 10000 });
  expect(cdnRequests).toHaveLength(0);
  await context.close();
});

test('Python captures at most 32 KB of output even when a snippet prints repeatedly', async ({ browser }) => {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const page = await context.newPage();
  await routeWorkerSource(page);
  await page.route(PYODIDE_LOCAL_PATH, route => route.fulfill({
    status: 200,
    contentType: 'text/javascript',
    body: runtimeStub()
  }));
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await appendPythonBlock(page, 'print-large');
  const output = page.locator('[data-code-output]').last();
  await expect(output).toContainText('output truncated at 32000 characters', { timeout: 10000 });
  expect((await output.textContent())?.length || 0).toBeLessThanOrEqual(32000);
  await context.close();
});

test('Python uses the pinned CDN fallback only when the local runtime is absent and the browser is online', async ({ browser }) => {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const page = await context.newPage();
  const cdnRequests = [];
  await routeWorkerSource(page);
  await page.route(PYODIDE_LOCAL_PATH, route => route.fulfill({ status: 404, body: 'not installed' }));
  await page.route(PYODIDE_CDN_PATH, route => {
    cdnRequests.push(route.request().url());
    return route.fulfill({
      status: 200,
      contentType: 'text/javascript',
      headers: { 'access-control-allow-origin': '*' },
      body: runtimeStub()
    });
  });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await appendPythonBlock(page, 'print-worker-ok');
  await expect(page.locator('[data-code-output]').last()).toHaveText('worker-local-ok', { timeout: 10000 });
  expect(cdnRequests).toHaveLength(1);
  await expect(page.locator('#pyStatus')).toContainText('сеть');
  await context.close();
});
