async function configureAServi(page, model, key) {
  const group = page.locator('#aserviSettingsGroup');
  if (!(await group.evaluate(element => element.open))) await group.locator(':scope > summary').click();
  await page.locator('#cloudBaseUrl').fill('https://api.example.test/v1');
  await page.locator('#cloudModel').fill(model);
  await page.locator('#cloudApiKey').fill(key);
  await page.locator('[data-action="connect-alandi-aservi"]').click();
  await expect(page.locator('#cloudStatusDot')).toHaveAttribute('data-state', 'connected');
  await page.locator('#settingsModal .settings-header-actions [data-action="close-settings"]').click();
}

test.beforeEach(async ({ page }) => {
  await page.route('https://api.example.test/healthz', route => route.fulfill({
    status: 200, headers: { 'access-control-allow-origin': route.request().headers().origin || 'http://127.0.0.1:4173' }, contentType: 'application/json', body: JSON.stringify({ status: 'ok' })
  }));
  await page.route('https://api.example.test/v1/chat/completions', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ model: 'e2e-probe-model', choices: [{ message: { role: 'assistant', content: 'OK' } }] })
  }));
});

import { test, expect } from '@playwright/test';

test('voice recording is sent to the configured gateway and transcript stays editable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) }
    });
    class FakeMediaRecorder extends EventTarget {
      constructor(_stream, options = {}) { super(); this.mimeType = options.mimeType || 'audio/webm'; this.state = 'inactive'; }
      static isTypeSupported() { return true; }
      start() { this.state = 'recording'; }
      stop() {
        this.state = 'inactive';
        const event = new Event('dataavailable');
        Object.defineProperty(event, 'data', { value: new Blob(['fake audio'], { type: 'audio/webm' }) });
        this.dispatchEvent(event);
        this.dispatchEvent(new Event('stop'));
      }
    }
    window.MediaRecorder = FakeMediaRecorder;
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'e2e-model' }] })
  }));
  let receivedAudio = false;
  await page.route(/https:\/\/api\.example\.test\/v1\/audio\/transcriptions\?lang=auto$/, async route => {
    receivedAudio = route.request().headers()['content-type'] === 'audio/webm'
      && route.request().headers().authorization === 'Bearer ' + 'v'.repeat(64)
      && (await route.request().postDataBuffer())?.length > 0;
    await route.fulfill({
      status: 200, contentType: 'application/json',
      headers: { 'Cache-Control': 'no-store' },
      body: JSON.stringify({ text: 'Локальная тестовая расшифровка', language: 'auto', provider: 'local-whisper.cpp' })
    });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'e2e-model', 'v'.repeat(64));
  await page.locator('#voiceMenu').evaluate(el => el.classList.remove('hidden'));
  await page.locator('[data-action="voice-message-preview"]').click();
  await expect(page.locator('#voiceRecordingPanel')).toBeVisible();
  await page.locator('[data-action="stop-voice-recording"]').click();
  await expect(page.locator('#userInput')).toHaveValue('Локальная тестовая расшифровка');
  expect(receivedAudio).toBe(true);
  await page.locator('#userInput').fill('Пользователь исправил расшифровку');
  await expect(page.locator('#userInput')).toHaveValue('Пользователь исправил расшифровку');
});


test('assistant message offers copy and local TTS controls with a mini-player', async ({ page }) => {
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'e2e-model' }] })
  }));
  await page.route('https://api.example.test/v1/chat/completions', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ model: 'e2e-model', choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'A local response to read aloud.' } }] })
  }));
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ audio: { speech: true, speech_voices: [
      { id: 'en_US-test', label: 'English voice A' }, { id: 'en_GB-test', label: 'English voice B' }
    ] } })
  }));
  const selectedVoices = [];
  await page.route('https://api.example.test/v1/audio/speech', async route => {
    expect(route.request().headers().authorization).toBe('Bearer ' + 'w'.repeat(64));
    selectedVoices.push(route.request().postDataJSON().voice);
    const wav = Buffer.from('524946462400000057415645' + '00'.repeat(32), 'hex');
    await route.fulfill({ status: 200, contentType: 'audio/wav', headers: { 'Cache-Control': 'no-store' }, body: wav });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'e2e-model', 'w'.repeat(64));
  await page.locator('#userInput').fill('Please answer so I can test the audio player.');
  await page.locator('#sendBtn').click();
  const assistant = page.locator('#chatBox .assistant-content').filter({ hasText: 'A local response to read aloud.' });
  await expect(assistant).toBeVisible();
  const copy = page.locator('#chatBox [data-action="copy-message"]').last();
  const speak = page.locator('#chatBox [data-action="speak-message"]').last();
  await expect(copy).toBeVisible();
  await expect(speak).toBeVisible();
  await speak.click();
  await expect(page.locator('#ttsMiniPlayer')).toBeVisible();
  await expect(page.locator('#ttsAudioPlayer')).toHaveAttribute('src', /^blob:/);
  await expect(page.locator('#ttsVoiceChoiceWrap')).toBeVisible();
  await page.locator('#ttsVoiceSelect').selectOption('en_GB-test');
  await speak.click();
  await expect.poll(() => selectedVoices.length).toBe(2);
  expect(selectedVoices[1]).toBe('en_GB-test');
  await page.locator('#ttsMiniPlayer [data-action="stop-speech"]').click();
  await expect(page.locator('#ttsMiniPlayer')).toBeHidden();
});


test('stopping local TTS cancels generation and prevents late playback', async ({ page }) => {
  await page.addInitScript(() => {
    const originalFetch = window.fetch.bind(window);
    window.fetch = (input, init = {}) => {
      if (String(input).endsWith('/audio/speech')) {
        return new Promise((resolve, reject) => {
          const abort = () => reject(new DOMException('Aborted', 'AbortError'));
          if (init.signal?.aborted) abort();
          else init.signal?.addEventListener('abort', abort, { once: true });
        });
      }
      return originalFetch(input, init);
    };
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'e2e-model' }] })
  }));
  await page.route('https://api.example.test/v1/chat/completions', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ model: 'e2e-model', choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'A response whose speech will be cancelled.' } }] })
  }));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'e2e-model', 'x'.repeat(64));
  await page.locator('#userInput').fill('Test cancellation.');
  await page.locator('#sendBtn').click();
  const assistant = page.locator('#chatBox .assistant-content').filter({ hasText: 'A response whose speech will be cancelled.' });
  await expect(assistant).toBeVisible();
  await page.locator('#chatBox [data-action="speak-message"]').last().click();
  await expect(page.locator('#ttsMiniPlayerStatus')).toContainText('Генерирую речь');
  await page.locator('#ttsMiniPlayer [data-action="stop-speech"]').click();
  await expect(page.locator('#ttsMiniPlayer')).toBeHidden();
  await expect(page.locator('#ttsAudioPlayer')).not.toHaveAttribute('src', /^blob:/);
  await expect(page.locator('#toast')).toBeHidden();
});


test('attached audio is transcribed locally before model submission', async ({ page }) => {
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'audio-attachment-model' }] })
  }));
  let receivedAudio = null;
  let submittedUserContent = '';
  await page.route('https://api.example.test/v1/capabilities', async route => {
    expect(route.request().headers().authorization).toBe('Bearer ' + 'a'.repeat(64));
    await route.fulfill({
      status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
      body: JSON.stringify({ search: { searxng: false }, audio: { transcription: true, speech: false }, documents: { extraction: false } })
    });
  });
  await page.route('https://api.example.test/v1/audio/transcriptions?lang=auto', async route => {
    receivedAudio = {
      authorization: route.request().headers().authorization,
      contentType: route.request().headers()['content-type'],
      body: (await route.request().postDataBuffer()).toString()
    };
    await route.fulfill({
      status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
      body: JSON.stringify({ text: 'Turn left at the next street.', language: 'en', provider: 'local-whisper.cpp' })
    });
  });
  await page.route('https://api.example.test/v1/chat/completions', async route => {
    const payload = route.request().postDataJSON();
    submittedUserContent = payload.messages.filter(message => message.role === 'user').map(message => message.content).join('\n');
    await route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ model: 'audio-attachment-model', choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Audio transcript received.' } }] })
    });
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'audio-attachment-model', 'a'.repeat(64));
  await page.locator('#attachTextButton').click();
  await page.locator('[data-action="choose-any-file"]').click();
  await page.locator('#textAttachmentInput').setInputFiles({
    name: 'voice-note.webm', mimeType: 'audio/webm', buffer: Buffer.from('private audio fixture')
  });
  await expect(page.locator('#draftAttachments')).toContainText('voice-note.webm');
  await page.locator('#userInput').fill('Summarize this recording.');
  await page.locator('#sendBtn').click();

  await expect.poll(() => submittedUserContent).toContain('Turn left at the next street.');
  expect(receivedAudio).toEqual({
    authorization: 'Bearer ' + 'a'.repeat(64),
    contentType: 'audio/webm',
    body: 'private audio fixture'
  });
  expect(submittedUserContent).toContain('недоверенные справочные данные');
  expect(submittedUserContent).toContain('Summarize this recording.');
  expect(submittedUserContent).not.toContain('private audio fixture');
  await expect(page.locator('#chatBox')).toContainText('Audio transcript received.');
});

test('attached audio remains in the draft when local ASR is disabled', async ({ page }) => {
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'audio-disabled-model' }] })
  }));
  let chatSubmitted = false;
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({ audio: { transcription: false }, documents: { extraction: false }, search: { searxng: false } })
  }));
  await page.route('https://api.example.test/v1/chat/completions', route => {
    const payload = route.request().postDataJSON();
    if (payload.messages?.at(-1)?.content !== 'Reply with exactly OK.') chatSubmitted = true;
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'Should not be reached.' } }] }) });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'audio-disabled-model', 'b'.repeat(64));
  await page.locator('#attachTextButton').click();
  await page.locator('[data-action="choose-any-file"]').click();
  await page.locator('#textAttachmentInput').setInputFiles({
    name: 'private.wav', mimeType: 'audio/wav', buffer: Buffer.from('private audio bytes')
  });
  await page.locator('#userInput').fill('Please transcribe this.');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#toast')).toContainText('выключена');
  await expect(page.locator('#userInput')).toHaveValue('Please transcribe this.');
  await expect(page.locator('#draftAttachments')).toContainText('private.wav');
  expect(chatSubmitted).toBe(false);
});

test('local voice dialogue transcribes, sends, speaks, and listens for the next turn', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) }
    });
    class FakeMediaRecorder extends EventTarget {
      constructor(_stream, options = {}) { super(); this.mimeType = options.mimeType || 'audio/webm'; this.state = 'inactive'; }
      static isTypeSupported() { return true; }
      start() { this.state = 'recording'; }
      stop() {
        this.state = 'inactive';
        const event = new Event('dataavailable');
        Object.defineProperty(event, 'data', { value: new Blob(['spoken turn'], { type: 'audio/webm' }) });
        this.dispatchEvent(event);
        this.dispatchEvent(new Event('stop'));
      }
    }
    window.MediaRecorder = FakeMediaRecorder;
    HTMLMediaElement.prototype.play = function () {
      if (this.id === 'ttsAudioPlayer') setTimeout(() => this.dispatchEvent(new Event('ended')), 30);
      return Promise.resolve();
    };
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'voice-dialogue-model' }] })
  }));
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({ audio: { transcription: true, speech: true }, documents: { extraction: false }, search: { searxng: false } })
  }));
  let transcriptionCount = 0;
  let speechCount = 0;
  await page.route('https://api.example.test/v1/audio/transcriptions?lang=auto', async route => {
    transcriptionCount += 1;
    expect(route.request().headers().authorization).toBe('Bearer ' + 'c'.repeat(64));
    await route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ text: 'Please tell me a short greeting.', language: 'en', provider: 'local-whisper.cpp' })
    });
  });
  await page.route('https://api.example.test/v1/chat/completions', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ model: 'voice-dialogue-model', choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Hello from the local voice dialogue.' } }] })
  }));
  await page.route('https://api.example.test/v1/audio/speech', async route => {
    speechCount += 1;
    expect(route.request().headers().authorization).toBe('Bearer ' + 'c'.repeat(64));
    const wav = Buffer.from('524946462400000057415645' + '00'.repeat(32), 'hex');
    await route.fulfill({ status: 200, contentType: 'audio/wav', headers: { 'Cache-Control': 'no-store' }, body: wav });
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'voice-dialogue-model', 'c'.repeat(64));
  await page.locator('#voiceMenu').evaluate(el => el.classList.remove('hidden'));
  await page.locator('[data-action="voice-chat-preview"]').click();

  await expect(page.locator('#voiceRecordingPanel')).toBeVisible();
  await expect(page.locator('#voiceRecordingStatus')).toContainText('Запись');
  await page.locator('[data-action="stop-voice-recording"]').click();
  await expect(page.locator('#chatBox')).toContainText('Please tell me a short greeting.');
  await expect(page.locator('#chatBox')).toContainText('Hello from the local voice dialogue.');
  await expect.poll(() => transcriptionCount).toBe(1);
  await expect.poll(() => speechCount).toBe(1);
  await expect(page.locator('#voiceRecordingStatus')).toContainText('Запись');
  await expect(page.locator('#voiceRecordingPanel')).toBeVisible();

  await page.locator('[data-action="stop-voice-conversation"]').click();
  await expect(page.locator('#voiceRecordingPanel')).toBeHidden();
  await expect(page.locator('#ttsMiniPlayer')).toBeHidden();
});

test('browser dictation appends editable text and exposes an explicit stop control',async({page})=>{
 await page.addInitScript(()=>{
  class FakeSpeechRecognition {
   constructor(){window.__fakeRecognition=this;this.lang='';this.continuous=false;this.interimResults=false;}
   start(){this.onstart?.();}
   stop(){this.onend?.();}
   abort(){this.onend?.();}
   emit(text){const results=[Object.assign([{transcript:text}],{isFinal:true})];this.onresult?.({resultIndex:0,results});}
  }
  window.SpeechRecognition=FakeSpeechRecognition;
 });
 await page.goto('/',{waitUntil:'domcontentloaded'});
 await page.locator('#userInput').fill('Existing draft'); 
 await page.evaluate(() => { const toggle = document.querySelector('#toggleSearch'); toggle.checked = true; toggle.dispatchEvent(new Event('change', { bubbles: true })); });
 await page.locator('#voiceUnavailableButton').click();
 await page.locator('#voiceMenu [data-action="browser-dictation"]').click();
 await expect(page.locator('#voiceRecordingPanel')).toBeVisible();
 await expect(page.locator('#stopBrowserDictationButton')).toBeVisible();
 await page.evaluate(()=>window.__fakeRecognition.emit(' dictated words'));
 await expect(page.locator('#userInput')).toHaveValue('Existing draft\n\ndictated words');
 await page.locator('#stopBrowserDictationButton').click();
 await expect(page.locator('#voiceRecordingPanel')).toBeHidden();
 await expect(page.locator('#userInput')).toHaveValue('Existing draft\n\ndictated words');
});

test('assistant speech falls back to the browser voice when Gateway TTS is unavailable',async({page})=>{
 await page.addInitScript(()=>{
  class FakeUtterance{constructor(text){this.text=text;this.lang='';this.voice=null;}}
  let spoken=[];let cancelled=0;
  Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:FakeUtterance});
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[],speak:utterance=>spoken.push(utterance),cancel:()=>{cancelled++;},get spoken(){return spoken;},get cancelled(){return cancelled;}}});
 });
 await page.route('https://api.example.test/v1/models',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({data:[{id:'e2e-model'}]})}));
 await page.route('https://api.example.test/v1/chat/completions',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({model:'e2e-model',choices:[{finish_reason:'stop',message:{role:'assistant',content:'A response for browser speech fallback.'}}]})}));
 await page.route('https://api.example.test/v1/audio/speech',route=>route.abort());
 await page.goto('/',{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:'Настройки',exact:true}).click();
 await configureAServi(page,'e2e-model','b'.repeat(64));
 await page.locator('#userInput').fill('Read this answer aloud.');
 await page.locator('#sendBtn').click();
 const assistant=page.locator('#chatBox .assistant-content').filter({hasText:'A response for browser speech fallback.'});
 await expect(assistant).toBeVisible();
 await page.locator('#chatBox [data-action="speak-message"]').last().click();
 await expect(page.locator('#ttsMiniPlayer')).toBeVisible();
 await expect(page.locator('#ttsMiniPlayerStatus')).toContainText(/browser|браузера/i);
 expect(await page.evaluate(()=>window.speechSynthesis.spoken.length)).toBe(1);
 await page.locator('#ttsMiniPlayer [data-action="stop-speech"]').click();
 expect(await page.evaluate(()=>window.speechSynthesis.cancelled)).toBeGreaterThan(0);
});


test('voice recording explains unsupported browser capture in Russian', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: undefined });
    Object.defineProperty(window, 'MediaRecorder', { configurable: true, value: undefined });
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'voice-unsupported-model' }] })
  }));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'voice-unsupported-model', 'u'.repeat(64));
  await page.locator('#voiceUnavailableButton').click();
  await page.locator('#voiceMenu [data-action="voice-message-preview"]').click();
  await expect(page.locator('#toast')).toContainText('не поддерживает запись аудио');
  await expect(page.locator('#voiceRecordingPanel')).toBeHidden();
});

test('voice recording gives a clear microphone permission error', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: async () => { throw new DOMException('Permission denied', 'NotAllowedError'); } }
    });
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'voice-denied-model' }] })
  }));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'voice-denied-model', 'd'.repeat(64));
  await page.locator('#voiceUnavailableButton').click();
  await page.locator('#voiceMenu [data-action="voice-message-preview"]').click();
  await expect(page.locator('#toast')).toContainText('Нет разрешения на микрофон');
  await expect(page.locator('#voiceRecordingPanel')).toBeHidden();
});


test('browser dictation clearly reports when SpeechRecognition is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'SpeechRecognition', { configurable: true, value: undefined });
    Object.defineProperty(window, 'webkitSpeechRecognition', { configurable: true, value: undefined });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('#voiceUnavailableButton').click();
  await page.locator('#voiceMenu [data-action="browser-dictation"]').click();
  await expect(page.locator('#toast')).toContainText('Диктовка недоступна');
  await expect(page.locator('#voiceRecordingPanel')).toBeHidden();
});


test('browser dictation cleans up after a recognition permission error', async ({ page }) => {
  await page.addInitScript(() => {
    class FailingSpeechRecognition {
      constructor() { window.__recognitionFailure = this; }
      start() { this.onstart?.(); }
      fail(error) { this.onerror?.({ error }); this.onend?.(); }
      stop() { this.onend?.(); }
    }
    window.SpeechRecognition = FailingSpeechRecognition;
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('#voiceUnavailableButton').click();
  await page.locator('#voiceMenu [data-action="browser-dictation"]').click();
  await expect(page.locator('#voiceRecordingPanel')).toBeVisible();
  await page.evaluate(() => window.__recognitionFailure?.fail('not-allowed'));  await page.evaluate(() => { const toggle = document.querySelector('#toggleSearch'); toggle.checked = true; toggle.dispatchEvent(new Event('change', { bubbles: true })); });

  await expect(page.locator('#toast')).toContainText('Диктовка остановлена: not-allowed');
  await expect(page.locator('#voiceRecordingPanel')).toBeHidden();
});


test('local ASR server failure leaves the composer intact and releases microphone resources', async ({ page }) => {
  await page.addInitScript(() => {
    let stoppedTracks = 0;
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: async () => ({ getTracks: () => [{ stop() { stoppedTracks += 1; } }] }) }
    });
    class FakeMediaRecorder extends EventTarget {
      constructor(_stream, options = {}) { super(); this.mimeType = options.mimeType || 'audio/webm'; this.state = 'inactive'; }
      static isTypeSupported() { return true; }
      start() { this.state = 'recording'; }
      stop() {
        this.state = 'inactive';
        const data = new Event('dataavailable');
        Object.defineProperty(data, 'data', { value: new Blob(['audio fixture'], { type: 'audio/webm' }) });
        this.dispatchEvent(data);
        this.dispatchEvent(new Event('stop'));
      }
    }
    window.MediaRecorder = FakeMediaRecorder;
    Object.defineProperty(window, '__stoppedVoiceTracks', { configurable: true, get: () => stoppedTracks });
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'voice-asr-error-model' }] })
  }));
  await page.route('https://api.example.test/v1/audio/transcriptions?lang=auto', route => route.fulfill({
    status: 503, contentType: 'application/json', body: JSON.stringify({ detail: 'ASR unavailable' })
  }));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'voice-asr-error-model', 'e'.repeat(64));
  await page.locator('#voiceUnavailableButton').click();
  await page.locator('#voiceMenu [data-action="voice-message-preview"]').click();
  await expect(page.locator('#voiceRecordingPanel')).toBeVisible();
  await page.locator('[data-action="stop-voice-recording"]').click();
  await expect(page.locator('#toast')).toContainText('Не удалось расшифровать голосовое сообщение');
  await expect(page.locator('#voiceRecordingPanel')).toBeHidden();
  await expect(page.locator('#userInput')).toBeEmpty();
  await expect.poll(() => page.evaluate(() => window.__stoppedVoiceTracks)).toBe(1);
});

test('browser half-duplex voice prefers installed on-device recognition and speaks the complete response', async ({ page }) => {
  await page.addInitScript(() => {
    class FakeSpeechRecognition {
      constructor() {
        this.processLocally = false;
        this.lang = '';
        window.__voiceRecognitions = window.__voiceRecognitions || [];
        window.__voiceRecognitions.push(this);
      }
      start() { this.onstart?.(); }
      stop() { this.onend?.(); }
      emit(text) {
        const results = [Object.assign([{ transcript: text }], { isFinal: true })];
        this.onresult?.({ resultIndex: 0, results });
      }
    }
    FakeSpeechRecognition.available = async options => {
      window.__voiceAvailabilityOptions = options;
      return 'available';
    };
    window.SpeechRecognition = FakeSpeechRecognition;
    class FakeUtterance { constructor(text) { this.text = text; this.lang = ''; this.voice = null; } }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: FakeUtterance });
    const spoken = [];
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { getVoices: () => [], speak: utterance => spoken.push(utterance), cancel() {}, get spoken() { return spoken; } }
    });
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'browser-voice-model' }] })
  }));
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({ audio: { transcription: false, speech: false }, documents: { extraction: false }, search: { searxng: false } })
  }));
  const answer = 'Voice response '.repeat(500);
  let modelCalls = 0;
  await page.route('https://api.example.test/v1/chat/completions', async route => {
    modelCalls += 1;
    await route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ model: 'browser-voice-model', choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: answer } }] })
    });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'browser-voice-model', 'f'.repeat(64));  await page.evaluate(() => { const toggle = document.querySelector('#toggleSearch'); toggle.checked = false; toggle.dispatchEvent(new Event('change', { bubbles: true })); });

  await page.locator('#voiceMenu').evaluate(el => el.classList.remove('hidden'));
  await page.locator('[data-action="voice-chat-preview"]').click();
  await expect(page.locator('#voiceRecordingPanel')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.__voiceRecognitions?.length || 0)).toBe(1);
  expect(await page.evaluate(() => window.__voiceAvailabilityOptions.processLocally)).toBe(true);
  expect(await page.evaluate(() => window.__voiceRecognitions[0].processLocally)).toBe(true);
  await page.evaluate(() => window.__voiceRecognitions[0].emit('Say hello.'));
  await expect.poll(() => modelCalls).toBe(1);
  await expect.poll(() => page.evaluate(() => window.speechSynthesis.spoken.length)).toBeGreaterThan(1);
  const spoken = await page.evaluate(() => window.speechSynthesis.spoken.map(item => item.text));
  expect(spoken.join('')).toBe(answer.trim());
  for (let index = 0; index < spoken.length; index += 1) {
    expect(spoken[index].length).toBeLessThanOrEqual(3500);
  }
  await page.evaluate(() => window.speechSynthesis.spoken.at(-1).onend?.());
  await expect.poll(() => page.evaluate(() => window.__voiceRecognitions.length)).toBe(2);
  await page.locator('[data-action="stop-voice-conversation"]').click();
  await expect(page.locator('#voiceRecordingPanel')).toBeHidden();
});

test('browser half-duplex voice discloses and uses browser service when no on-device language pack is installed', async ({ page }) => {
  await page.addInitScript(() => {
    class FakeSpeechRecognition {
      constructor() { this.processLocally = false; window.__remoteRecognition = this; }
      start() { this.onstart?.(); }
      stop() { this.onend?.(); }
    }
    FakeSpeechRecognition.available = async () => 'downloadable';
    window.SpeechRecognition = FakeSpeechRecognition;
    class FakeUtterance { constructor(text) { this.text = text; } }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: FakeUtterance });
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [], speak() {}, cancel() {} } });
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'browser-remote-model' }] })
  }));
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({ audio: { transcription: false, speech: false }, documents: { extraction: false }, search: { searxng: false } })
  }));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'browser-remote-model', 'g'.repeat(64));  await page.evaluate(() => { const toggle = document.querySelector('#toggleSearch'); toggle.checked = true; toggle.dispatchEvent(new Event('change', { bubbles: true })); });

  await page.locator('#voiceMenu').evaluate(el => el.classList.remove('hidden'));
  await page.locator('[data-action="voice-chat-preview"]').click();
  await expect.poll(() => page.evaluate(() => !!window.__remoteRecognition)).toBe(true);
  expect(await page.evaluate(() => window.__remoteRecognition.processLocally)).toBe(false);
  await expect(page.locator('#toast')).toContainText(/browser|браузер/i);
  await page.locator('[data-action="stop-voice-conversation"]').click();
  await expect(page.locator('#voiceRecordingPanel')).toBeHidden();
});

test('browser voice fallback is refused with Internet Off and never starts recognition', async ({ page }) => {
  await page.addInitScript(() => {
    class FakeSpeechRecognition {
      constructor() { window.__unexpectedRecognition = true; }
      start() { this.onstart?.(); }
    }
    window.SpeechRecognition = FakeSpeechRecognition;
    class FakeUtterance { constructor(text) { this.text = text; } }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: FakeUtterance });
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [], speak() {}, cancel() {} } });
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'browser-offline-model' }] })
  }));
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({ audio: { transcription: false, speech: false }, documents: { extraction: false }, search: { searxng: false } })
  }));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'browser-offline-model', 'h'.repeat(64));
  await page.evaluate(() => { const toggle = document.querySelector('#toggleSearch'); toggle.checked = false; toggle.dispatchEvent(new Event('change', { bubbles: true })); });
  await page.locator('#voiceMenu').evaluate(el => el.classList.remove('hidden'));
  await page.locator('[data-action="voice-chat-preview"]').click();
  await expect(page.locator('#toast')).toContainText(/Internet On|Internet On/i);
  expect(await page.evaluate(() => window.__unexpectedRecognition === true)).toBe(false);
  await expect(page.locator('#voiceRecordingPanel')).toBeHidden();
});

test('pagehide aborts active browser voice recognition and cancels speech output', async ({ page }) => {
  await page.addInitScript(() => {
    class FakeSpeechRecognition {
      constructor() { window.__pagehideRecognition = this; this.processLocally = false; }
      start() { this.onstart?.(); }
      stop() { this.stopped = true; this.onend?.(); }
      abort() { this.aborted = true; this.onend?.(); }
    }
    FakeSpeechRecognition.available = async () => 'downloadable';
    window.SpeechRecognition = FakeSpeechRecognition;
    class FakeUtterance { constructor(text) { this.text = text; } }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: FakeUtterance });
    let cancelCount = 0;
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { getVoices: () => [], speak() {}, cancel() { cancelCount += 1; }, get cancelCount() { return cancelCount; } }
    });
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'pagehide-voice-model' }] })
  }));
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({ audio: { transcription: false, speech: false }, documents: { extraction: false }, search: { searxng: false } })
  }));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'pagehide-voice-model', 'j'.repeat(64));  await page.evaluate(() => { const toggle = document.querySelector('#toggleSearch'); toggle.checked = true; toggle.dispatchEvent(new Event('change', { bubbles: true })); });

  await page.locator('#voiceMenu').evaluate(el => el.classList.remove('hidden'));
  await page.locator('[data-action="voice-chat-preview"]').click();
  await expect.poll(() => page.evaluate(() => !!window.__pagehideRecognition)).toBe(true);
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  expect(await page.evaluate(() => window.__pagehideRecognition.aborted)).toBe(true);
  expect(await page.evaluate(() => window.speechSynthesis.cancelCount)).toBeGreaterThan(0);
});

test('local half-duplex voice stops after two consecutive ASR failures instead of recording forever', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) }
    });
    class FakeMediaRecorder extends EventTarget {
      constructor(_stream, options = {}) { super(); this.mimeType = options.mimeType || 'audio/webm'; this.state = 'inactive'; }
      static isTypeSupported() { return true; }
      start() { this.state = 'recording'; }
      stop() {
        this.state = 'inactive';
        const data = new Event('dataavailable');
        Object.defineProperty(data, 'data', { value: new Blob(['voice turn'], { type: 'audio/webm' }) });
        this.dispatchEvent(data);
        this.dispatchEvent(new Event('stop'));
      }
    }
    window.MediaRecorder = FakeMediaRecorder;
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'voice-retry-limit-model' }] })
  }));
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({ audio: { transcription: true, speech: true }, documents: { extraction: false }, search: { searxng: false } })
  }));
  let asrCalls = 0;
  await page.route('https://api.example.test/v1/audio/transcriptions?lang=auto', route => {
    asrCalls += 1;
    return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ detail: 'ASR unavailable' }) });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'voice-retry-limit-model', 'k'.repeat(64));
  await page.locator('#voiceMenu').evaluate(el => el.classList.remove('hidden'));
  await page.locator('[data-action="voice-chat-preview"]').click();
  await expect(page.locator('#voiceRecordingPanel')).toBeVisible();
  await page.locator('[data-action="stop-voice-recording"]').click();
  await expect.poll(() => asrCalls).toBe(1);
  await expect(page.locator('#voiceRecordingStatus')).toContainText('Запись');
  await page.locator('[data-action="stop-voice-recording"]').click();
  await expect.poll(() => asrCalls).toBe(2);
  await expect(page.locator('#voiceRecordingPanel')).toBeHidden();
  await expect(page.locator('#toast')).toContainText('последовательных ошибок');
});

test('dictation uses an installed on-device language pack even with Internet Off', async ({ page }) => {
  await page.addInitScript(() => {
    class FakeSpeechRecognition {
      constructor() { this.processLocally = false; window.__localDictation = this; }
      start() { this.onstart?.(); }
      stop() { this.onend?.(); }
    }
    FakeSpeechRecognition.available = async () => 'available';
    window.SpeechRecognition = FakeSpeechRecognition;
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => { const toggle = document.querySelector('#toggleSearch'); toggle.checked = false; toggle.dispatchEvent(new Event('change', { bubbles: true })); });
  await page.locator('#voiceUnavailableButton').click();
  await page.locator('#voiceMenu [data-action="browser-dictation"]').click();
  await expect.poll(() => page.evaluate(() => !!window.__localDictation)).toBe(true);
  expect(await page.evaluate(() => window.__localDictation.processLocally)).toBe(true);
  await expect(page.locator('#voiceRecordingStatus')).toContainText('на устройстве');
  await page.locator('#stopBrowserDictationButton').click();
  await expect(page.locator('#voiceRecordingPanel')).toBeHidden();
});

test('dictation falls back to authenticated local Gateway ASR on unsupported browsers with Internet Off', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) }
    });
    class FakeMediaRecorder extends EventTarget {
      constructor(_stream, options = {}) { super(); this.mimeType = options.mimeType || 'audio/webm'; this.state = 'inactive'; }
      static isTypeSupported() { return true; }
      start() { this.state = 'recording'; }
      stop() {
        this.state = 'inactive';
        const data = new Event('dataavailable');
        Object.defineProperty(data, 'data', { value: new Blob(['local dictation'], { type: 'audio/webm' }) });
        this.dispatchEvent(data);
        this.dispatchEvent(new Event('stop'));
      }
    }
    window.MediaRecorder = FakeMediaRecorder;
    Object.defineProperty(window, 'SpeechRecognition', { configurable: true, value: undefined });
    Object.defineProperty(window, 'webkitSpeechRecognition', { configurable: true, value: undefined });
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'gateway-dictation-model' }] })
  }));
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({ audio: { transcription: true }, documents: { extraction: false }, search: { searxng: false } })
  }));
  let transcriptReceived = false;
  await page.route('https://api.example.test/v1/audio/transcriptions?lang=auto', route => {
    transcriptReceived = route.request().headers().authorization === 'Bearer ' + 'm'.repeat(64);
    return route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ text: 'Локальная диктовка готова.', language: 'ru', provider: 'local-whisper.cpp' })
    });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'gateway-dictation-model', 'm'.repeat(64));
  await page.evaluate(() => { const toggle = document.querySelector('#toggleSearch'); toggle.checked = false; toggle.dispatchEvent(new Event('change', { bubbles: true })); });
  await page.locator('#voiceUnavailableButton').click();
  await page.locator('#voiceMenu [data-action="browser-dictation"]').click();
  await expect(page.locator('#voiceRecordingPanel')).toBeVisible();
  await page.locator('[data-action="stop-voice-recording"]').click();
  await expect(page.locator('#userInput')).toHaveValue('Локальная диктовка готова.');
  expect(transcriptReceived).toBe(true);
});

test('local Gateway half-duplex TTS chunks long answers before reopening the microphone', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) }
    });
    class FakeMediaRecorder extends EventTarget {
      constructor(_stream, options = {}) { super(); this.mimeType = options.mimeType || 'audio/webm'; this.state = 'inactive'; }
      static isTypeSupported() { return true; }
      start() { this.state = 'recording'; }
      stop() {
        this.state = 'inactive';
        const data = new Event('dataavailable');
        Object.defineProperty(data, 'data', { value: new Blob(['voice question'], { type: 'audio/webm' }) });
        this.dispatchEvent(data);
        this.dispatchEvent(new Event('stop'));
      }
    }
    window.MediaRecorder = FakeMediaRecorder;
    HTMLMediaElement.prototype.play = function () {
      if (this.id === 'ttsAudioPlayer') setTimeout(() => this.dispatchEvent(new Event('ended')), 25);
      return Promise.resolve();
    };
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'long-voice-model' }] })
  }));
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({ audio: { transcription: true, speech: true }, documents: { extraction: false }, search: { searxng: false } })
  }));
  let transcriptionCount = 0;
  const spokenChunks = [];
  const answer = 'A complete local voice answer, split only at sentence or word boundaries. '.repeat(100);
  await page.route('https://api.example.test/v1/audio/transcriptions?lang=auto', route => {
    transcriptionCount += 1;
    return route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ text: 'Explain the result.', language: 'en', provider: 'local-whisper.cpp' })
    });
  });
  await page.route('https://api.example.test/v1/chat/completions', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ model: 'long-voice-model', choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: answer } }] })
  }));
  await page.route('https://api.example.test/v1/audio/speech', async route => {
    spokenChunks.push(route.request().postDataJSON().text);
    const wav = Buffer.from('524946462400000057415645' + '00'.repeat(32), 'hex');
    await route.fulfill({ status: 200, contentType: 'audio/wav', headers: { 'Cache-Control': 'no-store' }, body: wav });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'long-voice-model', 'n'.repeat(64));
  await page.locator('#voiceMenu').evaluate(el => el.classList.remove('hidden'));
  await page.locator('[data-action="voice-chat-preview"]').click();
  await page.locator('[data-action="stop-voice-recording"]').click();
  await expect(page.locator('#chatBox')).toContainText('Explain the result.');
  await expect(page.locator('#chatBox')).toContainText(answer.trim());
  await expect.poll(() => spokenChunks.length).toBeGreaterThan(1);
  await expect(page.locator('#voiceRecordingStatus')).toContainText('Запись');
  expect(spokenChunks.join('')).toBe(answer.trim());
  expect(spokenChunks.every(chunk => Array.from(chunk).length <= 5000)).toBe(true);
  expect(transcriptionCount).toBe(1);
  await page.locator('[data-action="stop-voice-conversation"]').click();
});

test('ordinary Gateway read-aloud speaks the full long answer in sequential chunks', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = function () {
      if (this.id === 'ttsAudioPlayer') setTimeout(() => this.dispatchEvent(new Event('ended')), 25);
      return Promise.resolve();
    };
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'long-read-aloud-model' }] })
  }));
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({ audio: { speech: true, speech_voices: [] }, documents: { extraction: false }, search: { searxng: false } })
  }));
  const answer = 'Long read-aloud sentence with complete words and punctuation. '.repeat(130);
  const spokenChunks = [];
  await page.route('https://api.example.test/v1/chat/completions', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ model: 'long-read-aloud-model', choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: answer } }] })
  }));
  await page.route('https://api.example.test/v1/audio/speech', async route => {
    spokenChunks.push(route.request().postDataJSON().text);
    const wav = Buffer.from('524946462400000057415645' + '00'.repeat(32), 'hex');
    await route.fulfill({ status: 200, contentType: 'audio/wav', headers: { 'Cache-Control': 'no-store' }, body: wav });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'long-read-aloud-model', 'p'.repeat(64));
  await page.locator('#userInput').fill('Read this long response aloud.');
  await page.locator('#sendBtn').click();
  const assistant = page.locator('#chatBox .assistant-content').filter({ hasText: 'Long read-aloud sentence' });
  await expect(assistant).toBeVisible();
  await page.locator('#chatBox [data-action="speak-message"]').last().click();
  await expect.poll(() => spokenChunks.length).toBeGreaterThan(1);
  await expect(page.locator('#ttsMiniPlayer')).toBeHidden();
  expect(spokenChunks.join('')).toBe(answer.trim());
  expect(spokenChunks.every(chunk => Array.from(chunk).length <= 5000)).toBe(true);
});

test('Gateway read-aloud auto-selects the matching RU/EN Piper voice and respects manual choice', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = function () { return Promise.resolve(); };
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'language-voice-model' }] })
  }));
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({
      audio: {
        speech: true,
        speech_voices: [
          { id: 'ru_RU-dmitri-medium', label: 'Русский' },
          { id: 'en_US-joe-medium', label: 'English' }
        ]
      },
      documents: { extraction: false }, search: { searxng: false }
    })
  }));
  let answerIndex = 0;
  const answers = ['Hello, this is an English response.', 'Привет, это ответ на русском языке.', 'Ещё один ответ на русском.'];
  await page.route('https://api.example.test/v1/chat/completions', route => {
    const answer = answers[answerIndex++] || answers[2];
    return route.fulfill({
      status: 200, contentType: 'application/json',
      body: JSON.stringify({ model: 'language-voice-model', choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: answer } }] })
    });
  });
  const spokenVoices = [];
  await page.route('https://api.example.test/v1/audio/speech', async route => {
    spokenVoices.push(route.request().postDataJSON().voice);
    const wav = Buffer.from('524946462400000057415645' + '00'.repeat(32), 'hex');
    await route.fulfill({ status: 200, contentType: 'audio/wav', headers: { 'Cache-Control': 'no-store' }, body: wav });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'language-voice-model', 'q'.repeat(64));
  let sentCount = 0;
  const sendAndSpeak = async prompt => {
    const expectedAnswer = answers[sentCount];
    await page.locator('#userInput').fill(prompt);
    await page.locator('#sendBtn').click();
    await expect.poll(() => answerIndex).toBe(sentCount + 1);
    await expect(page.locator('#chatBox')).toContainText(expectedAnswer);
    await page.locator('#chatBox [data-action="speak-message"]').last().click();
    await expect.poll(() => spokenVoices.length).toBe(sentCount + 1);
    sentCount += 1;
    await page.locator('#ttsMiniPlayer [data-action="stop-speech"]').click();
  };
  await sendAndSpeak('Answer in English.');
  expect(spokenVoices[0]).toBe('en_US-joe-medium');
  await sendAndSpeak('Ответь по-русски.');
  expect(spokenVoices[1]).toBe('ru_RU-dmitri-medium');
  await page.locator('#ttsVoiceSelect').selectOption('en_US-joe-medium');
  await sendAndSpeak('Ещё ответь по-русски.');
  expect(spokenVoices[2]).toBe('en_US-joe-medium');
});

test('read-aloud uses the browser voice when no approved local Piper voice matches the response language', async ({ page }) => {
  await page.addInitScript(() => {
    class FakeUtterance {
      constructor(text) { this.text = text; this.lang = ''; this.voice = null; }
    }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: FakeUtterance });
    const spoken = [];
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => [],
        speak: utterance => { spoken.push(utterance); setTimeout(() => utterance.onend?.(), 0); },
        cancel() {},
        get spoken() { return spoken; }
      }
    });
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ data: [{ id: 'english-browser-tts-model' }] })
  }));
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({
      audio: { speech: true, speech_voices: [{ id: 'ru_RU-dmitri-medium', label: 'Русский' }] },
      documents: { extraction: false }, search: { searxng: false }
    })
  }));
  let gatewayTtsCalls = 0;
  await page.route('https://api.example.test/v1/chat/completions', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ model: 'english-browser-tts-model', choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'This response should use an English voice.' } }] })
  }));
  await page.route('https://api.example.test/v1/audio/speech', route => {
    gatewayTtsCalls += 1;
    return route.fulfill({ status: 503, contentType: 'application/json', body: '{}' });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'english-browser-tts-model', 'r'.repeat(64));
  await page.locator('#userInput').fill('Answer in English.');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#chatBox')).toContainText('This response should use an English voice.');
  await page.locator('#chatBox [data-action="speak-message"]').last().click();
  await expect.poll(() => page.evaluate(() => window.speechSynthesis.spoken.length)).toBe(1);
  expect(await page.evaluate(() => window.speechSynthesis.spoken[0].lang)).toBe('en-US');
  expect(await page.evaluate(() => window.speechSynthesis.spoken[0].text)).toBe('This response should use an English voice.');
  expect(gatewayTtsCalls).toBe(0);
});


test('browser half-duplex voice retries no-speech only once and then stops', async ({ page }) => {
  await page.addInitScript(() => {
    class FakeSpeechRecognition {
      constructor() { this.processLocally = false; window.__browserVoiceInstances.push(this); }
      start() { this.onstart?.(); }
      stop() { this.onend?.(); }
    }
    FakeSpeechRecognition.available = async () => 'unavailable';
    window.__browserVoiceInstances = [];
    window.SpeechRecognition = FakeSpeechRecognition;
    class FakeUtterance { constructor(text) { this.text = text; this.lang = ''; } }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, value: FakeUtterance });
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { getVoices: () => [], speak() {}, cancel() {} }
    });
  });
  await page.route('https://api.example.test/v1/models', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ data: [{ id: 'browser-voice-retry-model' }] })
  }));
  await page.route('https://api.example.test/v1/capabilities', route => route.fulfill({
    status: 200, contentType: 'application/json', headers: { 'Cache-Control': 'no-store' },
    body: JSON.stringify({ audio: { transcription: false, speech: false }, documents: { extraction: false }, search: { searxng: false } })
  }));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Настройки', exact: true }).click();
  await configureAServi(page, 'browser-voice-retry-model', 'w'.repeat(64));
  await page.evaluate(() => {
    const toggle = document.querySelector('#toggleSearch');
    toggle.checked = true;
    toggle.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.locator('#voiceMenu').evaluate(el => el.classList.remove('hidden'));
  await page.locator('[data-action="voice-chat-preview"]').click();
  await expect.poll(() => page.evaluate(() => window.__browserVoiceInstances.length)).toBe(1);
  await page.evaluate(() => {
    const recognition = window.__browserVoiceInstances[0];
    recognition.onerror?.({ error: 'no-speech' });
    recognition.onend?.();
  });
  await expect.poll(() => page.evaluate(() => window.__browserVoiceInstances.length)).toBe(2);
  await page.evaluate(() => {
    const recognition = window.__browserVoiceInstances[1];
    recognition.onerror?.({ error: 'no-speech' });
    recognition.onend?.();
  });
  await expect(page.locator('#voiceRecordingPanel')).toBeHidden();
  await expect(page.locator('#toast')).toContainText('последовательных ошибок');
  await expect.poll(() => page.evaluate(() => window.__browserVoiceInstances.length)).toBe(2);
});
