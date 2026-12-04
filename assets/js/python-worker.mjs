'use strict';

const PYODIDE_VERSION = '0.29.5';
const CDN_BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const LOCAL_BASE = new URL(`../vendor/pyodide/${PYODIDE_VERSION}/`, import.meta.url).href;
const MAX_CODE_CHARS = 100000;
const MAX_OUTPUT_CHARS = 32000;

let pyodide = null;
let runtimeSource = '';
let runQueue = Promise.resolve();

function outputText(value) {
  return String(value ?? '').slice(0, MAX_OUTPUT_CHARS);
}

async function loadFromBase(base, source) {
  const moduleUrl = new URL('pyodide.mjs', base).href;
  const runtimeModule = await import(moduleUrl);
  if (typeof runtimeModule.loadPyodide !== 'function') {
    throw new Error('The Pyodide module does not export loadPyodide().');
  }
  const runtime = await runtimeModule.loadPyodide({
    indexURL: base,
    // This reduces accidental page-global access; it is not a security boundary.
    jsglobals: Object.create(null)
  });
  return { runtime, source };
}

async function initialise() {
  let localError = null;
  try {
    const loaded = await loadFromBase(LOCAL_BASE, 'local');
    pyodide = loaded.runtime;
    runtimeSource = loaded.source;
    return;
  } catch (error) {
    localError = error;
  }

  // An offline installation must never attempt a remote fallback.
  if (self.navigator?.onLine === false) {
    throw new Error('Local Pyodide runtime is not installed and the network is offline.');
  }

  try {
    const loaded = await loadFromBase(CDN_BASE, 'cdn');
    pyodide = loaded.runtime;
    runtimeSource = loaded.source;
  } catch (remoteError) {
    throw new Error(
      'Could not load the local Pyodide runtime or the pinned online fallback. ' +
      'Local: ' + String(localError?.message || localError) +
      '; online: ' + String(remoteError?.message || remoteError)
    );
  }
}

let runtimeError = null;
const readyPromise = initialise().then(() => {
  self.postMessage({ type: 'ready', source: runtimeSource, version: PYODIDE_VERSION });
}).catch(error => {
  runtimeError = error;
  self.postMessage({ type: 'ready-error', message: outputText(error?.message || error) });
});

// Serialise execution: Pyodide's stdout/stderr handlers are mutable runtime state.
async function execute(message) {
  const id = message?.id;
  const english = message?.language === 'en';
  if (!Number.isSafeInteger(id) || id < 1 || typeof message.code !== 'string' || message.code.length > MAX_CODE_CHARS) {
    self.postMessage({ type: 'run-result', id, output: 'Invalid Python execution request.' });
    return;
  }

  await readyPromise;
  if (runtimeError) throw runtimeError;
  self.postMessage({ type: 'run-started', id });
  const stdout = [];
  const stderr = [];
  let result;
  let output = '';

  try {
    pyodide.setStdout?.({ batched: line => stdout.push(outputText(line)) });
    pyodide.setStderr?.({ batched: line => stderr.push(outputText(line)) });
    result = await pyodide.runPythonAsync(message.code);

    let value = '';
    if (result !== undefined && result !== null) {
      if (typeof result.toJs === 'function') {
        const converted = result.toJs({ dict_converter: Object.fromEntries });
        try { value = JSON.stringify(converted, null, 2) ?? String(converted); }
        catch (_) { value = String(converted); }
      } else {
        value = String(result);
      }
    }

    const printed = [...stdout, ...stderr].filter(Boolean).join('\n');
    if (printed && value && value !== 'None') output = printed + '\n' + value;
    else if (printed) output = printed;
    else if (value && value !== 'None') output = value;
    else output = english ? 'Python finished without output.' : 'Код выполнен без вывода.';
  } catch (error) {
    const printed = [...stdout, ...stderr].filter(Boolean).join('\n');
    const prefix = english ? 'Python error: ' : 'Ошибка Python: ';
    output = prefix + String(error?.message || error) + (printed ? '\n' + printed : '');
  } finally {
    result?.destroy?.();
    try { pyodide.setStdout?.(); pyodide.setStderr?.(); } catch (_) {}
  }

  self.postMessage({ type: 'run-result', id, output: outputText(output) });
}

self.addEventListener('message', event => {
  const message = event.data;
  if (message?.type !== 'run') return;
  runQueue = runQueue.then(() => execute(message)).catch(error => {
    self.postMessage({
      type: 'run-result',
      id: message?.id,
      output: 'Python runtime error: ' + outputText(error?.message || error)
    });
  });
});
