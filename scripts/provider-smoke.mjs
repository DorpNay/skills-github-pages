#!/usr/bin/env node
// One minimal live completion per selected aLandi Hub provider.
// Credentials are never written to logs; Anthropic uses its native Messages API.
const ANTHROPIC_API_VERSION = '2026-10-21';
const providers = {
  openrouter: { baseUrl: 'https://openrouter.ai/api/v1', secretName: 'OPENROUTER_API_KEY', catalogPath: '/models?output_modalities=text&sort=most-popular' },
  kilo: { baseUrl: 'https://ai-gateway.kilo.ai/api/v1', secretName: 'KILO_API_KEY', catalogPath: '/models' },
  groq: { baseUrl: 'https://api.groq.com/openai/v1', secretName: 'GROQ_API_KEY', catalogPath: '/models' },
  gemini: { baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', secretName: 'GEMINI_API_KEY', catalogPath: '/models' },
  huggingface: { baseUrl: 'https://router.huggingface.co/v1', secretName: 'HF_TOKEN', catalogPath: '/models' },
  anthropic: { baseUrl: 'https://api.anthropic.com', secretName: 'ANTHROPIC_API_KEY', catalogPath: '/v1/models?limit=1000&lifecycle%5B%5D=active', kind: 'anthropic' }
};

function safeMessage(value, secret) {
  return String(value || '')
    .replaceAll(secret, '[REDACTED]')
    .replace(/Bearer\s+\S+/gi, 'Bearer [REDACTED]')
    .replace(/(?:sk[_-]|pk[_-]|AIza)[A-Za-z0-9_-]{12,}/g, '[REDACTED]')
    .replace(/[\r\n\t]+/g, ' ')
    .slice(0, 240);
}

function catalogEntries(payload) {
  return Array.isArray(payload?.data) ? payload.data
    : Array.isArray(payload?.models) ? payload.models : [];
}

function isUsableTextModel(item, providerName) {
  if (!item || typeof item.id !== 'string' || !item.id.trim()) return false;
  if (item.active === false) return false;
  if (item.lifecycle && item.lifecycle !== 'active') return false;
  if (/\b(?:embedding|embeddings|rerank(?:er|ing)?|moderation|tts|speech|transcrib|audio)\b/i.test(item.id)) return false;
  return true;
}

function preferredModel(entries, providerName) {
  const ids = entries.filter(item => isUsableTextModel(item, providerName)).map(item => item.id.trim());
  if (providerName === 'openrouter') {
    return ids.find(id => id === 'openrouter/free') || ids.find(id => /:free$/i.test(id)) || '';
  }
  if (providerName === 'kilo') return ids.find(id => /free|flash|haiku|mini|small|fast/i.test(id)) || ids[0] || '';
  if (providerName === 'groq') return ids.find(id => /8b|instant|small|fast/i.test(id)) || ids[0] || '';
  if (providerName === 'gemini') return ids.find(id => /flash|lite/i.test(id)) || ids[0] || '';
  if (providerName === 'huggingface') return ids.find(id => /:fastest|:cheapest|fastest|cheapest/i.test(id)) || ids[0] || '';
  if (providerName === 'anthropic') return ids.find(id => /haiku/i.test(id)) || ids.find(id => /sonnet/i.test(id)) || ids[0] || '';
  return ids[0] || '';
}

async function readError(response, secret) {
  return safeMessage(await response.text().catch(() => ''), secret) || 'Provider rejected the request.';
}

async function main() {
  const providerName = process.argv[2], provider = providers[providerName];
  if (!provider) {
    console.error('Choose one aLandi Hub provider: ' + Object.keys(providers).join(', '));
    process.exitCode = 2; return;
  }
  const secret = process.env.API_KEY || '';
  if (!secret) {
    console.error('Missing GitHub Actions secret ' + provider.secretName + '. The secret value is never printed.');
    process.exitCode = 2; return;
  }
  const modelOverride = (process.env.MODEL_OVERRIDE || '').trim();
  let model = '';
  let catalogueModels = 0;
  const startedAt = Date.now();
  const anthropic = provider.kind === 'anthropic';
  const authHeaders = anthropic
    ? { Authorization: 'Bearer ' + secret, 'anthropic-version': ANTHROPIC_API_VERSION, Accept: 'application/json' }
    : { Authorization: 'Bearer ' + secret, Accept: 'application/json' };

  try {
    const catalogResponse = await fetch(provider.baseUrl + provider.catalogPath, {
      headers: authHeaders,
      signal: AbortSignal.timeout(12000)
    });
    if (!catalogResponse.ok) {
      const error = new Error(await readError(catalogResponse, secret));
      error.stage = 'model-catalog';
      error.status = catalogResponse.status;
      throw error;
    }
    const catalog = await catalogResponse.json();
    const entries = catalogEntries(catalog);
    catalogueModels = entries.length;
    const available = entries.filter(item => isUsableTextModel(item, providerName)).map(item => item.id.trim());

    if (modelOverride && !available.includes(modelOverride)) {
      const error = new Error('Requested model is not present in the current provider catalogue.');
      error.stage = 'model-catalog';
      error.status = catalogResponse.status;
      throw error;
    }
    model = modelOverride || preferredModel(entries, providerName);
    if (!model) {
      const message = providerName === 'openrouter'
        ? 'No free OpenRouter text model is currently listed; set MODEL_OVERRIDE to explicitly select a paid model.'
        : 'Provider returned no available text chat models.';
      if (providerName === 'openrouter' && !modelOverride) {
        console.log(JSON.stringify({ status: 'skipped', provider: providerName, stage: 'model-catalog', catalogueModels, message }));
        return;
      }
      const error = new Error(message);
      error.stage = 'model-catalog';
      error.status = catalogResponse.status;
      throw error;
    }

    const prompt = 'Reply with exactly OK. No other words.';
    let response, answer;
    if (anthropic) {
      response = await fetch(provider.baseUrl + '/v1/messages', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + secret,
          'anthropic-version': ANTHROPIC_API_VERSION,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          model,
          max_tokens: 8,
          messages: [{ role: 'user', content: prompt }],
          stream: false
        }),
        signal: AbortSignal.timeout(25000)
      });
      if (!response.ok) {
        const error = new Error(await readError(response, secret));
        error.stage = 'messages';
        error.status = response.status;
        throw error;
      }
      const completion = await response.json();
      answer = Array.isArray(completion?.content)
        ? completion.content.find(block => block?.type === 'text')?.text
        : '';
    } else {
      response = await fetch(provider.baseUrl + '/chat/completions', {
        method: 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 8,
          stream: false
        }),
        signal: AbortSignal.timeout(25000)
      });
      if (!response.ok) {
        const error = new Error(await readError(response, secret));
        error.stage = 'chat-completion';
        error.status = response.status;
        throw error;
      }
      const completion = await response.json();
      answer = completion?.choices?.[0]?.message?.content;
    }

    if (typeof answer !== 'string' || !answer.trim()) {
      const error = new Error('Completion endpoint returned no text content.');
      error.stage = 'validate-response';
      error.status = response.status;
      throw error;
    }

    console.log(JSON.stringify({
      status: 'success', provider: providerName, model, completionStatus: response.status,
      catalogueModels, elapsedMs: Date.now() - startedAt, answerLength: answer.length
    }));
  } catch (error) {
    console.error(JSON.stringify({
      provider: providerName, model, stage: error?.stage || 'network',
      ...(Number.isFinite(error?.status) ? { status: error.status } : {}),
      elapsedMs: Date.now() - startedAt,
      message: safeMessage(error?.message || 'Request failed.', secret)
    }));
    process.exitCode = 1;
  }
}

main().catch(error => {
  console.error('Unexpected provider smoke-test failure: ' + safeMessage(error?.message || 'unknown error', process.env.API_KEY || ''));
  process.exitCode = 1;
});
