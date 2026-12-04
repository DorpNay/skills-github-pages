'use strict';

const PYODIDE_VERSION = '0.29.5';
const CDN_BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const LOCAL_BASE = new URL(`../vendor/pyodide/${PYODIDE_VERSION}/`, import.meta.url).href;
const MAX_CODE_CHARS = 100000;
const MAX_OUTPUT_CHARS = 32000;
const OUTPUT_TRUNCATION_NOTICE = '… output truncated at 32000 characters …';
const MAX_CAPTURE_CHARS = MAX_OUTPUT_CHARS - OUTPUT_TRUNCATION_NOTICE.length;

let pyodide = null;
let runtimeSource = '';
let runQueue = Promise.resolve();

function outputText(value) {
  return String(value ?? '').slice(0, MAX_OUTPUT_CHARS);
}

function createOutputCollector() {
  const chunks = [];
  let length = 0;
  let truncated = false;
  return {
    append(value) {
      const text = String(value ?? '');
      if (!text) return;
      const remaining = MAX_CAPTURE_CHARS - length;
      if (remaining <= 0) {
        truncated = true;
        return;
      }
      const chunk = text.slice(0, remaining);
      chunks.push(chunk);
      length += chunk.length;
      if (chunk.length < text.length) truncated = true;
    },
    line(value) {
      if (length > 0) this.append(String.fromCharCode(10));
      this.append(value);
    },
    text() {
      const body = chunks.join('');
      return truncated ? body + OUTPUT_TRUNCATION_NOTICE : body;
    }
  };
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
  const captured = createOutputCollector();
  let result;
  let output = '';

  try {
    pyodide.setStdout?.({ batched: line => captured.line(line) });
    pyodide.setStderr?.({ batched: line => captured.line(line) });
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

    if (value && value !== 'None') captured.line(value);
    output = captured.text();
    if (!output) output = english ? 'Python finished without output.' : 'Код выполнен без вывода.';
    output = outputText(output);
  } catch (error) {
    const prefix = english ? 'Python error: ' : 'Ошибка Python: ';
    const errorOutput = createOutputCollector();
    errorOutput.append(prefix + String(error?.message || error));
    const printed = captured.text();
    if (printed) {
      errorOutput.append(String.fromCharCode(10));
      errorOutput.append(printed);
    }
    output = errorOutput.text();
  } finally {
    result?.destroy?.();
    try { pyodide.setStdout?.(); pyodide.setStderr?.(); } catch (_) {}
  }

  self.postMessage({ type: 'run-result', id, output });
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
