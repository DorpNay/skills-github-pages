import { test, expect } from '@playwright/test';

const APP_PATH = process.env.LIVE_SITE_URL ? './' : '/';

test('Direct Chat can delegate a bounded task internally while Internet is off', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem('ai_alandi_cloud_base_url', 'http://127.0.0.1:4173/v1');
    localStorage.setItem('ai_api_key_alandi', 'e2e-gateway-placeholder-key');
    localStorage.setItem('ai_base_url', 'http://127.0.0.1:4173/v1');
    localStorage.setItem('ai_api_key', 'e2e-gateway-placeholder-key');
    localStorage.setItem('ai_api_provider', 'alandi');
    localStorage.setItem('ai_model_name', 'huihui_ai/qwen3.5-abliterated:4B');
    localStorage.setItem('ai_web_search_preset_v1', 'offline');
    localStorage.setItem('ai_web_search', 'false');
    localStorage.setItem('ai_offline_mode', 'true');
  });

  let mainCalls = 0;
  let submitted = null;
  let webRequests = 0;
  await page.route('http://127.0.0.1:4173/v1/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/v1/capabilities') return route.fulfill({ json: {
      agent_runs: { enabled: true, worker_concurrency: 1, tools_enabled: false }
    } });
    if (url.pathname === '/v1/agent-runs/profiles') return route.fulfill({ json: {
      schema_version: '1.0',
      profiles: [{ id: 'general', label: 'General', description: 'Bounded specialist', status: 'configured', tools: [], filesystem: false, network: false, independent_process: false }],
      strategies: [{ id: 'single', label: 'One specialist', status: 'available', task_count: 1, execution_mode: 'single', model_concurrency: 1, parallel_inference: false, tools: [], filesystem: false, network: false }],
      models: ['huihui_ai/qwen3.5-abliterated:4B'], worker_concurrency: 1, max_pending_runs: 4,
      tools_enabled: false, filesystem_enabled: false, network_enabled: false
    } });
    if (url.pathname === '/v1/agent-runs' && route.request().method() === 'POST') {
      submitted = route.request().postDataJSON();
      return route.fulfill({ status: 202, json: {
        run: { run_id: 'run-chat-tool', state: 'queued' },
        status_url: '/v1/agent-runs/run-chat-tool',
        events_url: '/v1/agent-runs/run-chat-tool/events'
      } });
    }
    if (url.pathname === '/v1/agent-runs/run-chat-tool/events') return route.fulfill({ json: {
      run_id: 'run-chat-tool', events: [], last_event_seq: 0, next_after_event_seq: 0, state: 'succeeded'
    } });
    if (url.pathname === '/v1/agent-runs/run-chat-tool' && route.request().method() === 'GET') return route.fulfill({ json: {
      run: { run_id: 'run-chat-tool', state: 'succeeded', created_at: Math.floor(Date.now()/1000)-2 },
      output: 'Internal AgentRun result delivered in this chat.',
      output_available: true, output_expired: false, tasks: [], events: [],
      output_metadata: { finish: 'stop', truncated: false, stats: {}, context_fit: {} }
    } });
    if (url.pathname === '/v1/chat/completions') {
      mainCalls += 1;
      const body = route.request().postDataJSON();
      if (mainCalls === 1) {
        const names = (body.tools || []).map(tool => tool.function?.name);
        expect(names).toContain('delegate_agent_task');
        expect(names).not.toContain('web_search');
        expect(body.tool_choice).toBe('auto');
        return route.fulfill({ json: {
          model: 'huihui_ai/qwen3.5-abliterated:4B',
          choices: [{ finish_reason: 'tool_calls', message: {
            role: 'assistant', content: null,
            tool_calls: [{ id: 'agent-tool-call-1', type: 'function', function: {
              name: 'delegate_agent_task',
              arguments: JSON.stringify({ task: 'Independently review the conversation goal and return three concise risks.' })
            } }]
          } }]
        } });
      }
      const agentToolResult = body.messages.find(message => message.role === 'tool'
        && message.tool_call_id === 'agent-tool-call-1');
      expect(String(agentToolResult?.content || '')).toMatch(/AgentRun (accepted the bounded task|принял ограниченное задание)/);
      return route.fulfill({ json: {
        model: 'huihui_ai/qwen3.5-abliterated:4B',
        choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'I delegated the focused review; its result will appear in this chat.' } }]
      } });
    }
    if (url.pathname.includes('/search') || url.hostname !== '127.0.0.1') webRequests += 1;
    return route.fulfill({ status: 404, json: { detail: 'not found' } });
  });

  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await page.locator('#searchModeSummary').click();
  await page.locator('[data-action="select-search-mode"][data-search-mode="offline"]').click();
  await page.locator('#modeDeep').click();
  await page.locator('#userInput').fill('Please delegate an independent review of this complex migration plan and identify risks before summarizing.');
  await page.locator('#sendBtn').click();
  await expect(page.locator('#chatBox')).toContainText('I delegated the focused review; its result will appear in this chat.');
  await expect(page.locator('#chatBox')).toContainText('Internal AgentRun result delivered in this chat.');
  expect(mainCalls).toBe(2);
  expect(webRequests).toBe(0);
  expect(submitted).toMatchObject({
    schema_version: '1.0',
    prompt: 'Independently review the conversation goal and return three concise risks.',
    scope_kind: 'conversation',
    profile_id: 'general',
    model_id: 'huihui_ai/qwen3.5-abliterated:4B',
    strategy_id: 'single'
  });
  expect(submitted.scope_id).toBeTruthy();
  expect(submitted.context_packet.messages.some(message => message.content.includes('Please delegate an independent review'))).toBe(true);
  const chat = await page.evaluate(() => {
    const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
    return chats.find(item => item.id === localStorage.getItem('ai_current_chat_v87'));
  });
  expect(chat.messages.some(message => message.content === 'Internal AgentRun result delivered in this chat.')).toBe(true);
  expect(chat.activeAgentRunId).toBeUndefined();
});

test('AgentRun reconnect restores the saved event cursor and delivers the terminal result', async ({ page }) => {
  const observedCursors = [];
  await page.addInitScript(() => {
    localStorage.clear();
    const chat = {
      id: 'agent-run-reconnect-chat',
      title: 'AgentRun reconnect',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [{ role: 'user', content: 'Continue the bounded task after restoring this conversation.' }],
      searchMode: 'offline',
      activeAgentRunId: 'run-reconnect-e2e',
      activeAgentRunMeta: {
        runId: 'run-reconnect-e2e', state: 'running',
        model: 'huihui_ai/qwen3.5-abliterated:4B', profile: 'general', strategy: 'single'
      },
      activeAgentRunLastEventSeq: 12,
      activeAgentRunEventTail: [{
        event_seq: 12, event_id: 12, event_type: 'task_claimed', occurred_at: Math.floor(Date.now() / 1000) - 2
      }]
    };
    localStorage.setItem('ai_chats_v87', JSON.stringify([chat]));
    localStorage.setItem('ai_current_chat_v87', chat.id);
    localStorage.setItem('ai_api_provider', 'alandi');
    localStorage.setItem('ai_alandi_cloud_base_url', 'http://127.0.0.1:4173/v1');
    localStorage.setItem('ai_api_key_alandi', 'e2e-gateway-placeholder-key');
    localStorage.setItem('ai_base_url', 'http://127.0.0.1:4173/v1');
    localStorage.setItem('ai_api_key', 'e2e-gateway-placeholder-key');
    localStorage.setItem('ai_model_name', 'huihui_ai/qwen3.5-abliterated:4B');
    localStorage.setItem('ai_web_search_preset_v1', 'offline');
    localStorage.setItem('ai_web_search', 'false');
    localStorage.setItem('ai_offline_mode', 'true');
  });
  await page.route('http://127.0.0.1:4173/v1/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/v1/agent-runs/run-reconnect-e2e/events') {
      observedCursors.push(url.searchParams.get('after_event_seq'));
      const occurredAt = Math.floor(Date.now() / 1000);
      return route.fulfill({ json: {
        run_id: 'run-reconnect-e2e',
        events: [{ event_seq: 13, event_id: 13, event_type: 'run_succeeded', occurred_at: occurredAt }],
        last_event_seq: 13, next_after_event_seq: 13, state: 'succeeded'
      } });
    }
    if (url.pathname === '/v1/agent-runs/run-reconnect-e2e' && route.request().method() === 'GET') {
      return route.fulfill({ json: {
        run: { run_id: 'run-reconnect-e2e', state: 'succeeded', created_at: Math.floor(Date.now() / 1000) - 8 },
        output: 'Reconnected AgentRun result recovered from the Gateway.',
        output_available: true, output_expired: false, tasks: [], events: [],
        output_metadata: { finish: 'stop', truncated: false, stats: {}, context_fit: {} }
      } });
    }
    if (url.pathname === '/v1/capabilities') return route.fulfill({ json: {
      agent_runs: { enabled: true, worker_concurrency: 1, tools_enabled: false }
    } });
    if (url.pathname === '/v1/agent-runs/profiles') return route.fulfill({ json: {
      schema_version: '1.0', profiles: [], strategies: [], models: [],
      worker_concurrency: 1, max_pending_runs: 4,
      tools_enabled: false, filesystem_enabled: false, network_enabled: false
    } });
    return route.fulfill({ status: 404, json: { detail: 'not found' } });
  });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#chatBox')).toContainText(
    'Reconnected AgentRun result recovered from the Gateway.', { timeout: 20000 }
  );
  expect(observedCursors).toContain('12');
  const restored = await page.evaluate(() => {
    const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
    const chat = chats.find(item => item.id === localStorage.getItem('ai_current_chat_v87'));
    return {
      activeAgentRunId: chat?.activeAgentRunId,
      summaryState: chat?.agentRunStatusSummary?.state,
      resultSaved: chat?.messages?.some(message => message.content === 'Reconnected AgentRun result recovered from the Gateway.')
    };
  });
  expect(restored).toEqual({ activeAgentRunId: undefined, summaryState: 'succeeded', resultSaved: true });
});

test('AgentRun cancellation is confirmed by the Gateway and clears the active chat run', async ({ page }) => {
  let cancelRequests = 0;
  await page.addInitScript(() => {
    localStorage.clear();
    const chat = {
      id: 'agent-run-cancel-chat',
      title: 'AgentRun cancellation',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [{ role: 'user', content: 'Cancel this bounded task.' }],
      searchMode: 'offline',
      activeAgentRunId: 'run-cancel-e2e',
      activeAgentRunMeta: {
        runId: 'run-cancel-e2e', state: 'running',
        model: 'huihui_ai/qwen3.5-abliterated:4B', profile: 'general', strategy: 'single'
      },
      activeAgentRunLastEventSeq: 4,
      activeAgentRunEventTail: []
    };
    localStorage.setItem('ai_chats_v87', JSON.stringify([chat]));
    localStorage.setItem('ai_current_chat_v87', chat.id);
    localStorage.setItem('ai_api_provider', 'alandi');
    localStorage.setItem('ai_alandi_cloud_base_url', 'http://127.0.0.1:4173/v1');
    localStorage.setItem('ai_api_key_alandi', 'e2e-gateway-placeholder-key');
    localStorage.setItem('ai_base_url', 'http://127.0.0.1:4173/v1');
    localStorage.setItem('ai_api_key', 'e2e-gateway-placeholder-key');
    localStorage.setItem('ai_model_name', 'huihui_ai/qwen3.5-abliterated:4B');
  });
  await page.route('http://127.0.0.1:4173/v1/**', async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/v1/agent-runs/run-cancel-e2e/events') return route.fulfill({ json: {
      run_id: 'run-cancel-e2e', events: [], last_event_seq: 4, next_after_event_seq: 4, state: 'running'
    } });
    if (url.pathname === '/v1/agent-runs/run-cancel-e2e' && route.request().method() === 'GET') return route.fulfill({ json: {
      run: { run_id: 'run-cancel-e2e', state: 'running', created_at: Math.floor(Date.now() / 1000) - 5 },
      output_available: false, output_expired: false, tasks: [], events: []
    } });
    if (url.pathname === '/v1/agent-runs/run-cancel-e2e' && route.request().method() === 'DELETE') {
      cancelRequests += 1;
      return route.fulfill({ json: {
        run: { run_id: 'run-cancel-e2e', state: 'cancelled', updated_at: Math.floor(Date.now() / 1000) }
      } });
    }
    if (url.pathname === '/v1/capabilities') return route.fulfill({ json: {
      agent_runs: { enabled: true, worker_concurrency: 1, tools_enabled: false }
    } });
    if (url.pathname === '/v1/agent-runs/profiles') return route.fulfill({ json: {
      schema_version: '1.0', profiles: [], strategies: [], models: [],
      worker_concurrency: 1, max_pending_runs: 4,
      tools_enabled: false, filesystem_enabled: false, network_enabled: false
    } });
    return route.fulfill({ status: 404, json: { detail: 'not found' } });
  });
  await page.goto(APP_PATH, { waitUntil: 'domcontentloaded' });
  const cancelButton = page.locator('#agentRunChatCancel');
  await expect(cancelButton).toBeVisible({ timeout: 10000 });
  await cancelButton.click();
  await expect.poll(() => cancelRequests).toBe(1);
  await expect.poll(() => page.evaluate(() => {
    const chats = JSON.parse(localStorage.getItem('ai_chats_v87') || '[]');
    const chat = chats.find(item => item.id === localStorage.getItem('ai_current_chat_v87'));
    return {
      activeAgentRunId: chat?.activeAgentRunId,
      summaryState: chat?.agentRunStatusSummary?.state
    };
  })).toEqual({ activeAgentRunId: undefined, summaryState: 'cancelled' });
});
