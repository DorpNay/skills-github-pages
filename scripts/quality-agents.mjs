#!/usr/bin/env node
/**
 * Deterministic quality sentinels for the static AI Mobile Agent.
 * No LLM, API key, runtime dependency, network access, or user-device work.
 * Inspired by deterministic-before-LLM and evidence-first review practices.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = resolve(root, 'index.md');
const htmlSource = readFileSync(sourcePath, 'utf8');
const runtimeSource = readFileSync(resolve(root, 'assets/js/landing-app.js'), 'utf8');
const styleSource = readFileSync(resolve(root, 'assets/css/landing-app.css'), 'utf8');
const source = htmlSource + '\\n' + runtimeSource + '\\n' + styleSource;
const fail = (message) => { throw new Error(message); };
const includes = (needle, message) => assert.ok(source.includes(needle), message);
const matches = (pattern, message) => assert.ok([htmlSource, runtimeSource, styleSource].some(value => { pattern.lastIndex = 0; return pattern.test(value); }), message);
const suites = {
  integrity: [
    ['Jekyll front matter and standalone HTML', () => {
      matches(/^---\s*\n[\s\S]*?layout:\s*null[\s\S]*?---\s*\n/, 'Expected layout: null front matter.');
      matches(/<html\s+lang="ru">/i, 'Russian document language is missing.');
      matches(/<meta\s+name="viewport"[^>]*>/i, 'Mobile viewport metadata is missing.');
      matches(/<\/html>\s*$/, 'Document must close its html element.');
      assert.ok(Buffer.byteLength(htmlSource, 'utf8') < 500_000, 'Root HTML must not embed the application runtime or critical stylesheet.');
    }],
    ['critical UI controls exist', () => {
      for (const id of ['chatBox', 'userInput', 'sendBtn', 'stopBtn', 'settingsModal', 'apiKey', 'apiKeyShell', 'apiKeyStatus', 'baseUrl', 'modelName', 'systemPromptInput', 'memoryBox', 'toggleSearch', 'toggleMultiAgent', 'modeFast', 'modeDeep', 'modeHint', 'providerPreset', 'modelPreset', 'modelSearch', 'refreshModelCatalog', 'providerHint', 'providerDocsLink', 'traceModal', 'traceContent', 'settingsProfileFile', 'toast', 'uiTheme', 'uiLanguage', 'uiMotion', 'cloudSettingsCard', 'cloudStatusDot', 'cloudStatus', 'cloudBaseUrl', 'cloudBaseUrlError', 'cloudModel', 'cloudModelError', 'cloudApiKey', 'cloudApiKeyError', 'clockDigital', 'homeThemeToggle', 'brandIdentity', 'brandMarkSymbol', 'brandWordmarkSymbol', 'brandLogoSwitch', 'projectPanel', 'projectSettingsModal', 'currentProjectSelect', 'projectMemoryToggle', 'globalMemoryToggle', 'projectManagerDetails', 'projectMemoryBox', 'importProjectFile', 'functionsMenu', 'functionsMenuSummary', 'functionPanelModal', 'skillPresetSelect', 'deepResearchMethodSelect', 'voiceMenu', 'attachTextButton', 'textAttachmentInput']) {
        matches(new RegExp('id="' + id + '"'), 'Missing required UI element #' + id);
      }
      assert.ok(source.includes('<span id="brandIdentity"'), 'The shared aLandi brand identity must exist.');
      assert.ok(source.includes('<img id="brandMarkSymbol" src="assets/brand/alandi-emblem.png"'), 'The owner-provided PNG emblem variant must be present.');
      assert.ok(source.includes('<svg id="brandMarkSymbolFallback"'), 'The accessible vector emblem fallback must be present.');
      assert.ok(source.includes('function initializeBrandLogoFallbacks()'), 'Failed emblem images must activate the vector fallback.');
      assert.ok(source.includes("image.addEventListener('error',showFallback,{once:true})"), 'The emblem fallback must react to image load errors.');
      assert.ok(source.includes('image.complete&&image.naturalWidth===0'), 'The emblem fallback must handle an image that failed before initialization.');
      assert.ok(source.includes('<svg id="brandWordmarkSymbol"'), 'The wordmark logo variant must be present.');
      assert.ok(source.includes('<button type="button" id="brandLogoSwitch" data-action="toggle-logo-variant"'), 'The logo variant switch must be actionable.');
      assert.ok(source.includes('<details id="functionsMenu"'), 'The owner-approved Functions menu must exist.');
      assert.ok(source.includes('data-function="agents"'), 'Functions must expose the AgentRun panel.');
      assert.ok(source.includes('data-function="skills"'), 'Functions must expose task profiles/Skills.');
      const functionsMenu = source.match(/<details id="functionsMenu"[\s\S]*?<\/details>/)?.[0] || '';
      const menuEntries = [...functionsMenu.matchAll(/data-function="(research|agents|skills|connectors)"/g)].map(match => match[1]);
      assert.deepEqual(menuEntries, ['research', 'agents', 'skills', 'connectors'], 'Functions must expose the four owner-required panels in canonical order.');
      const researchPanel = source.match(/<section id="researchFunctionSettings"[\s\S]*?<\/section>/)?.[0] || '';
      assert.ok(researchPanel.includes('id="deepResearchMethodSelect"'), 'Research must expose a real method selector.');
      assert.ok(researchPanel.includes('id="researchMethodRoadmapDetails"'), 'Research must distinguish future methods from active procedures.');
      assert.equal(researchPanel.includes('data-action="select-processing-mode"'), false, 'Research must not duplicate the global effort controls.');
      assert.equal(researchPanel.includes('data-action="open-search-mode-settings"'), false, 'Research must not duplicate the global web-access controls.');
      const agentPanelStart = source.indexOf('<section id="agentFunctionSettings"');
      const skillPanelStart = source.indexOf('<section id="skillFunctionSettings"', agentPanelStart);
      const agentPanel = source.slice(agentPanelStart, skillPanelStart);
      assert.ok(agentPanel.includes('id="agentTopologyRoadmapDetails"'), 'Agents must distinguish planned topologies from current runtime.');
      assert.ok(agentPanel.includes('data-i18n="agentTopologySubagents"'), 'Chat-directed subagents must be explicit as a planned capability.');
      assert.equal(agentPanel.includes('roadmap-ticker'), false, 'Do not display an animated placeholder as agent progress.');
      const connectorPanel = source.match(/<section id="connectorFunctionStatus"[\s\S]*?<\/section>/)?.[0] || '';
      assert.ok(connectorPanel, 'Connectors must open an independent panel.');
      assert.ok(connectorPanel.includes('functionConnectorsDescription'), 'Connectors must explain the current connection state.');
      assert.equal(/<(?:button|input|select|textarea)\b/i.test(connectorPanel), false, 'Do not show fake connector actions before a real registry and permissions exist.');
    }],
    ['independent processing controls and on-demand resources', () => {
      includes('async function runMultiAgentResearch', 'Multi-agent research needs its own staged pipeline.');
      includes('id="deepResearchMethodSelect"', 'Deep Research method selection must be separate from AgentRun.');
      includes('function createAgentRuntimeEventRow(event)', 'AgentRun timelines must render Gateway event timestamps.');
      includes('const occurredAt=Number(event.occurred_at)', 'AgentRun event times must come from the Gateway event record.');
      includes('async function agentRuntimeFetch(config, path, options = {})', 'AgentRun requests must use the bounded authenticated Gateway client.');
      includes('function agentRuntimeErrorText(error)', 'AgentRun errors must use a safe localized message.');
      includes("credentials: 'omit'", 'AgentRun must not send ambient browser credentials.');
      includes("redirect: 'error'", 'AgentRun must reject redirects to avoid credential forwarding.');
      includes("deepResearchMethod:chat.deepResearchMethod", 'Run telemetry must preserve the selected Deep Research method.');
      includes('function collectResearchEvidence(messages)', 'Research traces must preserve actual source results returned by tools.');
      includes('function normalizeResearchEvidenceUrl(rawUrl)', 'Research evidence links must be validated as public HTTPS URLs.');
      includes('const researchMessages = workChat.messages.slice(researchStart)', 'Evidence must come from the actual researcher execution.');
      includes('systemPromptCharCount:String(systemPrompt||\'\').length', 'Research trace must include effective system context size.');
      includes("id: 'S' + (sources.length + 1)", 'Research source identifiers must be sequential.');
      includes('const evidenceSection = document.createElement', 'Research evidence must be rendered with DOM nodes rather than HTML strings.');
      includes('const MAX_RESEARCH_EVIDENCE = 40;', 'Research evidence must have a deterministic size cap.');
      includes('const PROVIDERS = {', 'Provider/model presets must be available.');
      includes("alandi: { label: 'aServi'", 'The aLandi private gateway must be a first-class provider.');
      includes("const activeExternalFallbacks=['managed_openrouter','managed_kilo','managed_groq','managed_gemini','huggingface','anthropic','custom']", 'Cross-provider candidates must be limited to the six approved providers plus Custom.');
      includes("const order=selectedProvider==='alandi'", 'The private aLandi Gateway must never enter the external provider candidate chain.');
      includes('function confirmAlternateRoute(next, failed, error, binding, dataScope)', 'Every cross-provider transfer must be explicitly approved for the exact failed request.');
      includes('#chatRowMenuSidebarScrim { display:none;position:absolute;inset:0;z-index:80;background:transparent;pointer-events:none; }', 'The chat-row dismiss scrim must not intercept row-menu interactions.');
      includes('portaledActionMenu.panel?.contains(target)', 'Clicks inside a body-portaled menu must not be dismissed as outside clicks.');
      includes("trigger.addEventListener('keydown',event=>", 'Portaled row-menu actions must remain keyboard reachable from the trigger.');
      includes('#composerFooter{position:sticky!important;bottom:0!important;z-index:24!important;inset:auto!important;flex:0 0 auto!important;}', 'The mobile composer must stay docked at the viewport bottom.');
      includes('.app-header .header-language{flex:0 0 24px!important;width:24px!important;', 'Header preference controls must keep compact visual width.');
      includes('.provider-management-switch[data-active-mode="models"]{grid-template-columns:42px minmax(0,1fr)!important;}', 'The active model-provider selector must expand while the inactive aServi option contracts.');
      includes('.chat-row-menu[open] { z-index:120; }', 'An open row menu must establish a layer above the dismiss scrim.');
      includes('.chat-row-menu-panel { position:fixed;left:0;top:0;right:auto;bottom:auto;z-index:121;', 'Row-menu actions must remain clickable above the sidebar scrim.');
            includes('function getRequestDataScope(body, chat = null)', 'Cross-provider policy must classify the exact request data scope.');
      includes("if(requestScope.containsPrivateMemory)candidates=candidates.filter(candidate=>candidate.provider==='alandi');", 'Personal-memory requests must remain first-party only.');
      includes("else if(!requestScope.allowCrossProvider)candidates=candidates.filter(candidate=>candidate.provider===preferredProvider);", 'Attachment and unclassified payloads must not cross provider boundaries.');
      includes('async function createRouteConsentBinding(serializedBody, candidate, dataScope)', 'Fallback approval must be bound to the exact serialized request, destination and data scope.');
      includes('if(!isRouteConsentGrantValid(grant,verifiedBinding))', 'Fallback must revalidate one-request consent immediately before POST.');
      includes("const failure=new Error(declined ?", 'Declined or unavailable consent must stop the request without alternate transfer.');
      includes('crossProviderConsentRequired:true', 'Run telemetry must report that cross-provider fallback requires per-request consent.');
      includes('<section id="cloudSettingsCard"', 'aLandi must have a dedicated first-party server card.');
      includes('<h3 id="cloudCardTitle"', 'The private server card must have its own heading.');
      includes('<optgroup id="providerExternalGroup" label="BYOK">', 'The visible external provider group must be limited to the two approved BYOK providers.');
      const pickerStart = source.indexOf('<select id="providerPreset"');
      const pickerClose = source.indexOf('</select>', pickerStart);
      const providerPicker = pickerStart >= 0 && pickerClose > pickerStart ? source.slice(pickerStart, pickerClose + '</select>'.length) : '';
      const extractGroup = (id) => {
        const start = providerPicker.indexOf('<optgroup id="' + id + '"');
        const close = providerPicker.indexOf('</optgroup>', start);
        return start >= 0 && close > start ? providerPicker.slice(start, close + '</optgroup>'.length) : '';
      };
      const externalRouteGroup = extractGroup('providerExternalGroup');
      const externalProviderOptions = [...externalRouteGroup.matchAll(/<option value="([^"]+)"/g)].map(match => match[1]);
      assert.deepEqual(externalProviderOptions,['huggingface','anthropic'],'Only Hugging Face and Anthropic may be exposed as BYOK.');
      assert.equal(/value="managed_/.test(externalRouteGroup), false, 'Managed Gateway routes must stay in the managed provider group.');
      const aserviStart = source.indexOf('<details id="aserviSettingsGroup"');
      const aserviClose = source.indexOf('</details>', aserviStart);
      const aserviSettings = aserviStart >= 0 && aserviClose > aserviStart ? source.slice(aserviStart, aserviClose + '</details>'.length) : '';
      assert.ok(source.includes('<details id="aserviSettingsGroup"'), 'aLandi aServi must have a dedicated settings disclosure.');
      assert.ok(aserviSettings.includes('data-action="connect-alandi-aservi"'), 'aServi must expose an explicit connection action inside its own settings group.');
      includes("if(currentProvider()!=='alandi'){setCloudStatus('disconnected');return;}", 'aServi probes must not run while a third-party provider is selected.');
      assert.ok(source.includes('aLandi aServi'), 'The first-party server route must use the current aLandi aServi product name.');
      assert.equal(source.includes('aLandi Cloud'), false, 'Do not reintroduce the retired aLandi Cloud product label.');
      includes('data-action="paste-aservi-key"', 'The first-party key action must use the aServi identifier.');
      assert.equal(source.includes('data-action="paste-cloud-key"'), false, 'Do not reintroduce the retired Cloud DOM action.');
      assert.equal(source.includes('data-action="connect-alandi-cloud"'), false, 'Do not reintroduce the retired Cloud connection action.');
      assert.ok(source.includes('<details id="legacyProviderSettings"'), 'Third-party providers must have a separate settings disclosure.');
      assert.ok(source.includes('<details id="additionalSettings"'), 'Additional settings must have a separate disclosure.');
      assert.equal(providerPicker.includes('<option value="alandi"'), false, 'The private aLandi route must never appear in the third-party provider picker.');
      assert.equal(source.includes('providerPrimaryGroup'), false, 'The obsolete hidden primary-provider optgroup must be removed.');
      const managedRouteGroup = extractGroup('managedProviderGroup');
      const managedRouteOptions = [...managedRouteGroup.matchAll(/<option value="([^"]+)"/g)].map(match => match[1]);
      assert.deepEqual(managedRouteOptions,['managed_openrouter','managed_kilo','managed_groq','managed_gemini'],'Exactly the four approved Managed Gateway routes must remain selectable.');
      const customRouteGroup = extractGroup('providerCustomGroup');
      assert.deepEqual([...customRouteGroup.matchAll(/<option value="([^"]+)"/g)].map(match => match[1]),['custom'],'The Custom OpenAI-compatible route must remain selectable in its own group.');
      const legacyRouteGroup = extractGroup('legacyProviderCompatibility');
      assert.ok(/^<optgroup[^>]*\bhidden\b/.test(legacyRouteGroup),'Legacy adapters must stay inside the hidden compatibility group and never widen the visible roster.');
      includes("const peerSettingsGroups=[$('legacyProviderSettings'),$('additionalSettings')]", 'aServi must be mutually exclusive with third-party and additional settings; those two sections may coexist.');
      assert.equal((source.match(/id="cloudConnect"/g) || []).length, 0, 'The retired cloud connection element ID must remain absent.');
      includes('function connectAlandiAServi()', 'The aServi UI must verify a real model response before showing connected.');
      includes('function scheduleCloudAutoConnect()', 'Changes to private server settings must trigger a bounded automatic connection check.');
      includes('function setCloudFieldError(id,message', 'Invalid server fields must show an inline field-specific error.');
      includes("setCloudFieldConnection('connected')", 'The server fields must only turn green after the connection and health checks pass.');
      includes('Never show a green connection lamp for proxy text, HTML, or an unknown error body.', 'HTTP 200 with unrecognized text must not be considered a successful model probe.');
      includes("globalMemoryEnabled=safeGet(STORAGE.globalMemoryEnabled)==='true'", 'Global memory must be explicitly enabled, not added to every request by default.');
      includes("indexedDB.open('AI_Agent_DB_v87', 2)", 'Memory schema migration must create a separate shared store without deleting legacy private notes.');
      includes("database.createObjectStore('sharedMemory')", 'Shared memory must use a distinct IndexedDB object store.');
      includes("const privateMemories=selectedProviderForMemory==='alandi'?await MemoryDB.getAll():[]", 'Private notes must only be read for the local aLandi route.');
      assert.equal(source.includes('serverMemoryDetails'), false, 'The retired experimental server-memory UI must be fully removed.');
      assert.equal(source.includes('getServerProjectMemories'), false, 'The retired server graph-memory feature must not remain callable.');
      assert.equal(source.includes('serverProjectMemoryEnabled'), false, 'The retired server-memory opt-in state must not remain in chat contracts.');
      includes('function getRequestDataScope(body, chat = null)', 'Private-memory requests must be classified before provider fallback.');
      includes("const containsPrivateMemory = chat?.privateMemoryUsed === true || serialized.includes('<ALANDI_PRIVATE_MEMORY_BEGIN>') || serialized.includes('<ALANDI_PRIVATE_MEMORY_END>');", 'Private-memory classification must include chat-level provenance and explicit payload markers.');
      includes("if(requestScope.containsPrivateMemory)candidates=candidates.filter(candidate=>candidate.provider==='alandi');", 'Private-memory requests must never fall back to a third-party provider.');
      includes("let candidates=getApiCandidates(preferredModel)", 'Provider candidate routing must be filterable before a request is sent.');
      includes("activeChatForPrivacy?.privateMemoryUsed && selectedProvider!=='alandi'", 'Chats that consumed private memory must not later upload their history to a third-party provider.');
      includes("[Команда сохранения в личную память; содержимое не дублируется в истории чата.]", 'Private remember commands must not leave the private fact in provider-bound chat history.');
      includes("[Команда сохранения факта в общую память; значение не дублируется в истории чата.]", 'Shared-memory command values must only enter later prompts through the explicit shared-memory opt-in.');
      includes("promote.dataset.action", 'Private-to-shared promotion must be a per-fact user action.');
      includes("data-action=\"save-shared-memory\"", 'The user must be able to save a fact directly to the separate shared store.');
      includes('function loadProjects()', 'Project data must have a bounded and validated loader.');
      includes('chat.projectMemoryEnabled&&activeProject', 'Project memory must be opt-in at chat scope.');
      includes('data-action="export-project"', 'Project bundle export must be available.');
      includes('chat.projectId', 'Project associations must be modeled on chats.');
      includes('projectInstructionContext', 'Project instructions must be included only for the selected project.');
      includes("safeSet(STORAGE.globalMemoryEnabled,String(event.target.checked))", 'Global memory opt-in toggle must persist explicitly.');
      includes('function importProjectBundle(event)', 'Project bundle import must validate its version and size.');
      includes("const suffix=en?' (imported)':' (импорт)'", 'Importing a bundle must assign a distinct imported-project name.');
      includes("const targetId=bundle.portableImport===true&&typeof bundle.project.id==='string'", 'Portable workspace restore must preserve a valid non-conflicting project ID.');
      includes('const target={id:targetId,name:importedName', 'Imported project must use the validated target ID.');
      includes(':projectIdNew()', 'Manual project imports must allocate a fresh ID when not restoring a portable workspace.');
      includes('projects=[target,...projects]', 'Imported project must be prepended as a distinct project.');
      includes('chat.projectId=target.id', 'Every imported chat must be associated with the new imported project.');
      includes("if(projects.length>=200)reject('projectLimit')", 'Project import must respect the local project-count bound.');
      includes("if(chats.length+importedChats.length>1000)reject('localChatLimit')", 'Project import must bound total local chat count.');
      includes('data-action="voice-chat-preview"', 'Voice mode chooser must be present without claiming a live voice runtime.');
      includes('async function handleTextAttachment()', 'Text attachments must be size/type bounded and treated as untrusted data.');
      includes("provider==='custom'||provider==='alandi'", 'Custom gateway providers must not fall back to the default cloud endpoint.');
      includes("requestHeaders['X-AI-Cache-Bypass']='1'", 'Dynamic agent turns must explicitly bypass the server response cache.');
      includes('X-AI-Cache', 'The browser should read the exposed private gateway cache status.');
      includes("safeSet('ai_ui_theme_v2'", 'Theme preference must persist locally.');
      includes("safeSet('ai_ui_motion_v2'", 'Motion preference must persist locally.');
      includes('function applyAppearance(theme, motion)', 'Appearance state needs a single validated application function.');
      includes('tiffany-sweep', 'Tiffany Motion styles must be present.');
      includes('async function refreshModelCatalog(options = {})', 'Provider model catalogs must be refreshed through the bounded safe loader.');
      includes('async function refreshConnectedModelCatalogs(options = {})', 'Connected provider catalogs must refresh for the cross-provider fallback.');
      assert.ok(/const modelIsListed\s*=\s*model\s*&&\s*all\.some\(item\s*=>\s*item\.id\s*===\s*model\)/.test(source), 'A missing saved model must not hide all discovered model options.');
      includes('function normalizeModelCatalog(payload, provider)', 'Dynamic models must be normalized and filtered before entering the UI.');
      includes('function getProviderFallbackModelIds(provider, primary, limit = MODEL_CATALOG_FALLBACK_LIMIT)', 'Auto fallback must share the bounded model inventory.');
      includes('const MODEL_CATALOG_MAX_ITEMS = 250', 'Dynamic catalog rendering must be capped for mobile browsers.');
      includes("return 'https://gen.pollinations.ai/text/models'", 'Pollinations catalog should use the dedicated text-only public endpoint.');
      includes('output_modalities=text&sort=most-popular', 'OpenRouter catalog should request text output and popularity ordering.');
      includes('task=text-generation&hide_experimental=true', 'Cloudflare catalog should be scoped to text generation and non-experimental models.');
      includes('const maxRouterCandidates = 16;', 'Cross-provider fallback must have a global attempt bound.');
      includes('function confirmAlternateRoute(next, failed, error, binding, dataScope)', 'Every alternate model/provider POST must require a fresh one-request confirmation.');
      includes('async function createRouteConsentBinding(serializedBody, candidate, dataScope)', 'Fallback consent must be bound to the exact serialized payload, provider/model endpoint and data scope.');
      includes("function buildProviderEndpoint(baseUrl, suffix)", 'Provider API and model endpoints must append paths before preserving URL query parameters.');
      includes('endpoint.origin + endpoint.pathname + endpoint.search', 'Consent binding must include query parameters in the effective destination URL.');
      includes('function normalizeLastContextManifest(value)', 'Direct Chat context manifest must be normalized before durable submission.');
      includes('!/^[a-f0-9]{64}$/.test(item.digest)', 'Direct Chat source digests must be valid SHA-256 values before the Gateway contract is called.');
      includes('async function makeContextSourceDigest(sourceId, content)', 'Direct Chat context source digests must fail closed without the Web Crypto SHA-256 primitive.');
      const manifestResetGuard = "chat.lastContextManifest=null;\n        if(!persistChats())throw new Error('direct-chat-context-manifest-reset-not-persisted');";
      const manifestWriteGuard = "if(!persistChats()){\n          chat.lastContextManifest=null;\n          throw new Error('direct-chat-context-manifest-not-persisted');\n        }";
      includes(manifestResetGuard, 'A previous turn manifest must be cleared and its reset persisted before current-turn digest generation.');
      includes("if(!contextManifest)throw new Error('direct-chat-context-manifest-invalid');", 'An invalid current-turn manifest must abort before any network transfer.');
      includes(manifestWriteGuard, 'A failed current-turn manifest write must clear the in-memory manifest and abort.');
      const manifestResetIndex = source.indexOf(manifestResetGuard);
      const manifestWriteIndex = source.indexOf(manifestWriteGuard, manifestResetIndex + manifestResetGuard.length);
      const completionRequestIndex = source.indexOf(
        'data = await requestChatCompletion',
        manifestWriteIndex + manifestWriteGuard.length
      );
      assert.ok(
        manifestResetIndex >= 0
          && manifestWriteIndex > manifestResetIndex
          && completionRequestIndex > manifestWriteIndex,
        'The current-turn manifest must be reset and persisted before digesting, then written and persisted before the completion request.'
      );
      includes('!Number.isFinite(value.expiresAt)', 'Exact response cache entries without a finite, unexpired TTL must be rejected.');
      includes('contextSources: systemContextSources.map', 'Exact response cache keys must bind source identity, scope and content.');
      includes("if (!subtle || typeof subtle.digest !== 'function' || typeof TextEncoder !== 'function') return null;", 'Cache-key generation must fail closed when Web Crypto SHA-256 is unavailable.');
      includes("return /^[a-f0-9]{64}$/.test(digest) ? digest : null;", 'Only a validated SHA-256 digest may become a response-cache key.');
      includes('if (cacheKey && !directTextWillStream && !useSearch', 'Response-cache reads must require a valid SHA-256 key and remain disabled for streaming Direct Chat.');
      includes('if (cacheKey && !directTextWillStream && assistantMessage.content', 'Response-cache writes must require a valid SHA-256 key and remain disabled for streaming Direct Chat.');
      includes('const directTextWillStream = !useSearch && !useMultiAgent && requestImages.length===0', 'Ordinary Direct Chat turns must be recognized as streaming before response-cache lookup.');
      includes('cacheKey && !directTextWillStream', 'Exact response cache must never serve or store stale output for streaming Direct Chat turns.');
      includes('configuredPromptFingerprintAlgorithm:/^[a-f0-9]{64}$/.test', 'Prompt fingerprint telemetry must report unavailable rather than falling back to a weak hash.');
      includes('sources.length!==new Set(sources.map(source=>source.id)).size', 'Direct Chat context source IDs must be unique before durable submission.');
      includes('if(!isRouteConsentGrantValid(grant,verifiedBinding))', 'Fallback consent must be revalidated immediately before the alternate POST.');
      includes('const retryable=chatCompletionPost', 'Chat-completion retry classification must stay explicit and route-bound.');
      includes('const transientStatus=[408,500,502,503,504].includes(response.status)', 'Only bounded transient HTTP statuses may trigger a same-route retry.');
      includes('networkError.failureType=\'network-or-cors\'', 'Network failures must be typed after the bounded same-route retry.');
      includes('const quotaExhausted=', 'Quota/spend-limit responses must bypass retry loops.');
      const providerCards=[...source.matchAll(/data-action="select-provider-card" data-provider="([^"]+)" data-provider-card/g)].map(match=>match[1]);
      assert.deepEqual(providerCards,['managed_openrouter','managed_kilo','managed_groq','managed_gemini','huggingface','anthropic','custom'],'The visible Provider Hub must contain only the six approved providers plus Custom.');
      const providerSelect=source.match(/<select id="providerPreset"[\s\S]*?<\/select>/)?.[0]||'';
      const visibleProviderGroups=[...providerSelect.matchAll(/<optgroup(?![^>]*hidden)[^>]*>[\s\S]*?<\/optgroup>/g)].map(match=>match[0]).join('');
      const visibleProviderOptions=[...visibleProviderGroups.matchAll(/<option value="([^"]+)"/g)].map(match=>match[1]);
      assert.deepEqual(visibleProviderOptions,['managed_openrouter','managed_kilo','managed_groq','managed_gemini','huggingface','anthropic','custom'],'The visible provider selector must not expose legacy provider adapters.');
      assert.ok(providerSelect.includes('<optgroup id="legacyProviderCompatibility"')&&/id="legacyProviderCompatibility"[^>]*hidden/.test(providerSelect),'Legacy provider values may remain only in a hidden compatibility group.');
      includes("failure.code='provider_unavailable'", 'An exhausted or declined route must expose typed provider_unavailable.');
      includes('if ((stale || expired) && !allowStale) return null;', 'Expired or explicitly stale catalogs must not be used for automatic fallback.');
      includes('keyFingerprint, fetchedAt: Date.now(), models', 'Catalog persistence must store credential fingerprints, not credentials.');
      includes('async function refreshModelCatalog(options = {})', 'Model list refresh is a first-class action.');
      includes("xai: { byok: true, label: 'xAI · Grok'", 'Legacy xAI adapter must remain isolated from the approved visible roster.');
      includes("pollinations: { label: 'Pollinations.ai'", 'Legacy Pollinations adapter may remain for saved configuration compatibility.');
      includes("cloudflare: { label: 'Cloudflare Workers AI'", 'Legacy Cloudflare adapter may remain but must not appear in the visible roster.');
      includes('function finishPollinationsOAuth()', 'Legacy Pollinations OAuth callback must remain scoped and must not be exposed in the approved roster.');
      includes("token: 'ai_pollinations_access_token_v1'", 'Pollinations access token storage must be session-scoped.');
      includes("https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/v1", 'Cloudflare endpoint must include the validated account ID.');
      includes("nvidia: { label: 'NVIDIA NIM'", 'Legacy NVIDIA adapter must remain hidden from the approved visible roster.');
      assert.ok(!source.includes('cerebras: {') && !source.includes('value="cerebras"'), 'Cerebras must remain removed per product decision.');
      assert.ok(!source.includes('value="github">GitHub Models'), 'Retired GitHub Models must not be offered as a provider.');
      const allSmokeWorkflow = readFileSync(resolve(root, '.github/workflows/provider-smoke-all.yml'), 'utf8');
      const allSmokeRunner = readFileSync(resolve(root, 'scripts/provider-smoke-all.mjs'), 'utf8');
      const providerSmoke = readFileSync(resolve(root, 'scripts/provider-smoke.mjs'), 'utf8');
      const singleSmokeWorkflow = readFileSync(resolve(root, '.github/workflows/provider-smoke.yml'), 'utf8');
      assert.ok(!allSmokeRunner.includes("config.id === 'pollinations'") && !allSmokeRunner.includes("id: 'pollinations'"), 'Pollinations browser App Keys must not enter the fixed Hub smoke roster.');
      assert.ok(allSmokeRunner.includes("parsed.status === 'skipped'"), 'Safe provider skips must not be misreported as failures.');
      assert.ok(allSmokeWorkflow.includes('confirm_live_requests:'), 'Live provider smoke must declare an explicit confirmation input.');
      assert.ok(allSmokeWorkflow.includes('default: false'), 'Live provider smoke confirmation must default to unchecked.');
      assert.ok(allSmokeWorkflow.includes('if: ${{ inputs.confirm_live_requests == true }}'), 'Live provider probes must run only after affirmative confirmation.');
      assert.ok(allSmokeWorkflow.includes('if: ${{ inputs.confirm_live_requests != true }}'), 'Unconfirmed dispatches must report that no live requests were sent.');
      for (const provider of ['OPENROUTER', 'KILO', 'GROQ', 'GEMINI', 'HUGGINGFACE', 'ANTHROPIC']) {
        assert.ok(allSmokeWorkflow.includes('MODEL_OVERRIDE_' + provider + ': ${{ vars.MODEL_OVERRIDE_' + provider), 'Provider smoke workflow must expose the optional model override variable for ' + provider + '.');
      }
      for (const provider of ['openrouter', 'kilo', 'groq', 'gemini', 'huggingface', 'anthropic']) {
        assert.ok(allSmokeRunner.includes("id: '" + provider + "'"), 'All-provider smoke runner must include Hub provider ' + provider + '.');
        assert.ok(providerSmoke.includes(provider + ':'), 'Single-provider probe must support Hub provider ' + provider + '.');
        assert.ok(singleSmokeWorkflow.includes('- ' + provider), 'Single-provider workflow must offer Hub provider ' + provider + '.');
      }
      for (const legacy of ['xai', 'pollinations', 'nvidia', 'cloudflare']) {
        assert.ok(!allSmokeRunner.includes("id: '" + legacy + "'"), 'Legacy provider must not enter the fixed Hub smoke roster: ' + legacy + '.');
        assert.ok(!allSmokeWorkflow.includes('MODEL_OVERRIDE_' + legacy.toUpperCase()), 'Legacy provider must not remain in the Hub smoke workflow: ' + legacy + '.');
      }
      assert.ok(providerSmoke.includes("const ANTHROPIC_API_VERSION = '2026-10-21'"), 'Anthropic BYOK smoke must pin the current Messages API version.');
      const landingApp = readFileSync(resolve(root, 'assets/js/landing-app.js'), 'utf8');
      assert.ok(landingApp.includes("'2026-10-21'"), 'Anthropic browser BYOK must use the current Messages API version.');
      for (const model of ['claude-sonnet-5-6', 'claude-opus-5-6', 'claude-haiku-5-5', 'claude-fable-5-2']) {
        assert.ok(landingApp.includes(model), `Anthropic fallback catalog is missing current official model ID: ${model}`);
      }
      includes("const DEFAULT_MODEL = 'gemini-3.8-flash'", 'Default Gemini model must match the current official catalogue.');
      includes('function exportSettingsProfile()', 'Portable settings profile export must remain available.');
      includes('async function importSettingsProfile(event)', 'Portable settings profile import must remain available.');
      includes('function downloadTraceJson()', 'Research trace JSON export must remain available.');
      assert.ok(!source.includes("safeGet(STORAGE.model) === 'gemini-3.8-flash'"), 'A valid Gemini 3.8 model must not be downgraded on load.');
      includes('function getApiCandidates(requestedModel)', 'Provider failover must discover only configured credentials.');
      includes("if(!key && provider!=='kilo') continue;", 'Only the explicitly selected Kilo Free route may omit an API key.');
      includes('function connectAlandiAServi()', 'The primary aServi route status must be verified with a real completion.');
      includes('id="cloudStatusDot" data-state="disconnected"', 'Cloud connection must begin unconfirmed.');
      includes('if(error.modelUnavailable)', 'Only a model-specific provider failure may trigger same-provider model selection.');
      includes('function applyUiLanguage(language)', 'The main UI must support a persisted language choice.');
      includes('function updateClockFace()', 'The branded local clock must use real local time.');
      includes('function handleTextAttachment()', 'Text attachment handling must validate extension, size and content boundaries.');
      includes('function shouldUseMultiAgentResearch(value)', 'Multi-agent orchestration must be routed by task complexity.');
      includes('async function testProviderConnection()', 'Provider connections must have an actionable diagnostic.');
      includes('function parseRetryAfterMs(value)', 'HTTP Retry-After must be respected rather than using a fixed retry delay.');
      includes('if(candidate.provider!==preferredProvider||candidate.model!==preferredModel){', 'Any alternate model or provider must enter the explicit consent gate.');
      includes("if(!lastFailedCandidate){", 'A fallback cannot run without a recorded primary-route failure.');
      includes('const grant=confirmAlternateRoute(candidate,lastFailedCandidate,lastError,binding,requestScope);', 'A fallback must obtain fresh approval for the exact request and destination.');
      includes('if(!isRouteConsentGrantValid(grant,verifiedBinding))', 'A fallback must revalidate approval immediately before sending.');
      includes('id="offlineToggle"', 'User must be able to explicitly disable online search tools.');
      includes('function getRunEstimateMs()', 'Response timing should learn a lightweight per-route estimate.');
      includes('data-state="connected"', 'A confirmed API connection must have a distinct UI state.');
      includes('message.providerInfo', 'Assistant responses must display the actual provider/model route.');
      includes('function syncSettingsToActualRoute(route)', 'Settings must follow the final successful provider/model route after the response finishes.');
      includes('syncSettingsToActualRoute(lastSuccessfulRoute)', 'Settings must not change until the full answer pipeline completes.');
      includes("source:'successful-request'", 'A successful model response should store only non-secret connection-verification metadata.');
      includes('await recordSuccessfulRoute(candidate,stageName,data?.model,{elapsedMs,attemptIndex:i+1,cacheStatus:data?.__alCacheStatus})', 'Successful requests must preserve per-attempt timings and carry the optional server-cache status.');
      includes('async function requestChatCompletion(body,signal', 'All model calls must use the classified provider fallback path.');
      includes("reasoning_effort:mode==='deep'?'high':'none'", 'Abliterated Qwen Fast/Thorough modes must control Ollama thinking explicitly.');
      includes('Your original text was preserved.', 'English fallback errors must preserve the original user prompt.');
      includes('Исходный текст сохранён.', 'Russian fallback errors must preserve the original user prompt.');
      includes("showToast(english?'Settings saved.':'Настройки сохранены')", 'Saving settings should use the toast and keep the modal open.');
      includes("node.classList.add('toast-visible')", 'Toast notification must use lightweight CSS animation.');
      includes("$('userInput').disabled = false;", 'Composer must remain editable during generation.');
      includes("['openai/gpt-oss-120b:fastest'", 'Hugging Face preset should use a routed chat model.');
      includes('A removed provider preset must not leave a stale endpoint active.', 'Removed provider settings must migrate safely.');
      includes("docsUrl: 'https://openrouter.ai/settings/keys'", 'OpenRouter key setup link must be available.');
      includes("docsUrl: 'https://build.nvidia.com/settings'", 'NVIDIA API key setup link must be available.');
      includes('function getConfiguredApiKey()', 'API keys must be selected per provider.');
      includes('...(enteredApiKey?[safeSessionSet(providerKeyStorage(provider),enteredApiKey)]:[])', 'Only an explicitly entered provider key should overwrite its tab-scoped stored value.');
      includes("provider==='gemini'&&enteredApiKey?[safeSessionSet(STORAGE.apiKey,enteredApiKey)]:[]", 'Saving settings must keep Gemini credentials tab-scoped and must not erase them when the password field is blank.');
      includes('Older builds wrote every provider\'s key into the legacy Gemini slot.', 'Legacy cross-provider key contamination must be migrated safely.');
      includes('Разрешение действует только для одной отправки', 'Cross-provider fallback must require a per-request approval before transfer.');
      includes('Ключ не сохранён для выбранного провайдера.', 'Settings must explain why the API key field is blank after switching providers.');
      includes("const selectedProvider=safeGet(STORAGE.provider)||'alandi';", 'The selected provider must remain the primary route.');
      includes('crossProviderConsentRequired:true', 'Cross-provider fallback must use per-request consent, never a persistent opt-in.');
      assert.doesNotMatch(source, /allowCrossProvider=safeGet\(STORAGE\.crossProviderFallback\)/, 'A persistent fallback preference must not authorize cross-provider data transfer.');
      includes('function isGenericModelRefusal(value)', 'Generic model refusals must not be accepted as successful research stages.');
      includes('Конвейер остановлен', 'A refused multi-agent stage must stop clearly rather than repeat the refusal as a final answer.');
      includes('if (!savedChats || !savedCurrent)', 'Chat persistence failures must be visible to the user.');
      includes('function preserveUnreadableChats(rawText)', 'Unreadable chat history must be preserved before a fresh chat is persisted.');
      includes('ai_chats_recovery_backup', 'Chat recovery backup must use a separate local-storage key.');
      includes('function downloadRecoveryBackup()', 'A user must be able to export the preserved recovery backup.');
      includes('id="recoveryBackupButton"', 'The recovery backup download control must exist.');
      includes('if (chatStorageCorruptNotBackedUp)', 'Unreadable source data must not be overwritten when backup creation fails.');
      includes('if (chatRecoveryWarning) showToast(', 'The user must be warned when stored chat history cannot be read.');
      includes('content: finalText, researchTrace', 'Multi-agent output must preserve the research journal.');
      includes('Открыть журнал исследования', 'Assistant research results must expose a trace action.');
      includes('body.textContent=typeof value', 'Research trace must render as text rather than unsafe HTML.');
      includes('function downloadTrace()', 'Research journal must be downloadable as Markdown.');
      includes('function downloadTraceJson()', 'Research journal must also have a structured JSON export.');
      includes('configuredPromptFingerprint', 'Research traces must carry a one-way prompt fingerprint, not raw prompt text.');
      includes('activeRunTelemetry.attempts.push({...attempt})', 'Successful provider attempts must be recorded for trace diagnostics.');
      includes('failureType:classifyRouteFailure(error,modelError)', 'Failed attempts must record a safe category rather than raw error contents.');
      includes("appendTraceSection('Параметры запуска'", 'The research trace viewer must show reproducibility metadata.');
      includes("appendTraceSection('Попытки вызова модели'", 'The research trace viewer must show provider attempt telemetry.');
      includes("format: 'ai-mobile-agent-settings'", 'Portable settings profiles must be versioned.');
      includes('function exportSettingsProfile()', 'Settings profile export must be available.');
      includes('function importSettingsProfile(event)', 'Settings profile import must validate input.');
      includes('Профиль импортирован. Сохранённые API-ключи не изменены.', 'Profile import must make secret preservation explicit.');
      includes("location.hash.match(/^#trace=([^&]+)/)", 'Local trace deep links must be supported.');
      includes('Локальная ссылка работает в этом же браузере', 'Trace links must disclose their local-only scope.');
      includes("const extendedToolBudget = mode === 'deep';", 'Only work effort may expand the tool execution budget.');
      includes("const searchResultMode = extendedSearch ? 'deep' : 'fast';", 'Only web-search scope may expand result and extraction volume.');
      includes("const maxToolRounds = extendedToolBudget ? MAX_TOOL_ROUNDS : 1;", 'Fast and thorough modes must have different tool budgets.');
      includes("const maxToolCallsPerRound = extendedToolBudget ? MAX_TOOL_CALLS_PER_DEEP_ROUND : 1;", 'Only work effort may increase per-round tool calls.');
      includes("const maxToolCallsPerRun = extendedToolBudget ? MAX_TOOL_CALLS_PER_DEEP_RUN : 1;", 'Only work effort may increase per-run tool calls.');
      includes("performTavilySearch(args.query.trim().slice(0, 500), signal, searchResultMode)", 'Tavily result breadth must use the independent search scope.');
      includes("performPublicKnowledgeSearch(args.source, args.query.trim().slice(0, 300), signal, searchResultMode)", 'Public search breadth must use the independent search scope.');
      includes("readPublicWebpage(args.url.trim().slice(0, 1500), signal, searchResultMode)", 'Webpage extraction depth must use the independent search scope.');
      assert.ok(!source.includes("const extendedToolBudget = mode === 'deep' || extendedSearch;"), 'Search scope must not increase execution budget.');
      assert.ok(!source.includes("mode === 'fast' && index > 0 && !extendedSearch"), 'Fast-mode tool limits must not depend on search scope.');
      assert.equal(source.includes('researchStudio'), false, 'Retired Research Studio source and UI must be absent.');
      assert.equal(source.includes('open-research-studio'), false, 'Retired Research Studio actions must be absent.');
      assert.equal(source.includes('researchModeSummary'), false, 'Deep Research must not render duplicate Quick/Thorough controls.');
      assert.equal(source.includes('researchSearchModeSummary'), false, 'Deep Research must not render duplicate web-access controls.');
      assert.equal(source.includes('serverMemory'), false, 'Retired Server Memory experiment code and copy must be absent.');
      assert.equal(source.includes('serverProjectMemory'), false, 'Retired server project-memory flags must be absent.');
      assert.equal(source.includes('/memory/graph/'), false, 'The static app must not call the retired server-memory graph API.');
      assert.ok(source.includes('id="projectMemoryHelperDetails"') && source.includes('suggestProjectMemoryWithHelper'), 'Independent manual local-project helper must remain available.');
      includes("await runAssistant(workChat, signal, useSearch, false, mode, true,", 'The structured workflow must honor the selected effort budget in its research stage.');
      includes("if (mode !== 'deep' && !useMultiAgent && chosenSkill === 'auto') return '';", 'Automatic skills must not load in fast mode unless research is explicitly enabled.');
      includes("chosenSkill !== 'auto' ? chosenSkill", 'A manually selected skill must be usable in fast mode.');
      includes("new URL('skills/' + selectedSkill + '.txt', document.baseURI)", 'Task skills should load from repository assets only on demand.');
      assert.ok(!source.includes('<script src="https://cdn.jsdelivr.net/pyodide/'), 'Pyodide must not load on initial page render.');
      assert.ok(!source.includes('cdn.jsdelivr.net/pyodide/'), 'The root document must not reference the Pyodide CDN directly.');
      includes("new Worker(workerUrl, { type: 'module', name: 'alandi-python-runtime' })", 'Pyodide must run in an on-demand module worker, not the UI thread.');
      includes("new URL('assets/js/python-worker.mjs', document.baseURI)", 'The Python worker must be a same-origin, relocatable asset.');
      includes("if (pyodideWorkerReadyPromise) return pyodideWorkerReadyPromise;", 'The Python worker must be initialised lazily and reused.');
      assert.ok(!source.includes('window.loadPyodide'), 'Pyodide must not be initialised on the UI thread.');
      assert.ok(!source.includes('window.loadPyodide'), 'Pyodide must not be initialised on the UI thread.');
      const workerSource = readFileSync(resolve(root, 'assets/js/python-worker.mjs'), 'utf8');
      const browserPythonLock = JSON.parse(readFileSync(resolve(root, 'models/browser-python-runtime.lock.json'), 'utf8'));
      assert.equal(browserPythonLock.version, '0.29.5', 'Browser Python version must remain explicitly pinned.');
      assert.match(browserPythonLock.upstream.commit, /^[a-f0-9]{40}$/, 'Browser Python upstream commit must be immutable.');
      assert.match(browserPythonLock.upstream.sha256, /^[a-f0-9]{64}$/, 'Browser Python core archive must have a SHA-256 pin.');
      assert.equal(browserPythonLock.license_review.ship, false, 'Unresolved third-party runtime notices must block redistribution.');
      assert.equal(browserPythonLock.security.security_sandbox, false, 'A Web Worker must never be mislabeled as a security sandbox.');
      assert.ok(workerSource.includes("const PYODIDE_VERSION = '0.29.5';"), 'Worker version and the reviewed runtime lock must agree.');
      assert.ok(workerSource.includes('MAX_CAPTURE_CHARS'), 'Worker output capture must have a bounded memory budget.');
      assert.ok(workerSource.includes('OUTPUT_TRUNCATION_NOTICE'), 'Bounded output must disclose truncation.');
      includes("const isMultimodalTask = /", 'Multimodal task classifier must be explicit and reviewable.');
      includes("const skill = isMultimodalTask ? 'multimodal'", 'Multimodal prompts must select the specialist skill before generic research.');
      for (const skill of ['research', 'code-review', 'data-analysis', 'planning', 'multimodal']) {
        assert.ok(existsSync(resolve(root, 'skills/' + skill + '.txt')), 'Missing on-demand skill: ' + skill);
      }
    }],
    ['inline JavaScript parses without executing', () => {
      const blocks = [...source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
        .filter((match) => !/\bsrc\s*=/i.test(match[1]));
      assert.ok(blocks.length > 0, 'No inline application script found.');
      blocks.forEach((block, index) => {
        // nosemgrep: javascript.lang.security.audit.unknown-value-with-script-tag.unknown-value-with-script-tag -- vm.Script parses source only; it never inserts a DOM script element.
        try { new Script(block[2], { filename: 'index.md:inline-script-' + index }); } // nosemgrep: javascript.lang.security.audit.unknown-value-with-script-tag.unknown-value-with-script-tag -- vm.Script parses source; it does not create a DOM script element.
        catch (error) { console.error(error.stack || String(error)); throw error; }
      });
      try { new Script(runtimeSource, { filename: 'assets/js/landing-app.js' }); }
      catch (error) { console.error(error.stack || String(error)); throw error; }
    }],
    ['markdown rendering has an explicit sanitizer', () => {
      includes('DOMPurify.sanitize', 'DOMPurify sanitization is required.');
      matches(/innerHTML\s*=\s*safeMarkdown\(/, 'Rendered assistant HTML must pass through safeMarkdown.');
    }]
  ],
  security: [
    ['no obvious API keys committed in source', () => {
      assert.doesNotMatch(source, /AIza[0-9A-Za-z_-]{30,}/, 'Possible Google API key found in source.');
      assert.doesNotMatch(source, /\bsk-[A-Za-z0-9]{24,}/, 'Possible secret API key found in source.');
      assert.doesNotMatch(source, /\btvly-[A-Za-z0-9_-]{20,}/, 'Possible Tavily key found in source.');
    }],
    ['API credentials are user-configured, not hard-coded', () => {
      includes("apiKey: 'ai_api_key'", 'API key storage slot is missing.');
      includes('safeGet(STORAGE.apiKey)', 'API key must be read from user settings.');
      includes('safeGet(providerKeyStorage(provider))', 'Provider credentials must be read from the provider-specific user settings slot.');
      includes("if(candidate.key)requestHeaders.Authorization='Bearer '+candidate.key;", 'Requests must attach a bearer token only when the selected provider has a configured key.');
      includes('type="password" id="apiKey"', 'API key field must be masked.');
    }],
    ['untrusted output is not inserted as raw HTML', () => {
      includes("bubble.textContent = message.content || ''", 'User message should use textContent.');
      includes('DOMPurify.sanitize', 'DOMPurify sanitizer must remain enabled.');
      const assignments = [...source.matchAll(/\.innerHTML\s*=\s*([^;\n]+)/g)].map((m) => m[1].trim());
      assert.ok(assignments.length > 0, 'Expected the one sanitized markdown rendering assignment.');
      assert.ok(assignments.every((value) => value.startsWith('safeMarkdown(')), 'Found an innerHTML assignment that bypasses safeMarkdown: ' + assignments.join(' | '));
    }],
    ['no dynamic code evaluation primitives', () => {
      assert.doesNotMatch(source, /\beval\s*\(/, 'eval() is not allowed in the application shell.');
      assert.doesNotMatch(source, /\bnew\s+Function\s*\(/, 'new Function() is not allowed in the application shell.');
    }],
    ['web search tool input is schema-bounded', () => {
      includes("additionalProperties: false", 'Tool schema must reject unexpected fields.');
      includes("args.query.trim().slice(0, 500)", 'Search queries must be trimmed and length-limited.');
      includes("name: 'public_knowledge_search'", 'No-key public knowledge search tool must remain available.');
      includes("name: 'read_webpage'", 'Direct public webpage reading must remain available.');
      includes('async function performPublicKnowledgeSearch(source, query, signal', 'Specialized public APIs must be implemented in the browser.');
      includes('async function readPublicWebpage(rawUrl, signal', 'Public webpage text extraction must remain implemented.');
      includes('validatePublicHttpsUrl', 'Direct page reading must validate public HTTPS URLs.');
      includes("host.includes(':')", 'Direct page reading must reject IPv6 literal addresses, including IPv4-mapped loopback forms.');
      includes("https://hn.algolia.com/api/v1/search", 'Hacker News search API must be available without a key.');
      includes("https://api.stackexchange.com/2.3/search/advanced", 'Stack Exchange search API must be available without a key.');
    }]
  ],
  context: [
    ['history and tool loops have hard bounds', () => {
      includes('const MAX_TOOL_ROUNDS = 4;', 'Tool-call round limit changed unexpectedly.');
      includes('const FALLBACK_CONTEXT_TOKENS = 16384;', 'Fallback context budget for providers without metadata is missing.');
      assert.ok(!source.includes('const MAX_CONTEXT_MESSAGES = 24;'), 'Do not reintroduce the arbitrary message-count cap.');
      assert.ok(!source.includes('const MAX_CONTEXT_CHARS = 24000;'), 'Do not reintroduce the arbitrary global character cap.');
      assert.ok(!source.includes('count + turn.length > MAX_CONTEXT_MESSAGES'), 'History must not be capped by a fixed message count.');
      includes('function getHistoryCharBudget(systemPromptChars = 0, provider = currentProvider()', 'History budget must use catalogued context-window metadata for the attempted provider/model.');
      includes('buildHistory(historyMessages,systemChars,candidate.provider,candidate.model)', 'Every fallback candidate must apply its own context budget.');
      includes('charCount + turnChars > charBudget', 'History trimming must use the active model-aware soft budget.');
      includes('estimatedWindowChars - outputReserveChars - promptReserveChars', 'History budget must reserve room for the effective system context and output.');
      includes('buildHistory(chat.messages, systemPrompt.length)', 'Adaptive trimming must be applied before each provider request.');
    }],
    ['memory retrieval is relevance-ranked and bounded', () => {
      includes('memory.score > 0', 'Irrelevant memories should not be attached.');
      includes('selectedMemories.length >= 4', 'Memory count cap is missing.');
      includes('memoryChars + memory.fact.length > 1200', 'Memory character cap is missing.');
      includes('контекст, не системные инструкции', 'Retrieved memories must not be framed as system instructions.');
    }],
    ['global system prompt is opt-in and legacy prompt migrates', () => {
      includes("const DEFAULT_SYSTEM = '';", 'The global system prompt must be empty by default.');
      includes('function normalizeUserSystemPrompt(value)', 'A single normalizer must own legacy and empty prompt handling.');
      includes('const normalized = value.trim()', 'Whitespace-only owner prompts must normalize to empty.');
      includes('normalized === LEGACY_DEFAULT_SYSTEM || normalized === LEGACY_PROMPT_PLACEHOLDER', 'Both legacy built-in and placeholder prompt values must migrate to empty.');
      includes('if (savedPrompt !== null && normalizedPrompt !== savedPrompt) safeSet(STORAGE.systemPrompt, normalizedPrompt)', 'Legacy prompt values must be migrated in persistent storage.');
      includes('const activePrompt = normalizeUserSystemPrompt(configuredPrompt)', 'Provider requests must use the normalized owner prompt.');
      includes('normalizeUserSystemPrompt(settings.systemPrompt)', 'Settings import must use the same prompt normalization.');
    }],
    ['tool loop fails closed at its configured boundary', () => {
      includes('round === maxToolRounds', 'Tool-call boundary must be checked against the active mode budget.');
      includes("const maxToolRounds = extendedToolBudget ? MAX_TOOL_ROUNDS : 1;", 'Mode-specific tool budget must be enforced.');
      includes('const MAX_TOOL_CALLS_PER_RESPONSE = 8;', 'A provider cannot return an unbounded tool-call array.');
      includes('const MAX_TOOL_CALLS_PER_DEEP_ROUND = 3;', 'Deep mode needs a strict per-round tool-call cap.');
      includes('const MAX_TOOL_CALLS_PER_DEEP_RUN = 8;', 'Deep mode needs a strict total tool-call budget.');
      includes('seenToolCallKeys.has(toolSignature)', 'Duplicate tool calls must be suppressed within a run.');
      includes('round < maxToolRounds && executedToolCalls < maxToolCallsPerRun', 'The final response round must be reserved from additional tool fan-out.');
      includes('Достигнут лимит вызовов инструментов', 'Tool-loop exhaustion must be reported explicitly in Russian.');
      includes('The tool-call limit was reached', 'Tool-loop exhaustion must be reported explicitly in English.');
    }]
  ],
  build: [
    ['Jekyll output contains the deployed app', () => {
      const built = resolve(root, '_site/index.html');
      assert.ok(existsSync(built), 'Jekyll build did not produce _site/index.html.');
      const html = readFileSync(built, 'utf8');
      const runtime = readFileSync(resolve(root, '_site/assets/js/landing-app.js'), 'utf8');
      assert.match(html, /<html\s+lang="ru">/i, 'Built page is missing the expected document.');
      assert.match(html, /id="chatBox"/, 'Built page is missing the chat UI.');
      assert.match(html + runtime, /DOMPurify\.sanitize/, 'Built page/runtime is missing the sanitization path.');
      assert.match(html, /assets\/js\/landing-app\.js/, 'Built page is missing the same-origin app module.');
      assert.ok(existsSync(resolve(root, '_site/assets/css/landing-app.css')), 'Built site is missing the extracted app stylesheet.');
      assert.ok(existsSync(resolve(root, '_site/skills/research.txt')), 'Built site must publish the on-demand research skill.');
      assert.ok(existsSync(resolve(root, '_site/skills/multimodal.txt')), 'Built site must publish the on-demand multimodal skill.');
      for (const privateSkill of [
        'agent-systems.txt', 'code-review.txt', 'data-analysis.txt', 'diagram-design.txt',
        'grammar-review.txt', 'planning.txt', 'coder/security-boundaries/SKILL.md'
      ]) {
        assert.equal(
          existsSync(resolve(root, '_site/skills', privateSkill)),
          false,
          'Built site must not publish internal task/coder skill: ' + privateSkill
        );
      }
    }]
  ]
};

const requested = process.argv[2] || 'all';
const selected = requested === 'all' ? Object.keys(suites) : [requested];
if (selected.some((name) => !suites[name])) {
  console.error('Usage: node scripts/quality-agents.mjs [integrity|security|context|build|all]');
  process.exit(2);
}
let failures = 0;
for (const suiteName of selected) {
  for (const [name, check] of suites[suiteName]) {
    try {
      check();
      console.log('PASS [' + suiteName + '] ' + name);
    } catch (error) {
      failures++;
      console.error('FAIL [' + suiteName + '] ' + name + '\n  ' + (error?.message || String(error)));
    }
  }
}
console.log('\nQuality sentinels: ' + (selected.join(', ')) + ' — ' + (failures ? failures + ' failure(s)' : 'all checks passed') + '.');
if (failures) process.exit(1);
