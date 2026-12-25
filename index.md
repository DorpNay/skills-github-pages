---
layout: null
title: aLandi v10.0
permalink: /
---

<html lang="ru">
<!-- Stage 1 browser acceptance is the Landing Core release gate; deferred Stage 2 suites must not delay it. -->
<head>
  <meta charset="utf-8">
  <meta name="alandi-build-revision" content="{{ site.github.build_revision }}">
  <meta name="alandi-service-worker" content="sw.js">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#0a1220">
  <meta name="application-name" content="aLandi">
  <meta name="description" content="aLandi — персональное AI-пространство для чатов, проектов, исследований и работы с источниками.">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="aLandi">
  <meta property="og:title" content="aLandi v10.0">
  <meta property="og:description" content="aLandi — персональное AI-пространство для чатов, проектов, исследований и работы с источниками.">
  <meta name="color-scheme" content="dark">
  <title>aLandi v10.0</title>
  <link rel="stylesheet" href="assets/css/tailwind.generated.css">
  <script src="assets/js/offline-shell.js" defer></script>
  <script src="assets/js/shared-modes.js" defer></script>
  <link rel="modulepreload" href="assets/js/landing-app.js" fetchpriority="high">
  <link rel="stylesheet" href="assets/css/landing-app.css">
  <script>
    (() => {
      try {
        document.documentElement.dataset.initialChatState =
          localStorage.getItem('ai_current_chat_state_v1') === 'existing' ? 'existing' : 'empty';
      } catch (_) {
        document.documentElement.dataset.initialChatState = 'empty';
      }
    })();
  </script>
<style id="alandi-stage1-interaction-fixes">
  /* Compact header controls retain the WCAG AA target size without consuming header width. */
  .app-header .header-preference-stack .header-language-select,
  .app-header #homeThemeToggle {
    box-sizing:border-box!important;
    width:24px!important;min-width:24px!important;max-width:24px!important;
    height:32px!important;min-height:32px!important;
    padding:0!important;font-size:9px!important;
  }
  .app-header .header-preference-stack { gap:4px!important; }
  .app-header .header-language { position:relative; }
  .app-header .header-language::before,
  .app-header #homeThemeToggle::before {
    content:"";position:absolute;inset:-6px -11px;pointer-events:auto;
  }

  /* The selected route is one moving segment; the two routes can never look active together. */
  #providerManagementSwitch {
    position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);
    gap:3px;padding:3px;border:1px solid var(--ui-border);border-radius:12px;
    background:var(--ui-surface-raised);overflow:hidden;
  }
  #providerManagementSwitch::before {
    content:"";position:absolute;z-index:0;inset:3px auto 3px 3px;width:calc(50% - 3px);
    border-radius:9px;background:#4b8fe8;transform:translateX(0);
    transition:transform 140ms ease-out,background-color 140ms ease-out;
  }
  #providerManagementSwitch[data-active-mode="models"]::before {
    transform:translateX(100%);background:var(--ui-tiffany);
  }
  #providerManagementSwitch button {
    position:relative;z-index:1;min-width:0;min-height:40px;padding:7px 8px;
    border:0;border-radius:9px;background:transparent!important;
    color:var(--ui-text-muted);font-size:12px;font-weight:750;
    transition:color 120ms ease-out;
  }
  #providerManagementSwitch button[aria-pressed="true"] {color:#06151b;box-shadow:none!important;}
  #providerManagementSwitch button:first-child[aria-pressed="true"] {color:white;}
  #providerManagementSwitch button:focus-visible {outline:2px solid var(--ui-tiffany);outline-offset:2px;}

  /* The active provider route expands; the inactive route collapses to its icon rail. */
  #providerManagementSwitch {
    --provider-icon-rail:44px;
    grid-template-columns:minmax(0,1fr) var(--provider-icon-rail);
    transition:grid-template-columns 160ms ease-out;
  }
  #providerManagementSwitch[data-active-mode="models"] {
    grid-template-columns:var(--provider-icon-rail) minmax(0,1fr);
  }
  #providerManagementSwitch::before {
    left:3px;width:calc(100% - 53px);transform:translateX(0);
    background:var(--ui-provider-aservi);
    transition:transform 160ms ease-out,background-color 160ms ease-out;
  }
  #providerManagementSwitch[data-active-mode="models"]::before {
    transform:translateX(47px);background:var(--ui-provider-external);
  }
  #providerManagementSwitch[data-active-mode="aservi"] button[aria-pressed="true"],
  #providerManagementSwitch[data-active-mode="models"] button[aria-pressed="true"] {
    background:transparent!important;
  }
  #providerManagementSwitch button {
    display:flex;align-items:center;justify-content:center;gap:8px;
    width:100%;white-space:nowrap;
  }
  #providerManagementSwitch button[aria-pressed="true"] {gap:8px;padding:7px 10px!important;}
  #providerManagementSwitch button[aria-pressed="false"] {gap:0;padding:0!important;}
  #providerManagementSwitch .provider-mode-icon {flex:0 0 18px;width:18px;text-align:center;}
  .provider-management-switch button .provider-mode-label {
    display:inline-block!important;max-width:84px;width:auto;opacity:1;overflow:hidden;
    white-space:nowrap;transition:max-width 140ms ease,opacity 120ms ease;
  }
  .provider-management-switch button[aria-pressed="false"] .provider-mode-label {display:inline-block!important;max-width:0;width:0;opacity:0;}
  .provider-management-switch button[aria-pressed="true"] .provider-mode-label {display:inline-block!important;max-width:84px;width:auto;opacity:1;}
  @media(prefers-reduced-motion:reduce) {
    #providerManagementSwitch,#providerManagementSwitch::before,
    #providerManagementSwitch button,.provider-management-switch .provider-mode-label {transition:none!important;}
  }
  @media(max-width:520px) {
    #modeToolbar>.mode-model-row {flex-wrap:nowrap!important;}
    #modeToolbar>.mode-model-row #quickModelPickerWrap {flex:1 1 auto!important;width:auto!important;min-width:0;}
  }


  /* A consistent hierarchy: main settings are visibly primary; nested disclosures are quieter. */
  #settingsModal .settings-group>summary,
  #functionPanelModal .settings-group>summary {
    min-height:48px!important;padding:12px 14px!important;font-size:15px!important;font-weight:800!important;
  }
  #settingsModal .settings-subpanel>summary,
  #functionPanelModal .settings-subpanel>summary {
    min-height:40px!important;padding:10px 12px!important;font-size:12px!important;font-weight:650!important;
  }
  #functionsMenu .toolbar-menu-panel {
    display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;
    max-height:min(72dvh,560px);overflow:auto;overscroll-behavior:contain;
  }
  #functionsMenu .toolbar-menu-option {
    display:flex;flex-direction:column;align-items:flex-start;justify-content:center;
    min-width:0;min-height:68px;padding:10px 12px!important;
    border:1px solid var(--ui-border)!important;border-radius:12px!important;
    background:var(--ui-surface-raised)!important;text-align:left;
    transform:none!important;animation:none!important;
    transition:background-color 120ms ease,border-color 120ms ease,color 120ms ease!important;
  }
  #functionsMenu .toolbar-menu-option strong {font-size:13px!important;line-height:1.3!important;}
  #functionsMenu .toolbar-menu-option small {
    max-width:34ch;margin:4px 0 0!important;font-size:11px!important;line-height:1.35!important;text-align:left!important;
  }
  #functionsMenu .toolbar-menu-option:hover,
  #functionsMenu .toolbar-menu-option:focus-visible {
    border-color:var(--ui-tiffany)!important;background:var(--ui-surface)!important;
  }

  /* Remove the unstable breathing/scale motion from actionable menus; opening state remains clear. */
  #inputArea #sendBtn:hover:not(:disabled),
  #inputArea .composer-plus-trigger:hover:not(:disabled),
  #functionsMenu>summary:hover {animation:none!important;}
  #voiceMenu .voice-menu-option,
  #functionsMenu .toolbar-menu-option,
  #providerManagementSwitch button {
    animation:none!important;transform:none!important;
  }
  #voiceMenu .voice-menu-option {
    min-height:44px;border:1px solid transparent;
    transition:background-color 120ms ease,border-color 120ms ease,color 120ms ease!important;
  }
  #voiceMenu .voice-menu-option:hover,
  #voiceMenu .voice-menu-option:focus-visible {
    border-color:var(--ui-tiffany)!important;background:var(--ui-surface-raised)!important;
  }
  #voiceMenu .voice-menu-option:active {transform:none!important;}
  #settingsModal details[open]>summary,
  #functionPanelModal details[open]>summary {z-index:2;}
  #settingsModal details[open]>:not(summary),
  #functionPanelModal details[open]>:not(summary) {position:relative;z-index:1;}
  @media(max-width:520px) {
    #functionsMenu .toolbar-menu-panel {grid-template-columns:minmax(0,1fr);}
    #providerManagementSwitch button {font-size:11px;padding-inline:5px;}
  }
  @media(prefers-reduced-motion:reduce) {
    #providerManagementSwitch::before,
    #providerManagementSwitch button,
    #functionsMenu .toolbar-menu-option,
    #voiceMenu .voice-menu-option {transition:none!important;animation:none!important;}
  }

  /* Open disclosures define the active layer; sibling choices remain visible but recede. */
  #settingsModal:has(details[open]) details:not([open]),
  #functionPanelModal:has(details[open]) details:not([open]) {
    opacity:.72;filter:saturate(.72);
  }
  #settingsModal details:not([open]):hover,
  #settingsModal details:not([open]):focus-within,
  #functionPanelModal details:not([open]):hover,
  #functionPanelModal details:not([open]):focus-within {
    opacity:1;filter:none;
  }
  #settingsModal details[open],
  #functionPanelModal details[open] {opacity:1;filter:none;}
  #functionPanelModal .function-panel-card {
    border:1px solid var(--ui-border);border-radius:13px;
    background:var(--ui-surface-raised);
  }
  #functionPanelModal .function-panel-action {
    min-height:40px;border:1px solid var(--ui-border);border-radius:10px;
    background:var(--ui-surface-raised);font-size:12px;font-weight:650;
    transition:background-color 120ms ease,border-color 120ms ease,color 120ms ease;
  }
  #functionPanelModal .function-panel-action:hover,
  #functionPanelModal .function-panel-action:focus-visible {
    border-color:var(--ui-tiffany);background:var(--ui-surface);
  }
  #functionPanelModal .compact-explainer>summary {
    display:flex;align-items:center;min-height:38px;padding:8px 10px;
    border:1px solid var(--ui-border);border-radius:10px;
    background:var(--ui-surface);font-size:12px;font-weight:650;
  }
  #functionPanelModal .compact-explainer[open]>summary {
    border-color:color-mix(in srgb,var(--ui-tiffany) 42%,var(--ui-border));
    background:var(--ui-surface-raised);
  }
  #functionPanelModal .compact-explainer>p {
    padding:8px 10px;border-left:2px solid var(--ui-tiffany);
  }
  @media(prefers-reduced-motion:reduce) {
    #settingsModal details,#functionPanelModal details,
    #functionPanelModal .function-panel-action {transition:none!important;}
  }

  /* Voice chooser must sit above the shared composer backdrop, not beneath it. */
  #voiceMenu {z-index:90!important;pointer-events:auto;}
  #voiceMenu .voice-menu-option {position:relative;z-index:1;pointer-events:auto;}
  /* Project title stays in its lane; chat title may cross only the clock lower rim. */
  .app-header #activeProjectTitle {max-width:100%!important;}
  .app-header #activeChatTitle {right:62px!important;top:34px!important;z-index:2!important;color:var(--ui-text)!important;text-shadow:0 1px 5px var(--ui-bg);overflow:visible!important;white-space:nowrap!important;}
  .app-header .clock-face {background:transparent!important;}
  .app-header .clock-digital {position:relative;z-index:4!important;}
  @media(max-width:640px) {.app-header #activeChatTitle {right:76px!important;top:31px!important;}}
  #settingsModal > .settings-surface > #additionalSettings > summary {min-height:52px!important;padding:14px 16px!important;font-size:16px!important;font-weight:850!important;letter-spacing:.01em;}
  #settingsModal > .settings-surface > #additionalSettings[open] > summary {background:var(--ui-tiffany-soft)!important;border-bottom:1px solid var(--ui-border);}
  #settingsModal .settings-subpanel>summary,#functionPanelModal .settings-subpanel>summary {min-height:38px!important;padding:9px 11px!important;font-size:11px!important;font-weight:650!important;}
  #functionsMenu .toolbar-menu-panel {width:min(94vw,560px);padding:10px;}
  #functionsMenu .toolbar-menu-option {align-items:center!important;justify-content:center!important;text-align:center!important;min-height:86px!important;padding:12px!important;border-radius:13px!important;background:linear-gradient(145deg,var(--ui-surface-raised),var(--ui-surface))!important;box-shadow:inset 0 1px rgba(255,255,255,.035);}
  #functionsMenu .toolbar-menu-option strong,#functionsMenu .toolbar-menu-option small {text-align:center!important;}
  #functionsMenu .toolbar-menu-option strong {font-size:13px!important;font-weight:800!important;}
  #functionsMenu .toolbar-menu-option small {font-size:10px!important;line-height:1.35!important;}
  #researchFunctionSettings .function-panel-card,#agentFunctionSettings .function-panel-card {border:1px solid var(--ui-border);border-radius:13px;background:linear-gradient(145deg,var(--ui-surface-raised),var(--ui-surface));}
  #researchFunctionSettings select,#agentFunctionSettings select {min-height:44px!important;border-radius:11px!important;border-color:var(--ui-border)!important;background:var(--ui-surface-raised)!important;color:var(--ui-text)!important;font-size:12px!important;}
  #researchFunctionSettings select:focus-visible,#agentFunctionSettings select:focus-visible {outline:2px solid var(--ui-tiffany)!important;outline-offset:2px;}
  #providerHubPanel .provider-choice-card {transform:none!important;transition:background-color 120ms ease,border-color 120ms ease,box-shadow 120ms ease!important;}
  #providerHubPanel .provider-choice-card:hover:not(:disabled) {transform:none!important;}
  #voiceMenu {z-index:90!important;pointer-events:auto!important;max-height:min(68dvh,520px);overflow-y:auto;overscroll-behavior:contain;animation:alandi-menu-enter 110ms ease-out both!important;}
  @keyframes alandi-menu-enter {from{opacity:0;translate:0 4px;}to{opacity:1;translate:0 0;}}
  #settingsModal .settings-surface {max-height:min(92dvh,860px)!important;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable;}
  #functionPanelModal .function-panel-surface {max-height:min(90dvh,820px);overscroll-behavior:contain;}
  .toolbar-menu[open]>.toolbar-menu-panel {max-height:min(76dvh,640px);overscroll-behavior:contain;}
  .ambient-control,#modeToolbar button,.header-language-select,.composer-tool,.header-icon,.function-panel-action,.provider-management-switch button {transition:background-color 120ms ease,border-color 120ms ease,color 120ms ease,box-shadow 120ms ease!important;}
  .ambient-control:active,#modeToolbar button:active,.header-language-select:active,.composer-tool:active,.header-icon:active,.function-panel-action:active,.provider-management-switch button:active {transform:none!important;}
  .ambient-control[aria-pressed="true"],#modeToolbar button[aria-pressed="true"] {transform:none!important;}
  @media(prefers-reduced-motion:reduce) {#providerManagementSwitch::before,#voiceMenu {transition:none!important;animation:none!important;}}

  /* A single toolbar menu owns the dimmed interaction layer; its trigger and panel stay above it. */
  #toolbarMenuScrim {background:rgb(2 6 14 / 38%);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);}
  details#searchModeMenu>summary,details#functionsMenu>summary,details#agentWorkMenu>summary,details#languageMenu>summary {position:relative;z-index:81;}
  details#searchModeMenu[open],details#functionsMenu[open],details#agentWorkMenu[open],details#languageMenu[open] {position:relative;z-index:95!important;}
  details#searchModeMenu[open]>.toolbar-menu-panel,
  details#functionsMenu[open]>.toolbar-menu-panel,
  details#agentWorkMenu[open]>.toolbar-menu-panel,
  details#languageMenu[open]>.toolbar-menu-panel {z-index:96!important;}

  .agent-work-dock[data-menu-open="true"] {z-index:95!important;}

  #modelToolCatalog > summary {min-height:36px;padding:8px 10px;font-size:11px;font-weight:750;}
  #modelToolCatalog .model-tool-grid {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
  #modelToolCatalog .model-tool-card {display:flex;flex-direction:column;gap:5px;min-width:0;padding:10px;border:1px solid var(--ui-border);border-radius:11px;background:linear-gradient(145deg,var(--ui-surface-raised),var(--ui-surface));}
  #modelToolCatalog .model-tool-card strong {font:700 10px/1.25 ui-monospace,SFMono-Regular,Menlo,monospace;overflow-wrap:anywhere;color:var(--ui-text);}
  #modelToolCatalog .model-tool-card small {font-size:9px;line-height:1.35;color:var(--ui-text-muted);}
  @media(max-width:520px){#modelToolCatalog .model-tool-grid{grid-template-columns:minmax(0,1fr);}}

  body[data-toolbar-menu-open="true"] .agent-work-dock {z-index:81!important;}

    /* Owner-directed final hierarchy and menu layering: one active surface, no decorative button bounce. */
    #toolbarMenuScrim { z-index:80!important; }
    details#searchModeMenu>summary,details#functionsMenu>summary,details#agentWorkMenu>summary,details#languageMenu>summary { z-index:81!important; }
    details#searchModeMenu[open],details#functionsMenu[open],details#agentWorkMenu[open],details#languageMenu[open] { z-index:95!important; }
    details#searchModeMenu[open]>.toolbar-menu-panel,details#functionsMenu[open]>.toolbar-menu-panel,
    details#agentWorkMenu[open]>.toolbar-menu-panel,details#languageMenu[open]>.toolbar-menu-panel { z-index:96!important; }
    #providerManagementSwitch button[aria-pressed="true"] { background:transparent!important;box-shadow:none!important; }
    #providerManagementSwitch::before { pointer-events:none; }
    #providerHubPanel .provider-choice-card:hover:not(:disabled),
    #providerHubPanel .provider-choice-card:active:not(:disabled),
    .toolbar-menu-panel button:hover,.toolbar-menu-panel button:active { transform:none!important; }
    #providerHubPanel .provider-choice-card { transition:border-color 120ms ease-out,background-color 120ms ease-out,box-shadow 120ms ease-out!important; }
    #settingsModal .settings-group>summary {
      min-height:40px!important;padding:8px 10px!important;font-size:13px!important;
      line-height:1.3!important;font-weight:800!important;letter-spacing:.01em!important;
    }
    #settingsModal .settings-subpanel>summary {
      min-height:34px!important;padding:7px 9px!important;font-size:11px!important;
      line-height:1.25!important;font-weight:650!important;
    }
    .app-header .header-preference-stack .header-language-select,
    .app-header .header-preference-stack #homeThemeToggle {
      width:24px!important;min-width:24px!important;height:32px!important;min-height:32px!important;
      padding:0!important;font-size:9px!important;
    }
    @media (pointer:coarse) {
      .app-header .header-preference-stack .header-language-select,
      .app-header .header-preference-stack #homeThemeToggle { width:44px!important;min-width:44px!important;height:44px!important;min-height:44px!important; }
    }
    @media (prefers-reduced-motion:reduce) {
      #providerManagementSwitch::before,#providerHubPanel .provider-choice-card { transition:none!important; }
    }

  
    /* Keep modal interaction surfaces above the toolbar scrim and every non-modal menu. */
    #settingsModal,#projectCreateModal,#messageViewerModal,#chatActionModal,#functionPanelModal,#traceModal { z-index:120!important; }
    #providerHubPanel .provider-choice-card:not([aria-pressed="true"]) { opacity:.72;filter:saturate(.78); }
    #providerHubPanel .provider-choice-card[aria-pressed="true"],
    #providerHubPanel .provider-choice-card:focus-visible { opacity:1;filter:none;border-color:var(--ui-tiffany)!important; }
    @supports selector(:has(*)) {
      #settingsModal:has(details.settings-subpanel[open]) details.settings-group:not([open]),
      #settingsModal:has(details.settings-subpanel[open]) details.settings-subpanel:not([open]) {
        opacity:.58;filter:saturate(.75);
      }
      #settingsModal:has(details.settings-subpanel[open]) details.settings-group[open],
      #settingsModal:has(details.settings-subpanel[open]) details.settings-subpanel[open] {
        opacity:1;filter:none;
      }
    }
    @media (prefers-reduced-motion:reduce) {
      #providerHubPanel .provider-choice-card { transition:none!important; }
    }

      /* aLandi Stage 1 owner UX pass — compact geometry, accessible targets, stable overlays. */
    :root{--ui-provider-aservi:#6f9eff;--ui-provider-external:#63d4c4;--ui-provider-byok:#b49af7;--ui-provider-managed-bg:rgba(111,158,255,.12);--ui-provider-byok-bg:rgba(180,154,247,.12);}
    html[data-theme="light"]{--ui-provider-aservi:#315fae;--ui-provider-external:#08776b;--ui-provider-byok:#7653bd;--ui-provider-managed-bg:rgba(49,95,174,.09);--ui-provider-byok-bg:rgba(118,83,189,.09);}
    #settingsModal{z-index:160!important;pointer-events:auto;}#settingsModal>.settings-surface{pointer-events:auto;}
    #settingsModal .settings-group>summary{font-size:13px!important;min-height:40px!important;}#settingsModal .settings-subpanel>summary{font-size:11px!important;min-height:34px!important;}
    .app-header .header-preference-stack .header-language-select,.app-header .header-preference-stack #homeThemeToggle{width:24px!important;min-width:24px!important;height:30px!important;min-height:30px!important;padding:0!important;font-size:9px!important;}
    @media(pointer:coarse){.app-header .header-preference-stack .header-language{position:relative;flex:0 0 24px;width:24px;}.app-header .header-preference-stack .header-language::before,.app-header .header-preference-stack #homeThemeToggle::before{content:"";position:absolute;inset:-8px;z-index:3;}.app-header .header-preference-stack #homeThemeToggle{position:relative;}}
    .provider-management-switch{display:grid;grid-template-columns:1fr 1fr;gap:0;position:relative;isolation:isolate;overflow:hidden;min-height:48px;padding:3px;border:1px solid var(--ui-border);border-radius:14px;background:var(--ui-bg);}
    .provider-management-switch::before{content:"";position:absolute;z-index:0;top:3px;bottom:3px;left:3px;right:41px;border-radius:11px;background:var(--ui-provider-aservi);box-shadow:0 6px 18px color-mix(in srgb,var(--ui-provider-aservi) 22%,transparent);transition:left 260ms cubic-bezier(.2,.8,.2,1),right 260ms cubic-bezier(.2,.8,.2,1),background 180ms ease;}
    .provider-management-switch[data-active-mode="models"]::before{left:41px;right:3px;background:var(--ui-provider-external);box-shadow:0 6px 18px color-mix(in srgb,var(--ui-provider-external) 22%,transparent);}
    .provider-management-switch button{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:7px;min-width:0;min-height:40px;padding:7px 8px;border:0;border-radius:10px;background:transparent!important;box-shadow:none!important;color:var(--ui-text-muted);font-size:12px;font-weight:750;white-space:nowrap;}
    .provider-management-switch button[aria-pressed="true"]{color:#071b1c!important;}.provider-management-switch button[aria-pressed="false"]{opacity:.82;}
    .provider-mode-icon{display:inline-grid;place-items:center;flex:0 0 24px;width:24px;height:24px;font-size:17px;}.provider-mode-label{overflow:hidden;max-width:180px;opacity:1;transition:max-width 180ms ease,opacity 120ms ease;}
    .provider-management-switch[data-active-mode="aservi"] [data-provider-management="models"] .provider-mode-label,.provider-management-switch[data-active-mode="models"] [data-provider-management="aservi"] .provider-mode-label{max-width:0;opacity:0;}
    #providerHubPanel[hidden],#aserviSettingsGroup[hidden]{display:none!important;}#providerHubPanel{margin-top:9px;}
    .provider-choice-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
    .provider-choice-card{display:flex;min-width:0;min-height:70px;flex-direction:column;justify-content:center;gap:7px;padding:10px;border:1px solid var(--ui-border);border-radius:13px;text-align:left;background:linear-gradient(145deg,var(--ui-surface-raised),var(--ui-surface));transition:border-color 140ms ease,background 140ms ease,opacity 140ms ease;}
    .provider-card-heading{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0;}.provider-card-heading strong{min-width:0;font-size:12px;line-height:1.2;font-weight:800;color:var(--ui-text);}
    .provider-kind{flex:0 0 auto;padding:3px 6px;border-radius:7px;font-size:8px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;}
    .provider-managed .provider-kind{color:var(--ui-provider-aservi);background:var(--ui-provider-managed-bg);}.provider-byok .provider-kind{color:var(--ui-provider-byok);background:var(--ui-provider-byok-bg);}.provider-custom .provider-kind{color:var(--ui-provider-external);background:color-mix(in srgb,var(--ui-provider-external) 12%,transparent);}
    .provider-card-status{display:flex;align-items:center;gap:6px;min-height:14px;overflow:hidden;text-overflow:ellipsis;font-size:10px;line-height:1.25;color:var(--ui-text-muted);}
    .provider-card-status::before{content:"";width:6px;height:6px;flex:0 0 6px;border-radius:50%;background:var(--ui-text-muted);opacity:.7;}.provider-card-status[data-state="checking"]::before{background:#d7a94c;animation:provider-status-pulse 1.2s ease-in-out infinite;}.provider-card-status[data-state="connected"]::before{background:#35b889;}.provider-card-status[data-state="error"]::before{background:#d66b78;}
    #providerHubPanel [data-provider-card]{opacity:.78;}#providerHubPanel [data-provider-card][aria-pressed="true"],#providerHubPanel [data-provider-card]:focus-visible{opacity:1;border-color:var(--ui-provider-external);background:color-mix(in srgb,var(--ui-provider-external) 9%,var(--ui-surface));}
    #providerHubPanel .provider-choice-card:hover,#providerHubPanel .provider-choice-card:active{transform:none!important;box-shadow:none!important;}
    .chat-row-menu-panel,.project-row-menu-panel{position:fixed!important;z-index:96!important;display:none;max-height:min(76dvh,560px);overscroll-behavior:contain;scrollbar-gutter:stable;}
    .chat-row-menu-panel[data-portal-open="true"],.project-row-menu-panel[data-portal-open="true"]{display:flex!important;flex-direction:column;}
    .chat-row-menu-panel button,.project-row-menu-panel button{min-height:42px;padding:10px 11px;font-size:12px;line-height:1.25;}
    #sidebar{overflow-y:auto;overflow-x:visible;}#projectNavToggle{font-size:13px!important;font-weight:800!important;}.project-nav-select{font-size:11px!important;font-weight:600!important;}
    .toolbar-menu-panel .toolbar-menu-option{display:flex;flex-direction:column;align-items:stretch;gap:4px;min-height:54px;margin:4px;padding:9px 10px;border:1px solid var(--ui-border);border-radius:11px;background:linear-gradient(145deg,var(--ui-surface-raised),var(--ui-surface));text-align:left;}
    .toolbar-menu-panel .toolbar-menu-option strong{font-size:12px;font-weight:800;line-height:1.2;}.toolbar-menu-panel .toolbar-menu-option small{font-size:10px;line-height:1.35;color:var(--ui-text-muted);}
    #modeToolbar{position:relative;gap:4px!important;padding-top:7px!important;padding-bottom:6px!important;}#modeToolbar .mode-hint-row{position:absolute;z-index:3;top:2px;right:10px;max-width:42%;height:0;overflow:visible;pointer-events:none;}
    #modeToolbar #modeHint{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:right;font-size:9px;opacity:.72;}#modeToolbar #pyStatus{display:none!important;}
    #modeToolbar #quickModelPickerWrap{flex:0 1 210px;max-width:clamp(116px,38vw,230px);}#modeToolbar #quickModelSelect{min-height:34px;height:34px;padding:5px 8px;font-size:10px;}
    #modeToolbar #functionsMenu{flex:0 0 auto;min-width:82px;}#modeToolbar #functionsMenu>summary{min-width:82px;min-height:34px;padding:7px 9px;font-size:10px;}
    #composerFooter{position:sticky;bottom:0;z-index:24;flex:0 0 auto;width:100%;background:color-mix(in srgb,var(--ui-bg) 92%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);}
    #composerFooter #inputArea{align-items:center;gap:7px;}#inputArea .composer-tool{display:grid;place-items:center;flex:0 0 44px;width:44px;min-width:44px;height:44px;min-height:44px;padding:0;border-radius:12px;font-size:20px;line-height:1;}
    #inputArea #attachTextButton,#inputArea #voiceUnavailableButton{flex-basis:44px;width:44px;min-width:44px;height:44px;min-height:44px;}#inputArea #userInput{align-self:stretch;min-width:0;min-height:44px;max-height:min(30dvh,220px);resize:none;line-height:1.45;}
    #readingSettings{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px!important;padding:10px!important;}#readingSettings>div:first-child,#readingSettingsStatus{grid-column:1/-1;}#readingSettings>div:first-child p{display:none;}
    #readingSettings label{min-width:0;padding:8px;border:1px solid var(--ui-border);border-radius:10px;background:var(--ui-surface);}#readingSettings label[for="readingContrast"]{grid-column:1/-1;}#readingSettings input[type="range"]{margin-top:5px!important;}#readingSettingsStatus{font-size:9px!important;line-height:1.3;}
    @media(max-width:640px){.app-header{gap:5px!important;padding:6px 8px!important;}.header-chat-title{min-width:0;flex:1 1 auto;}#activeProjectTitle{font-size:11px!important;line-height:1.15;}#activeChatTitle{font-size:10px!important;line-height:1.15;}#aLandiClock{flex:0 0 auto;}
      #modeToolbar{padding-inline:8px!important;}#modeToolbar #quickModelPickerWrap{max-width:42vw;flex-basis:42vw;}#composerFooter{padding-left:7px!important;padding-right:7px!important;padding-bottom:max(7px,env(safe-area-inset-bottom))!important;}
      #inputArea{gap:5px!important;padding:6px!important;}#inputArea .composer-tool,#inputArea #attachTextButton,#inputArea #voiceUnavailableButton{flex-basis:42px;width:42px;min-width:42px;height:42px;min-height:42px;}#inputArea #sendBtn,#inputArea #stopBtn{min-width:42px;min-height:42px;width:42px;height:42px;padding:0;}}
    @media(prefers-reduced-motion:reduce){.provider-management-switch::before,.provider-mode-label{transition:none!important;animation:none!important;}}

    /* Remove the decorative Tiffany sweep from ordinary button presses; keep clear focus outlines. */
    button:active:not(:disabled){transform:none!important;animation:none!important;filter:none!important;box-shadow:none!important;}
    .motion-active.motion-accent::after{animation:none!important;opacity:0!important;}
    #settingsModal button,#settingsModal input,#settingsModal select,#settingsModal textarea{pointer-events:auto;}

    .provider-card-status[data-state="warning"]::before{background:#d7a94c;}
    #settingsModal #aserviSettingsGroup>summary{font-size:13px!important;min-height:40px!important;}
    #settingsModal #legacyProviderSettings>summary{font-size:11px!important;min-height:34px!important;}
    .provider-management-switch{grid-template-columns:minmax(0,1fr) 42px;transition:grid-template-columns 260ms cubic-bezier(.2,.8,.2,1);}
    .provider-management-switch[data-active-mode="models"]{grid-template-columns:42px minmax(0,1fr);}
    @media(prefers-reduced-motion:reduce){.provider-management-switch{transition:none;}.provider-management-switch::before{transition:none;}}
    /* Header geometry: full project lane, chat title crossing only the clock, narrow visible preferences. */
    .app-header .header-chat-title{position:relative!important;z-index:auto!important;isolation:auto!important;flex:1 1 auto!important;min-width:0!important;overflow:visible!important;padding:0!important;}
    .app-header #activeProjectTitle{display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;margin:0 0 1px!important;padding:1px 6px!important;text-align:left!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;line-height:1.15!important;}
    .app-header #activeProjectTitle:empty{display:none!important;}
    .app-header #activeChatTitle{position:absolute!important;left:8px!important;right:auto!important;top:29px!important;width:calc(100% + 42px)!important;max-width:none!important;display:block!important;margin:0!important;padding:0 2px!important;overflow-x:auto!important;overflow-y:hidden!important;white-space:nowrap!important;text-overflow:clip!important;line-height:1.15!important;color:#fff!important;mix-blend-mode:difference!important;z-index:5!important;pointer-events:auto!important;}
    .app-header #aLandiClock{position:relative!important;z-index:auto!important;flex:0 0 42px!important;width:42px!important;height:42px!important;margin-left:-2px!important;pointer-events:none!important;}
    .app-header .clock-face{position:relative!important;z-index:auto!important;overflow:visible!important;background:transparent!important;}
    .app-header .clock-digital{position:relative!important;z-index:6!important;}
    .app-header .clock-hand{z-index:7!important;mix-blend-mode:difference!important;}
    .app-header .clock-pin{z-index:8!important;mix-blend-mode:difference!important;}
    .app-header .header-preference-stack{display:flex!important;align-items:center!important;gap:4px!important;}
    .app-header .header-language{position:relative!important;display:block!important;flex:0 0 24px!important;width:24px!important;min-width:24px!important;height:32px!important;}
    .app-header .header-preference-stack .header-language-select,.app-header .header-preference-stack #homeThemeToggle{box-sizing:border-box!important;position:relative!important;z-index:2!important;width:24px!important;min-width:24px!important;max-width:24px!important;height:30px!important;min-height:30px!important;padding:0!important;font-size:9px!important;border-radius:7px!important;}
    .app-header .header-language::before,.app-header .header-preference-stack #homeThemeToggle::before{content:"";position:absolute;left:50%;top:50%;width:34px;height:44px;transform:translate(-50%,-50%);z-index:1;pointer-events:auto;}
    @media(max-width:640px){
      .app-header .header-chat-title{padding:0!important;}
      .app-header #activeProjectTitle{font-size:9px!important;max-width:100%!important;}
      .app-header #activeChatTitle{left:7px!important;top:28px!important;width:calc(100% + 38px)!important;font-size:10px!important;}
      .app-header #aLandiClock{flex-basis:38px!important;width:38px!important;height:38px!important;margin-left:-3px!important;}
      .app-header .clock-face{width:38px!important;height:38px!important;}
    }
    @media(prefers-reduced-motion:reduce){.app-header .header-language::before,.app-header .header-preference-stack #homeThemeToggle::before{transition:none!important;}}
    /* Owner correction: portaled row menus must receive their own clicks, not be mistaken for outside taps. */
    .chat-row-menu-panel{touch-action:pan-y;-webkit-overflow-scrolling:touch;overscroll-behavior-y:contain;scrollbar-gutter:stable;pointer-events:auto;}
    .chat-row-menu-panel[data-portal-open="true"]{z-index:121;pointer-events:auto;}
    /* Exclusive provider switch: selected route expands; inactive route leaves its icon visible. */
    .provider-management-switch{grid-template-columns:minmax(0,1fr) 42px!important;transition:grid-template-columns 240ms cubic-bezier(.2,.8,.2,1)!important;}
    .provider-management-switch[data-active-mode="models"]{grid-template-columns:42px minmax(0,1fr)!important;}
    .provider-management-switch button{display:flex!important;align-items:center;justify-content:center;gap:7px;min-width:0;overflow:hidden;padding:7px 9px!important;white-space:nowrap;box-shadow:none!important;transform:none!important;}
    .provider-management-switch button[aria-pressed="false"] .provider-mode-label{display:none!important;opacity:0;width:0;overflow:hidden;}
    .provider-management-switch button[aria-pressed="true"] .provider-mode-label{display:inline!important;opacity:1;width:auto;}
    #providerManagementSwitch[data-active-mode="aservi"] button[aria-pressed="true"]{background:var(--ui-provider-aservi)!important;color:#fff!important;border-radius:10px;}
    #providerManagementSwitch[data-active-mode="models"] button[aria-pressed="true"]{background:var(--ui-provider-external)!important;color:#05211e!important;border-radius:10px;}
    .provider-management-switch button:active:not(:disabled){transform:none!important;filter:none!important;}
    .provider-management-switch button[aria-pressed="true"]:focus-visible{outline:2px solid var(--ui-tiffany)!important;outline-offset:-3px;box-shadow:none!important;}
    /* Readability controls are a compact utility group, not a full-size settings card. */
    #readingSettings{padding:9px!important;gap:8px!important;border-radius:11px!important;}
    #readingSettings>div{display:grid;grid-template-columns:1fr;gap:2px;}
    #readingSettings>div p{font-size:10px!important;line-height:1.35!important;margin-top:2px!important;}
    #readingSettings label{font-size:10px!important;line-height:1.3!important;}
    #readingSettings input[type="range"]{margin-top:3px!important;height:20px;accent-color:var(--ui-tiffany);}
    #readingSettings select{min-height:34px!important;padding:5px 8px!important;font-size:11px!important;}
    #readingSettingsStatus{font-size:9px!important;line-height:1.3!important;margin:0!important;}
    /* Composer controls share one stable box; only the text field may grow vertically. */
    #inputArea .composer-tool,#inputArea #sendBtn,#inputArea #stopBtn{box-sizing:border-box!important;flex:0 0 44px!important;width:44px!important;min-width:44px!important;height:44px!important;min-height:44px!important;max-height:44px!important;padding:0!important;display:grid;place-items:center;align-self:flex-end;}
    #inputArea #userInput{flex:1 1 0;min-width:0;align-self:flex-end;resize:none;overflow-y:auto;overscroll-behavior:contain;}
    #composerFooter{position:relative!important;inset:auto!important;flex:0 0 auto!important;transform:none!important;}
    @media(max-width:640px){
      #readingSettings{padding:8px!important;gap:6px!important;}
      #readingSettings label{font-size:9px!important;}
      #inputArea{align-items:flex-end!important;gap:6px!important;}
    }
    @media(prefers-reduced-motion:reduce){.provider-management-switch{transition:none!important;}.provider-management-switch button{transition:none!important;}}
    /* Remove decorative focus/press glow; preserve a clear static selected outline. */
    .provider-management-switch::before,.provider-management-switch[data-active-mode="models"]::before{box-shadow:none!important;}
    #providerHubPanel .provider-choice-card{transition:background-color 140ms ease,border-color 140ms ease,opacity 140ms ease!important;}
    #providerHubPanel .provider-choice-card:hover:not(:disabled){transform:none!important;box-shadow:none!important;filter:none!important;}
    #providerHubPanel .provider-choice-card:active:not(:disabled){transform:none!important;box-shadow:none!important;filter:none!important;}
    #providerHubPanel .provider-choice-card[aria-pressed="true"]{box-shadow:inset 0 0 0 1px var(--ui-tiffany)!important;}
    #settingsModal button:active:not(:disabled){transform:none!important;box-shadow:none!important;filter:none!important;}
    #settingsModal button:focus:not(:focus-visible){box-shadow:none!important;filter:none!important;}
    .app-header .header-preferences{display:flex!important;flex:0 0 auto!important;align-items:center;gap:4px!important;}
    .app-header .header-preference-stack{display:flex!important;flex:0 0 auto!important;align-items:center;gap:4px!important;}
    .app-header .header-language{flex:0 0 24px!important;width:24px!important;min-width:24px!important;max-width:24px!important;}
    .app-header .header-preference-stack .header-language-select,.app-header .header-preference-stack #homeThemeToggle{flex:0 0 24px!important;width:24px!important;min-width:24px!important;max-width:24px!important;height:30px!important;min-height:30px!important;}
    @media(max-width:640px){#composerFooter{position:sticky!important;bottom:0!important;z-index:24!important;inset:auto!important;flex:0 0 auto!important;}}
    .provider-management-switch::before{left:3px!important;right:41px!important;width:auto!important;transform:none!important;box-shadow:none!important;}
    .provider-management-switch[data-active-mode="models"]::before{left:41px!important;right:3px!important;width:auto!important;transform:none!important;box-shadow:none!important;}

    /* Final cascade correction: the preference stack is vertical so each 24px control
       stays narrow without widening the header; the hit area remains larger than the glyph. */
    .app-header .header-preference-stack{
      flex-direction:column!important;align-items:center!important;justify-content:center!important;
      gap:4px!important;width:24px!important;min-width:24px!important;
    }
    .app-header .header-preference-stack .header-language{
      flex:0 0 30px!important;width:24px!important;min-width:24px!important;height:30px!important;
    }
    .app-header .header-preference-stack .header-language-select,
    .app-header .header-preference-stack #homeThemeToggle{
      flex:0 0 24px!important;width:24px!important;min-width:24px!important;max-width:24px!important;
      height:30px!important;min-height:30px!important;max-height:30px!important;
    }
    /* The external base rule used z-index:96!important, so a plain 121 was ineffective.
       Both chat and project portals must win over the dismiss scrim and remain scrollable. */
    .chat-row-menu-panel[data-portal-open="true"],
    .project-row-menu-panel[data-portal-open="true"]{
      z-index:121!important;display:flex!important;flex-direction:column!important;
      max-height:min(76dvh,560px);overflow-x:hidden!important;overflow-y:auto!important;
      overscroll-behavior:contain!important;pointer-events:auto!important;
      touch-action:pan-y;-webkit-overflow-scrolling:touch;
    }
    .chat-row-menu-panel[data-portal-open="true"] button,
    .project-row-menu-panel[data-portal-open="true"] button{
      flex:0 0 auto;min-height:42px;pointer-events:auto!important;
    }
    /* Keep modal controls above their own surface layers and fully actionable. */
    #settingsModal{isolation:isolate!important;pointer-events:auto!important;}
    #settingsModal>.settings-surface{position:relative;z-index:1;pointer-events:auto!important;}
    #settingsModal button:not(:disabled),#settingsModal input:not(:disabled),
    #settingsModal select:not(:disabled),#settingsModal textarea:not(:disabled){
      pointer-events:auto!important;touch-action:manipulation;
    }
    /* Composer action boxes stay exactly 44px on narrow screens as well. */
    #inputArea .composer-tool,#inputArea #attachTextButton,#inputArea #voiceUnavailableButton,
    #inputArea #sendBtn,#inputArea #stopBtn{
      box-sizing:border-box!important;flex:0 0 44px!important;width:44px!important;min-width:44px!important;
      height:44px!important;min-height:44px!important;max-height:44px!important;
    }
    #composerFooter{transform:none!important;}
    @media(prefers-reduced-motion:reduce){
      .chat-row-menu-panel[data-portal-open="true"],.project-row-menu-panel[data-portal-open="true"],
      #settingsModal button,#settingsModal details{scroll-behavior:auto!important;transition:none!important;animation:none!important;}
    }


  /* The mode hint is an overlay in existing toolbar padding, not a separate layout row. */
  #modeToolbar{position:relative!important;padding-top:10px!important;}
  #modeToolbar>.mode-hint-row{position:absolute!important;top:0!important;left:12px!important;right:12px!important;z-index:3;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;height:10px!important;margin:0!important;padding:0!important;pointer-events:none!important;}
  #modeToolbar>.mode-hint-row p,#modeToolbar>.mode-hint-row span{margin:0!important;font-size:9px!important;line-height:10px!important;white-space:nowrap;}
  #modeToolbar>.mode-hint-row+div{margin-top:0!important;}
  /* First paint: apply owner overrides before body layout to avoid the measured #chatBox shift. */
  html[data-initial-chat-state="existing"] [data-static-welcome]{display:none!important;}
  html[data-initial-chat-state="existing"] [data-static-chat-skeleton]{display:flex!important;}
  [data-static-chat-skeleton]{display:none;max-width:680px;margin:clamp(18px,5vh,48px) auto 0;padding:16px;gap:10px;align-items:flex-start;border:1px solid var(--ui-border);border-radius:14px;background:var(--ui-surface);}
  [data-static-chat-skeleton] .skeleton-line{height:10px;border-radius:999px;background:var(--ui-border);}
  .chat-welcome-shell{width:min(100%,760px);margin:0 auto;padding:clamp(12px,3vh,28px) 0;}
  .chat-welcome-grid{display:block!important;width:100%;max-width:760px;margin:0 auto;}
  .chat-welcome-primary{display:grid!important;grid-template-columns:minmax(0,1fr);gap:12px!important;min-width:0;}
  .chat-welcome-hero{position:relative;display:grid!important;grid-template-columns:44px minmax(0,1fr);grid-template-rows:auto auto;align-items:center;gap:10px!important;min-height:0!important;padding:16px!important;border:1px solid color-mix(in srgb,var(--ui-tiffany) 30%,var(--ui-border));border-radius:16px;background:linear-gradient(145deg,var(--ui-surface),var(--ui-bg));}
  .chat-welcome-emblem{grid-column:1;grid-row:1;width:42px!important;height:42px!important;filter:none!important;}
  .chat-welcome-copy{grid-column:2;grid-row:1;min-width:0;padding-right:112px;}
  .chat-welcome-copy h2{margin:0!important;font-size:18px!important;line-height:1.2!important;}
  .chat-welcome-copy p{margin:3px 0 0!important;font-size:11px!important;line-height:1.35!important;color:var(--ui-text-muted)!important;}
  .chat-welcome-prompt{grid-column:1/-1;display:flex!important;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:44px!important;margin-top:4px;padding:8px 10px!important;border:1px solid color-mix(in srgb,var(--ui-tiffany) 35%,var(--ui-border));border-radius:11px;background:var(--ui-surface-raised);color:var(--ui-text);cursor:text;text-align:left;}
  .chat-welcome-prompt-copy{min-width:0;flex:1;font-size:12px!important;line-height:1.3!important;}
  .chat-welcome-prompt-icon,.chat-welcome-prompt-send{flex:0 0 auto;color:var(--ui-tiffany-bright);}
  .chat-welcome-new-chat{display:none!important;}
  .chat-welcome-actions{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px!important;max-width:360px;margin:0 auto;}
  .chat-welcome-action{display:grid!important;place-items:center;min-width:0;min-height:44px!important;height:44px!important;padding:0!important;border:1px solid var(--ui-border)!important;border-radius:11px!important;background:var(--ui-surface)!important;color:var(--ui-text)!important;}
  .chat-welcome-action-icon{display:block!important;width:auto!important;height:auto!important;margin:0!important;background:none!important;color:var(--ui-tiffany-bright)!important;font-size:18px!important;}
  .chat-welcome-network-card{position:absolute!important;top:8px!important;right:8px!important;z-index:2;display:flex!important;align-items:center;gap:5px;max-width:104px;padding:4px 7px!important;border:1px solid var(--ui-border);border-radius:999px;background:color-mix(in srgb,var(--ui-surface-raised) 92%,transparent);pointer-events:none;}
  .chat-welcome-network-indicator{width:6px!important;height:6px!important;flex:0 0 6px;border-radius:50%;background:var(--ui-text-muted);}
  .chat-welcome-network-card[data-state="online"] .chat-welcome-network-indicator{background:#39b980;}
  .chat-welcome-network-card[data-state="offline"] .chat-welcome-network-indicator{background:#e09a55;}
  .chat-welcome-network-copy{min-width:0;display:block!important;}
  #chatWelcomeNetworkLabel{display:block;font-size:9px!important;line-height:1.15!important;white-space:nowrap;}
  #chatWelcomeNetworkDetail,#chatWelcomeNetworkUpdated,#chatWelcomeNetworkDisclaimer{display:none!important;}
  #functionPanelModal .function-panel-action{
    min-height:48px!important;padding:10px 12px!important;border-radius:12px!important;
    text-align:left!important;background:linear-gradient(145deg,var(--ui-surface-raised),var(--ui-surface))!important;
    box-shadow:none!important;transition:background-color 120ms ease,border-color 120ms ease,color 120ms ease!important;
  }
  /* Remove the generic spinning Tiffany border; retain the dedicated provider-switch slide. */
  .app-header .header-icon::after,#homeThemeToggle::after,
  #sidebar .sidebar-section-toggle::after,#sidebar .sidebar-section-create::after,
  #sidebar .alandi-sidebar-link::after,#projectSettingsModal [data-action="save-project"]::after,
  #projectCreateModal [data-action="create-project"]::after,#projectSettingsModal .settings-context-action::after,
  #settingsModal .settings-header-actions button::after{
    display:none!important;content:none!important;opacity:0!important;animation:none!important;transition:none!important;
  }
  .app-header .header-preference-stack{flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:4px!important;width:24px!important;min-width:24px!important;}
  .chat-row-menu-panel[data-portal-open="true"],.project-row-menu-panel[data-portal-open="true"]{
    z-index:121!important;display:flex!important;flex-direction:column!important;max-height:min(76dvh,560px);
    overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain!important;pointer-events:auto!important;
    touch-action:pan-y;-webkit-overflow-scrolling:touch;
  }
  #settingsModal{isolation:isolate!important;pointer-events:auto!important;}
  #settingsModal>.settings-surface{position:relative;z-index:1;pointer-events:auto!important;}
  #settingsModal button:not(:disabled),#settingsModal input:not(:disabled),#settingsModal select:not(:disabled),#settingsModal textarea:not(:disabled){pointer-events:auto!important;touch-action:manipulation;}
  #inputArea .composer-tool,#inputArea #attachTextButton,#inputArea #voiceUnavailableButton,#inputArea #sendBtn,#inputArea #stopBtn{
    box-sizing:border-box!important;flex:0 0 44px!important;width:44px!important;min-width:44px!important;height:44px!important;min-height:44px!important;max-height:44px!important;
  }
  @media(max-width:640px){
    .chat-welcome-shell{padding:10px 2px!important;}
    .chat-welcome-hero{padding:12px!important;gap:8px!important;}
    .chat-welcome-copy{padding-right:100px;}
    .chat-welcome-copy p{display:none!important;}
    .chat-welcome-actions{max-width:100%;gap:7px!important;}
  }

</style>
</head>
<body class="bg-gray-900 text-white flex flex-col">
  <a class="skip-link" href="#chatBox" data-i18n="skipToChat">Перейти к содержимому чата</a>
  <aside id="sidebar" role="navigation" aria-label="Проекты и чаты" aria-hidden="true" inert class="fixed inset-y-0 left-0 z-50 w-72 max-w-[88vw] bg-gray-950 border-r border-gray-800 -translate-x-full transition-transform duration-300 flex flex-col overflow-y-auto overscroll-contain">
    <div class="alandi-sidebar-brand" role="img" aria-label="aLandi">
      <img id="sidebarBrandEmblem" class="alandi-sidebar-emblem" src="assets/brand/alandi-emblem.png" alt="" aria-hidden="true" decoding="async">
      <svg id="sidebarBrandEmblemFallback" class="alandi-sidebar-emblem-fallback" viewBox="0 0 120 120" aria-hidden="true"><use href="assets/brand/alandi-logos.svg#alandi-mark"></use></svg>
      <span class="alandi-sidebar-brand-copy"><strong>aLandi</strong><small>Personal AI workspace</small></span>
    </div>
    <div class="sticky top-0 z-20 bg-gray-950/95 backdrop-blur p-3 border-b border-gray-800 flex justify-between items-center">
      <h2 class="font-bold text-sm" data-i18n="sidebarTitle">💬 Проекты и чаты</h2>
      <button type="button" data-action="close-sidebar" aria-label="Закрыть меню" class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-gray-800 text-gray-400 hover:text-white text-lg">✕</button>
    </div>
    
    
    <section id="projectPanel" class="sidebar-main-section project-main-section" aria-label="Проекты">
      <div class="sidebar-section-header">
        <button id="projectNavToggle" type="button" data-action="toggle-project-navigation" aria-expanded="false" aria-controls="projectNavigationList" class="sidebar-section-toggle flex items-center justify-between gap-2 rounded-xl text-sm font-semibold project-nav-heading">
          <span>▣ <span data-i18n="projectsTitle">Проекты</span></span><span id="projectNavChevron" aria-hidden="true">⌄</span>
        </button>
        <button type="button" data-action="open-project-create" data-i18n-aria-label="createProject" aria-label="Создать проект" class="sidebar-section-create project-create-row">＋</button>
      </div>
      <div id="projectNavigationList" class="hidden space-y-1.5" role="group" aria-label="Список проектов"></div>
      <button type="button" id="projectRecoveryBackupButton" data-action="download-project-recovery-backup" class="hidden w-full rounded-lg border border-amber-800 bg-amber-950/40 py-2 text-xs text-amber-100">Скачать резервную копию проектов</button>
    </section>
    <section id="chatSection" class="sidebar-main-section chat-main-section" aria-label="Чаты">
      <div class="sidebar-section-header">
        <button id="chatNavToggle" type="button" data-action="toggle-chat-navigation" aria-expanded="true" aria-controls="chatNavigationContent" class="sidebar-section-toggle chat-section-summary text-sm font-semibold">
          <span>💬 <span data-i18n="chatsTitle">Чаты</span></span><span class="flex items-center gap-2"><span id="chatSectionCount" class="text-[10px] text-gray-500">0</span><span id="chatNavChevron" aria-hidden="true">⌃</span></span>
        </button>
        <button type="button" data-action="new-chat" data-i18n-aria-label="newPersonalChat" aria-label="Новый личный чат" class="sidebar-section-create chat-create-row">＋</button>
      </div>
      <div id="chatNavigationContent" class="chat-nav-content">
        <div class="chat-primary-actions">
          <button type="button" id="chatScopeBackButton" data-action="clear-project-filter" class="chat-scope-back hidden">← Все чаты</button>
          <button type="button" id="projectlessNavButton" data-action="projectless-nav" class="project-nav-unassigned" aria-pressed="false">
            <span aria-hidden="true">○</span><span data-i18n="noProjectNav">Без проекта</span><span id="projectlessChatCount" class="ml-auto text-[10px] text-gray-500" aria-hidden="true">0</span>
          </button>
        </div>
        <div id="chatList" class="overflow-y-auto px-1 py-1 text-sm flex flex-col gap-1" role="group" aria-label="Список чатов"></div>
      </div>
    </section>
    <details id="workspaceSection" class="sidebar-main-section workspace-main-section">
      <summary id="workspaceNavToggle" class="sidebar-section-toggle workspace-section-toggle" aria-controls="workspaceNavigationContent">
        <span class="workspace-section-title"><span class="alandi-nav-icon" aria-hidden="true">◈</span><span>Workspace</span></span>
        <span id="workspaceNavChevron" aria-hidden="true">⌄</span>
      </summary>
      <div id="workspaceNavigationContent" class="workspace-navigation-content">
        <nav class="alandi-sidebar-shortcuts" aria-label="Навигация по рабочему пространству">
          <button type="button" class="alandi-sidebar-link" data-action="open-function-panel" data-function="agents"><span class="alandi-nav-icon" aria-hidden="true">◈</span><span data-i18n="functionAgents">Агенты</span></button>
          <button type="button" class="alandi-sidebar-link" data-action="open-function-panel" data-function="research"><span class="alandi-nav-icon" aria-hidden="true">⌕</span><span data-i18n="functionDeepResearch">Исследования</span></button>
          <button type="button" class="alandi-sidebar-link" data-action="open-function-panel" data-function="skills"><span class="alandi-nav-icon" aria-hidden="true">✦</span><span data-i18n="functionSkills">Скиллы</span></button>
          <button type="button" class="alandi-sidebar-link" data-action="open-function-panel" data-function="connectors"><span class="alandi-nav-icon" aria-hidden="true">⌘</span><span data-i18n="functionConnectors">Интеграции</span></button>
          <button type="button" class="alandi-sidebar-link" data-action="toggle-settings"><span class="alandi-nav-icon" aria-hidden="true">⚙</span><span data-i18n="settingsTitle">Настройки</span></button>
        </nav>
        <div class="alandi-sidebar-offline">
          <div><span id="sidebarOfflineLabel">Офлайн-режим</span><small id="sidebarOfflineStatus" aria-live="polite">Веб-инструменты включены</small></div>
          <button type="button" id="sidebarOfflineToggle" data-action="toggle-offline" aria-pressed="false" aria-describedby="sidebarOfflineStatus" aria-label="Офлайн-режим: веб-инструменты включены"><span id="sidebarOfflineSwitch" aria-hidden="true"></span></button>
        </div>
      </div>
    </details>
    <section id="memoryPanel" class="mx-3 my-2 rounded-xl p-2 space-y-2" aria-label="Настройки памяти">
      <p id="memoryStatusLine" class="px-2 pb-1 text-[9px] leading-tight text-gray-500" role="status" aria-live="polite">Память · личных 0 · общих 0 · общая в контексте выкл.</p>
      <details id="memoryToolsDetails" class="rounded-xl border border-gray-800">
        <summary data-i18n="memoryMenuTitle" class="cursor-pointer select-none px-3 py-2 text-xs font-semibold">🧠 Память</summary>
        <div class="p-2 space-y-2">
          <details id="globalMemoryDetails" class="rounded-lg border border-gray-800">
            <summary class="memory-group-summary"><span data-i18n="globalMemoryTitle">🌐 Общая память</span><span id="sharedMemoryCount" class="memory-group-count">0</span><span id="globalMemoryStatus" class="memory-group-status">Контекст выкл.</span></summary>
            <div class="p-2 space-y-2">
              <label class="flex items-start gap-2 text-[11px] leading-relaxed text-gray-400"><input id="globalMemoryToggle" type="checkbox" class="mt-0.5"><span data-i18n="globalMemoryOptIn">Разрешить общей памяти попадать в контекст.</span></label>
              <label for="sharedMemoryInput" data-i18n="sharedMemoryInputLabel" class="mt-2 block text-xs text-amber-200 font-semibold">Общая память (только выбранные факты)</label>
              <p data-i18n="globalMemoryHint" class="memory-group-hint">Выбранные факты · внешние провайдеры получают их только при включении и разрешённой области проекта.</p>
              <div class="flex gap-1 mt-1"><input id="sharedMemoryInput" type="text" maxlength="500" data-i18n-placeholder="sharedMemoryPlaceholder" placeholder="Выбранный факт для общей памяти" class="min-w-0 flex-1 bg-gray-900 border border-gray-700 rounded p-2 text-xs"><button type="button" data-action="save-shared-memory" data-i18n-aria-label="saveSharedMemoryAria" class="bg-amber-800 hover:bg-amber-700 px-2 rounded text-xs" aria-label="Сохранить в общую память">＋</button></div>
              <div id="sharedMemoryBox" class="mt-2 bg-gray-900 p-2 rounded text-xs text-gray-300 max-h-36 overflow-y-auto border border-gray-800" aria-live="polite">Нет общих заметок.</div>
            </div>
          </details>
          <details id="personalMemoryDetails" class="rounded-lg border border-gray-800">
            <summary class="memory-group-summary"><span data-i18n="personalMemoryTitle">🔒 Личная память</span><span id="personalMemoryCount" class="memory-group-count">0</span></summary>
            <div class="p-2 space-y-2">
              <label for="memoryInput" data-i18n="personalMemoryInputLabel" class="text-xs text-gray-200 font-semibold">Личная память локальной модели</label>
              <details class="compact-explainer"><summary data-i18n="compactMemoryPrivacy">Личная память локальна и блокирует внешние маршруты</summary><p data-i18n="personalMemoryHint" class="memory-group-hint">IndexedDB этого браузера · только через aLandi gateway; при использовании блокирует внешних провайдеров для всего чата.</p></details>
              <div class="flex gap-1 mt-1"><input id="memoryInput" type="text" maxlength="500" data-i18n-placeholder="personalMemoryPlaceholder" placeholder="Личный факт для локальной модели" class="min-w-0 flex-1 bg-gray-900 border border-gray-700 rounded p-2 text-xs"><button type="button" data-action="save-memory" data-i18n-aria-label="savePersonalMemoryAria" class="bg-blue-700 hover:bg-blue-600 px-2 rounded text-xs" aria-label="Сохранить в личную память">＋</button></div>
              <div id="memoryBox" class="mt-2 bg-gray-900 p-2 rounded text-xs text-gray-300 max-h-36 overflow-y-auto border border-gray-800" aria-live="polite">Нет личных заметок.</div>
              <section class="mt-3 rounded-lg border border-gray-700 p-2 space-y-2" aria-labelledby="memoryPortableTitle">
                <h3 id="memoryPortableTitle" class="text-[11px] font-semibold" data-i18n="memoryPortablePreview">Переносимая резервная копия</h3>
                <details class="compact-explainer"><summary data-i18n="compactBackupEncryption">Резервная копия не зашифрована</summary><p class="text-[10px] leading-relaxed text-gray-400" data-i18n="memoryPortableHint">Резервная копия переносит личные и общие факты. Ключи, настройки и кэш не включаются. Файл не зашифрован — храни его безопасно.</p></details>
                <div class="grid grid-cols-2 gap-2">
                  <button type="button" data-action="export-memory-bundle" class="rounded-lg border border-gray-700 bg-gray-800 px-2 py-2 text-[11px]" data-i18n="memoryPortableExport">Экспорт памяти</button>
                  <button type="button" data-action="import-memory-bundle" class="rounded-lg border border-gray-700 bg-gray-800 px-2 py-2 text-[11px]" data-i18n="memoryPortableImport">Проверить и импортировать</button>
                </div>
                <input id="portableMemoryFile" type="file" class="hidden" accept="application/json,.json">
                <p id="memoryPortableStatus" class="text-[10px] text-gray-400" role="status" aria-live="polite"></p>
              </section>
            </div>
          </details>
        </div>
      </details>
    </section>
    <p id="projectStatusLine" class="sr-only" role="status" aria-live="polite">Личный чат · без проекта</p>

     <div id="chatRowMenuSidebarScrim" aria-hidden="true"></div>
    <input id="importFile" type="file" class="hidden" accept="application/json,.json">
  </aside>

  <div id="projectSettingsModal" class="hidden fixed inset-0 z-[64] bg-black/80 p-3 sm:p-5 flex items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="projectSettingsModalTitle">
    <section class="w-full max-w-xl max-h-[94dvh] overflow-y-auto overscroll-contain rounded-2xl border border-gray-700 bg-gray-950 p-3 sm:p-4 shadow-2xl">
      <header class="sticky top-0 z-10 -mx-3 -mt-3 mb-3 flex items-center justify-between gap-3 border-b border-gray-800 bg-gray-950/95 px-3 py-3 backdrop-blur sm:-mx-4 sm:-mt-4 sm:px-4">
        <h2 id="projectSettingsModalTitle" class="text-sm font-bold" data-i18n="manageProject">Настройки проекта</h2>
        <button type="button" data-action="close-project-settings" aria-label="Закрыть настройки проекта" class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-gray-700 text-sm text-gray-300">✕</button>
      </header>
          <details id="projectManagerDetails" open class="rounded-xl border border-gray-800">
            <summary class="hidden" aria-hidden="true">Настройки проекта</summary>
            <div class="p-2 space-y-3">
              
              <section id="projectProfileGroup" class="settings-group rounded-xl border border-gray-700 p-3 space-y-2" aria-labelledby="projectProfileGroupTitle">
                <h3 id="projectProfileGroupTitle" class="text-sm font-semibold" data-i18n="projectProfileGroup">Профиль проекта</h3>
                        <label for="projectNameInput" class="block text-[11px] text-gray-400" data-i18n="projectNameLabel">Название</label>
              <input id="projectNameInput" type="text" maxlength="100" required aria-describedby="projectNameError" class="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-xs" placeholder="Название проекта">
              <p id="projectNameError" class="field-error hidden" role="alert"></p>
              <label for="projectInstructionsInput" class="block text-[11px] text-gray-400" data-i18n="projectInstructionsLabel">Инструкции проекта</label>
              <textarea id="projectInstructionsInput" rows="3" maxlength="6000" class="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-xs resize-y" placeholder="Цель, стиль, ограничения и критерии результата"></textarea>
              <button id="saveProjectSubmit" type="button" data-action="save-project" class="w-full bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg py-2 text-xs" data-i18n="saveProject">Сохранить изменения</button>
              </section>
              <details id="projectSourcesDetails" class="rounded-lg border border-gray-700">
                <summary class="min-h-11 cursor-pointer select-none px-2.5 py-2 text-xs font-semibold flex items-center justify-between gap-2"><span data-i18n="projectSourcesTitle">Источники проекта</span><span id="projectSourcesCount" class="text-[10px] text-gray-500">0</span></summary>
                <div class="p-2 space-y-2">
                  <p class="text-[10px] leading-relaxed text-gray-400" data-i18n="projectSourcesDescription">Добавляй документы в индекс выбранного проекта. Текст извлекается собственным aLandi Gateway.</p>
                  <details class="compact-explainer"><summary data-i18n="compactGatewayExtraction">Gateway сохраняет извлечённый текст, не исходный файл</summary><p class="rounded-lg border border-amber-700/40 bg-amber-950/20 p-2 text-[10px] leading-relaxed text-amber-200" data-i18n="projectSourcesStorageNotice">В Gateway сохраняются извлечённый текст и метаданные. Исходные байты файла не сохраняются.</p></details>

              
              <details id="projectMemoryGroup" class="settings-group settings-context-disclosure rounded-xl border border-gray-700"><summary id="projectMemoryGroupTitle" class="cursor-pointer select-none px-3 py-2 text-xs font-semibold" data-i18n="projectMemoryGroup">Память проекта</summary><div class="settings-context-content p-3 space-y-2">
              <label for="projectMemoryInput" class="block text-[11px] text-gray-400" data-i18n="projectMemoryLabel">Добавить факт в память проекта</label>
              <div class="flex gap-1"><input id="projectMemoryInput" type="text" maxlength="600" class="min-w-0 flex-1 bg-gray-900 border border-gray-700 rounded-lg p-2 text-xs" placeholder="Факт, решение или ограничение"><button type="button" data-action="add-project-memory" class="rounded-lg border border-gray-700 px-2 text-xs" aria-label="Добавить факт">＋</button></div>
              <div id="projectMemoryBox" class="max-h-24 overflow-y-auto text-[11px] text-gray-400 space-y-1"></div>
              <details id="projectMemoryHelperDetails" class="rounded-lg border border-gray-700">
                <summary class="cursor-pointer select-none px-2.5 py-2 text-xs font-semibold" data-i18n="helperMemoryTitle">Помощник памяти проекта</summary>
                <div class="p-2 space-y-2">
                  <p class="text-[10px] leading-relaxed text-gray-400" data-i18n="helperMemoryDescription">Предложить короткие факты из памяти проекта. Ничего не сохраняется без твоего выбора.</p>
                  <button type="button" data-action="suggest-helper-memory" class="w-full rounded-lg border border-gray-700 bg-gray-800 px-2 py-2 text-[11px]" data-i18n="helperMemorySuggest">Предложить компактные факты</button>
                  <p id="helperMemoryStatus" class="text-[10px] leading-relaxed text-gray-400" role="status" aria-live="polite" data-i18n="helperMemoryInitial">Помощник выключен, пока не настроен ALANDI_HELPER_MODEL.</p>
                  <div id="helperMemorySuggestionsBox" class="max-h-40 space-y-2 overflow-y-auto text-[11px] text-gray-300"></div>
                </div>
              </details>
              </div></details>
              
                  <div class="flex flex-wrap gap-2">
                    <button type="button" data-action="select-project-source-file" class="min-h-11 flex-1 rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-[11px]" data-i18n="projectSourcesAdd">Добавить файл</button>
                    <button type="button" data-action="refresh-project-sources" class="min-h-11 rounded-lg border border-gray-700 px-3 py-2 text-[11px]" data-i18n="projectSourcesRefresh">Обновить список</button>
                  </div>
                  <input id="projectSourceFileInput" type="file" class="hidden" multiple accept=".pdf,.docx,.odt,.xlsx,.ods,.pptx,.odp,.html,.epub,.txt,.md,.csv,.json,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.oasis.opendocument.text,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.oasis.opendocument.spreadsheet,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.oasis.opendocument.presentation,text/html,application/epub+zip,text/plain,text/markdown,text/csv,application/json">
                  <section id="projectSourceStaging" class="hidden rounded-lg border border-cyan-800/50 bg-cyan-950/10 p-2 space-y-2" aria-labelledby="projectSourceStagingTitle" hidden>
                    <div><h4 id="projectSourceStagingTitle" class="text-[11px] font-semibold" data-i18n="projectSourcesQueueTitle">Очередь импорта</h4><details class="compact-explainer"><summary data-i18n="compactImportApproval">Импорт — только после подтверждения</summary><p class="mt-1 text-[10px] leading-relaxed text-gray-400" data-i18n="projectSourcesQueueHelp">Файлы остаются в памяти этой вкладки. SHA-256, размер и целевой проект проверяются до отправки. Данные не отправляются, пока ты не подтвердишь импорт.</p></details></div>
                    <div id="projectSourceStagingList" class="max-h-48 space-y-1 overflow-y-auto text-[10px]" aria-live="polite"></div>
                    <div class="flex flex-wrap gap-2"><button type="button" id="projectSourcesImportButton" data-action="import-project-source-staging" class="min-h-10 flex-1 rounded-lg border border-cyan-700/60 bg-cyan-950/40 px-3 py-2 text-[10px]" disabled>Импортировать выбранные файлы (0)</button><button type="button" id="projectSourcesClearButton" data-action="clear-project-source-staging" class="min-h-10 rounded-lg border border-gray-700 px-3 py-2 text-[10px]" data-i18n="projectSourcesClearStaged" disabled>Очистить очередь</button></div>
                  </section>
                  <p id="projectSourcesStatus" class="text-[10px] leading-relaxed text-gray-400" role="status" aria-live="polite">Сначала выбери проект.</p>
                  <div id="projectSourcesList" class="max-h-64 space-y-2 overflow-y-auto text-[11px] text-gray-300" aria-live="polite"></div>
                </div>
              </details>
              <details id="projectDataGroup" class="settings-group settings-context-disclosure rounded-xl border border-gray-700"><summary id="projectDataGroupTitle" class="cursor-pointer select-none px-3 py-2 text-xs font-semibold" data-i18n="projectDataGroup">Данные проекта</summary><div class="settings-context-content p-3 space-y-2">
                <div class="grid grid-cols-2 gap-2">
                <button type="button" data-action="export-project" class="bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg py-2 text-xs" data-i18n="exportProject">Экспорт проекта</button>
                <button type="button" data-action="import-project" class="bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg py-2 text-xs" data-i18n="importProject">Импорт проекта</button>
              </div>
              <input type="file" id="importProjectFile" class="hidden" accept="application/json,.json">
              <button type="button" data-action="detach-current-chat" class="w-full bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg py-2 text-xs" data-i18n="detachChat">Извлечь чат из проекта</button>
              <button type="button" data-action="delete-project" class="w-full bg-red-950/50 hover:bg-red-900/60 border border-red-900/50 rounded-lg py-2 text-xs text-red-200" data-i18n="deleteProject">Удалить проект и его чаты</button>
              </div></details>
              <details id="projectContextGroup" class="settings-group settings-context-disclosure rounded-xl border border-gray-700"><summary id="projectContextGroupTitle" class="cursor-pointer select-none px-3 py-2 text-xs font-semibold" data-i18n="projectContextGroup">Контекст проекта</summary><div class="settings-context-content p-3 space-y-2">
                <label for="currentProjectSelect" class="block text-[11px] text-gray-400" data-i18n="currentProjectLabel">Проект текущего чата</label>
                <p id="projectSummary" class="text-[10px] leading-relaxed text-gray-500">Чат не привязан к проекту.</p>
                <p id="projectSettingsStatus" class="text-[10px] text-gray-500" data-i18n="projectSettingsNoProject">Проект для этого чата не выбран.</p>
                <select id="currentProjectSelect" class="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-xs"><option value="">Без проекта · личный чат</option></select>
                <label for="projectMemoryScopeSelect" data-i18n="projectMemoryScopeLabel" class="block text-[11px] text-gray-400">Режим памяти проекта</label>
                <select id="projectMemoryScopeSelect" class="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-xs">
                  <option value="project-only" data-i18n="projectMemoryScopeOnly">Память только внутри проекта</option>
                  <option value="project-and-global" data-i18n="projectMemoryScopeGlobal">Память проекта + общая память (если разрешена)</option>
                </select>
                <label class="flex items-start gap-2 text-[11px] text-gray-400"><input id="projectMemoryToggle" type="checkbox" class="mt-0.5"><span data-i18n="projectMemoryOptIn">Использовать память выбранного проекта в этом чате</span></label>
              </div></details>
              <details id="chatContextGroup" class="settings-group settings-context-disclosure rounded-xl border border-gray-700"><summary id="chatContextGroupTitle" class="cursor-pointer select-none px-3 py-2 text-xs font-semibold" data-i18n="chatContextGroup">Контекст чата</summary><div class="settings-context-content p-3 space-y-2">
                <p class="text-[11px] leading-relaxed text-gray-400" data-i18n="chatContextHelp">Выбери материалы, которые нужно добавить к текущему запросу.</p>
                <button type="button" data-action="open-chat-context-from-settings" class="settings-context-action w-full rounded-xl border border-gray-700 px-3 py-2 text-xs font-semibold" data-i18n="openChatContext">Настроить контекст чата</button>
              </div></details>
            </div>
          </details>
    </section>
  </div>
  <div id="projectCreateModal" class="hidden fixed inset-0 z-[65] bg-black/80 p-3 sm:p-5 flex items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="projectCreateModalTitle">
    <section class="w-full max-w-lg max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl border border-gray-700 bg-gray-950 p-4 shadow-2xl">
      <header class="mb-4 flex items-center justify-between gap-3 border-b border-gray-800 pb-3">
        <h2 id="projectCreateModalTitle" class="text-sm font-bold" data-i18n="projectCreateTitle">Создать проект</h2>
        <button type="button" data-action="close-project-create" data-i18n-aria-label="projectCreateClose" aria-label="Закрыть создание проекта" class="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-gray-700 text-sm text-gray-300">✕</button>
      </header>
      <div class="space-y-3">
        <div><label for="projectCreateNameInput" class="mb-1 block text-xs text-gray-300" data-i18n="projectCreateNameLabel">Название проекта</label><input id="projectCreateNameInput" type="text" maxlength="100" required aria-describedby="projectCreateNameError" data-i18n-placeholder="projectCreateNamePlaceholder" class="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm" placeholder="Название проекта" autocomplete="off"><p id="projectCreateNameError" class="field-error hidden" role="alert"></p></div>
        <div><label for="projectCreateInstructionsInput" class="mb-1 block text-xs text-gray-300" data-i18n="projectCreateInstructionsLabel">Инструкции проекта</label><textarea id="projectCreateInstructionsInput" rows="4" maxlength="6000" data-i18n-placeholder="projectCreateInstructionsPlaceholder" class="w-full resize-y rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm" placeholder="Цель, стиль, ограничения и критерии результата"></textarea></div>
        <div><label for="projectCreateMemoryScopeSelect" class="mb-1 block text-xs text-gray-300" data-i18n="projectCreateMemoryScopeLabel">Область памяти</label><select id="projectCreateMemoryScopeSelect" class="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm"><option value="project-only" data-i18n="projectMemoryScopeOnly">Только память проекта</option><option value="project-and-global" data-i18n="projectMemoryScopeGlobal">Память проекта + общая память (если разрешена)</option></select></div>
        <button type="button" data-action="create-project" data-i18n="createProject" class="w-full rounded-xl border border-cyan-700 bg-cyan-950/60 py-3 text-sm font-semibold text-cyan-100">Создать проект</button>
      </div>
    </section>
  </div>
  <div id="sidebarOverlay" class="fixed inset-0 bg-black/60 z-40 hidden" aria-hidden="true"></div>
  <div id="chatRowMenuPageScrim" aria-hidden="true"></div>

  <div id="settingsModal" class="hidden fixed inset-0 bg-black/80 p-2 sm:p-4 z-50 overflow-y-auto overscroll-contain" role="dialog" aria-modal="true" aria-labelledby="settingsTitle">
    <div class="settings-surface bg-gray-800 p-3 sm:p-4 rounded-xl max-w-2xl mx-auto w-full border border-gray-700 space-y-3 my-auto max-h-[94dvh] overflow-y-auto overscroll-contain">
      <header class="settings-header"><h2 id="settingsTitle" class="text-base font-bold" data-i18n="settingsTitle">⚙️ Настройки</h2><div class="settings-header-actions"><button type="button" data-action="save-settings" data-i18n="saveSettings">Сохранить</button><button type="button" data-action="close-settings" data-i18n-aria-label="closeSettings" aria-label="Закрыть" title="Закрыть">✕</button></div></header>
      <details id="additionalSettings" class="settings-subpanel rounded-xl border border-gray-700" open>
        <summary class="px-3 py-3 text-sm font-semibold cursor-pointer select-none" data-i18n="settingsCoreGroup">Основные настройки</summary>
        <div class="p-3 space-y-3"><input type="hidden" id="uiTheme" value="dark">

          <section id="layoutFeaturesGroup" class="settings-group rounded-xl border border-gray-700 p-3 space-y-2" aria-labelledby="layoutFeaturesGroupTitle"><h3 id="layoutFeaturesGroupTitle" class="text-sm font-semibold" data-i18n="settingsLayoutGroup">Расположение и интерфейс</h3><label class="text-[11px] text-gray-400"><span data-i18n="composerPositionLabel">Положение поля ввода</span><select id="composerPosition" class="advanced-control mt-1 w-full bg-gray-900 rounded border border-gray-700"><option value="bottom" data-i18n="composerBottom">Снизу</option><option value="top" data-i18n="composerTop">Сверху, под панелью режимов</option></select></label></section>
          <section class="settings-group rounded-xl border border-gray-700 p-3 space-y-3" aria-labelledby="settingsBehaviorGroupTitle">
            <h3 id="settingsBehaviorGroupTitle" class="text-sm font-semibold" data-i18n="settingsBehaviorGroup">Поведение и инструкции</h3>
            <label for="systemPromptInput" data-i18n="systemPromptLabel" class="block text-xs text-gray-400">Системный промпт</label>
       <div class="prompt-editor"><textarea id="systemPromptInput" rows="4" readonly class="w-full p-2 bg-gray-900 rounded-lg border border-gray-700 text-sm outline-none resize-y" data-i18n-placeholder="systemPromptPlaceholder" placeholder="Свои правила для всех запросов"></textarea><button type="button" id="editSystemPrompt" data-action="edit-system-prompt" data-i18n-aria-label="editSystemPromptAria" class="prompt-pencil" aria-pressed="false" aria-label="Редактировать системный промпт" title="Редактировать">✎</button></div><p id="promptEditHint" class="sr-only" aria-live="polite"></p>
          </section>



          <details id="offlineCoreSettings" class="settings-group rounded-xl border border-gray-700 p-3 space-y-3">
            <summary class="text-sm font-semibold cursor-pointer" data-offline-ru="Offline Core · локальное хранилище" data-offline-en="Offline Core · on-device storage">Offline Core · локальное хранилище</summary><div class="space-y-1"><h3 id="offlineCoreSettingsTitle" class="sr-only" data-offline-ru="Offline Core · локальное хранилище" data-offline-en="Offline Core · on-device storage">Offline Core · локальное хранилище</h3><details class="compact-explainer"><summary data-i18n="compactBrowserScope">Только этот браузер</summary><p class="text-xs leading-relaxed text-gray-400" data-offline-ru="Сведения только о текущем браузере и этом origin. Показатели квоты приблизительны; индикатор сети — подсказка браузера, а не проверка доступа в интернет." data-offline-en="Information about this browser and origin only. Quota figures are estimates; the network indicator is a browser hint, not an Internet connectivity test.">Сведения только о текущем браузере и этом origin. Показатели квоты приблизительны; индикатор сети — подсказка браузера, а не проверка доступа в интернет.</p></details></div>
            <dl class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs"><div class="rounded-lg bg-gray-900/70 p-2"><dt class="text-gray-400" data-offline-ru="Сеть" data-offline-en="Network hint">Сеть</dt><dd id="offlineNetworkValue" class="mt-1 font-medium" aria-live="polite">Проверка…</dd></div><div class="rounded-lg bg-gray-900/70 p-2"><dt class="text-gray-400" data-offline-ru="Офлайн-оболочка" data-offline-en="Offline shell">Офлайн-оболочка</dt><dd id="offlineShellValue" class="mt-1 font-medium" aria-live="polite">Проверка…</dd></div><div class="rounded-lg bg-gray-900/70 p-2"><dt class="text-gray-400" data-offline-ru="Использование / квота" data-offline-en="Usage / quota">Использование / квота</dt><dd id="offlineStorageValue" class="mt-1 font-medium" aria-live="polite">Проверка…</dd></div><div class="rounded-lg bg-gray-900/70 p-2"><dt class="text-gray-400" data-offline-ru="Защита от вытеснения" data-offline-en="Storage persistence">Защита от вытеснения</dt><dd id="offlinePersistenceValue" class="mt-1 font-medium" aria-live="polite">Проверка…</dd></div></dl>
            <ul id="offlineShellMissingPaths" class="hidden max-h-28 space-y-1 overflow-y-auto rounded-lg border border-amber-800/50 bg-amber-950/20 p-2 font-mono text-[10px] text-amber-200" aria-label="Missing offline shell resources" hidden></ul>
            <button type="button" id="offlineCoreRepairButton" class="hidden w-full rounded-lg border border-amber-700/60 bg-amber-950/30 px-3 py-2 text-xs text-amber-100 hover:bg-amber-900/40" data-offline-ru="Восстановить отсутствующие ресурсы оболочки" data-offline-en="Repair missing shell resources" hidden>Восстановить отсутствующие ресурсы оболочки</button>
            <button type="button" id="offlineCorePersistButton" class="w-full rounded-lg border border-gray-600 bg-gray-800 px-3 py-2 text-xs hover:bg-gray-700" data-offline-ru="Запросить постоянное хранение на этом устройстве" data-offline-en="Request persistent storage on this device">Запросить постоянное хранение на этом устройстве</button>
            <p id="offlineCoreStatus" class="text-xs text-gray-400" role="status" aria-live="polite" data-offline-ru="Запрос persistent storage не выполняется автоматически. Даже при разрешении браузера отдельно экспортируй важные данные." data-offline-en="Persistent storage is never requested automatically. Even when granted, export important data separately.">Запрос persistent storage не выполняется автоматически. Даже при разрешении браузера отдельно экспортируй важные данные.</p>
            <details class="compact-explainer"><summary data-i18n="compactPublicShellCache">Кэш содержит только публичную оболочку</summary><p class="text-[11px] leading-relaxed text-gray-500" data-offline-ru="Кэш Service Worker содержит только публичную оболочку и закреплённые статические ресурсы. Он не кэширует приватные API-ответы, запросы, ключи или результаты веб-поиска. Локальная доступность не означает, что облачные модели и веб-поиск работают без сети." data-offline-en="The Service Worker cache contains only the public app shell and pinned static assets. It does not cache private API responses, prompts, keys, or web-search results. Local availability does not mean cloud models or web search work without a network connection.">Кэш Service Worker содержит только публичную оболочку и закреплённые статические ресурсы. Он не кэширует приватные API-ответы, запросы, ключи или результаты веб-поиска. Локальная доступность не означает, что облачные модели и веб-поиск работают без сети.</p></details>
          </details>
          <details id="settingsPrivacyGroup" class="settings-group rounded-xl border border-gray-700 p-3 space-y-3">
            <summary class="text-sm font-semibold cursor-pointer" data-i18n="settingsPrivacyGroup">Приватность и резервирование</summary>
            <div id="crossProviderFallbackDisclosure" class="space-y-1 rounded-lg border border-amber-700/40 bg-amber-950/10 p-3 text-xs text-gray-300">
              <strong class="block" data-i18n="crossProviderFallbackTitle">Спрашивать перед резервом у другого провайдера</strong>
              <details class="compact-explainer"><summary data-i18n="compactFallbackPrivacy">Личные данные не передаются резервному маршруту</summary><p class="leading-relaxed text-amber-200/90" data-i18n="crossProviderFallbackWarning">После ошибки выбранного маршрута система покажет отдельный вопрос с назначением, причиной, классами данных и оценкой стоимости. Вложения и личная память не передаются резервному провайдеру.</p></details>
              <p class="text-[11px] leading-relaxed text-gray-400" data-i18n="crossProviderFallbackStorageNotice">Согласие не сохраняется. Каждый переход требует отдельного подтверждения только для этого запроса.</p>
            </div>
          </details>
          <details id="settingsTransferGroup" class="settings-group rounded-xl border border-gray-700 p-3 space-y-3">
            <summary class="text-sm font-semibold cursor-pointer" data-i18n="settingsTransferGroup">Перенос настроек</summary>
            <div class="grid grid-cols-2 gap-2">
        <button type="button" data-action="export-settings-profile" data-i18n="exportSettingsProfile" class="bg-gray-700 hover:bg-gray-600 py-2 px-2 rounded text-xs text-gray-200">Скачать профиль настроек</button>
        <button type="button" data-action="import-settings-profile" data-i18n="importSettingsProfile" class="bg-gray-700 hover:bg-gray-600 py-2 px-2 rounded text-xs text-gray-200">Импорт профиля</button>
      </div>
      <input type="file" id="settingsProfileFile" class="hidden" accept="application/json,.json">
      <details class="compact-explainer"><summary data-i18n="compactSecretsExcluded">Ключи и токены не включаются</summary><p class="text-[10px] leading-relaxed text-gray-500" data-i18n="settingsProfilePrivacyNote">Профиль переносит настройки, но намеренно не содержит API-ключи и токены. Импорт не меняет уже сохранённые секреты.</p></details>
      <section id="alandiPortableWorkspace" class="rounded-xl border border-gray-700/70 bg-gray-900/40 p-3 space-y-2">
        <div class="space-y-1"><strong id="alandiPortableHeading" class="block text-xs font-semibold">Папка aLandi</strong><p id="alandiPortablePrivacy" class="text-[10px] leading-relaxed text-gray-400">Без API-ключей и токенов. Локальные вложения и доступные файлы Project Sources включаются в экспорт. API-ключи не копируются; архив не зашифрован.</p></div>
        <div class="grid grid-cols-2 gap-2">
          <button type="button" id="alandiDirectoryButton" class="rounded-lg border border-gray-600 bg-gray-800 px-2 py-2 text-xs text-gray-200">Создать папку</button>
          <button type="button" id="alandiZipExportButton" class="rounded-lg border border-gray-600 bg-gray-800 px-2 py-2 text-xs text-gray-200">Скачать ZIP</button>
          <button type="button" id="alandiZipImportButton" class="col-span-2 rounded-lg border border-gray-700 px-2 py-2 text-xs text-gray-300">Импортировать ZIP</button>
        </div>
        <input type="file" id="alandiPortableImportFile" class="hidden" accept=".zip,application/zip,.json,application/json">
        <button type="button" data-action="protect-local-storage" class="w-full rounded-lg border border-cyan-800/60 bg-cyan-950/20 px-2 py-2 text-xs text-cyan-100">Защитить локальные данные / Protect local data</button>
        <p id="alandiStorageStatus" class="text-[10px] leading-relaxed text-gray-500" role="status" aria-live="polite">Статус хранилища будет проверен по запросу. / Storage status is checked on request.</p>
        <p id="alandiPortableStatus" class="text-[10px] leading-relaxed text-gray-500" role="status" aria-live="polite"></p>
        <details id="alandiLocalLibrary" class="compact-explainer">
          <summary id="alandiLocalLibraryHeading">Локальная библиотека вложений</summary>
          <div class="space-y-2 pt-2">
            <div class="flex items-center justify-between gap-2"><p id="alandiLocalLibraryStatus" class="min-w-0 text-[10px] text-gray-500" role="status" aria-live="polite">Сохранённые вложения чатов на этом устройстве.</p><button type="button" id="alandiLocalLibraryRefresh"  class="shrink-0 rounded-lg border border-gray-700 px-2 py-1.5 text-[10px]">Обновить</button></div>
            <ul id="alandiLocalLibraryList" class="space-y-1" aria-label="Локальные вложения чатов"></ul>
          <section class="mt-3 border-t border-gray-800 pt-3 space-y-2" aria-labelledby="alandiProjectLibraryHeading">
            <div class="flex items-center justify-between gap-2">
              <strong id="alandiProjectLibraryHeading" class="text-[11px] font-semibold">Источники проектов · aServi</strong>
              <button type="button" id="alandiProjectLibraryRefresh" class="min-h-10 shrink-0 rounded-lg border border-gray-700 px-2 py-1.5 text-[10px]">Обновить</button>
            </div>
            <label for="alandiProjectLibraryProject" id="alandiProjectLibraryProjectLabel" class="block text-[10px] text-gray-500">Проект</label>
            <select id="alandiProjectLibraryProject" class="w-full rounded-lg border border-gray-700 bg-gray-900 px-2 py-2 text-[11px]" aria-label="Проект для удалённых источников">
              <option value="">Выбери проект</option>
            </select>
            <p id="alandiProjectLibraryStatus" class="text-[10px] leading-relaxed text-gray-500" role="status" aria-live="polite">Удалённые источники загружаются только по запросу.</p>
            <ul id="alandiProjectLibraryList" class="space-y-1" aria-label="Источники и артефакты проектов"></ul>
            <p id="alandiProjectLibraryNotice" class="text-[9px] leading-relaxed text-gray-600">Исходники остаются на aServi; доступные файлы включаются в ZIP при явном экспорте.</p>
          </section>
          </div>
        </details>
      </section>
          </details>

        </div>
      </details>
      <div id="providerManagementSwitch" class="provider-management-switch" data-active-mode="aservi" role="group" aria-label="Выбор серверного маршрута">
        <button type="button" data-action="switch-provider-management" data-provider-management="aservi" aria-pressed="true"><span class="provider-mode-icon" aria-hidden="true">◈</span><span class="provider-mode-label">aServi</span></button>
        <button type="button" data-action="switch-provider-management" data-provider-management="models" aria-pressed="false"><span class="provider-mode-icon" aria-hidden="true">✳</span><span class="provider-mode-label">Модели</span></button>
      </div>
      <details id="aserviSettingsGroup" class="settings-subpanel rounded-xl border border-gray-700">
        <summary class="px-3 py-3 text-sm font-semibold cursor-pointer select-none" data-i18n="aserviGroupTitle">aLandi aServi</summary>
        <div class="p-3"><section id="cloudSettingsCard" class="cloud-card rounded-2xl border p-4 space-y-3" aria-labelledby="cloudCardTitle">
        <div class="flex items-center justify-between gap-3"><div class="min-w-0 flex-1"><p class="text-lg uppercase tracking-[.18em] text-cyan-300 font-extrabold leading-none">aLandi aServi</p><h3 id="cloudCardTitle" data-i18n="cloudCardTitle" class="text-2xl font-bold mt-2">Мой сервер</h3></div><span class="cloud-status-indicator" id="cloudStatusDot" data-state="disconnected" aria-hidden="true"></span></div>
        <div class="grid grid-cols-1 gap-2">
          <input id="cloudBaseUrl" type="url" autocomplete="url" required aria-label="URL моего сервера" aria-describedby="cloudBaseUrlError" class="w-full p-3 rounded-xl border text-sm" placeholder="URL моего сервера · https://…/v1"><p id="cloudBaseUrlError" class="field-error hidden" role="alert"></p>
          <input id="cloudModel" type="text" autocomplete="off" required aria-label="Модель моего сервера" aria-describedby="cloudModelError" class="w-full p-3 rounded-xl border text-sm" placeholder="Модель gateway · точный ID"><p id="cloudModelError" class="field-error hidden" role="alert"></p>
          <div class="cloud-key-row flex gap-2"><input id="cloudApiKey" type="password" autocomplete="off" required aria-label="Ключ доступа к серверу" aria-describedby="cloudApiKeyError" class="min-w-0 flex-1 p-3 rounded-xl border text-sm" placeholder="Ключ доступа"><button type="button" data-action="paste-aservi-key" class="rounded-xl border px-3 text-xs" title="Вставить ключ">↓</button></div><p id="cloudApiKeyError" class="field-error hidden" role="alert"></p>
        </div>
        <button type="button" data-action="connect-alandi-aservi" data-i18n="cloudConnect" class="w-full rounded-xl border border-cyan-700 bg-cyan-950/50 px-3 py-2.5 text-sm font-semibold text-cyan-100">Проверить и подключить</button>
        <p id="cloudStatus" class="cloud-status-copy text-[10px]" data-state="disconnected" role="status" aria-live="polite">Не подключено</p>
      </section></div>
      </details>
      <section id="providerHubPanel" hidden class="settings-subpanel rounded-xl border border-gray-700 p-3 space-y-3" aria-labelledby="providerHubTitle">
        <div><h3 id="providerHubTitle" class="text-sm font-semibold">Провайдеры моделей</h3><p class="mt-1 text-[11px] leading-relaxed text-gray-400">Managed — ключи хранятся на aLandi Gateway. BYOK — собственный ключ действует только в текущей вкладке.</p></div>
        <div class="provider-choice-grid">
          <button type="button" data-action="select-provider-card" data-provider="managed_openrouter" data-provider-card class="provider-choice-card provider-managed" aria-pressed="false"><span class="provider-card-heading"><strong>OpenRouter</strong><span class="provider-kind">Managed</span></span><span data-provider-status="openrouter" class="provider-card-status">Проверяю Gateway…</span></button>
          <button type="button" data-action="select-provider-card" data-provider="managed_kilo" data-provider-card class="provider-choice-card provider-managed" aria-pressed="false"><span class="provider-card-heading"><strong>Kilo AI</strong><span class="provider-kind">Managed</span></span><span data-provider-status="kilo" class="provider-card-status">Проверяю Gateway…</span></button>
          <button type="button" data-action="select-provider-card" data-provider="managed_groq" data-provider-card class="provider-choice-card provider-managed" aria-pressed="false"><span class="provider-card-heading"><strong>Groq</strong><span class="provider-kind">Managed</span></span><span data-provider-status="groq" class="provider-card-status">Проверяю Gateway…</span></button>
          <button type="button" data-action="select-provider-card" data-provider="managed_gemini" data-provider-card class="provider-choice-card provider-managed" aria-pressed="false"><span class="provider-card-heading"><strong>Google Gemini</strong><span class="provider-kind">Managed</span></span><span data-provider-status="gemini" class="provider-card-status">Проверяю Gateway…</span></button>
          <button type="button" data-action="select-provider-card" data-provider="huggingface" data-provider-card class="provider-choice-card provider-byok" aria-pressed="false"><span class="provider-card-heading"><strong>Hugging Face</strong><span class="provider-kind">BYOK</span></span><span data-provider-status="huggingface" class="provider-card-status">Нужен собственный ключ</span></button>
          <button type="button" data-action="select-provider-card" data-provider="anthropic" data-provider-card class="provider-choice-card provider-byok" aria-pressed="false"><span class="provider-card-heading"><strong>Anthropic · Claude</strong><span class="provider-kind">BYOK</span></span><span data-provider-status="anthropic" class="provider-card-status">Нужен собственный ключ</span></button>
          <button type="button" data-action="select-provider-card" data-provider="custom" data-provider-card class="provider-choice-card provider-custom" aria-pressed="false"><span class="provider-card-heading"><strong>Свой провайдер</strong><span class="provider-kind">Custom</span></span><span data-provider-status="direct-custom" class="provider-card-status">OpenAI-compatible · URL + key</span></button>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-gray-700/70 pt-3">
          <p id="providerDisconnectHint" class="min-w-0 flex-1 text-[10px] text-gray-400">Подключение управляется для выбранного провайдера.</p>
          <div class="flex shrink-0 gap-2">
            <button type="button" id="connectSelectedProvider" data-action="connect-selected-provider" class="hidden rounded-lg border border-cyan-700/70 bg-cyan-950/35 px-4 py-2 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900/50">Подключить</button>
            <button type="button" id="disconnectSelectedProvider" data-action="disconnect-selected-provider" class="hidden rounded-lg border border-rose-900/70 px-3 py-2 text-[11px] font-semibold text-rose-300 hover:bg-rose-950/30">Отключить</button>
          </div>
        </div>
      
        <details id="legacyProviderSettings" class="settings-subpanel rounded-xl border border-gray-700">
        <summary class="px-3 py-3 text-sm font-semibold cursor-pointer select-none" data-i18n="thirdPartySettingsTitle">Настройки выбранного провайдера</summary>
        <div class="p-3 space-y-3"><label for="providerPreset" data-i18n="providerLabel" class="sr-only">Провайдер модели</label>
       <select id="providerPreset" data-i18n-aria-label="providerLabel" aria-label="Провайдер модели" class="w-full p-2 bg-gray-900 rounded-lg border border-gray-700 text-sm advanced-field"><option value="" selected disabled data-i18n="providerSelectPlaceholder">Выберите провайдера модели</option><optgroup id="managedProviderGroup" label="aLandi Gateway"><option value="managed_openrouter">OpenRouter · Managed</option><option value="managed_kilo">Kilo · Managed</option><option value="managed_groq">Groq · Managed</option><option value="managed_gemini">Google AI Studio · Managed</option></optgroup><optgroup id="providerExternalGroup" label="BYOK"><option value="huggingface">Hugging Face</option><option value="anthropic">Anthropic · Claude</option></optgroup><optgroup id="providerCustomGroup" label="Custom"><option value="custom" data-i18n="customProviderOption">Свой OpenAI-совместимый API</option></optgroup><optgroup id="legacyProviderCompatibility" label="Legacy compatibility" hidden><option value="kilo">Kilo legacy direct</option><option value="gemini">Google AI Studio legacy direct</option><option value="groq">Groq legacy direct</option><option value="xai">xAI legacy</option><option value="pollinations">Pollinations legacy</option><option value="cloudflare">Cloudflare legacy</option><option value="openrouter">OpenRouter legacy direct</option><option value="nvidia">NVIDIA legacy</option></optgroup></select>
       <input type="search" id="modelSearch" data-i18n-aria-label="modelSearchLabel" aria-label="Поиск модели" autocomplete="off" class="w-full p-2 bg-gray-900 rounded-lg border border-gray-700 text-sm outline-none advanced-field" data-i18n-placeholder="modelSearchLabel" placeholder="Поиск модели">
       <select id="modelPreset" data-i18n-aria-label="modelPresetLabel" aria-label="Каталог моделей" class="w-full p-2 bg-gray-900 rounded-lg border border-gray-700 text-sm advanced-field"></select>
<div class="flex items-start justify-between gap-2">
        <p id="modelCatalogStatus" class="min-w-0 text-[11px] leading-relaxed text-gray-400" role="status" aria-live="polite" data-i18n="modelCatalogDefaultStatus">Встроенный каталог моделей.</p>
        <button type="button" data-action="refresh-model-catalog" id="refreshModelCatalog" data-i18n="refreshAllCatalogs" title="Обновить каталоги всех настроенных провайдеров; полезно для межпровайдерного резерва" class="shrink-0 bg-gray-700 hover:bg-gray-600 border border-gray-600 px-2 py-1.5 rounded text-[11px] text-gray-200">Обновить все</button>
      </div>
      <p id="providerHint" class="hidden" aria-live="polite"></p>
      
      <a id="providerDocsLink" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" class="inline-block text-xs text-blue-300 underline underline-offset-2" data-i18n="providerDocsLinkLabel">Открыть страницу API-ключа</a> <a href="https://github.com/DorpNay/skills-github-pages/blob/main/PROVIDER_SETUP.md" target="_blank" rel="noopener noreferrer" class="inline-block text-xs text-cyan-300 underline underline-offset-2" data-i18n="providerSetupLinkLabel">Инструкция по подключению</a>
      <div id="cloudflareAccountGroup" class="hidden space-y-1.5">
        <label for="cloudflareAccountId" class="block text-xs text-gray-400" data-i18n="cloudflareAccountLabel">Cloudflare Account ID (32 hex-символа)</label>
        <input type="text" id="cloudflareAccountId" inputmode="text" autocomplete="off" spellcheck="false" class="w-full p-2 bg-gray-900 rounded-lg border border-gray-700 text-sm outline-none" data-i18n-placeholder="cloudflareAccountPlaceholder" placeholder="Ваш Account ID из Cloudflare Dashboard">
        <p class="text-[10px] leading-relaxed text-gray-500" data-i18n="cloudflareAccountHelp">Адрес соберётся автоматически. Нужен Workers AI Read token; Account ID не секрет.</p>
      </div>
             <input type="url" id="baseUrl" data-i18n-aria-label="baseUrlLabel" aria-label="Base URL" autocomplete="url" class="w-full p-2 bg-gray-900 rounded-lg border border-gray-700 text-sm outline-none advanced-field" data-i18n-placeholder="baseUrlLabel" placeholder="Base URL · https://…/v1">
       <label for="apiKey" id="apiKeyLabel" class="sr-only" data-i18n="apiKeyLabel">API Key</label>
       <p id="managedProviderNotice" class="hidden rounded-lg border border-cyan-900/60 bg-cyan-950/20 p-2 text-[11px] leading-relaxed text-cyan-100" role="status" aria-live="polite"></p><div id="apiKeyShell" class="api-key-row" data-state="empty"><span class="key-lamp" aria-hidden="true"></span><input type="password" id="apiKey" autocomplete="off" aria-describedby="apiKeyStatus" class="w-full p-2 bg-gray-900 rounded-lg border border-gray-700 text-sm outline-none advanced-field" data-i18n-placeholder="apiKeyPlaceholder" placeholder="Ключ API"><button type="button" data-action="paste-provider-key" class="shrink-0 rounded-md border border-gray-700 px-2 py-1 text-[11px] text-gray-300" data-i18n="pasteProviderKey" title="Вставить ключ">↓</button></div><p id="apiKeyStatus" class="field-error hidden" role="status" aria-live="polite"></p><p id="anthropicBrowserNotice" class="hidden rounded-lg border border-violet-800/50 bg-violet-950/15 p-2 text-[10px] leading-relaxed text-violet-100" role="note">BYOK: ключ хранится только в sessionStorage этой вкладки и отправляется напрямую в Anthropic. Это раскрывает ключ браузеру; не используй ключи с ZDR/HIPAA ограничениями — такие workspace могут блокировать browser-origin запросы.</p>
<div id="pollinationsAuthGroup" class="hidden rounded-lg border border-cyan-900/60 bg-cyan-950/20 p-3 space-y-2">
        <details class="compact-explainer"><summary data-i18n="compactPkceSession">PKCE; временный ключ — только в этой вкладке</summary><p class="text-[11px] leading-relaxed text-cyan-100/90" data-i18n="pollinationsAuthHelp">Используй App Key pk_ и OAuth PKCE. Временный sk_ хранится только в sessionStorage этой вкладки.</p></details>
        <button type="button" data-action="connect-pollinations" data-i18n="pollinationsConnect" class="w-full bg-cyan-900/50 hover:bg-cyan-800/70 border border-cyan-700/50 py-2 rounded-lg text-xs text-cyan-100">Подключить аккаунт Pollinations · PKCE</button>
        <button type="button" data-action="disconnect-pollinations" data-i18n="pollinationsDisconnect" class="w-full bg-gray-800 hover:bg-gray-700 border border-gray-700 py-1.5 rounded-lg text-[11px] text-gray-300">Завершить сессию Pollinations</button>
      </div>
      <div class="flex gap-2"><button type="button" data-action="test-connection" data-i18n="testProviderConnection" aria-busy="false" class="flex-1 bg-emerald-900/70 hover:bg-emerald-800 border border-emerald-700/50 py-2 rounded-lg text-xs text-emerald-100">Проверить соединение и модель</button><button type="button" data-action="clear-provider-key" data-i18n="clearProviderKey" class="bg-gray-700 hover:bg-gray-600 border border-gray-600 py-2 px-3 rounded-lg text-xs text-gray-300">Удалить ключ</button></div>
             <input type="text" id="modelName" data-i18n-aria-label="modelNameLabel" aria-label="Модель" autocomplete="off" class="w-full p-2 bg-gray-900 rounded-lg border border-gray-700 text-sm outline-none advanced-field" data-i18n-placeholder="modelNamePlaceholder" placeholder="ID модели"></div>
      </details>
      </section>
      
          <details id="settingsAppearanceGroup" class="settings-group rounded-xl border border-gray-700 p-3 space-y-3">
            <summary id="settingsAppearanceGroupTitle" class="text-sm font-semibold cursor-pointer" data-i18n="settingsAppearanceGroup">Внешний вид и доступность</summary>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 border-b border-gray-800 pb-3">
              <label class="text-[11px] text-gray-400"><span data-i18n="motionLabel">Анимации</span><select id="uiMotion" class="advanced-control mt-1 w-full bg-gray-900 rounded border border-gray-700"><option value="auto" data-i18n="motionAuto">Авто</option><option value="reduced" data-i18n="motionReduced">Уменьшить</option><option value="off" data-i18n="motionOff">Выкл.</option></select></label>
              
            </div>
            <section id="readingSettings" class="rounded-xl border border-gray-700 p-3 space-y-3" aria-labelledby="readingSettingsTitle">
        <div><h3 id="readingSettingsTitle" class="text-sm font-semibold" data-i18n="readingSettingsTitle">Читаемость текста</h3><p class="mt-1 text-xs leading-relaxed" data-i18n="readingSettingsHelp">Настрой размер, интервалы и контраст текста сообщений. Изменения сохраняются автоматически и действуют в обеих темах.</p></div>
        <label for="readingFontSize" class="block text-xs"><span data-i18n="readingFontSizeLabel">Размер текста сообщений</span><output id="readingFontSizeValue" class="float-right font-semibold tabular-nums">15 px</output><input id="readingFontSize" type="range" min="14" max="22" step="1" value="15" class="mt-2 w-full" aria-describedby="readingSettingsHelp"></label>
        <label for="readingLineHeight" class="block text-xs"><span data-i18n="readingLineHeightLabel">Межстрочный интервал</span><output id="readingLineHeightValue" class="float-right font-semibold tabular-nums">1.6</output><input id="readingLineHeight" type="range" min="1.4" max="2" step="0.1" value="1.6" class="mt-2 w-full" aria-describedby="readingSettingsHelp"></label>
        <label for="readingContrast" class="block text-xs"><span data-i18n="readingContrastLabel">Контраст цветовой схемы</span><select id="readingContrast" class="advanced-control mt-1 w-full rounded border border-gray-700 bg-gray-900"><option value="standard" data-i18n="readingContrastStandard">Стандартный</option><option value="high" data-i18n="readingContrastHigh">Повышенный</option></select></label>
        <p id="readingSettingsStatus" class="text-xs" role="status" aria-live="polite" data-i18n="readingSettingsSaved">Настройки читаемости сохраняются на этом устройстве.</p>
            </section>
          </details>
      <button type="button" id="recoveryBackupButton" data-action="download-recovery-backup" data-i18n="downloadRecoveryBackup" class="hidden w-full bg-amber-800 hover:bg-amber-700 py-2 rounded text-xs text-amber-50">Скачать резервную копию истории</button>
    </div>
  </div>

  <header class="app-header px-3 py-2 border-b flex items-center shrink-0 gap-2">
    <button type="button" id="appSidebarToggle" data-action="toggle-sidebar" aria-controls="sidebar" aria-expanded="false" data-i18n-aria-label="sidebarMenuOpenAria" aria-label="Открыть меню" class="header-icon text-xl px-2 py-1 shrink-0">☰</button>
    <div class="header-chat-title min-w-0 flex-1">
      <span id="activeProjectTitle" class="active-project-title" role="button" tabindex="0" aria-expanded="false" data-expandable-project-title aria-live="polite"></span>
      <h1 id="activeChatTitle" tabindex="0" class="font-semibold text-xs sm:text-sm truncate">Новый чат</h1>
      <button type="button" id="branchParentButton" data-action="return-to-branch-parent" class="hidden min-h-[44px] max-w-full truncate text-left text-[10px] text-blue-300 underline underline-offset-2 hover:text-blue-200">↩ К исходному чату</button>
    </div>
    <div id="aLandiClock" class="clock-shell shrink-0" role="group" aria-label="Местное время">
      <div class="clock-face" aria-hidden="true"><span class="clock-digital" id="clockDigital">00:00</span><span class="clock-hand clock-hour" id="clockHour"></span><span class="clock-hand clock-minute" id="clockMinute"></span><span class="clock-hand clock-second" id="clockSecond"></span><span class="clock-pin"></span></div>
      <span id="clockAccessible" class="sr-only" aria-live="off">Местное время</span>
    </div>
    <span id="brandIdentity" data-logo-variant="combined" class="shrink-0" role="img" aria-label="aLandi">
      <span id="brandLogoVisual" aria-hidden="true" title="aLandi">
        <img id="brandMarkSymbol" src="assets/brand/alandi-emblem.png" alt="" aria-hidden="true" decoding="async" fetchpriority="high"><span id="brandWordLabel" class="brand-word-label" aria-hidden="true">landi</span><svg id="brandMarkSymbolFallback" viewBox="0 0 120 120" aria-hidden="true"><use href="assets/brand/alandi-logos.svg#alandi-mark"></use></svg>
        <svg id="brandWordmarkSymbol" viewBox="0 0 420 120" aria-hidden="true"><use href="assets/brand/alandi-logos.svg#alandi-wordmark"></use></svg>
      </span>
    </span>
    <button type="button" id="brandLogoSwitch" data-action="toggle-logo-variant" aria-label="Переключить вариант логотипа" title="Переключить вариант логотипа" aria-pressed="false">⇄</button>
    <div class="header-preferences flex items-center gap-1.5 shrink-0"><div class="header-preference-stack"><label class="header-language"><select id="uiLanguage" class="header-language-select" aria-label="Язык"><option value="ru">RU</option><option value="en">EN</option></select></label><button type="button" data-action="toggle-theme-cycle" id="homeThemeToggle" aria-label="Сменить тему" title="Сменить тему" class="header-language-select">☼</button></div><button type="button" data-action="toggle-settings" aria-label="Настройки" class="header-icon">⚙️</button></div>
  </header>
  <div class="agent-work-dock" role="region" aria-label="Инструменты агентов"><details id="agentWorkMenu" class="toolbar-menu agent-work-menu shrink-0">
        <summary id="agentWorkSummary" class="toolbar-menu-summary" title="Состояние работы агентов">
          <span id="agentWorkDot" class="agent-work-menu-dot" data-state="idle" aria-hidden="true"></span>
          <span id="agentWorkGlyph" class="agent-work-menu-glyph" aria-hidden="true">◈</span><span id="agentWorkLabel">Агенты</span>
          <span id="agentWorkState" class="agent-work-menu-state">Нет активных</span>
          <span id="agentWorkChevron" aria-hidden="true">▾</span>
        </summary>
        <div id="agentWorkMenuPanel" class="toolbar-menu-panel toolbar-menu-panel-right agent-work-menu-panel">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0"><strong id="agentWorkTitle" class="text-sm">Работа агентов</strong><p id="agentWorkDescription" class="mt-1 text-[11px] text-gray-400" role="status" aria-live="polite">Нет активного AgentRun.</p></div>
            <span id="agentWorkRunId" class="shrink-0 font-mono text-[10px] text-gray-500"></span>
          </div>
          <div class="mt-2 flex flex-wrap items-center gap-2"><span id="agentWorkStateBadge" class="agent-work-state-chip" data-state="idle">Нет активных</span><p id="agentWorkElapsed" class="hidden text-[10px] text-gray-500"></p></div>
          <div id="agentWorkFacts" class="agent-work-facts hidden" role="group" aria-label="Параметры текущего запуска">
            <div class="agent-work-fact"><span id="agentWorkProfileLabel" class="agent-work-fact-label">Профиль</span><strong id="agentWorkProfile" class="agent-work-fact-value">—</strong></div>
            <div class="agent-work-fact"><span id="agentWorkStrategyLabel" class="agent-work-fact-label">Стратегия</span><strong id="agentWorkStrategy" class="agent-work-fact-value">—</strong></div>
            <div class="agent-work-fact col-span-2"><span id="agentWorkModelLabel" class="agent-work-fact-label">Модель</span><strong id="agentWorkModel" class="agent-work-fact-value">—</strong></div>
          </div>
          <div id="agentWorkHostMetrics" class="agent-work-host-metrics hidden" role="group" aria-label="Показатели Gateway">
            <div class="agent-work-host-metric"><span id="agentWorkActiveLabel" class="agent-work-host-metric-label">Активные worker-запуски</span><strong id="agentWorkActiveValue" class="agent-work-host-metric-value">—</strong></div>
            <div class="agent-work-host-metric"><span id="agentWorkQueueLabel" class="agent-work-host-metric-label">Запуски в очереди</span><strong id="agentWorkQueueValue" class="agent-work-host-metric-value">—</strong></div>
          </div>
          <div id="agentWorkProgress" class="hidden mt-3 space-y-1">
            <div class="flex justify-between gap-2 text-[10px]"><strong id="agentWorkProgressLabel">Задачи</strong><span id="agentWorkProgressText" class="text-right text-gray-400 tabular-nums"></span></div>
            <div id="agentWorkProgressBar" role="progressbar" aria-label="Ход выполнения задач" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0" aria-valuetext="Нет данных о задачах" class="h-1.5 overflow-hidden rounded-full bg-gray-800"><div id="agentWorkProgressFill" class="h-full w-0 rounded-full bg-cyan-400 transition-[width] duration-300"></div></div>
          </div>
          <div class="mt-3 space-y-1"><strong id="agentWorkTasksTitle" class="text-[10px] font-semibold">Этапы</strong><ol id="agentWorkTasks" class="space-y-1"></ol></div>
          <div class="mt-3 space-y-1"><strong id="agentWorkEventsTitle" class="text-[10px] font-semibold">События</strong><ol id="agentWorkEvents" class="max-h-36 space-y-1 overflow-y-auto"></ol></div>
          <p id="agentWorkPrivacy" class="mt-3 text-[10px] text-gray-500">Показываются только проверенные состояния и типы событий. Промпты и скрытые рассуждения не отображаются.</p>
          <div class="mt-3 grid grid-cols-2 gap-2">
            <button id="agentWorkRefresh" type="button" data-action="refresh-agent-runtime" class="hidden min-h-10 rounded-lg border border-gray-700 px-2 py-2 text-[11px]">↻ Проверить</button>
            <button id="agentWorkCancel" type="button" data-action="agent-run-cancel" class="hidden min-h-10 rounded-lg border border-amber-700/60 px-2 py-2 text-[11px] text-amber-200">Отменить</button>
            <button id="agentWorkConfigure" type="button" data-action="open-agent-settings" class="col-span-2 min-h-10 rounded-lg border border-gray-700 px-2 py-2 text-[11px]">Настроить агентов</button>
          </div>
        </div>
      </details></div>

  <div id="modeToolbar" class="bg-gray-950 px-3 py-2 border-b border-gray-800 shrink-0 space-y-1.5">
    <div class="mode-hint-row"><p id="modeHint" class="mode-hint text-[10px] text-gray-500 leading-tight" aria-live="polite" title="Режим обработки и ширина веб-поиска управляются независимо.">Быстро · Прямой · Авто</p><span id="pyStatus" class="hidden sm:inline-flex shrink-0 text-[9px] text-gray-500" title="Python загрузится только после запуска блока кода">Py: по запросу</span>

    </div>
    <div class="flex items-center gap-2 text-xs">
      
      <div class="flex flex-1 min-w-0 rounded-lg bg-gray-900 p-1 gap-1" role="group" aria-label="Режим обработки" data-i18n-aria-label="modeGroupAria">
        <button type="button" id="modeFast" data-i18n="modeFast" aria-pressed="true" class="flex-1 min-w-0 rounded-md px-2 py-1 bg-blue-600 font-semibold">⚡ Быстро</button>
        <button type="button" id="modeDeep" data-i18n="modeDeep" aria-pressed="false" class="flex-1 min-w-0 rounded-md px-2 py-1 text-gray-300">🔬 Тщательно</button>
      </div>
      <details id="functionsMenu" class="toolbar-menu shrink-0">
        <summary id="functionsMenuSummary" class="toolbar-menu-summary" data-i18n="functionsMenuLabel">Функции ▾</summary>
        <div class="toolbar-menu-panel toolbar-menu-panel-right">
          <button type="button" data-action="open-function-panel" data-function="research" class="toolbar-menu-option"><strong data-i18n="functionDeepResearch">🔬 Исследования</strong><small data-i18n="functionResearchHelp">Deep Research · тщательность и веб-поиск отдельно</small></button>
          <button type="button" data-action="open-function-panel" data-function="agents" class="toolbar-menu-option"><strong data-i18n="functionAgents">🧭 Агенты</strong><small data-i18n="functionAgentsHelp">AgentRun · ограниченное выполнение через Gateway</small></button>
          <button type="button" data-action="open-function-panel" data-function="skills" class="toolbar-menu-option"><strong data-i18n="functionSkills">🧩 Скиллы</strong><small data-i18n="functionSkillsHelp">Профиль задачи · инструкции только для этого чата</small></button>
          <button type="button" data-action="open-function-panel" data-function="connectors" class="toolbar-menu-option"><strong data-i18n="functionConnectors">🔌 Интеграции</strong><small data-i18n="functionConnectorsHelp">Подключения появятся после регистрации реальных интеграций</small></button>
        </div>
      </details>
      <details id="searchModeMenu" class="toolbar-menu shrink-0">
        <summary id="searchModeSummary" class="toolbar-menu-summary whitespace-nowrap text-[11px]">🌐 Веб: выкл. ▾</summary>
        <div class="toolbar-menu-panel">
          <button type="button" data-action="select-search-mode" data-search-mode="normal" class="toolbar-menu-option"><strong data-i18n="searchModeNormal">Обычный</strong><small data-i18n="searchModeNormalHelp">Стандартный охват результатов и источников.</small></button>
          <button type="button" data-action="select-search-mode" data-search-mode="more" class="toolbar-menu-option"><strong data-i18n="searchModeMore">Расширенный</strong><small data-i18n="searchModeMoreHelp">Больше результатов и источников на каждый поиск; не увеличивает число раундов.</small></button>
          <button type="button" data-action="select-search-mode" data-search-mode="offline" class="toolbar-menu-option"><strong data-i18n="searchModeOffline">Выкл.</strong><small data-i18n="searchModeOfflineHelp">Веб-инструменты выключены; облачному API всё ещё может требоваться интернет.</small></button>
        </div>
      </details>
    </div>
        <div class="mode-model-row flex items-center gap-2 text-xs">
      <div id="sharedModeDock" class="relative shrink-0 w-11 h-11"></div>
      <label id="quickModelPickerWrap" class="toolbar-model-picker flex-1 min-w-0"><span class="sr-only" data-i18n="quickModelLabel">Модель чата</span><select id="quickModelSelect" aria-label="Модель чата" data-i18n-aria-label="quickModelLabel"></select></label>
    </div>
    <div id="toolbarMenuScrim" class="hidden fixed inset-0 z-[80] bg-black/35 backdrop-blur-[2px]" aria-hidden="true"></div>
    <input type="checkbox" id="toggleSearch" class="hidden">
    <input type="checkbox" id="toggleMultiAgent" class="hidden">
    <span id="offlineToggle" class="sr-only" aria-live="polite"></span>
  </div>

  <main id="chatBox" tabindex="-1" class="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 text-sm" aria-live="off" data-i18n-aria-label="chatMessagesAria" aria-label="Сообщения чата">
    <section class="chat-welcome-shell" data-static-welcome aria-labelledby="chatWelcomeTitle">
      <div class="chat-welcome-grid">
        <div class="chat-welcome-primary">
          <section class="chat-welcome-hero">
            <svg class="chat-welcome-emblem" viewBox="0 0 120 120" aria-hidden="true"><use href="assets/brand/alandi-logos.svg#alandi-welcome-mark"></use></svg>
            <div class="chat-welcome-copy">
              <h2 id="chatWelcomeTitle">Привет! 👋</h2>
              <p>Готов к новым задачам, идеям и открытиям.</p>
            </div>
            <div id="chatWelcomeNetworkStatus" class="chat-welcome-network-card" data-state="checking" role="status" aria-live="polite" title="Состояние сети браузера; не проверяет Gateway или модель">
              <span class="chat-welcome-network-indicator" aria-hidden="true"></span>
              <div class="chat-welcome-network-copy"><strong id="chatWelcomeNetworkLabel">Проверка сети</strong><small id="chatWelcomeNetworkDetail">По данным браузера</small></div>
              <p id="chatWelcomeNetworkUpdated"></p><p id="chatWelcomeNetworkDisclaimer"></p>
            </div>
            <label class="chat-welcome-prompt" for="userInput">
              <span class="chat-welcome-prompt-icon" aria-hidden="true">✦</span>
              <span class="chat-welcome-prompt-copy">Задайте вопрос или начните работу…</span>
              <span class="chat-welcome-prompt-send" aria-hidden="true">➤</span>
            </label>
          </section>
          <div class="chat-welcome-actions" role="group" aria-label="Быстрые действия">
            <button type="button" class="chat-welcome-action" data-action="quick-start" aria-label="Быстрый старт" title="Быстрый старт"><span class="chat-welcome-action-icon" aria-hidden="true">⚡</span></button>
            <button type="button" class="chat-welcome-action" data-action="open-function-panel" data-function="agents" aria-label="Агенты и инструменты" title="Агенты и инструменты"><span class="chat-welcome-action-icon" aria-hidden="true">◈</span></button>
            <button type="button" class="chat-welcome-action" data-action="attach-text-file" aria-label="Меню вложений" title="Работа с файлами"><span class="chat-welcome-action-icon" aria-hidden="true">▤</span></button>
            <button type="button" class="chat-welcome-action" data-action="open-voice-menu" aria-label="Голос и аудио" title="Голос и аудио"><span class="chat-welcome-action-icon" aria-hidden="true">🎙</span></button>
          </div>
        </div>
      </div>
    </section>
    <section data-static-chat-skeleton role="status" aria-live="polite" aria-label="Восстановление чата">
      <span>Восстанавливаю чат…</span><span class="skeleton-line" style="width:62%"></span><span class="skeleton-line" style="width:38%"></span>
    </section>
  </main>
  <div id="chatAnnouncement" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></div>
  <section id="agentRunChatStatus" class="hidden shrink-0 border-t border-cyan-900/50 bg-gray-900/95 px-3 py-2" role="region" aria-labelledby="agentRunChatStatusToggle">
    <div class="flex items-center gap-2">
      <button id="agentRunChatStatusToggle" type="button" class="min-w-0 min-h-11 flex-1 flex items-center gap-2 text-left text-xs" aria-expanded="false" aria-controls="agentRunChatStatusDetails">
        <span aria-hidden="true" class="text-cyan-300">◈</span>
        <span class="font-semibold shrink-0">AgentRun</span>
        <span id="agentRunChatStatusText" class="min-w-0 truncate text-gray-300" role="status" aria-live="polite">Проверка состояния…</span>
        <span id="agentRunChatStatusChevron" aria-hidden="true" class="text-gray-500">⌄</span>
      </button>
      <button id="agentRunChatRefresh" type="button" class="hidden min-h-11 min-w-11 rounded-lg border border-gray-700 px-2 py-2 text-[11px] text-gray-300" data-i18n-aria-label="agentRunChatRefreshAria" data-i18n-title="agentRunChatRefreshTitle" aria-label="Проверить статус AgentRun" title="Проверить статус">↻</button>
      <button id="agentRunChatCancel" type="button" class="hidden min-h-11 min-w-11 rounded-lg border border-amber-700/60 px-3 py-2 text-[11px] text-amber-200" data-i18n-aria-label="agentRunChatCancelAria" aria-label="Отменить AgentRun">Отменить</button>
      <button id="agentRunChatDismiss" type="button" class="hidden min-h-11 min-w-11 rounded-lg border border-gray-700 px-2 py-2 text-[11px] text-gray-400" data-i18n-aria-label="agentRunChatDismissAria" aria-label="Скрыть статус AgentRun">×</button>
    </div>
    <div id="agentRunChatStatusDetails" class="hidden pt-2 space-y-2">
      <p id="agentRunChatElapsed" class="hidden text-[10px] text-gray-500"></p>
      <div id="agentRunChatProgress" class="hidden space-y-1" aria-live="polite">
        <div class="flex items-start justify-between gap-3 text-[10px]">
          <strong class="font-semibold" data-i18n="agentRunChatProgressTitle">Ход выполнения задач</strong>
          <span id="agentRunChatProgressText" class="text-right text-gray-400 tabular-nums"></span>
        </div>
        <div id="agentRunChatProgressBar" role="progressbar" aria-label="Ход выполнения задач" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0" aria-valuetext="Данные о задачах отсутствуют" class="h-1.5 overflow-hidden rounded-full bg-gray-800">
          <div id="agentRunChatProgressFill" class="h-full w-0 rounded-full bg-cyan-400 transition-[width] duration-300"></div>
        </div>
      </div>
      <div class="space-y-1"><strong class="text-[10px] font-semibold" data-i18n="agentRuntimeTaskTimelineTitle">Этапы задач</strong><ol id="agentRunChatTasks" class="space-y-1 text-[11px]" data-i18n-aria-label="agentRunChatTasksAria" aria-label="Состояние задач AgentRun"></ol></div>
      <div class="space-y-1"><strong class="text-[10px] font-semibold" data-i18n="agentRuntimeTimelineTitle">Хронология событий</strong><ol id="agentRunChatEvents" class="max-h-24 overflow-y-auto space-y-1 text-[10px] text-gray-400" data-i18n-aria-label="agentRunChatEventsAria" aria-label="Последние события AgentRun"></ol></div>
    </div>
  </section>
  <div id="searchStatus" data-tone="info" class="hidden px-4 py-2 bg-gray-800/80 border-t border-gray-700 text-xs text-blue-300 flex items-center gap-2 shrink-0" role="status" aria-live="polite">
    <span class="animate-spin" aria-hidden="true">⏳</span><span id="statusText">Выполняется запрос...</span><span class="status-thinking-dots" aria-hidden="true"><span></span><span></span><span></span></span><span id="thinkingTime" class="ml-auto text-[10px]">Прошло 00:00</span>
  </div>
  <footer id="composerFooter" class="px-3 py-2 bg-gray-800/95 border-t border-gray-700 shrink-0 safe-bottom">
    <div id="requestContextPins" class="hidden flex flex-wrap gap-1.5 pb-1" role="group" aria-label="Прикреплённый контекст"></div>
    <div id="draftAttachments" class="hidden flex flex-wrap gap-1.5 pb-2" role="group" aria-label="Вложения черновика"></div>
    <div class="flex gap-2 items-end" id="inputArea">
      <button id="contextPickerButton" type="button" data-action="toggle-composer-plus" aria-label="Дополнительные действия" aria-expanded="false" title="Дополнительные действия" class="composer-tool composer-plus-trigger rounded-xl border border-gray-700 px-3 py-2.5 relative">＋<span id="requestContextCount" class="hidden absolute -top-1 -right-1 min-w-4 h-4 rounded-full bg-cyan-400 text-slate-950 text-[9px] font-bold items-center justify-center px-1" aria-hidden="true">0</span></button>
      <button id="executionModeToggle" type="button" data-mode="direct" aria-label="Режим выполнения Direct. Переключить на AgentRun" title="Расширенное делегирование следующего сообщения через Gateway" class="hidden composer-tool rounded-xl border border-gray-700 px-2 py-2.5 w-[38px] min-w-[38px] text-[11px] font-semibold">D</button>
      <button type="button" data-action="attach-text-file" id="attachTextButton" aria-label="Прикрепить файл, фото или видео" data-i18n-aria-label="attachUnifiedAria" title="Прикрепить файл, фото или видео" aria-expanded="false" class="composer-tool composer-attach-button rounded-xl border border-gray-700 px-2.5 py-2">📎</button>
      <input type="file" id="mediaAttachmentInput" class="hidden" accept="image/*,video/*" multiple>
      <input type="file" id="textAttachmentInput" class="hidden" multiple>
      <button id="voiceUnavailableButton" type="button" aria-label="Открыть режимы голоса" aria-expanded="false" title="Нажми, чтобы открыть режимы голоса" class="composer-tool rounded-xl border border-gray-700 px-3 py-2.5">🎙</button>
      <textarea id="userInput" rows="1" maxlength="30000" placeholder="Напиши сообщение..." aria-label="Сообщение" data-i18n-placeholder="composerPlaceholder" class="flex-1 min-w-0 bg-gray-900 border border-gray-700 px-3 py-2.5 rounded-xl text-base outline-none resize-none max-h-32"></textarea>
      <button id="sendBtn" type="button" data-action="send" class="bg-blue-600 hover:bg-blue-500 px-3 py-2.5 rounded-xl font-bold text-sm shrink-0" aria-label="Отправить сообщение">➤</button>
      <button id="stopBtn" type="button" data-action="stop" class="hidden composer-stop px-3 py-2.5 rounded-xl font-bold text-sm shrink-0" aria-label="Остановить генерацию">⏹</button>
    </div>
    <div id="composerPlusMenu" class="composer-popover hidden composer-plus-menu" role="group" aria-label="Дополнительные действия">
      <button type="button" data-action="toggle-composer-pin" class="composer-popover-option"><span aria-hidden="true">⌖</span><span><strong data-i18n="composerPin">Закрепить поле ввода</strong><small data-i18n="composerPinHelp">Переместить поле ввода в верхнюю часть экрана.</small></span></button>
      <button type="button" data-action="toggle-request-context" class="composer-popover-option"><span aria-hidden="true">◎</span><span><strong data-i18n="composerAddContext">Добавить контекст</strong><small data-i18n="composerAddContextHelp">Выбрать проекты для следующего сообщения и управлять добавленным контекстом.</small></span></button>
      <details id="twoModelControls" class="composer-plus-details"><summary><span aria-hidden="true">⇄</span><strong data-i18n="composerTwoModels">Диалог двух моделей</strong></summary>
        <div id="twoModelToolbar" class="items-center gap-1.5 flex-wrap" role="group" aria-label="Управляемый диалог моделей"><button id="twoModelToggle" type="button" data-action="toggle-two-model" aria-pressed="false">⇄ Диалог моделей</button><label id="twoModelSelectLabel" class="hidden items-center gap-2 text-[11px] text-gray-400"><span id="twoModelSelectCaption">Модель B</span><select id="twoModelSelect" aria-label="Модель B"></select></label><label class="two-model-auto-label"><input id="twoModelAutoMode" type="checkbox"><span data-i18n="composerTwoModelAuto">Автоматически передать ход модели B</span></label><span id="twoModelHint" class="text-[10px] text-gray-500">A отвечает первой; ты управляешь передачей хода B.</span></div>
      </details>
      
      
      

      <details id="knowledgePacksDetails" class="composer-plus-details"><summary><span aria-hidden="true">▤</span><strong data-i18n="knowledgePacksTitle">Локальные базы знаний</strong></summary><div class="space-y-2 pb-2"><button type="button" data-action="load-knowledge-packs" class="composer-context-add" data-i18n="knowledgePacksLoad">Проверить каталог</button><p id="knowledgePacksStatus" class="text-[10px] leading-relaxed text-gray-400" role="status" aria-live="polite" data-i18n="knowledgePacksInitial">Каталог локальных баз проверяется только по запросу.</p><div id="knowledgePacksList" class="max-h-44 space-y-1.5 overflow-y-auto"></div></div></details>
    </div>
    <div id="attachmentMenu" class="composer-popover hidden" role="group" aria-label="Добавить вложение">
      <button type="button" data-action="choose-media" class="composer-popover-option"><span aria-hidden="true">▧</span><span><strong data-i18n="attachMediaTitle">Фото или видео</strong><small data-i18n="attachMediaHelp">Изображения и выбор кадров из ролика</small></span></button>
      <button type="button" data-action="choose-any-file" class="composer-popover-option"><span aria-hidden="true">▤</span><span><strong data-i18n="attachAnyFileTitle">Файл любого формата</strong><small data-i18n="attachAnyFileHelp">Системный выбор нескольких файлов; доступность разбора зависит от формата.</small></span></button>
    </div>
    <div id="requestContextMenu" class="composer-popover context-popover hidden" role="dialog" aria-label="Контекст следующего запроса" aria-describedby="requestContextHelp">
      <div class="flex items-center justify-between gap-2 px-1 pb-1"><div class="min-w-0"><h3 class="text-xs font-semibold" data-i18n="requestContextTitle">Контекст запроса</h3><p id="requestContextHelp" class="sr-only">Выбранные проекты прикрепляются только к следующему сообщению.</p></div></div>
      <div id="requestContextSelectedList" class="flex flex-wrap gap-1.5" aria-live="polite"></div>
      <button type="button" id="requestContextAddButton" data-action="show-request-projects" class="composer-context-add">＋ <span data-i18n="composerAddContext">Добавить контекст</span></button>
      <div id="requestProjectChecks" class="hidden max-h-48 overflow-y-auto space-y-1"></div>
      <details id="lastContextSummary" class="mt-2 border-t border-gray-700 pt-2"><summary id="lastContextSummaryTitle" data-i18n="lastContextSummaryTitle" class="cursor-pointer text-[10px] font-semibold text-gray-400">Состав последнего запроса</summary><p id="contextUsageMeter" class="text-[10px] text-gray-400" role="status" aria-live="polite">Контекст запроса к модели ещё не записан.</p><ul id="contextSourceList" class="max-h-28 overflow-y-auto space-y-1 text-[10px] text-gray-400"></ul></details>
      <p class="mt-2 border-t border-gray-700 pt-2 text-[10px] text-gray-500" data-i18n="requestContextLimitHint">Не более пяти дополнительных проектов.</p>
    </div>
    <div id="voiceMenu" class="voice-menu hidden" role="group" aria-label="Режимы голоса" data-i18n-aria-label="voiceMenuAria">
      <button type="button" data-action="browser-dictation" class="voice-menu-option"><span class="voice-direction" data-voice-icon="microphone" aria-hidden="true">🎙</span><span><strong data-i18n="browserDictationTitle">ДИКТОВКА</strong><small data-i18n="browserDictationHelp">Распознавание браузера · доступность и обработка зависят от браузера</small></span></button>
      <button type="button" data-action="voice-chat-preview" class="voice-menu-option"><span class="voice-direction" data-voice-icon="waveform" aria-hidden="true">〰</span><span><strong data-i18n="voiceChatTitle">ГОЛОСОВОЙ ДИАЛОГ</strong><small data-i18n="voiceChatHelp">Через свой aLandi Gateway · по очереди</small></span></button>
      <button type="button" data-action="voice-message-preview" class="voice-menu-option"><span class="voice-direction" data-voice-icon="play" aria-hidden="true">▶</span><span><strong data-i18n="voiceMessageTitle">ГОЛОСОВОЕ СООБЩЕНИЕ</strong><small data-i18n="voiceMessageHelp">Записать → расшифровать на своём Gateway → отредактировать</small></span></button>
    </div>
    <div id="voiceRecordingPanel" class="hidden mx-auto mb-2 w-full max-w-3xl rounded-xl border border-red-500/40 bg-gray-900 px-3 py-2 shadow-lg" role="group" aria-label="Запись голосового сообщения" data-i18n-aria-label="voiceRecordingPanelAria">
      <div class="flex items-center justify-between gap-3"><p id="voiceRecordingStatus" class="text-xs text-gray-200" role="status" aria-live="polite">● Запись…</p><div id="voiceRecordingActions" class="flex gap-2"><button type="button" data-action="cancel-voice-recording" data-i18n="voiceRecordingCancel" class="rounded-lg border border-gray-700 px-3 py-2 text-xs">Отмена</button><button type="button" data-action="stop-voice-recording" data-i18n="voiceRecordingStop" class="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white">Остановить и расшифровать</button></div><button id="stopBrowserDictationButton" type="button" data-action="stop-browser-dictation" data-i18n="browserDictationStop" class="hidden rounded-lg border border-cyan-700/60 px-3 py-2 text-xs text-cyan-100">Остановить диктовку</button><button id="stopVoiceConversationBtn" type="button" data-action="stop-voice-conversation" data-i18n="voiceConversationStop" class="hidden rounded-lg border border-red-500/60 px-3 py-2 text-xs text-red-200">Завершить диалог</button></div>
    </div>
  </footer>
  <div id="ttsMiniPlayer" class="hidden fixed bottom-24 right-3 z-[75] w-[min(22rem,calc(100vw-1.5rem))] rounded-xl border border-cyan-700/60 bg-gray-950 p-3 shadow-2xl" role="region" aria-label="Миниплеер озвучивания">
    <div class="mb-2 flex items-center justify-between gap-3"><p id="ttsMiniPlayerStatus" class="text-xs text-gray-300">Локальное озвучивание</p><button type="button" data-action="stop-speech" class="rounded-md border border-gray-700 px-2 py-1 text-xs">Стоп</button></div><label id="ttsVoiceChoiceWrap" class="hidden mb-2 block text-xs text-gray-300">Голос ответа<select id="ttsVoiceSelect" class="mt-1 w-full rounded-lg border border-gray-700 bg-gray-900 px-2 py-2 text-sm" aria-label="Голос локального озвучивания"></select></label>
    <audio id="ttsAudioPlayer" class="w-full" controls preload="none"></audio>
  </div>
  <div id="toast" class="toast hidden" role="status" aria-live="polite" aria-atomic="true"></div>
  <button id="jumpToLatest" type="button" data-action="jump-to-latest" class="jump-to-latest hidden" aria-label="Перейти к последнему сообщению" title="В конец чата">↓</button>
  <div id="composerPopoverScrim" class="hidden fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px]" aria-hidden="true"></div>
  <div id="messageViewerModal" class="hidden fixed inset-0 z-[86] bg-black/80 p-3 sm:p-6 flex items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="messageViewerTitle">
    <section class="message-viewer-surface w-full max-w-4xl max-h-[92dvh] rounded-2xl p-3 sm:p-5 flex flex-col">
      <header class="flex items-center gap-3 border-b border-gray-700 pb-3 mb-3 shrink-0">
        <button type="button" data-action="close-message-viewer" class="rounded-xl border px-3 py-2 text-xl" aria-label="Вернуться в чат" title="Вернуться в чат">←</button>
        <div class="min-w-0"><h2 id="messageViewerTitle" class="font-semibold text-base">Сообщение</h2><p id="messageViewerRole" class="text-xs text-gray-400"></p></div>
        <div id="messageViewerActions" class="message-viewer-actions flex items-center gap-1 ml-auto">
          <button type="button" data-action="copy-viewer-message" data-message-text="" aria-label="Скопировать сообщение" title="Скопировать сообщение">⧉</button>
          <button type="button" data-action="speak-viewer-message" data-message-text="" aria-label="Озвучить сообщение" title="Озвучить сообщение">🔊</button>
        </div>
      </header>
      <div id="messageViewerContent" class="message-viewer-content" tabindex="0" role="region" aria-label="Полный текст сообщения"></div>
    </section>
  </div>
  <div id="chatActionModal" class="hidden fixed inset-0 z-[85] bg-black/65 p-4 flex items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="chatActionTitle" aria-describedby="chatActionHelp">
    <section class="chat-action-dialog w-full max-w-sm rounded-2xl p-4 sm:p-5 space-y-4">
      <header class="flex items-center justify-between gap-3"><h2 id="chatActionTitle" class="font-semibold text-base">Действие с чатом</h2><button type="button" data-action="chat-action-cancel" class="rounded-lg px-2.5 py-2" aria-label="Закрыть">✕</button></header>
      <form id="chatActionForm" class="space-y-3">
        <label id="chatActionFieldLabel" for="chatActionName" class="block text-sm">Название</label>
        <input id="chatActionName" class="w-full rounded-xl border px-3 py-3 bg-transparent" maxlength="120" autocomplete="off">
        <textarea id="chatActionMessage" class="hidden w-full min-h-40 max-h-[55dvh] resize-y rounded-xl border px-3 py-3 bg-transparent text-sm leading-relaxed" maxlength="30000" rows="7" aria-labelledby="chatActionFieldLabel" aria-describedby="chatActionHelp"></textarea>
        <select id="chatActionProject" aria-labelledby="chatActionFieldLabel" aria-describedby="chatActionHelp" class="hidden w-full rounded-xl border px-3 py-3 bg-transparent"></select>
        <p id="chatActionHelp" class="text-xs text-gray-500">Изменение применяется только к выбранному чату.</p>
        <footer class="flex justify-end gap-2 pt-1"><button type="button" data-action="chat-action-cancel" class="rounded-xl border px-3 py-2.5 text-sm">Отмена</button><button type="submit" data-action="chat-action-save" class="rounded-xl bg-blue-600 text-white px-4 py-2.5 text-sm font-medium">Сохранить</button></footer>
      </form>
    </section>
  </div>

  
  <div id="functionPanelModal" class="hidden fixed inset-0 z-[66] bg-black/80 p-3 sm:p-6 flex items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="functionPanelTitle">
    <section class="function-panel-surface w-full max-w-3xl max-h-[90dvh] overflow-y-auto p-3 sm:p-5 space-y-4">
      <header class="flex items-start justify-between gap-3">
        <button id="functionPanelBack" type="button" data-action="function-panel-back" class="function-panel-action function-panel-action-secondary shrink-0" aria-label="Назад к функциям">← <span data-i18n="functionPanelBack">Функции</span></button>
        <div class="min-w-0 flex-1"><h2 id="functionPanelTitle" class="font-bold text-base">Функции</h2><p id="functionPanelDescription" class="function-panel-muted mt-1 text-xs leading-relaxed"></p><details id="functionPanelMore" class="compact-explainer mt-1"><summary id="functionPanelMoreSummary">Подробнее</summary><p id="functionPanelMoreText" class="mt-2 function-panel-muted text-[10px] leading-relaxed"></p></details></div>
        <button type="button" data-action="close-function-panel" class="function-panel-action function-panel-action-secondary function-panel-close shrink-0" data-i18n-aria-label="functionPanelClose" aria-label="Закрыть">✕</button>
      </header>
      <section id="researchFunctionSettings" class="hidden space-y-3">
        <div id="researchMethodActiveCard" class="function-panel-card space-y-2 p-3" role="group" aria-labelledby="researchMethodActiveTitle">
          <div class="flex items-center justify-between gap-2">
            <strong id="researchMethodActiveTitle" class="text-xs" data-i18n="researchMethodActiveTitle">Доступный метод</strong>
            <span class="function-panel-value px-2 py-1 text-[10px] font-semibold" data-i18n="researchMethodAvailable">Доступно</span>
          </div>
          <h3 class="text-sm font-semibold" data-i18n="researchMethodEvidenceTitle">Многоэтапный отчёт с доказательствами</h3>
          <details class="compact-explainer"><summary data-i18n="compactSequentialStages">Этапы выполняются последовательно</summary><p class="function-panel-muted text-[11px] leading-relaxed" data-i18n="researchMethodEvidenceHelp">Планировщик → исследователь → критик → синтезатор выполняются последовательно на выбранной модели. Журнал собирает реальные источники и метаданные запуска. Это не независимая команда агентов.</p></details>
          <ol class="research-pipeline" data-i18n-aria-label="researchPipelineAria" aria-label="Последовательность этапов исследования"><li><span>01</span><strong data-i18n="researchStagePlan">План</strong></li><li><span>02</span><strong data-i18n="researchStageGather">Источники</strong></li><li><span>03</span><strong data-i18n="researchStageCritique">Проверка</strong></li><li><span>04</span><strong data-i18n="researchStageSynthesis">Синтез</strong></li></ol>
          <p id="researchMethodStatus" class="function-panel-muted border-t border-gray-700 pt-2 text-[10px] leading-relaxed" role="status" aria-live="polite"></p>
        </div>
        <div class="function-panel-card p-3">
          <label for="deepResearchMethodSelect" class="block text-xs font-semibold" data-i18n="researchWorkflowStatusLabel">Метод исследования в этом чате</label>
          <select id="deepResearchMethodSelect" class="advanced-control function-panel-field mt-2 w-full rounded-lg border" aria-describedby="researchWorkflowHelp">
            <option value="none" data-i18n="researchMethodDisabled">Не применять Deep Research</option>
            <option value="multi_step_evidence_report" data-i18n="researchMethodEvidenceTitle">Многоэтапный отчёт с доказательствами</option>
          </select>
          <details class="compact-explainer"><summary data-i18n="compactResearchScope">Workflow только для подходящих сложных запросов</summary><p id="researchWorkflowHelp" class="function-panel-muted mt-2 text-[11px] leading-relaxed" data-i18n="researchWorkflowStatusHelp">Выбор действует только в этом чате и применяется к подходящим сложным запросам. Режим обработки и веб-доступ остаются отдельными настройками чата; независимые агенты не создаются.</p></details>
        </div>
        <details id="researchMethodRoadmapDetails" class="function-panel-card">
          <summary class="flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3 py-2 text-xs font-semibold">
            <span data-i18n="researchMethodRoadmapTitle">Другие исследовательские методы · в плане</span>
            <span class="function-panel-value px-2 py-1 text-[10px]" data-i18n="researchMethodPlanned">В плане</span>
          </summary>
          <div class="space-y-2 border-t border-gray-700 p-3">
            <p class="function-panel-muted text-[10px] leading-relaxed" data-i18n="researchMethodRoadmapHelp">Это направления дальнейшей реализации, а не доступные режимы или кнопки запуска.</p>
            <ul class="research-roadmap-list research-method-catalog space-y-2 text-[11px]" aria-label="Каталог будущих исследовательских методов">
              <li data-method-status="planned"><div class="flex items-center justify-between gap-2"><strong data-i18n="researchMethodTargeted">Точечный поиск</strong><span class="function-panel-value" data-i18n="researchMethodPlanned">В плане</span></div><p data-i18n="researchMethodTargetedContract"></p></li>
              <li data-method-status="planned"><div class="flex items-center justify-between gap-2"><strong data-i18n="researchMethodCompare">Сравнительное исследование</strong><span class="function-panel-value" data-i18n="researchMethodPlanned">В плане</span></div><p data-i18n="researchMethodCompareContract"></p></li>
              <li data-method-status="planned"><div class="flex items-center justify-between gap-2"><strong data-i18n="researchMethodLiterature">Обзор литературы</strong><span class="function-panel-value" data-i18n="researchMethodPlanned">В плане</span></div><p data-i18n="researchMethodLiteratureContract"></p></li>
              <li data-method-status="planned"><div class="flex items-center justify-between gap-2"><strong data-i18n="researchMethodFactCheck">Проверка утверждений и фактов</strong><span class="function-panel-value" data-i18n="researchMethodPlanned">В плане</span></div><p data-i18n="researchMethodFactCheckContract"></p></li>
              <li data-method-status="planned"><div class="flex items-center justify-between gap-2"><strong data-i18n="researchMethodSourceAudit">Аудит качества и свежести источников</strong><span class="function-panel-value" data-i18n="researchMethodPlanned">В плане</span></div><p data-i18n="researchMethodSourceAuditContract"></p></li>
              <li data-method-status="planned"><div class="flex items-center justify-between gap-2"><strong data-i18n="researchMethodEvidenceExtract">Извлечение доказательств</strong><span class="function-panel-value" data-i18n="researchMethodPlanned">В плане</span></div><p data-i18n="researchMethodEvidenceExtractContract"></p></li>
              <li data-method-status="planned"><div class="flex items-center justify-between gap-2"><strong data-i18n="researchMethodNotebook">Исследование Notebook и источников</strong><span class="function-panel-value" data-i18n="researchMethodPlanned">В плане</span></div><p data-i18n="researchMethodNotebookContract"></p></li>
              <li data-method-status="planned"><div class="flex items-center justify-between gap-2"><strong data-i18n="researchMethodTechnical">Техническое расследование</strong><span class="function-panel-value" data-i18n="researchMethodPlanned">В плане</span></div><p data-i18n="researchMethodTechnicalContract"></p></li>
              <li data-method-status="planned"><div class="flex items-center justify-between gap-2"><strong data-i18n="researchMethodCodebase">Исследование кодовой базы</strong><span class="function-panel-value" data-i18n="researchMethodPlanned">В плане</span></div><p data-i18n="researchMethodCodebaseContract"></p></li>
              <li data-method-status="planned"><div class="flex items-center justify-between gap-2"><strong data-i18n="researchMethodData">Анализ данных</strong><span class="function-panel-value" data-i18n="researchMethodPlanned">В плане</span></div><p data-i18n="researchMethodDataContract"></p></li>
              <li data-method-status="planned"><div class="flex items-center justify-between gap-2"><strong data-i18n="researchMethodMonitoring">Мониторинг и продолжение</strong><span class="function-panel-value" data-i18n="researchMethodPlanned">В плане</span></div><p data-i18n="researchMethodMonitoringContract"></p></li>
            </ul>
            <p class="function-panel-muted text-[10px] leading-relaxed" data-i18n="researchMethodContractBoundary"></p>
          </div>
        </details>
      </section>
      <section id="agentFunctionSettings" class="hidden space-y-3">
        <div class="space-y-1">
          <h3 id="agentRuntimeGroupTitle" class="text-xs font-bold" data-i18n="agentRuntimeGroupTitle">Доступность AgentRun</h3>
          <p class="function-panel-muted text-[11px]" data-i18n="agentRuntimeGroupHelp">Состояние, разрешённые возможности и доступные действия runtime.</p>
        </div>
        <div id="agentRuntimePanel" class="function-panel-card space-y-3 p-3" aria-labelledby="agentRuntimeTitle">
  <div class="flex items-center justify-between gap-2">
    <strong id="agentRuntimeTitle" class="text-sm">Реальное выполнение задач · AgentRun</strong>
    <button type="button" id="agentRuntimeRefresh" data-action="refresh-agent-runtime" class="function-panel-action function-panel-action-secondary text-xs">↻ Проверить</button>
  </div>
  <p id="agentRuntimeCapabilities" class="function-panel-muted text-[11px] leading-relaxed" aria-live="polite">Один worker на Gateway · concurrency 1 · без инструментов, веб-доступа, shell и доступа к файлам.</p>
  <p id="agentRuntimeStatus" class="function-panel-notice function-panel-muted p-2 text-xs" role="status" aria-live="polite">Состояние AgentRun проверяется при открытии этой панели.</p>
  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
    <label for="agentRuntimeProfile" class="function-panel-muted block text-[11px]">Профиль worker
      <select id="agentRuntimeProfile" class="function-panel-field mt-1 w-full rounded-lg border p-2.5" disabled><option value="">Недоступно</option></select>
    </label>
    <label for="agentRuntimeModel" class="function-panel-muted block text-[11px]">Разрешённая модель
      <select id="agentRuntimeModel" class="function-panel-field mt-1 w-full rounded-lg border p-2.5" disabled><option value="">Недоступно</option></select>
    </label>
  </div>
  <label for="agentRuntimeStrategy" id="agentRuntimeStrategyLabel" class="function-panel-muted block text-[11px]">Стратегия выполнения
    <select id="agentRuntimeStrategy" aria-describedby="agentRuntimeStrategyHelp" class="function-panel-field mt-1 w-full rounded-lg border p-2.5" disabled><option value="single">Один специалист</option></select>
  </label>
  <p id="agentRuntimeStrategyHelp" class="function-panel-muted text-[10px] leading-relaxed">Один специалист · один вызов модели.</p>
  <label for="agentRuntimePrompt" id="agentRuntimePromptLabel" class="function-panel-muted block text-[11px]">Отдельный текст задания — передаётся worker напрямую
    <textarea id="agentRuntimePrompt" rows="3" maxlength="12000" class="function-panel-field mt-1 w-full resize-y rounded-lg border p-3 text-sm" placeholder="Задание для одного worker" disabled></textarea>
  </label>
  <details class="compact-explainer"><summary data-i18n="compactAgentDataScope">Инструкции и память не читаются автоматически</summary><p id="agentRuntimeScopeNotice" class="function-panel-muted text-[10px] leading-relaxed">История чата, инструкции и память проекта, а также файлы автоматически не передаются. Проект/чат используется только как ссылка-метаданные запуска, не как разрешение на чтение данных.</p></details>
  <div class="grid grid-cols-2 gap-2">
    <button type="button" id="agentRuntimeStart" data-action="agent-run-start" class="function-panel-action function-panel-action-primary w-full" disabled>Запустить задачу</button>
    <button type="button" id="agentRuntimeCancel" data-action="agent-run-cancel" class="function-panel-action function-panel-action-secondary w-full" disabled>Отменить</button>
  </div>
  <div class="space-y-1.5">
    <strong class="text-[11px] font-semibold" data-i18n="agentRuntimeTaskTimelineTitle">Этапы задач</strong>
    <ol id="agentRuntimeTasks" class="function-panel-card hidden max-h-40 overflow-y-auto space-y-2 p-2 text-[11px]" data-i18n-aria-label="agentRuntimeTasksAria" aria-label="Задачи AgentRun"></ol>
  </div>
  <div class="space-y-1.5">
    <strong class="text-[11px] font-semibold" data-i18n="agentRuntimeTimelineTitle">Хронология событий</strong>
    <p class="function-panel-muted text-[10px]" data-i18n="agentRuntimeTimelineHelp">Время и типы событий поступают из журнала Gateway; текст модели и закрытые данные не отображаются.</p>
    <ol id="agentRuntimeEvents" class="function-panel-muted max-h-36 overflow-y-auto space-y-1 text-[10px]" data-i18n-aria-label="agentRuntimeEventsAria" aria-label="События AgentRun"></ol>
  </div>
  <pre id="agentRuntimeOutput" class="function-panel-card hidden max-h-64 overflow-auto whitespace-pre-wrap break-words p-3 text-xs" aria-live="polite"></pre>
</div>
        <section id="agentBlueprintGroup" class="function-panel-card space-y-3 p-3" aria-labelledby="agentBlueprintGroupTitle">
          <div class="space-y-1">
            <h3 id="agentBlueprintGroupTitle" class="text-xs font-bold" data-i18n="agentBlueprintGroupTitle">Сохранённый шаблон команды</h3>
            <p class="function-panel-muted text-[11px]" data-i18n="agentBlueprintGroupHelp">Число и состав ролей сохраняются как blueprint. Это не число созданных workers и не команда активных агентов.</p>
          </div>
          <div class="grid grid-cols-2 gap-3">
          <label class="function-panel-muted block text-xs" data-i18n="agentBlueprintRoleCountLabel">Число ролей в шаблоне
            <input id="agentTeamSize" type="range" min="1" max="50" step="1" value="4" class="mt-2 w-full"><span id="agentTeamSizeValue" class="function-panel-muted text-[11px] font-semibold">4 роли</span>
          </label>
          <label class="function-panel-muted block text-xs">Сценарий
            <select id="agentTeamScenario" class="advanced-control function-panel-field mt-1 w-full rounded-lg border"><option value="general">Общий</option><option value="research">Исследование</option><option value="software">Разработка</option><option value="product">Продукт</option><option value="due-diligence">Due diligence</option><option value="custom">Свой вариант</option></select>
          </label>
          <label class="function-panel-muted block text-xs col-span-2">Роли
            <select id="agentRolePreset" class="advanced-control function-panel-field mt-1 w-full rounded-lg border"><option value="balanced">Сбалансированные</option><option value="research">Исследовательская команда</option><option value="software">Разработка ПО</option><option value="product">Продуктовая команда</option><option value="custom">Свой вариант</option></select>
          </label>
        </div>
        <div id="agentCustomFields" class="hidden function-panel-card space-y-2 p-3">
          <textarea id="agentTeamCustomScenario" maxlength="1000" rows="2" class="advanced-control function-panel-field w-full resize-y rounded-lg border" placeholder="Опиши сценарий команды"></textarea>
          <textarea id="agentCustomRoles" maxlength="1500" rows="3" class="advanced-control function-panel-field w-full resize-y rounded-lg border" placeholder="Роли и обязанности, по одной на строку"></textarea>
        </div>
        <details class="compact-explainer"><summary data-i18n="compactAgentBlueprint">Blueprint, не активные workers</summary><p class="function-panel-notice function-panel-notice-warning p-2 text-[10px] leading-relaxed function-panel-muted">Команда — сохраняемый blueprint, а не число активных workers. Обычные задачи выполняются напрямую; для подходящих сложных исследовательских запросов доступен ограниченный последовательный workflow. Это не параллельный рой; 50 независимых агентов не создаются.</p></details>
          <p id="agentConfigSummary" class="function-panel-muted text-[10px]" aria-live="polite"></p>
        </section>
        <details id="agentTopologyRoadmapDetails" class="function-panel-card">
          <summary class="flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3 py-2 text-xs font-semibold">
            <span data-i18n="agentTopologyRoadmapTitle">Каталог схем агентов · дорожная карта</span>
            <span class="function-panel-value px-2 py-1 text-[10px]" data-i18n="agentTopologyPlanned">В плане</span>
          </summary>
          <div class="space-y-3 border-t border-gray-700 p-3">
            <p class="function-panel-muted text-[10px] leading-relaxed" data-i18n="agentTopologyRoadmapHelp">Желаемые варианты будущего runtime. Сейчас они не запускаются и не создают дополнительных workers.</p>
            <div class="agent-topology-grid space-y-2">
              <div><strong class="text-[11px]" data-i18n="agentTopologySpecialists">Профили специалистов и навыки</strong><p class="function-panel-muted text-[10px]" data-i18n="agentTopologySpecialistsHelp">Исследователь, аналитик данных, разработчик, рецензент, фактчекер и координатор с отдельными Skill-пакетами и областями данных.</p></div>
              <div><strong class="text-[11px]" data-i18n="agentTopologySubagents">Субагенты по поручению из чата</strong><p class="function-panel-muted text-[10px]" data-i18n="agentTopologySubagentsHelp">Основная модель предлагает роли, цель, источники и scoped permissions; владелец видит и подтверждает состав команды.</p></div>
              <div><strong class="text-[11px]" data-i18n="agentTopologyParallel">Параллельная команда / fan-out–fan-in</strong><p class="function-panel-muted text-[10px]" data-i18n="agentTopologyParallelHelp">Независимые workers выполняют разные задачи и сходятся в синтез; нужны реальные concurrency, изоляция контекста и общий deadline.</p></div>
              <div><strong class="text-[11px]" data-i18n="agentTopologyReview">Дебаты и независимое рецензирование</strong><p class="function-panel-muted text-[10px]" data-i18n="agentTopologyReviewHelp">Отдельные предложения, критика, разрешение противоречий и финальная проверка без имитации независимости одним prompt.</p></div>
              <div><strong class="text-[11px]" data-i18n="agentTopologyCoding">Команда разработки</strong><p class="function-panel-muted text-[10px]" data-i18n="agentTopologyCodingHelp">Планировщик, автор, тестировщик и reviewer с read/write scopes, diff review, sandbox и rollback gate.</p></div>
              <div><strong class="text-[11px]" data-i18n="agentTopologySwarm">Настраиваемый рой / DAG</strong><p class="function-panel-muted text-[10px]" data-i18n="agentTopologySwarmHelp">Ограниченные графы ролей, лимиты fan-out, backpressure, отмена, idempotency, checkpoints и event timeline.</p></div>
              <div><strong class="text-[11px]" data-i18n="agentTopologyBuilder">Конструктор своих агентов и команд</strong><p class="function-panel-muted text-[10px]" data-i18n="agentTopologyBuilderHelp">Роль, модель, Skills, knowledge scopes, tool grants, лимиты и версия — после реализации runtime и проверки прав.</p></div>
            </div>
          </div>
        </details>
      </section>
      <section id="skillFunctionSettings" class="hidden space-y-3">
        <div class="space-y-1">
          <h3 id="skillProfileGroupTitle" class="text-xs font-bold" data-i18n="skillProfileGroupTitle">Профиль задачи</h3>
          <p class="function-panel-muted text-[11px]" data-i18n="skillProfileGroupHelp">Инструкции и область действия профиля ограничены текущим чатом.</p>
        </div>
        <label for="skillPresetSelect" class="block text-xs font-semibold" data-i18n="skillPresetLabel">Навык этого чата</label>
        <select id="skillPresetSelect" class="function-panel-field w-full rounded-xl border p-3 text-sm">
          <option value="auto" data-i18n="skillAuto">Автоматически по задаче</option>
          <option value="planning" data-i18n="skillPlanning">Планирование</option>
          <option value="research" data-i18n="skillResearch">Исследование</option>
          <option value="code-review" data-i18n="skillCodeReview">Код и ревью</option>
          <option value="data-analysis" data-i18n="skillDataAnalysis">Анализ данных</option>
          <option value="agent-systems" data-i18n="skillAgentSystems">Системы агентов</option>
          <option value="multimodal" data-i18n="skillMultimodal">Мультимодальные задачи</option>
          <option value="custom" data-i18n="skillCustom">Свой вариант</option>
        </select>
        <p class="function-panel-muted text-[11px] leading-relaxed" data-i18n="toolSkillsDisclosure">Инструменты вызываются моделью по необходимости; онлайн-доступ зависит от режимов этого чата.</p>
        <details id="modelToolCatalog" class="function-panel-card compact-explainer p-3">
          <summary data-i18n="modelToolCatalogTitle">Инструменты модели</summary>
          <div class="model-tool-grid mt-2">
            <div class="model-tool-card"><strong><span aria-hidden="true">⌕</span> web_search</strong><small data-i18n="modelToolWebSearchHelp">Интернет + Поиск · ссылки на источники</small></div>
            <div class="model-tool-card"><strong><span aria-hidden="true">◈</span> public_knowledge_search</strong><small data-i18n="modelToolPublicSearchHelp">Wikipedia · Stack Exchange · GitHub · Hacker News · arXiv · Wayback</small></div>
            <div class="model-tool-card"><strong><span aria-hidden="true">↗</span> read_webpage</strong><small data-i18n="modelToolReadPageHelp">Только публичные HTTPS-страницы</small></div>
            <div class="model-tool-card"><strong><span aria-hidden="true">⤴</span> delegate_agent_task</strong><small data-i18n="modelToolDelegateHelp">aServi + готовый AgentRun · Thorough или явный запрос</small></div>
          </div>
          <p class="function-panel-muted text-[10px] leading-relaxed mt-2" data-i18n="modelToolScopeNote">Поиск и чтение — только публичные источники; worker не имеет веба, инструментов, shell, файлов или сети.</p>
        </details>
        <div class="space-y-1 pt-2 border-t border-[var(--ui-border)]">
          <h3 id="skillOutputGroupTitle" class="text-xs font-bold" data-i18n="skillOutputGroupTitle">Цель и формат результата</h3>
          <p class="function-panel-muted text-[11px]" data-i18n="skillOutputGroupHelp">Настрой, на какой тип задачи и форму ответа ориентироваться.</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <label for="skillGoalSelect" class="function-panel-muted block text-[11px]" data-i18n="skillGoalLabel">Задача по ответам</label>
          <select id="skillGoalSelect" class="advanced-control function-panel-field mt-1 w-full rounded-lg border">
            <option value="planning" data-i18n="skillPlanning">Планирование</option>
            <option value="research" data-i18n="skillResearch">Исследование</option>
            <option value="code-review" data-i18n="skillCodeReview">Код и ревью</option>
            <option value="data-analysis" data-i18n="skillDataAnalysis">Анализ данных</option>
            <option value="agent-systems" data-i18n="skillAgentSystems">Системы агентов</option>
            <option value="multimodal" data-i18n="skillMultimodal">Мультимодальные задачи</option>
            <option value="custom" data-i18n="skillCustom">Свой вариант</option>
          </select>
          <label for="skillOutputSelect" class="function-panel-muted block text-[11px]" data-i18n="skillOutputLabel">Формат результата</label>
          <select id="skillOutputSelect" class="advanced-control function-panel-field mt-1 w-full rounded-lg border">
            <option value="summary" data-i18n="skillOutputSummary">Краткое резюме</option>
            <option value="checklist" data-i18n="skillOutputChecklist">Чек-лист</option>
            <option value="steps" data-i18n="skillOutputSteps">Пошагово</option>
            <option value="table" data-i18n="skillOutputTable">Таблица</option>
            <option value="report" data-i18n="skillOutputReport">Отчёт</option>
            <option value="custom" data-i18n="skillCustom">Свой вариант</option>
          </select>
        </div>
        <div id="skillCustomFields" class="hidden function-panel-card space-y-2 p-3">
          <label for="customSkillName" class="block text-[11px] font-semibold" data-i18n="customSkillNameLabel">Название своего навыка</label>
          <input id="customSkillName" maxlength="80" class="advanced-field function-panel-field w-full rounded-lg border" data-i18n-placeholder="customSkillNamePlaceholder" placeholder="Название своего навыка">
          <label for="customSkillInstructions" class="block text-[11px] font-semibold" data-i18n="customSkillInstructionsLabel">Свои инструкции</label>
          <textarea id="customSkillInstructions" rows="3" maxlength="3000" class="advanced-field function-panel-field w-full resize-y rounded-lg border" data-i18n-placeholder="customSkillInstructionsPlaceholder" placeholder="Свои инструкции для задачи"></textarea>
          <label for="customSkillOutput" class="block text-[11px] font-semibold" data-i18n="customSkillOutputLabel">Формат результата</label>
          <textarea id="customSkillOutput" rows="2" maxlength="500" class="advanced-field function-panel-field w-full resize-y rounded-lg border" data-i18n-placeholder="customSkillOutputPlaceholder" placeholder="Свой формат результата (необязательно)"></textarea>
        </div>
        <button type="button" data-action="apply-skill-quiz" data-i18n="applySkillQuiz" class="function-panel-action function-panel-action-primary w-full">Подобрать навык</button>
        <p id="skillConfigSummary" class="function-panel-muted text-[10px]" aria-live="polite"></p>
        <p class="function-panel-muted text-[11px] leading-relaxed" data-i18n="skillPresetHelp">Профиль добавляет инструкции, но не открывает инструменты или данные.</p>
      </section>
      <section id="connectorFunctionStatus" class="hidden function-panel-card function-panel-muted p-3 text-sm leading-relaxed" role="status" aria-live="polite"><p class="font-semibold" data-i18n="functionConnectorsStateTitle">Реестр интеграций не настроен</p><details class="compact-explainer"><summary data-i18n="compactConnectorRegistry">Реестр интеграций пока отсутствует</summary><p class="mt-2" data-i18n="functionConnectorsDescription">В этой сборке нет подключённого реестра интеграций. Поэтому статусы соединений, разрешения и доступные действия не запрашиваются и не отображаются.</p></details><details class="compact-explainer"><summary data-i18n="compactNoConnectors">Интеграции не подключены</summary><p class="mt-2 text-xs" data-i18n="functionConnectorsBoundary">Ни один внешний источник не считается подключённым. Подключение появится только после реализации реального реестра, проверки прав и явного согласия владельца.</p></details></section>
      <footer class="function-panel-footer flex justify-end border-t pt-3"><button type="button" data-action="close-function-panel" data-i18n="functionPanelClose" class="function-panel-action function-panel-action-secondary">Закрыть</button></footer>
    </section>
  </div>
  <div id="traceModal" class="hidden fixed inset-0 z-[70] bg-black/75 p-3 sm:p-6 flex items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="traceTitle">
    <div class="w-full max-w-3xl max-h-[90dvh] overflow-y-auto bg-gray-950 border border-gray-700 rounded-xl p-3 sm:p-4 space-y-3">
      <div class="flex items-center justify-between gap-3"><h2 id="traceTitle" class="font-bold text-base" data-i18n="traceTitle">Журнал исследования</h2><button type="button" data-action="close-trace" class="text-gray-400 hover:text-white px-2 py-1" data-i18n-aria-label="traceCloseAria" aria-label="Закрыть журнал">✕</button></div>
      <details class="compact-explainer"><summary data-i18n="compactEventLog">Журнал этапов, не скрытая цепочка мыслей</summary><p class="text-xs text-gray-400" data-i18n="traceDescription">План, черновик исследователя и критика перед итоговым ответом. Это журнал выполненных этапов, а не скрытая внутренняя цепочка мыслей модели.</p></details>
      <div id="traceContent" class="space-y-4 text-sm"></div>
      <div class="flex flex-wrap gap-2"><button type="button" data-action="download-trace" data-i18n="traceDownloadMarkdown" class="bg-blue-700 hover:bg-blue-600 rounded-lg px-3 py-2 text-sm">Скачать журнал .md</button><button type="button" data-action="download-trace-json" data-i18n="traceDownloadJson" class="bg-blue-900 hover:bg-blue-800 rounded-lg px-3 py-2 text-sm">Скачать журнал .json</button><button type="button" data-action="copy-trace-link" data-i18n="traceCopyLocalLink" class="bg-gray-700 hover:bg-gray-600 rounded-lg px-3 py-2 text-sm">Копировать локальную ссылку</button><button type="button" data-action="close-trace" data-i18n="traceClose" class="bg-gray-800 hover:bg-gray-700 rounded-lg px-3 py-2 text-sm">Закрыть</button></div>
      <details class="compact-explainer"><summary data-i18n="compactLocalLink">Локальная ссылка действует в этом браузере</summary><p class="text-[11px] text-gray-500" data-i18n="traceLocalLinkHelp">Локальная ссылка работает в этом же браузере, где сохранена история. Для передачи на другое устройство используйте файл журнала.</p></details>
    </div>
  </div>
  <script type="module" src="assets/js/landing-app.js"></script>

<script id="alandiDesktopSidebarSync">
(() => {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const trigger = document.getElementById('appSidebarToggle');
  if (!sidebar) return;
  const desktop = window.matchMedia('(min-width: 1024px)');
  const sync = () => {
    const pinned = desktop.matches;
    sidebar.classList.toggle('-translate-x-full', !pinned);
    sidebar.inert = !pinned;
    if (pinned) sidebar.removeAttribute('aria-hidden');
    else sidebar.setAttribute('aria-hidden', 'true');
    overlay?.classList.add('hidden');
    trigger?.setAttribute('aria-expanded', String(pinned));
  };
  sync();
  desktop.addEventListener?.('change', sync);
})();
</script>

<script id="alandiProjectTitleDisclosure">
(() => {
  const title=document.getElementById('activeProjectTitle');
  if(!title)return;
  const setExpanded=value=>{
    title.classList.toggle('is-expanded',value);
    title.setAttribute('aria-expanded',String(value));
  };
  title.addEventListener('click',()=>setExpanded(title.getAttribute('aria-expanded')!=='true'));
  title.addEventListener('keydown',event=>{
    if(event.key==='Enter'||event.key===' '){event.preventDefault();setExpanded(title.getAttribute('aria-expanded')!=='true');}
    if(event.key==='Escape')setExpanded(false);
  });
  document.addEventListener('pointerdown',event=>{
    if(title.getAttribute('aria-expanded')==='true'&&!title.contains(event.target))setExpanded(false);
  });
  document.addEventListener('keydown',event=>{if(event.key==='Escape')setExpanded(false);});
})();
</script>


<script id="alandiMemorySettingsRelocation">
(() => {
  const panel=document.getElementById('memoryPanel');
  const target=document.querySelector('#additionalSettings > .p-3');
  if(!panel||!target||target.contains(panel))return;
  panel.className='settings-group rounded-xl border border-gray-700 p-3 space-y-2';
  target.appendChild(panel);
})();
</script>





</body>
</html>