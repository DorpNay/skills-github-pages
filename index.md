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
  <script type="module" src="assets/js/app.js?v={{ site.github.build_revision }}"></script>
  <style>
    :root { color-scheme: dark; --ink: #e8eefc; --panel: #101827; --line: #273349; }
    html, body { height: 100%; }
    body { background: radial-gradient(ellipse at 12% 0%, rgb(37 66 108 / 24%), transparent 36%), radial-gradient(ellipse at 95% 70%, rgb(26 85 74 / 12%), transparent 32%), linear-gradient(150deg, #080d17, #101827 55%, #0a1220); }
    #settingsModal > .settings-surface { background: rgb(13 20 33 / 96%); border-color: rgb(96 165 250 / 24%); box-shadow: 0 24px 80px rgb(0 0 0 / 45%), 0 0 28px rgb(96 165 250 / 6%); backdrop-filter: blur(18px); }
    #settingsModal label { letter-spacing: .015em; }
    #settingsModal input, #settingsModal textarea, #settingsModal select { background: rgb(6 12 22 / 82%); border-color: #344158; }
    #settingsModal input:focus, #settingsModal textarea:focus, #settingsModal select:focus { border-color: #7dd3fc; box-shadow: 0 0 0 1px rgb(125 211 252 / 18%), 0 0 18px rgb(96 165 250 / 11%); }
    .ambient-control { border: 1px solid rgb(96 165 250 / 24%); background: linear-gradient(135deg, rgb(30 41 59 / 94%), rgb(12 20 34 / 94%)); box-shadow: inset 0 1px rgb(255 255 255 / 3%); }
    .ambient-control[aria-pressed="true"] { color: #fef3c7; border-color: rgb(251 191 36 / 50%); box-shadow: inset 0 0 14px rgb(251 191 36 / 8%), 0 0 14px rgb(251 191 36 / 8%); }
    .api-key-row { display: flex; align-items: center; gap: .55rem; border: 1px solid #344158; border-radius: .7rem; padding: .35rem .55rem; background: rgb(6 12 22 / 82%); transition: border-color .2s ease, box-shadow .2s ease; }
    .api-key-row #apiKey { min-width: 0; flex: 1; border: 0; box-shadow: none; background: transparent; padding: .4rem .1rem; }
    .api-key-row:focus-within { border-color:var(--ui-tiffany);box-shadow:0 0 0 1px color-mix(in srgb,var(--ui-tiffany) 12%,transparent); }
    .api-key-row[data-state="pending"] { border-color: rgb(251 191 36 / 52%); box-shadow: inset 0 0 20px rgb(251 191 36 / 5%), 0 0 16px rgb(251 191 36 / 8%); }
    .api-key-row[data-state="connected"] { border-color: rgb(74 222 128 / 65%); box-shadow: inset 0 0 22px rgb(74 222 128 / 7%), 0 0 18px rgb(74 222 128 / 11%); }
    .api-key-row[data-state="error"] { border-color: rgb(248 113 113 / 72%); box-shadow: inset 0 0 20px rgb(248 113 113 / 5%), 0 0 15px rgb(248 113 113 / 10%); }
    .key-lamp { width: .63rem; height: .63rem; flex: 0 0 .63rem; border-radius: 50%; background: #64748b; box-shadow: 0 0 0 3px rgb(100 116 139 / 9%); }
    [data-state="pending"] .key-lamp { background: #fbbf24; box-shadow: 0 0 8px rgb(251 191 36 / 80%), 0 0 18px rgb(251 191 36 / 24%); }
    [data-state="connected"] .key-lamp { background: #4ade80; box-shadow: 0 0 8px rgb(74 222 128 / 90%), 0 0 20px rgb(74 222 128 / 30%); }
    [data-state="error"] .key-lamp { background: #f87171; box-shadow: 0 0 8px rgb(248 113 113 / 85%); }
    .prompt-editor { position: relative; }
    .prompt-editor textarea { padding-right: 3.2rem; }
    .prompt-editor textarea[readonly] { cursor: default; opacity: .82; }
    .prompt-pencil { position: absolute; right: .45rem; top: .45rem; width: 2.2rem; height: 2.2rem; border-radius: .6rem; border: 1px solid #344158; background: #111c2d; color: #bfdbfe; }
    .prompt-pencil { width:2.65rem;height:2.65rem;border-color:var(--ui-tiffany);background:var(--ui-tiffany-soft);color:var(--ui-tiffany-bright);font-size:1.3rem;box-shadow:0 0 16px color-mix(in srgb,var(--ui-tiffany) 20%,transparent); }
    .prompt-pencil[aria-pressed="true"] { border-color:rgb(74 222 128 / 75%);color:#bbf7d0;box-shadow:0 0 0 2px rgb(74 222 128 / 12%),0 0 18px rgb(74 222 128 / 26%);animation:prompt-edit-pulse 1.5s ease-in-out infinite; }
    @keyframes prompt-edit-pulse { 0%,100%{box-shadow:0 0 0 2px rgb(74 222 128 / 10%),0 0 10px rgb(74 222 128 / 16%)} 50%{box-shadow:0 0 0 5px rgb(74 222 128 / 16%),0 0 23px rgb(74 222 128 / 42%)} }
    @media (prefers-reduced-motion:reduce){.prompt-pencil[aria-pressed="true"]{animation:none}}
    .settings-header { position:sticky;top:-1rem;z-index:12;display:flex;align-items:center;justify-content:space-between;gap:.55rem;margin:-1rem -1rem .5rem;padding:.8rem 1rem;background:color-mix(in srgb,var(--ui-surface) 94%,transparent);border-bottom:1px solid var(--ui-border);backdrop-filter:blur(16px); }
    .settings-header-actions { display:flex;align-items:center;gap:.35rem; }
    .settings-header-actions button { display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:.45rem .65rem;border:1px solid var(--ui-border);border-radius:10px;font-size:11px;white-space:nowrap; }
    .settings-header-actions [data-action="save-settings"] { background:var(--ui-primary);color:#fff;border-color:transparent;font-weight:750; }
    .settings-header-actions [data-action="close-settings"] { background:var(--ui-surface-raised);color:var(--ui-text-muted); }
    .cloud-card input[data-state="connected"] { border-color:var(--ui-success)!important;box-shadow:0 0 0 1px color-mix(in srgb,var(--ui-success) 14%,transparent),0 0 13px color-mix(in srgb,var(--ui-success) 8%,transparent); }
    .cloud-card input[data-state="error"] { border-color:var(--ui-danger)!important;box-shadow:0 0 0 1px color-mix(in srgb,var(--ui-danger) 14%,transparent); }
    .field-error { margin-top:-.35rem;font-size:var(--ui-font-size-xs);line-height:var(--ui-line-tight);color:var(--ui-danger); }
    #settingsModal .field-error { color:var(--ui-danger)!important; }
    #settingsModal .cloud-status-copy { color:var(--ui-danger)!important; }
    #settingsModal .cloud-status-copy[data-state="connected"] { color:var(--ui-success)!important; }
    #settingsModal .cloud-status-copy[data-state="checking"] { color:var(--ui-warning)!important; }
    #providerHubPanel .provider-choice-card { display:flex;min-height:88px;flex-direction:column;justify-content:center;gap:7px;text-align:center;background:linear-gradient(145deg,color-mix(in srgb,var(--ui-surface-raised) 88%,transparent),var(--ui-surface));border-color:var(--ui-border);transition:transform var(--motion-normal) var(--motion-ease),border-color var(--motion-normal) var(--motion-ease),box-shadow var(--motion-normal) var(--motion-ease),background var(--motion-normal) var(--motion-ease); }
    #providerHubPanel .provider-choice-card > span:first-child { justify-content:center; }
    #providerHubPanel .provider-choice-card:hover:not(:disabled) { transform:translateY(-2px);border-color:color-mix(in srgb,var(--ui-tiffany) 72%,var(--ui-border));box-shadow:0 8px 24px color-mix(in srgb,var(--ui-tiffany) 12%,transparent),inset 0 1px rgba(255,255,255,.04); }
    #providerHubPanel .provider-choice-card:active:not(:disabled) { transform:scale(.985); }
    #providerHubPanel .provider-choice-card[aria-pressed="true"] { border-color:var(--ui-tiffany);background:linear-gradient(145deg,var(--ui-tiffany-soft),var(--ui-surface));box-shadow:0 0 0 1px color-mix(in srgb,var(--ui-tiffany) 45%,transparent),0 0 22px color-mix(in srgb,var(--ui-tiffany) 12%,transparent); }
    #providerHubPanel [data-provider-status] { display:flex;align-items:center;justify-content:center;gap:6px;min-height:14px;overflow:hidden;text-overflow:ellipsis; }
    #providerHubPanel [data-provider-status]::before { content:"";width:7px;height:7px;flex:0 0 7px;border-radius:50%;background:var(--ui-text-muted);opacity:.65; }
    #providerHubPanel [data-provider-status][data-state="available"]::before { background:var(--ui-warning);opacity:1; }
    #providerHubPanel [data-provider-status][data-state="checking"]::before { background:var(--ui-warning);opacity:1;animation:provider-status-pulse 1.1s ease-in-out infinite; }
    #providerHubPanel [data-provider-status][data-state="connected"]::before { background:var(--ui-success);opacity:1;box-shadow:0 0 0 3px color-mix(in srgb,var(--ui-success) 16%,transparent),0 0 12px color-mix(in srgb,var(--ui-success) 55%,transparent); }
    #providerHubPanel [data-provider-status][data-state="error"]::before { background:var(--ui-danger);opacity:1; }
    #connectSelectedProvider { background:var(--ui-tiffany-soft);border-color:color-mix(in srgb,var(--ui-tiffany) 55%,var(--ui-border));color:var(--ui-text); }
    #connectSelectedProvider:disabled { opacity:.48;cursor:not-allowed; }
    @keyframes provider-status-pulse { 0%,100% { box-shadow:0 0 0 0 color-mix(in srgb,var(--ui-warning) 0%,transparent);opacity:.72; } 50% { box-shadow:0 0 0 5px color-mix(in srgb,var(--ui-warning) 18%,transparent);opacity:1; } }
    @media (prefers-reduced-motion:reduce) { #providerHubPanel .provider-choice-card,#providerHubPanel [data-provider-status]::before { transition:none;animation:none!important; } }
    .advanced-field,.advanced-control { font-size:11px!important;padding:.42rem .55rem!important;min-height:30px; }
    #cloudStatus { margin:0;font-size:10px;line-height:1.2; }
    #cloudStatusDot { margin-top:0; }
    .message-model-meta { display:flex; flex-wrap:wrap; align-items:center; gap:.35rem; color:var(--ui-text-muted); font-size:.67rem; line-height:1.3; padding:.2rem .25rem; opacity:.96; }
    .model-name-badge { display:inline-flex; align-items:center; max-width:min(100%,28rem); min-height:1.65rem; padding:.2rem .62rem; border:1px solid color-mix(in srgb,var(--ui-tiffany) 48%,var(--ui-border)); border-radius:999px; background:linear-gradient(135deg,color-mix(in srgb,var(--ui-tiffany) 19%,var(--ui-surface-raised)),color-mix(in srgb,var(--ui-primary) 12%,var(--ui-surface))); color:var(--ui-text); font-size:.76rem; font-weight:850; letter-spacing:.015em; line-height:1.2; overflow-wrap:anywhere; box-shadow:inset 0 1px rgb(255 255 255 / 5%),0 3px 12px color-mix(in srgb,var(--ui-tiffany) 10%,transparent); }
    .model-provider-label { color:var(--ui-text-muted); font-size:.61rem; font-weight:750; letter-spacing:.085em; text-transform:uppercase; }
    #twoModelToolbar { display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;padding:0 0 .55rem; }
    #twoModelToolbar button,#twoModelToolbar select { min-height:40px;border:1px solid var(--ui-border);border-radius:10px;background:var(--ui-surface-raised);color:var(--ui-text);padding:.4rem .65rem;font-size:11px; }
    #twoModelToolbar button[aria-pressed="true"] { border-color:var(--ui-tiffany);background:var(--ui-tiffany-soft); }
    .comparison-message { width:100%;max-width:100%; }
    .comparison-message .chat-bubble { width:100%;max-width:100%; }
    .comparison-grid { display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.65rem; }
    .comparison-pane { min-width:0;border:1px solid var(--ui-border);border-radius:12px;padding:.7rem;background:color-mix(in srgb,var(--ui-surface) 75%,transparent); }
    .comparison-pane-content { min-height:3rem;overflow-wrap:anywhere; }
    .comparison-pane-status { font-size:10px;color:var(--ui-text-muted);margin-top:.45rem; }
    .comparison-previous-attempts { margin-top:.45rem;font-size:11px;color:var(--ui-text-muted); }
    .comparison-previous-attempts[hidden] { display:none; }
    .comparison-previous-attempts pre { max-height:10rem;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere; }
    .comparison-pane-actions { margin-top:.45rem; }
    .comparison-pane-actions button { min-width:auto;min-height:44px;padding:.35rem .65rem;font-size:11px; }
    @media(max-width:680px){.comparison-grid{grid-template-columns:minmax(0,1fr)}}
    .model-runtime-details { color:var(--ui-text-muted); font-size:.62rem; overflow-wrap:anywhere; }
    @media (max-width:420px){.model-name-badge{max-width:100%;font-size:.72rem}.message-model-meta{gap:.28rem}}
    .message-model-meta::before { content: "●"; display: inline-block; margin-right: .4rem; color: #4ade80; font-size: .58rem; text-shadow: 0 0 8px rgb(74 222 128 / 45%); }
    #thinkingTime { color: var(--ui-info); font-variant-numeric: tabular-nums; white-space: nowrap; }
    #statusText { color: var(--ui-info); }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; height: 100dvh; min-height: 0; overflow: hidden; }
    button, input, textarea { font: inherit; }
    button:focus-visible, input:focus-visible, textarea:focus-visible { outline:var(--ui-focus-width) solid var(--ui-tiffany);outline-offset:var(--ui-focus-offset); }
    .safe-bottom { padding-bottom: max(env(safe-area-inset-bottom), 1rem); }
    body.composer-at-top #composerFooter { order: 1; padding-top: max(env(safe-area-inset-top), .5rem); padding-bottom: .5rem; }
    body.composer-at-top #chatBox { order: 2; }
    body.composer-at-top #searchStatus { order: 3; }
    #chatBox { overscroll-behavior: contain; overflow-wrap: anywhere; }
    #userInput { line-height: 1.45; }
    .assistant-content p { margin: 0 0 .65rem; }
    .assistant-content p:last-child { margin-bottom: 0; }
    .assistant-content ul, .assistant-content ol { padding-left: 1.35rem; margin: .4rem 0 .75rem; }
    .assistant-content ul { list-style: disc; }
    .assistant-content ol { list-style: decimal; }
    .assistant-content blockquote { border-left: 3px solid #4b5563; padding-left: .8rem; color: #d1d5db; margin: .6rem 0; }
    .assistant-content table { display: block; max-width: 100%; overflow-x: auto; border-collapse: collapse; margin: .7rem 0; }
    .assistant-content th, .assistant-content td { border: 1px solid #4b5563; padding: .35rem .55rem; }
    .assistant-content a { color: var(--ui-link); text-decoration: underline; overflow-wrap: anywhere; }
    .assistant-content pre { max-width: 100%; overflow-x: auto; }
    .code-block pre { background: #090d16; padding: .8rem; border-radius: .6rem; margin: .5rem 0; }
    .code-block code { white-space: pre; }
    .code-actions { display: flex; flex-wrap: wrap; gap: .25rem; position: absolute; top: .55rem; right: .55rem; }
    .code-action { background: #374151; color: #fff; border-radius: .35rem; padding: .25rem .45rem; font-size: .72rem; }
    .code-action:hover { background: #4b5563; }
    .code-action[data-action="run-python"] { background: #166534; }
    .code-action[data-action="download-code"] { background: #1d4ed8; }
    .code-output { white-space: pre-wrap; overflow-wrap: anywhere; margin-top: .5rem; padding: .6rem; border: 1px solid #374151; border-radius: .5rem; background: #111827; }
    .chat-bubble { min-width: 0; overflow-wrap: anywhere; }
    .memory-item { display: flex; gap: .45rem; align-items: flex-start; padding: .3rem 0; }
    .memory-item span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    .memory-item button { color: #9ca3af; padding: 0 .2rem; }
    .memory-item button:hover { color: #f87171; }
    #settingsModal, #sidebar { overscroll-behavior: contain; }
    button, a, input, textarea, select { transition: background-color .14s ease, border-color .14s ease, box-shadow .14s ease, color .14s ease; }
    button:hover:not(:disabled) { filter: brightness(1.06); }
    input:focus, textarea:focus, select:focus { border-color: var(--ui-tiffany); box-shadow: 0 0 0 2px var(--ui-tiffany-soft); }
    .toast { position: fixed; left: 50%; bottom: calc(env(safe-area-inset-bottom) + 5.4rem); z-index: 100; max-width: min(92vw, 30rem); padding: var(--ui-space-3) var(--ui-space-4); border: var(--ui-border-width) solid var(--ui-border); border-radius: var(--ui-radius-md); background: color-mix(in srgb,var(--ui-surface-raised) 96%,transparent); color: var(--ui-text); font-size: var(--ui-font-size-sm); line-height: var(--ui-line-normal); text-align: center; box-shadow: var(--ui-shadow-card); opacity: 0; transform: translate(-50%, .5rem); pointer-events: none; transition: opacity var(--motion-fast) var(--motion-ease), transform var(--motion-fast) var(--motion-ease); backdrop-filter: blur(8px); }
    .toast.toast-visible { opacity: 1; transform: translate(-50%, 0); }
    .toast.toast-error { border-color:color-mix(in srgb,var(--ui-danger) 55%,var(--ui-border));color:var(--ui-danger); }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; animation-duration: .01ms !important; } }

    /* aLandi AI — Graphite + Tiffany dark / Pearl + Deep Teal light. */
    :root, html[data-theme="dark"] {
      color-scheme: dark;
      --ui-bg:#0e1114; --ui-surface:#171c21; --ui-surface-raised:#20272e;
      --ui-border:#39434d; --ui-text:#f2f5f7; --ui-text-muted:#b2bcc5;
      --ui-primary:#0f766e; --ui-success:#35d39a; --ui-danger:#ff737a;
      --ui-info:#93c5fd; --ui-warning:#fbbf24; --ui-link:#a8d5ff;
      --ui-tiffany:#68e8d0; --ui-tiffany-bright:#a3fff0; --ui-tiffany-soft:rgba(104,232,208,.18);
      --ui-font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Roboto,Arial,sans-serif;
      --ui-font-size-xs:.75rem; --ui-font-size-sm:.875rem; --ui-font-size-md:1rem; --ui-font-size-lg:1.125rem;
      --ui-line-tight:1.25; --ui-line-normal:1.5; --ui-line-relaxed:1.65;
      --ui-space-1:.25rem; --ui-space-2:.5rem; --ui-space-3:.75rem; --ui-space-4:1rem; --ui-space-5:1.25rem; --ui-space-6:1.5rem;
      --ui-radius-sm:10px; --ui-radius-md:14px; --ui-radius-lg:20px;
      --ui-border-width:1px; --ui-focus-width:2px; --ui-focus-offset:2px; --ui-touch-target:44px;
      --ui-shadow-card:0 12px 32px rgb(0 0 0 / 16%); --ui-shadow-overlay:0 18px 48px rgb(0 0 0 / 32%); --ui-shadow-dialog:0 24px 80px rgb(0 0 0 / 40%);
      --motion-fast:140ms; --motion-normal:190ms; --motion-panel:220ms;
      --motion-ease:cubic-bezier(.2,.7,.2,1);
    }
    html[data-theme="light"] {
      color-scheme: light;
      --ui-bg:#f3f5f5; --ui-surface:#ffffff; --ui-surface-raised:#eaeff1;
      --ui-border:#c9d3d8; --ui-text:#172126; --ui-text-muted:#52616a;
      --ui-primary:#067568; --ui-success:#067568; --ui-danger:#b42336;
      --ui-info:#1d4ed8; --ui-warning:#854d0e; --ui-link:#1d4ed8;
      --ui-tiffany:#067568; --ui-tiffany-bright:#006f65; --ui-tiffany-soft:rgba(6,117,104,.14);
      --ui-shadow-card:0 12px 32px rgb(21 38 51 / 9%); --ui-shadow-overlay:0 18px 48px rgb(21 38 51 / 16%); --ui-shadow-dialog:0 24px 80px rgb(21 38 51 / 20%);
    }
    html[data-theme="dark"][data-reading-contrast="high"] { --ui-text:#ffffff; --ui-text-muted:#d5e2ef; --ui-success:#72f0be; --ui-danger:#ff9da2; --ui-info:#b7d8ff; --ui-warning:#ffdf80; --ui-link:#b7d8ff; }
    html[data-theme="light"][data-reading-contrast="high"] { --ui-text:#0b1720; --ui-text-muted:#344b5b; --ui-success:#006b55; --ui-danger:#a51127; --ui-info:#1245b8; --ui-warning:#7a3600; --ui-link:#1245b8; }
    body { background:var(--ui-bg)!important; color:var(--ui-text)!important; }
    #sidebar, header, #searchStatus, footer { background:var(--ui-surface)!important; border-color:var(--ui-border)!important; }
    #settingsModal > .settings-surface { background:var(--ui-surface)!important; border-color:var(--ui-border)!important; }
    body,button,input,textarea,select { font-family:var(--ui-font-family); }
    button,input,textarea,select { border-radius:var(--ui-radius-sm); }
    .settings-surface { border-radius:var(--ui-radius-lg)!important;box-shadow:var(--ui-shadow-dialog); }
    .settings-subpanel { background:color-mix(in srgb,var(--ui-surface-raised) 86%,transparent); overflow:hidden; }
    .settings-subpanel > summary::marker { color:var(--ui-tiffany); }
    .settings-subpanel[open] > summary { border-bottom:1px solid var(--ui-border); background:var(--ui-tiffany-soft); }
    .cloud-card { background:radial-gradient(ellipse at 95% 0%,var(--ui-tiffany-soft),transparent 48%),linear-gradient(140deg,var(--ui-surface-raised),var(--ui-surface)); border-color:color-mix(in srgb,var(--ui-tiffany) 34%,var(--ui-border))!important; box-shadow:var(--ui-shadow-card),inset 0 1px rgba(255,255,255,.04); }
    .cloud-card input { background:var(--ui-bg)!important;color:var(--ui-text)!important;border-color:var(--ui-border)!important; }
    .cloud-status-indicator { width:12px;height:12px;flex:0 0 12px;margin-top:7px;border-radius:50%;background:var(--ui-danger);box-shadow:0 0 0 5px color-mix(in srgb,var(--ui-danger) 12%,transparent),0 0 16px color-mix(in srgb,var(--ui-danger) 45%,transparent); }
    .cloud-status-indicator[data-state="connected"] { background:var(--ui-success);box-shadow:0 0 0 5px color-mix(in srgb,var(--ui-success) 12%,transparent),0 0 18px color-mix(in srgb,var(--ui-success) 55%,transparent); }
    .cloud-status-indicator[data-state="checking"] { background:var(--ui-warning);box-shadow:0 0 0 5px color-mix(in srgb,var(--ui-warning) 12%,transparent),0 0 18px color-mix(in srgb,var(--ui-warning) 45%,transparent); }
    .cloud-status-copy { color:var(--ui-danger); }
    .cloud-status-copy[data-state="connected"] { color:var(--ui-success); }
    .cloud-status-copy[data-state="checking"] { color:var(--ui-warning); }
    .cloud-key-row button,.composer-tool,.header-icon { border-color:var(--ui-border);background:var(--ui-surface-raised);color:var(--ui-text); }
    .cloud-key-row button:hover,.composer-tool:hover:not(:disabled),.header-icon:hover { border-color:var(--ui-tiffany);background:var(--ui-tiffany-soft); }
    .app-header { background:var(--ui-surface)!important;border-color:var(--ui-border)!important; }
    .brand-wordmark { display:inline-block;background:linear-gradient(120deg,var(--ui-text),var(--ui-tiffany-bright));color:transparent;background-clip:text;-webkit-background-clip:text;white-space:nowrap;user-select:none; }
    #brandIdentity { display:inline-flex;align-items:center;justify-content:center;min-width:34px;min-height:34px;flex:0 0 auto; }
    #brandLogoVisual { display:inline-flex;align-items:center;justify-content:center;gap:0;min-width:34px;min-height:34px;cursor:default;touch-action:manipulation; }
    .brand-word-label { display:none;color:var(--ui-text);font-size:14px;font-weight:850;letter-spacing:-.055em;line-height:1;white-space:nowrap; }
    #brandIdentity[data-logo-variant="combined"] #brandWordLabel { display:inline-block; }
    @media(max-width:480px){.brand-word-label{font-size:12px;letter-spacing:-.045em}}
    #brandMarkSymbol { display:block;width:34px;height:34px;filter:drop-shadow(0 0 7px color-mix(in srgb,var(--ui-tiffany) 22%,transparent)); }
    #brandWordmarkSymbol { display:none;width:88px;height:30px;overflow:visible; }
    #brandIdentity[data-logo-variant="wordmark"] #brandMarkSymbol { display:none; }
    #brandIdentity[data-logo-variant="wordmark"] #brandWordmarkSymbol { display:block; }
    #brandLogoSwitch { display:grid;place-items:center;width:28px;height:28px;min-width:28px;border:1px solid var(--ui-border);border-radius:9px;background:var(--ui-surface-raised);color:var(--ui-text-muted);font-size:12px;line-height:1; }
    #brandLogoSwitch:hover,#brandLogoSwitch:focus-visible { color:var(--ui-tiffany-bright);border-color:var(--ui-tiffany);outline-offset:2px; }
    @media(max-width:480px){#brandMarkSymbol{width:28px;height:28px}#brandLogoVisual,#brandIdentity{min-width:28px;min-height:28px}#brandWordmarkSymbol{width:72px;height:25px}#brandLogoSwitch{width:26px;height:26px;min-width:26px}}
    .header-chat-title { flex:1;min-width:0;max-width:none;line-height:1.2; }
    .active-project-title { display:inline-flex;align-items:center;width:fit-content;max-width:100%;min-width:0;margin-bottom:3px;padding:2px 7px;border:1px solid var(--ui-border);border-radius:999px;background:var(--ui-surface-raised);color:var(--ui-text-muted);font-size:9px;font-weight:850;line-height:1.2;letter-spacing:.075em;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
    .active-project-title[data-context="project"] { color:var(--ui-tiffany-bright);background:color-mix(in srgb,var(--ui-tiffany) 12%,var(--ui-surface));border-color:color-mix(in srgb,var(--ui-tiffany) 42%,var(--ui-border)); }
    .active-project-title[data-context="personal"] { color:var(--ui-text-muted);background:color-mix(in srgb,var(--ui-text-muted) 7%,var(--ui-surface));border-color:var(--ui-border); }
    .mode-hint-row { display:flex;align-items:center;gap:.5rem;min-width:0; }
    .mode-hint { min-width:0;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
    .brand-subtitle { display:block;font-size:9px;letter-spacing:.06em;color:var(--ui-text-muted);white-space:nowrap; }
    .clock-face { position:relative;width:54px;height:54px;border:1px solid rgba(104,232,208,.55);border-radius:50%;background:radial-gradient(circle at 35% 22%,rgba(255,255,255,.09),transparent 48%),var(--ui-bg);box-shadow:inset 0 0 12px rgba(104,232,208,.08),0 0 16px rgba(104,232,208,.06);overflow:hidden; }
    .clock-face::before { content:"";position:absolute;inset:2px;border-radius:50%;background:repeating-conic-gradient(from -90deg,rgba(104,232,208,.78) 0deg 1.3deg,transparent 1.3deg 30deg);mask:radial-gradient(circle,transparent 0 72%,#000 74%);-webkit-mask:radial-gradient(circle,transparent 0 72%,#000 74%);opacity:.75;pointer-events:none;z-index:0; }
    .clock-digital { position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-weight:800;font-size:11px;letter-spacing:-.08em;font-variant-numeric:tabular-nums;color:var(--ui-tiffany);opacity:.94;z-index:1;text-shadow:0 0 5px color-mix(in srgb,var(--ui-tiffany) 30%,transparent); }
    .clock-hand { position:absolute;left:calc(50% - 1px);bottom:50%;width:2px;border-radius:999px;transform-origin:50% 100%;transform:rotate(0deg);transition:none!important;z-index:2;background:var(--ui-text); }
    .clock-hour { height:14px;width:3px;left:calc(50% - 1.5px);background:var(--ui-text); }
    .clock-minute { height:20px;background:var(--ui-tiffany-bright); }
    .clock-second { height:22px;width:1px;background:#f59e0b; }
    .clock-pin { position:absolute;left:calc(50% - 2px);top:calc(50% - 2px);width:4px;height:4px;border-radius:50%;background:#f59e0b;z-index:3; }
    .voice-menu { position:absolute;right:10px;bottom:calc(100% + 9px);z-index:70;width:min(92vw,330px);padding:var(--ui-space-2);overscroll-behavior:contain;border:var(--ui-border-width) solid var(--ui-border);border-radius:var(--ui-radius-lg);background:color-mix(in srgb,var(--ui-surface) 90%,transparent);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);box-shadow:var(--ui-shadow-overlay);transform-origin:bottom right;animation:voice-pop 170ms var(--motion-ease); }
    #settingsModal,#messageViewerModal,#chatActionModal,#functionPanelModal,#traceModal { backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px); }
    .voice-menu-option { width:100%;display:flex;align-items:center;gap:12px;text-align:left;padding:13px 12px;border-radius:14px; }
    .voice-menu-option:hover { background:var(--ui-tiffany-soft); }
    .voice-menu-option strong { display:block;font-size:11px;letter-spacing:.04em; }
    .voice-menu-option small { display:block;font-size:10px;color:var(--ui-text-muted);margin-top:3px; }
    .voice-direction { display:grid;place-items:center;width:36px;height:36px;border:1px solid var(--ui-border);border-radius:12px;color:var(--ui-tiffany);font-size:20px; }
    @keyframes voice-pop { from { opacity:0;transform:translateY(6px) scale(.96); } to { opacity:1;transform:translateY(0) scale(1); } }
    @media (prefers-reduced-motion:reduce) { .voice-menu { animation:none!important; } }
    .chat-row { position:relative; min-height:44px; }
    #composerFooter { position:relative; }
    .composer-popover { position:absolute;left:8px;bottom:calc(100% + 8px);z-index:100;width:min(92vw,330px);padding:var(--ui-space-2);overscroll-behavior:contain;border:var(--ui-border-width) solid var(--ui-border);border-radius:var(--ui-radius-lg);background:color-mix(in srgb,var(--ui-surface) 94%,transparent);backdrop-filter:blur(26px) saturate(150%);-webkit-backdrop-filter:blur(26px) saturate(150%);box-shadow:var(--ui-shadow-overlay); }
    .composer-popover-option { display:flex;align-items:center;gap:11px;width:100%;padding:12px;border-radius:12px;text-align:left; }
    .composer-popover-option:hover { background:var(--ui-tiffany-soft); }
    .composer-popover-option > span:first-child { display:grid;place-items:center;width:34px;height:34px;border-radius:10px;border:1px solid var(--ui-border);color:var(--ui-tiffany); }
    .composer-popover-option strong { display:block;font-size:12px; }
    .composer-popover-option small { display:block;margin-top:3px;color:var(--ui-text-muted);font-size:10px;line-height:1.35; }
    .context-popover { max-height:min(72dvh,480px);overflow-y:auto; }
    #requestProjectChecks { overscroll-behavior:contain; }
    .request-project-choice { display:flex;align-items:flex-start;gap:9px;padding:10px;border-radius:10px;cursor:pointer;font-size:12px; }
    .request-project-choice:hover { background:var(--ui-tiffany-soft); }
    .request-project-choice input { margin-top:2px;accent-color:var(--ui-tiffany); }
    .request-project-choice .description { display:block;margin-top:3px;color:var(--ui-text-muted);font-size:10px; }
    .draft-attachment { display:flex;align-items:center;gap:7px;max-width:min(100%,300px);padding:6px 8px;border:1px solid var(--ui-border);border-radius:11px;background:color-mix(in srgb,var(--ui-surface) 85%,transparent);font-size:10px; }
    .draft-attachment-warning { border-color:rgb(234 179 8 / 55%); }
    .draft-attachment-name { overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:195px; }
    .draft-attachment-remove { flex:none;border-radius:7px;padding:2px 5px;color:var(--ui-text-muted); }
    .draft-attachment-remove:hover { background:rgb(244 63 94 / 14%);color:#fb7185; }
    #voiceUnavailableButton { touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none; }
    @media (prefers-reduced-transparency:reduce) { .composer-popover,.draft-attachment { background:var(--ui-surface);backdrop-filter:none;-webkit-backdrop-filter:none; } }

    .mode-hint { min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
    .toolbar-menu { position:relative;min-width:0; }
    .toolbar-menu > summary { list-style:none;display:block;width:100%;min-width:0;padding:8px 10px;border:1px solid var(--ui-border);border-radius:11px;background:var(--ui-surface);color:var(--ui-text);font-size:11px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer; }
    .toolbar-menu > summary::-webkit-details-marker { display:none; }
    .toolbar-menu[open] > summary,.toolbar-menu > summary:hover { background:var(--ui-tiffany-soft);border-color:var(--ui-tiffany); }
    .toolbar-menu-panel { position:absolute;left:0;top:calc(100% + 6px);z-index:110;width:min(92vw,340px);max-height:min(58dvh,420px);overflow-y:auto;padding:var(--ui-space-2);border:var(--ui-border-width) solid var(--ui-border);border-radius:var(--ui-radius-md);background:var(--ui-surface);color:var(--ui-text);box-shadow:var(--ui-shadow-overlay); }
    .toolbar-menu-panel-right { left:auto;right:0; }
    .toolbar-menu-panel {
      transform:scale(.97);
      transform-origin:var(--menu-origin-x,14px) var(--menu-origin-y,8px);
      opacity:0;
      transition:transform 170ms var(--motion-glide),opacity 130ms ease;
    }
    .toolbar-menu[open] > .toolbar-menu-panel { transform:scale(1);opacity:1; }
    @starting-style {
      .toolbar-menu[open] > .toolbar-menu-panel { transform:scale(.97);opacity:0; }
    }
    @media(prefers-reduced-motion:reduce) {
      .toolbar-menu-panel { transition:none!important;transform:none!important; }
    }
    html[data-motion="off"] .toolbar-menu-panel { transition:none!important;transform:none!important; }
    .agent-work-menu { position:relative;flex:none;max-width:none; }
    .agent-work-menu > summary { width:auto;min-width:44px;min-height:44px;display:flex;align-items:center;justify-content:center;gap:.35rem;padding:6px 8px;font-size:10px; }
    .agent-work-menu-state { max-width:92px;overflow:hidden;text-overflow:ellipsis;color:var(--ui-text-muted);font-weight:500; }
    .agent-work-menu-dot { width:7px;height:7px;flex:none;border-radius:50%;background:var(--ui-text-muted); }
    .agent-work-menu-dot[data-state="active"] { background:var(--ui-success);box-shadow:0 0 0 3px color-mix(in srgb,var(--ui-success) 15%,transparent);animation:agent-work-pulse 1.5s ease-in-out infinite; }
    .agent-work-menu-dot[data-state="warning"] { background:var(--ui-warning); }
    .agent-work-menu-dot[data-state="error"] { background:var(--ui-danger); }
    @keyframes agent-work-pulse { 50% { opacity:.48;transform:scale(.82); } }
    .agent-work-menu-panel { width:min(92vw,420px);max-height:min(72dvh,560px); }
    .agent-work-menu-panel ol { margin:0;padding:0;list-style:none; }
    .agent-work-menu-panel li { display:flex;align-items:flex-start;justify-content:space-between;gap:.75rem;padding:.4rem .5rem;border:1px solid var(--ui-border);border-radius:9px;font-size:11px; }
    .agent-work-menu-panel { width:min(94vw,520px);max-height:min(76dvh,640px); }
    .agent-work-state-chip { display:inline-flex;align-items:center;gap:6px;width:max-content;max-width:100%;padding:4px 8px;border:1px solid var(--ui-border);border-radius:999px;background:var(--ui-bg);font-size:10px;font-weight:750; }
    .agent-work-state-chip::before { content:"";width:6px;height:6px;flex:none;border-radius:50%;background:var(--ui-text-muted); }
    .agent-work-state-chip[data-state="active"] { color:var(--ui-success);border-color:color-mix(in srgb,var(--ui-success) 42%,var(--ui-border)); }
    .agent-work-state-chip[data-state="active"]::before { background:var(--ui-success);box-shadow:0 0 0 3px color-mix(in srgb,var(--ui-success) 14%,transparent); }
    .agent-work-state-chip[data-state="warning"] { color:var(--ui-warning);border-color:color-mix(in srgb,var(--ui-warning) 42%,var(--ui-border)); }
    .agent-work-state-chip[data-state="warning"]::before { background:var(--ui-warning); }
    .agent-work-state-chip[data-state="error"] { color:var(--ui-danger);border-color:color-mix(in srgb,var(--ui-danger) 42%,var(--ui-border)); }
    .agent-work-state-chip[data-state="error"]::before { background:var(--ui-danger); }
    .agent-work-state-chip[data-state="success"] { color:var(--ui-success); }
    .agent-work-state-chip[data-state="success"]::before { background:var(--ui-success); }
    .agent-work-facts,.agent-work-host-metrics { display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:10px; }
    .agent-work-fact,.agent-work-host-metric { min-width:0;padding:8px 9px;border:1px solid var(--ui-border);border-radius:10px;background:var(--ui-bg); }
    .agent-work-fact-label,.agent-work-host-metric-label { display:block;color:var(--ui-text-muted);font-size:9px;line-height:1.35; }
    .agent-work-fact-value { display:block;margin-top:3px;overflow-wrap:anywhere;font-size:11px;font-weight:700; }
    .agent-work-host-metric-value { display:block;margin-top:3px;font-size:17px;font-weight:800;font-variant-numeric:tabular-nums; }
    .agent-work-menu-panel li.agent-work-task-row { display:grid; }
    .agent-work-task-row { display:grid;gap:5px;padding:8px 9px;border:1px solid var(--ui-border);border-radius:9px;background:var(--ui-bg); }
    .agent-work-task-heading { display:flex;align-items:center;justify-content:space-between;gap:8px; }
    .agent-work-task-status { flex:none;padding:2px 6px;border-radius:999px;background:var(--ui-surface-raised);color:var(--ui-text-muted);font-size:9px;font-weight:700; }
    .agent-work-task-row[data-state="leased"] .agent-work-task-status { color:var(--ui-success); }
    .agent-work-task-row[data-state="failed"] .agent-work-task-status { color:var(--ui-danger); }
    .agent-work-task-row[data-state="succeeded"] .agent-work-task-status { color:var(--ui-success); }
    .agent-work-task-dependencies { color:var(--ui-text-muted);font-size:9px;line-height:1.4; }
    @media (max-width:420px) { .agent-work-menu > summary { min-width:36px;padding-inline:5px; } #agentWorkLabel,#agentWorkState,#agentWorkChevron { display:none; } .agent-work-menu-panel { right:0;left:auto; } .agent-work-facts,.agent-work-host-metrics { gap:5px; } }
    @media (prefers-reduced-motion:reduce) { .agent-work-menu-dot[data-state="active"] { animation:none; } }
    .toolbar-menu-option { display:block;width:100%;padding:10px;text-align:left;border-radius:9px;font-size:12px; }
    .toolbar-menu-option:hover,.toolbar-menu-option:focus-visible { background:var(--ui-tiffany-soft);outline-color:var(--ui-tiffany); }
    .toolbar-menu-option strong { display:block;font-size:12px; }
    .toolbar-menu-option small { display:block;margin-top:3px;color:var(--ui-text-muted);font-size:10px;line-height:1.35;white-space:normal; }
    @media (max-width:380px) { .toolbar-menu > summary { padding:7px 6px;font-size:10px; } .toolbar-menu-option { padding:9px; } }
    @media (max-width:640px) {
      .app-header .header-icon { min-width:44px;min-height:44px;display:flex;align-items:center;justify-content:center; }
      #modeToolbar [role="group"] > button,#modeToolbar .toolbar-menu > summary,#modeToolbar .toolbar-menu-option { min-height:44px; }
      #modeToolbar .toolbar-menu > summary { display:flex;align-items:center; }
      #inputArea .composer-tool,#inputArea #sendBtn,#inputArea #stopBtn { min-width:44px;min-height:44px;display:grid;place-items:center; }
      #inputArea #userInput { min-height:44px; }
      body input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="hidden"]):not([type="button"]):not([type="submit"]):not([type="reset"]),
      body textarea,
      body select:not(.header-language-select) { font-size:16px!important; }
    }

    /* Keep the narrow-phone composer usable without shrinking touch targets. */
    @media (max-width:380px) {
      #inputArea { flex-wrap:wrap;align-items:stretch;column-gap:6px;row-gap:6px; }
      #inputArea .composer-tool { order:0;flex:0 0 44px; }
      #inputArea #userInput { order:1;flex:1 1 calc(100% - 52px);width:calc(100% - 52px);min-width:0; }
      #inputArea #sendBtn,#inputArea #stopBtn { order:2;flex:0 0 44px; }
    }
    @media (prefers-reduced-transparency:reduce) { .toolbar-menu-panel { background:var(--ui-surface);backdrop-filter:none;-webkit-backdrop-filter:none; } }

    .project-nav-heading { color:var(--ui-text);background:var(--ui-surface-raised);border:1px solid var(--ui-border); }
    .project-nav-heading:hover { background:var(--ui-tiffany-soft);border-color:var(--ui-tiffany); }
    .project-nav-unassigned { color:var(--ui-text-muted);background:color-mix(in srgb,var(--ui-surface) 82%,transparent); }
    .project-nav-unassigned:hover,.project-nav-unassigned.is-active { color:var(--ui-tiffany);background:var(--ui-tiffany-soft); }
    .project-nav-item { border:1px solid var(--ui-border);border-radius:11px;overflow:hidden;background:color-mix(in srgb,var(--ui-surface) 86%,transparent); }
    .project-nav-item[open] { border-color:color-mix(in srgb,var(--ui-tiffany) 55%,var(--ui-border)); }
    .project-nav-item > summary { display:flex;align-items:center;gap:8px;padding:10px 9px;cursor:pointer;list-style:none;font-size:12px; }
    .project-nav-item > summary::-webkit-details-marker { display:none; }
    .project-nav-item > summary:hover { background:var(--ui-tiffany-soft); }
    .project-nav-chats { padding:0 6px 6px 13px;display:grid;gap:4px; }
    #chatSection { border-color:var(--ui-border);background:color-mix(in srgb,var(--ui-surface) 60%,transparent); }
    .chat-section-summary { color:var(--ui-text); }
    #chatNavToggle[aria-expanded="true"] { border-bottom:1px solid var(--ui-border);color:var(--ui-tiffany);background:var(--ui-tiffany-soft); }
    #chatNavToggle[aria-expanded="false"] { color:var(--ui-text);background:transparent; }
    #projectNavigationList { max-height:min(38vh,420px);overflow-y:auto;overscroll-behavior:contain; }
    #chatList { min-height:5rem;max-height:min(38vh,420px); }
    .chat-list-empty-state { display:block;padding:12px;color:var(--ui-text-muted);font-size:11px;line-height:1.5; }
    #projectNavigationList .chat-row { min-height:38px; }
    #projectNavigationList .chat-row .chat-row-menu summary { width:30px;height:30px; }
    @media (prefers-reduced-transparency:reduce) { .project-nav-item,#chatSection { background:var(--ui-surface); } }

    .chat-action-dialog { background:color-mix(in srgb,var(--ui-surface) 94%,transparent);border:var(--ui-border-width) solid var(--ui-border);border-radius:var(--ui-radius-lg);backdrop-filter:blur(28px) saturate(160%);-webkit-backdrop-filter:blur(28px) saturate(160%);box-shadow:var(--ui-shadow-dialog); }
    .chat-action-dialog input,.chat-action-dialog select { border-color:var(--ui-border);color:var(--ui-text);min-height:44px; }
    .chat-action-dialog select option { color:#111827;background:#fff; }
    @media (prefers-reduced-transparency:reduce) { .chat-action-dialog { background:var(--ui-surface);backdrop-filter:none;-webkit-backdrop-filter:none; } }
    .chat-row-menu { position:relative; }
    .chat-row-menu[open] { z-index:120; }
    #chatRowMenuPageScrim { display:none;position:fixed;inset:0;z-index:49;background:rgba(0,0,0,.07); }
    #chatRowMenuSidebarScrim { display:none;position:absolute;inset:0;z-index:80;background:transparent;pointer-events:none; }
    body:has(#sidebar .chat-row[data-chat-id] .chat-row-menu[open]) #chatRowMenuPageScrim,
    body:has(#sidebar .chat-row[data-chat-id] .chat-row-menu[open]) #chatRowMenuSidebarScrim { display:block; }
    .chat-row-menu summary { list-style:none;display:grid;place-items:center;width:36px;height:36px;border:1px solid transparent;border-radius:10px;color:var(--ui-text-muted);font-size:19px;cursor:pointer; }
    .chat-row-menu summary::-webkit-details-marker { display:none; }
    .settings-actions { position:sticky;bottom:-1rem;z-index:5;display:grid;grid-template-columns:1fr 1fr;gap:.5rem;padding:.8rem 0 .25rem;background:linear-gradient(to bottom,transparent 0,var(--ui-surface) 14px,var(--ui-surface) 100%); }
    .settings-actions [data-action="download-recovery-backup"] { grid-column:1 / -1; }
    @media (max-width:420px) { .app-header { gap:.35rem!important;padding-inline:.5rem!important; } .header-chat-title { max-width:none; } }
    @media (max-width:360px) { .app-header { gap:.3rem!important;padding-inline:.45rem!important; } .clock-face { width:42px;height:42px; } .brand-wordmark { font-size:1rem!important; } .header-chat-title { max-width:none; } }
    .chat-row-menu[open] summary,.chat-row-menu summary:hover { background:var(--ui-tiffany-soft);border-color:var(--ui-border);color:var(--ui-tiffany); }
    .chat-row-menu-panel { position:fixed;left:0;top:0;right:auto;bottom:auto;z-index:121;width:min(190px,calc(100vw - 16px));max-height:min(70dvh,420px);overflow-y:auto;overscroll-behavior:contain;padding:5px;border:1px solid var(--ui-border);border-radius:14px;background:color-mix(in srgb,var(--ui-surface) 94%,transparent);backdrop-filter:blur(24px) saturate(150%);-webkit-backdrop-filter:blur(24px) saturate(150%);box-shadow:0 18px 50px rgb(0 0 0 / 38%); }
    .chat-row-menu-panel button { display:block;width:100%;padding:10px;border-radius:9px;text-align:left;font-size:12px; }
    .chat-row-menu-panel button:hover { background:var(--ui-tiffany-soft); }
    .chat-row-menu-panel button.danger { color:#fb7185; }
    .chat-row-menu-panel button.danger:hover { background:rgb(244 63 94 / 12%); }
    #userInput { scroll-margin-block:24px 180px; }
    @media (max-width:640px) { #userInput { font-size:16px!important;line-height:1.45; } .chat-row-menu-panel { width:min(190px,calc(100vw - 16px)); } }
    @media (prefers-reduced-transparency:reduce) { .chat-row-menu-panel { background:var(--ui-surface);backdrop-filter:none;-webkit-backdrop-filter:none; } }
    .language-menu { position:relative; }
    .language-menu summary { list-style:none;cursor:pointer;border:1px solid var(--ui-border);border-radius:10px; }
    .language-menu summary::-webkit-details-marker { display:none; }
    .language-menu-panel { position:absolute;right:0;top:calc(100% + 8px);z-index:80;min-width:130px;padding:5px;background:var(--ui-surface);border:1px solid var(--ui-border);border-radius:14px;box-shadow:0 16px 36px rgba(0,0,0,.25); }
    .language-menu-panel button { display:block;width:100%;padding:9px 10px;border-radius:9px;text-align:left;font-size:12px; }
    .language-menu-panel button[aria-pressed="true"] { color:var(--ui-tiffany);background:var(--ui-tiffany-soft); }
    .header-chat-title { max-width:none; }
    /* The composer stays in the normal flex layout at the bottom. Centering it on
       an empty chat caused iOS keyboard resizes to move the whole input surface. */
    #composerFooter { position:relative; flex-shrink:0; width:100%; }
    #composerFooter #inputArea { align-items:flex-end; }
    #inputArea { transition:gap 180ms ease; }
    #userInput { min-height:44px;max-height:min(35vh,320px);max-height:min(35dvh,320px); }
    @media (max-width:639px) {
      .clock-face { width:46px;height:46px; }
      .clock-digital { font-size:10px; }
      .header-chat-title { max-width:none; }
      .brand-subtitle { font-size:8px; }
      #composerFooter { padding-left:8px;padding-right:8px; }
      #userInput { max-height:min(30vh,240px);max-height:min(30dvh,240px); }
    }
    @media (max-width:360px) { #userInput { padding-left:4px;padding-right:4px; } }
    #sidebar { overflow-y:auto;overscroll-behavior:contain; }
    #sidebar > :not(#chatList):not(#chatSection):not(#projectPanel) { flex-shrink:0; }
    .sidebar-main-section { box-sizing:border-box;display:flex;flex-direction:column;gap:5px;flex:0 0 auto;height:auto;min-height:0;max-height:none;margin:6px 10px;padding:7px;border:1px solid var(--ui-border);border-radius:13px;background:var(--ui-surface); }
    .sidebar-section-header { display:flex;align-items:center;gap:5px;min-width:0; }
    .sidebar-section-toggle { flex:1 1 auto;min-width:0; }
    .sidebar-section-create { display:grid;place-items:center;flex:0 0 34px;width:34px;min-width:34px;height:34px;min-height:34px;padding:0;border-radius:9px;font-size:18px;line-height:1; }
    #projectPanel { flex:0 0 auto; }
    #projectPanel:has(#projectNavigationList:not(.hidden)) { flex:0 1 auto;max-height:min(42vh,390px);max-height:min(42dvh,390px); }
    #projectNavToggle { min-height:34px;padding:0 9px;border-radius:9px;text-align:left; }
    #projectNavigationList { flex:1 1 auto;min-height:0;max-height:min(34vh,300px);max-height:min(34dvh,300px);overflow-y:auto;overscroll-behavior:contain; }
    #projectNavigation { display:flex;flex:1;flex-direction:column;min-height:0;gap:8px; }
    #chatSection { flex:1 1 0;min-height:0;max-height:none; }
    #chatSection:has(#chatNavigationContent.hidden) { flex:0 0 auto; }
    #chatNavToggle { display:flex;flex:1 1 auto;align-items:center;justify-content:space-between;min-width:0;min-height:34px;padding:0 8px;border-radius:9px;text-align:left; }
    #chatNavigationContent { display:flex;flex:1 1 auto;flex-direction:column;min-height:0;gap:4px;overflow:hidden; }
    #chatNavigationContent.hidden { display:none; }
    #chatNavigationContent > .chat-primary-actions { display:grid;gap:4px;padding:0 2px; }
    #sidebar #chatList { display:flex;flex:1 1 auto;flex-direction:column;gap:3px;min-height:0;max-height:none;overflow-y:auto;overscroll-behavior:contain;padding:3px 4px; }
    #chatList .chat-row { display:flex;align-items:center;gap:4px;min-height:28px;padding:1px 4px;border-radius:9px; }
    #chatList .chat-row > [data-action="switch-chat"] { min-height:24px;padding:2px 6px;font-size:11px;line-height:1.3; }
    #chatList .chat-row .chat-row-menu summary { width:26px;height:26px; }
    #memoryPanel { border:0!important;background:transparent!important;padding:4px 6px;margin:6px 10px; }
    #memoryToolsDetails { border-color:transparent!important;background:transparent; }
    #memoryToolsDetails > summary { padding:7px 9px;font-size:10px;font-weight:600;color:var(--ui-text-muted);border-radius:8px; }
    #memoryToolsDetails > summary:hover { color:var(--ui-text);background:var(--ui-surface); }
    #memoryToolsDetails[open] { border-color:var(--ui-border)!important;background:var(--ui-surface); }
    #memoryToolsDetails[open] > summary { color:var(--ui-tiffany);border-bottom:1px solid var(--ui-border);border-radius:8px 8px 0 0; }
    .memory-group-summary { display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:40px;padding:8px 10px;cursor:pointer;list-style:none;font-size:11px;font-weight:700; }
    .memory-group-summary::-webkit-details-marker { display:none; }
    .memory-group-count,.memory-group-status { flex:0 0 auto;color:var(--ui-text-muted);font-size:9px;font-weight:600;font-variant-numeric:tabular-nums; }
    .memory-group-hint { margin:0;color:var(--ui-text-muted);font-size:10px;line-height:1.4; }
    .memory-item { display:block;margin:0 0 6px;border:1px solid var(--ui-border);border-radius:8px;background:var(--ui-surface);overflow:hidden; }
    .memory-item-summary { display:block;min-height:36px;padding:8px;cursor:pointer;list-style:none;color:var(--ui-text);font-size:11px;line-height:1.35;overflow-wrap:anywhere; }
    .memory-item-summary::-webkit-details-marker { display:none; }
    .memory-item[open] > .memory-item-summary { border-bottom:1px solid var(--ui-border); }
    .memory-item-meta { display:flex;flex-wrap:wrap;align-items:center;gap:5px 10px;padding:6px 8px 0;color:var(--ui-text-muted);font-size:9px;line-height:1.35; }
    .memory-item-actions { display:flex;justify-content:flex-end;gap:6px;padding:5px 8px 8px; }
    .memory-item-actions button { min-height:34px;padding:0 10px;border:1px solid var(--ui-border);border-radius:7px;color:var(--ui-text);font-size:10px;font-weight:650; }
    @media (max-width:640px) {
      .memory-item-actions button { min-height:44px; }
      #sidebar .sidebar-main-section { margin:5px 8px;padding:6px;gap:4px; }
      #sidebar .sidebar-section-create { flex-basis:44px;width:44px;min-width:44px;height:44px;min-height:44px; }
      #sidebar #projectNavToggle,#sidebar #chatNavToggle { min-height:44px; }
      #sidebar .chat-scope-back,#sidebar .project-nav-unassigned { display:flex;align-items:center;min-height:44px; }
      #sidebar .project-nav-unassigned { gap:8px;padding-inline:10px; }
      #sidebar #memoryToolsDetails > summary,.memory-group-summary,.memory-item-summary { min-height:44px; }
      #sidebar #memoryToolsDetails > summary { display:flex;align-items:center; }
      #projectNavigationList .project-nav-select { min-height:44px; }
      #projectNavigationList .project-row-menu summary.project-nav-settings { flex-basis:44px;width:44px;height:44px; }
      #chatList .chat-row { min-height:44px;padding:2px 5px; }
      #chatList .chat-row > [data-action="switch-chat"] { min-height:44px; }
      #chatList .chat-row .chat-row-menu summary { width:44px;height:44px; }
    }
    .project-create-row { color:#b8f5ec;background:color-mix(in srgb,#0d9488 13%,var(--ui-surface));border:1px solid color-mix(in srgb,#0d9488 45%,var(--ui-border)); }
    .chat-create-row { color:var(--ui-tiffany);background:color-mix(in srgb,var(--ui-tiffany) 13%,var(--ui-surface));border:1px solid color-mix(in srgb,var(--ui-tiffany) 35%,var(--ui-border)); }
    .chat-scope-back { min-height:36px;padding:0 10px;border-radius:9px;color:var(--ui-text-muted);font-size:11px;text-align:left; }
    .project-nav-item { display:flex;align-items:center;gap:4px;padding:1px;border:1px solid var(--ui-border);border-radius:9px;background:color-mix(in srgb,var(--ui-surface) 86%,transparent); }
    .project-nav-item.is-active { border-color:var(--ui-tiffany);background:var(--ui-tiffany-soft); }
    .project-nav-select { display:flex;align-items:center;justify-content:space-between;gap:8px;flex:1;min-width:0;min-height:24px;padding:0 6px;border-radius:7px;text-align:left;font-size:11px;color:var(--ui-text); }
    .project-nav-count { flex-shrink:0;color:var(--ui-text-muted);font-size:10px;font-variant-numeric:tabular-nums; }
    .project-nav-settings { display:grid;place-items:center;flex:0 0 24px;width:24px;height:24px;border-radius:7px;color:var(--ui-text-muted);font-size:18px;line-height:1; }
    .project-row-menu summary.project-nav-settings { flex:0 0 24px;width:24px;height:24px; }
    .project-nav-settings:hover,.project-row-menu[open] .project-nav-settings { color:var(--ui-tiffany);background:var(--ui-tiffany-soft); }
    .project-row-menu-panel button { min-height:40px; }
    @media (max-width:640px) {
      .project-row-menu-panel button,
      .chat-row-menu-panel button,
      .language-menu-panel button,
      .toolbar-menu-panel .toolbar-menu-option,
      .composer-popover-option,
      .voice-menu-option,
      .request-project-choice { min-height:44px; }
      .request-project-choice { align-items:center; }
      .draft-attachment-remove { display:grid;place-items:center;min-width:44px;min-height:44px;padding:0; }
    }
    #projectCreateModal section { background:var(--ui-surface); }
    #chatBox, #memoryBox { color:var(--ui-text); }
    #sidebar .border-b, #sidebar .border-t, header, footer, #searchStatus { border-color:var(--ui-border)!important; }
    #settingsModal input, #settingsModal textarea, #settingsModal select, #userInput, #memoryInput,
    #chatList button, #sidebar .bg-gray-900, #chatBox .bg-gray-800 { border-color:var(--ui-border)!important; }
    #settingsModal input, #settingsModal textarea, #settingsModal select, #userInput, #memoryInput,
    #sidebar .bg-gray-900 { background:var(--ui-bg)!important; color:var(--ui-text)!important; }
    #settingsModal label, #settingsModal p { color:var(--ui-text-muted)!important; }
    :where(button,input,textarea,select,summary,a[href],[role="button"],[tabindex]):focus-visible { outline:var(--ui-focus-width) solid var(--ui-tiffany)!important;outline-offset:var(--ui-focus-offset); }
    button { transition:color var(--motion-fast) var(--motion-ease),background-color var(--motion-fast) var(--motion-ease),border-color var(--motion-fast) var(--motion-ease),opacity var(--motion-fast) var(--motion-ease),transform var(--motion-fast) var(--motion-ease); }
    button:active:not(:disabled) { transform:translateY(1px); }
    .motion-accent { position:relative; isolation:isolate; overflow:hidden; }
    .motion-accent::after { content:""; position:absolute; z-index:1; pointer-events:none; inset:auto auto 0 0; width:30%; height:2px; border-radius:999px; background:linear-gradient(90deg,transparent,var(--ui-tiffany) 48%,var(--ui-tiffany-bright) 58%,transparent); opacity:0; transform:translateX(-130%); }
    .motion-active.motion-accent::after { opacity:.95; animation:tiffany-sweep 1450ms var(--motion-ease) infinite; }
    @keyframes tiffany-sweep { from { transform:translateX(-130%); } to { transform:translateX(430%); } }
    .status-thinking-dots { display:inline-flex; align-items:center; gap:4px; margin-left:.15rem; }
    .status-thinking-dots > span { width:4px; height:4px; flex:0 0 4px; border-radius:50%; background:var(--ui-tiffany); opacity:.32; }
    .status-thinking-dots.is-active > span { animation:tiffany-dot 1200ms ease-in-out infinite; }
    .status-thinking-dots.is-active > span:nth-child(2) { animation-delay:140ms; }
    .status-thinking-dots.is-active > span:nth-child(3) { animation-delay:280ms; }
    @keyframes tiffany-dot { 0%,100% { opacity:.28; transform:translateY(0); } 50% { opacity:.95; transform:translateY(-2px); } }
    .roadmap-ticker { overflow:hidden; border:1px solid var(--ui-border); border-radius:999px; background:var(--ui-surface); color:var(--ui-tiffany); }
    .roadmap-ticker-track { display:inline-block; min-width:max-content; padding:4px 1.5rem; animation:roadmap-marquee 22s linear infinite; will-change:transform; }
    @keyframes roadmap-marquee { from { transform:translateX(100%); } to { transform:translateX(-100%); } }

    /* UI §8.15: center status messaging without faking progress or overriding reduced motion. */
    #searchStatus { justify-content: center; flex-wrap: wrap; text-align: center; }
    #statusText { text-align: center; }
    #searchStatus[data-tone="neutral"] #statusText { color:var(--ui-text-muted); }
    #searchStatus[data-tone="info"] #statusText { color:var(--ui-info); }
    #searchStatus[data-tone="success"] #statusText { color:var(--ui-success); }
    #searchStatus[data-tone="warning"] #statusText { color:var(--ui-warning); }
    #searchStatus[data-tone="error"] #statusText { color:var(--ui-danger); }
    #thinkingTime { margin-left: 0 !important; }
    .roadmap-ticker { display: flex; justify-content: center; text-align: center; }
    .roadmap-ticker-track { text-align: center; }
    .roadmap-note { margin:.35rem 0 0; color:var(--ui-text-muted); font-size:10px; line-height:1.45; }
    html[data-motion="reduced"] .roadmap-ticker-track, html[data-motion="off"] .roadmap-ticker-track { animation:none!important; transform:none!important; }
    @media (prefers-reduced-motion:reduce) { .roadmap-ticker-track { animation:none!important; transform:none!important; padding-inline:.75rem; white-space:normal; } }
    html[data-motion="reduced"] .motion-active.motion-accent::after,
    html[data-motion="off"] .motion-active.motion-accent::after,
    html[data-motion="reduced"] .status-thinking-dots.is-active > span,
    html[data-motion="off"] .status-thinking-dots.is-active > span { animation:none!important; transform:none!important; }
    html[data-motion="reduced"] .motion-active.motion-accent::after { opacity:.7; }
    html[data-motion="reduced"] .prompt-pencil[aria-pressed="true"],
    html[data-motion="reduced"] .voice-menu { animation:none!important; }
    html[data-motion="off"] .motion-active.motion-accent::after { opacity:0; }
    html[data-motion="off"] *, html[data-motion="off"] *::before, html[data-motion="off"] *::after { animation:none!important; transition:none!important; }
    @media (prefers-reduced-motion:reduce) {
      html:not([data-motion="on"]) *, html:not([data-motion="on"]) *::before, html:not([data-motion="on"]) *::after {
        scroll-behavior:auto!important; animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important;
      }
      html:not([data-motion="on"]) .motion-active.motion-accent::after { opacity:.7; animation:none!important; transform:none!important; }
    }
    html[data-theme="light"] .bg-gray-950, html[data-theme="light"] .bg-gray-900,
    html[data-theme="light"] .bg-gray-800, html[data-theme="light"] .bg-gray-700 { background:var(--ui-surface)!important; }
    html[data-theme="light"] .border-gray-800, html[data-theme="light"] .border-gray-700,
    html[data-theme="light"] .border-gray-600 { border-color:var(--ui-border)!important; }
    html[data-theme="light"] .text-white, html[data-theme="light"] .text-gray-100,
    html[data-theme="light"] .text-gray-200, html[data-theme="light"] .text-gray-300 { color:var(--ui-text)!important; }
    html[data-theme="light"] .text-gray-400, html[data-theme="light"] .text-gray-500 { color:var(--ui-text-muted)!important; }
    html[data-theme="dark"] .text-gray-500 { color:var(--ui-text-muted)!important; }
    html[data-theme="light"] .assistant-content blockquote { color:var(--ui-text-muted)!important; border-color:var(--ui-border)!important; }
    html[data-theme="light"] .assistant-content th, html[data-theme="light"] .assistant-content td { border-color:var(--ui-border)!important; }
    html[data-theme="light"] .code-block pre, html[data-theme="light"] .code-output { background:var(--ui-surface-raised)!important; color:var(--ui-text)!important; border-color:var(--ui-border)!important; }
    html[data-theme="light"] .assistant-content a { color:var(--ui-link)!important; }
    html[data-reading-contrast="high"] .text-gray-300, html[data-reading-contrast="high"] .text-gray-400, html[data-reading-contrast="high"] .text-gray-500,
    html[data-reading-contrast="high"] .assistant-content blockquote, html[data-reading-contrast="high"] .message-model-meta { color:var(--ui-text-muted)!important; }
    html[data-reading-contrast="high"] .assistant-content a { color:var(--ui-link)!important; }
    :is(button,input,select,textarea):disabled, [aria-disabled="true"] { color:var(--ui-text-muted)!important; }
    html[data-reading-contrast="high"] :is(button,input,select,textarea):disabled, html[data-reading-contrast="high"] [aria-disabled="true"] { color:var(--ui-text-muted)!important; }
    .field-error { color:var(--ui-danger); }
    .assistant-content blockquote { color:var(--ui-text-muted); border-color:var(--ui-border); }
    @media (max-width:639px) {
      #settingsModal { padding:max(env(safe-area-inset-top),.5rem) .5rem max(env(safe-area-inset-bottom),.5rem)!important; }
      #settingsModal > .settings-surface { max-height:calc(100dvh - 1rem)!important; max-width:none!important; border-radius:14px!important; }
      #chatBox { padding:.75rem!important; }
      #inputArea { gap:.4rem!important; }
      #sendBtn,#stopBtn { padding:.7rem .8rem!important; }
    }
    @media (max-width:639px) {
      #projectCreateModal,#settingsModal,#messageViewerModal,#chatActionModal,#functionPanelModal,#traceModal {
        padding-top:max(env(safe-area-inset-top),.5rem)!important;
        padding-right:.5rem!important;
        padding-bottom:max(env(safe-area-inset-bottom),.5rem)!important;
        padding-left:.5rem!important;
      }
      #projectCreateModal > section,
      #settingsModal > .settings-surface,
      #messageViewerModal > section,
      #chatActionModal > .chat-action-dialog,
      #functionPanelModal > .function-panel-surface,
      #traceModal > div {
        max-height:calc(100dvh - max(env(safe-area-inset-top),.5rem) - max(env(safe-area-inset-bottom),.5rem))!important;
      }
      #chatActionModal > .chat-action-dialog { overflow-y:auto;overscroll-behavior:contain; }
      #functionPanelModal .function-panel-surface > header,
      #traceModal > div > div:first-child {
        position:sticky;top:-.75rem;z-index:5;
        margin:-.75rem -.75rem 0;padding:.75rem;
        background:var(--ui-surface);border-bottom:1px solid var(--ui-border);
        backdrop-filter:blur(14px);
      }
    }
      .message-actions{display:flex;align-items:center;gap:6px;margin-top:1px;min-height:28px;opacity:.9}
    .message-actions button,.message-viewer-actions button{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:6px;border:1px solid var(--ui-border);border-radius:12px;color:var(--ui-text-muted);background:var(--ui-surface-raised);font-size:18px;line-height:1}
    .message-actions button:hover,.message-viewer-actions button:hover{color:var(--ui-tiffany);border-color:var(--ui-tiffany);background:var(--ui-tiffany-soft)}
    .message-viewer-actions button[hidden]{display:none!important}
    .message-viewer-surface{background:var(--ui-surface);border:1px solid var(--ui-border);box-shadow:0 24px 80px rgb(0 0 0 / 50%);color:var(--ui-text)}
    .message-viewer-content{min-height:0;flex:1;overflow-y:auto;overscroll-behavior:contain;user-select:text;-webkit-user-select:text;overflow-wrap:anywhere;white-space:normal;padding:8px 4px 16px;line-height:1.65;font-size:14px;color:var(--ui-text)}
    .message-viewer-content pre,.message-viewer-content table{max-width:100%;overflow:auto}
    .message-viewer-content .plain-message{white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text}
    .jump-to-latest{position:fixed;z-index:35;right:14px;bottom:max(calc(env(safe-area-inset-bottom) + 6.5rem),6.5rem);min-width:44px;min-height:44px;border-radius:14px;border:1px solid color-mix(in srgb,var(--ui-tiffany) 42%,var(--ui-border));background:var(--ui-surface-raised);color:var(--ui-tiffany);font-size:24px;box-shadow:0 5px 22px rgb(0 0 0 / 24%)}
    :root { --ui-control-compact:32px; --ui-control-standard:40px; --ui-control-touch:44px; --ui-control-gap:8px; --ui-control-font:12px; --ui-control-icon:18px; }
    /* Shared Functions panel primitives: theme-aware surfaces, actions and truthful states. */
    #functionPanelModal .function-panel-surface { background:var(--ui-surface);border:1px solid var(--ui-border);border-radius:var(--ui-radius-lg);color:var(--ui-text);box-shadow:0 24px 72px rgb(0 0 0 / 28%); }
    #functionPanelModal .function-panel-card { background:var(--ui-surface-raised);border:1px solid var(--ui-border);border-radius:var(--ui-radius-md);color:var(--ui-text); }
    #functionPanelModal .function-panel-muted { color:var(--ui-text-muted); }
    #functionPanelModal .function-panel-value { display:inline-flex;align-items:center;min-height:var(--ui-control-compact);border:1px solid var(--ui-border);border-radius:var(--ui-radius-sm);background:var(--ui-surface);color:var(--ui-info); }
    #functionPanelModal .function-panel-action { display:inline-flex;align-items:center;justify-content:center;gap:.45rem;min-width:var(--ui-control-touch);min-height:var(--ui-control-touch);padding:.5rem .75rem;border:1px solid var(--ui-border);border-radius:var(--ui-radius-sm);background:var(--ui-surface-raised);color:var(--ui-text);font-size:var(--ui-control-font);font-weight:650;line-height:1.3;text-align:center; }
    #functionPanelModal .function-panel-action:hover:not(:disabled) { border-color:var(--ui-tiffany);background:var(--ui-tiffany-soft);color:var(--ui-text); }
    #functionPanelModal .function-panel-action-primary { background:var(--ui-primary);border-color:transparent;color:#fff; }
    #functionPanelModal .function-panel-action-primary:hover:not(:disabled) { background:color-mix(in srgb,var(--ui-primary) 86%,var(--ui-text));color:#fff; }
    #functionPanelModal .function-panel-action-secondary { background:var(--ui-surface-raised);color:var(--ui-text-muted); }
    #functionPanelModal .function-panel-close { flex:0 0 auto;width:var(--ui-control-touch);padding:.35rem; }
    #functionPanelModal .function-panel-footer { border-color:var(--ui-border); }
    #functionPanelModal .function-panel-notice { border:1px solid var(--ui-border);border-radius:var(--ui-radius-md);background:color-mix(in srgb,var(--ui-info) 7%,var(--ui-surface));color:var(--ui-text); }
    #functionPanelModal .function-panel-notice-warning { border-color:color-mix(in srgb,var(--ui-warning) 34%,var(--ui-border));background:color-mix(in srgb,var(--ui-warning) 8%,var(--ui-surface)); }
    #functionPanelModal .function-panel-notice-title { color:var(--ui-warning); }
    #functionPanelModal .function-panel-field { background:var(--ui-bg)!important;color:var(--ui-text)!important;border-color:var(--ui-border)!important; }
    #functionPanelModal .function-panel-field:focus { border-color:var(--ui-tiffany)!important;box-shadow:0 0 0 var(--ui-focus-width) var(--ui-tiffany-soft)!important; }
    @media (prefers-reduced-transparency:reduce) { #functionPanelModal .function-panel-surface { box-shadow:0 12px 36px rgb(0 0 0 / 18%); } }
    .header-icon { display:inline-flex;align-items:center;justify-content:center;min-width:var(--ui-control-touch);min-height:var(--ui-control-touch);padding:.35rem;border:1px solid var(--ui-border);border-radius:var(--ui-radius-sm);font-size:var(--ui-control-icon);line-height:1; }
    .header-preferences { display:flex;align-items:center;gap:4px;flex:0 0 auto; }
    .header-chat-title { padding:5px 9px;border:1px solid var(--ui-border);border-radius:12px;background:color-mix(in srgb,var(--ui-surface-raised) 78%,transparent); }
    .brand-wordmark { font-family:ui-rounded,"Arial Rounded MT Bold",system-ui,sans-serif;font-weight:900;letter-spacing:-.075em;transform:rotate(-2deg) skewX(-3deg);text-shadow:1px 1px 0 color-mix(in srgb,var(--ui-tiffany) 20%,transparent); }
    .clock-face { width:58px;height:58px; }
    .header-language-select { min-width:48px;min-height:44px;padding:0 5px;border:1px solid var(--ui-border);border-radius:10px;background:var(--ui-surface-raised);color:var(--ui-text);font-size:11px;font-weight:700;text-align:center; }
    .composer-stop:not(.hidden) { background:var(--ui-surface-raised)!important;color:var(--ui-text)!important;border:1px solid var(--ui-border)!important; }
    .composer-stop:not(.hidden):hover { background:var(--ui-tiffany-soft)!important;border-color:var(--ui-tiffany)!important;color:var(--ui-tiffany)!important; }
    #modeToolbar [role="group"] > button,#modeToolbar .toolbar-menu > summary { min-height:38px;padding-block:.35rem; }
    @media (max-width:768px) { #modeToolbar [role="group"] > button,#modeToolbar .toolbar-menu > summary { min-height:44px; } }
    .header-chat-title { flex:1 1 0%;min-width:0;max-width:none; }
    .clock-shell { flex:0 0 auto; }
    #agentWorkSummary { display:inline-flex;align-items:center;justify-content:center;gap:.3rem;min-width:44px;min-height:44px; }
    @media (max-width:420px) {
      .app-header { gap:4px!important;padding-inline:8px!important; }
      .header-preferences { gap:3px; }
      .header-language-select { min-width:44px;min-height:44px;padding:0 3px; }
      .brand-wordmark { font-size:16px; }
      .clock-face { width:50px;height:50px; }
      #agentWorkLabel,#agentWorkState { display:none!important; }
      #agentWorkSummary { width:44px;min-width:44px;max-width:44px;min-height:44px;padding:0;gap:3px; }
      #agentWorkChevron { display:none; }
    }


    /* UI §8.14: prevent long-press selection on controls without disabling copyable content. */
    button, [role="button"], summary {
      -webkit-user-select: none;
      user-select: none;
      -webkit-touch-callout: none;
      touch-action: manipulation;
    }
    input, textarea, select, [contenteditable="true"], .assistant-content, .chat-bubble, .message-viewer-content {
      -webkit-user-select: text;
      user-select: text;
      -webkit-touch-callout: default;
    }
    /* UI §8.17: user-controlled message typography; semantic colors stay theme-aware. */
    .chat-bubble, .assistant-content, .message-viewer-content { font-size:var(--reading-font-size,15px)!important; line-height:var(--reading-line-height,1.6)!important; }
    .chat-bubble :where(p,li,blockquote,td,th), .assistant-content :where(p,li,blockquote,td,th), .message-viewer-content :where(p,li,blockquote,td,th) { font-size:inherit!important; line-height:inherit!important; }
    /* 320px mobile polish: keep the full header reachable and don't render idle Stop. */
    @media (max-width:360px) {
      .app-header { gap:2px!important;padding-inline:4px!important; }
      .app-header .clock-face { width:36px!important;height:36px!important; }
      .app-header .brand-wordmark { font-size:14px!important; }
      .app-header .header-preferences { gap:0!important; }
      .app-header .header-chat-title { min-width:0;padding:2px 4px!important; }
    }
    @media (max-width:640px) {
      #inputArea #stopBtn.hidden { display:none!important; }
    }

    /* aLandi-project-settings-mobile-sheet */
    @media (max-width:640px) {
      #projectSettingsModal {
        align-items:stretch;
        padding:0;
        padding-top:env(safe-area-inset-top,0px);
        padding-bottom:env(safe-area-inset-bottom,0px);
      }
      #projectSettingsModal > section {
        width:100%;
        max-width:none;
        height:100%;
        max-height:100%;
        min-height:0;
        border-radius:0;
        border-left:0;
        border-right:0;
        padding:10px 12px 14px;
        overscroll-behavior:contain;
      }
      #projectSettingsModal > section > header {
        top:0;
        margin:-10px -12px 10px;
        padding:calc(8px + env(safe-area-inset-top,0px)) 12px 9px;
        min-height:52px;
      }
      #projectSettingsModal .settings-group {
        padding:10px;
        gap:8px;
      }
      #projectSettingsModal .settings-group h3 {
        font-size:13px;
        line-height:1.35;
      }
      #projectSettingsModal input:not([type="checkbox"]),
      #projectSettingsModal textarea,
      #projectSettingsModal select { min-height:44px; }
      #projectSettingsModal textarea { min-height:88px; }
      #projectSettingsModal button { min-height:40px; }
      #projectSettingsModal details > summary { min-height:44px; }
    }
    @media (max-width:380px) {
      #projectSettingsModal > section { padding-inline:9px; }
      #projectSettingsModal > section > header { margin-inline:-9px;padding-inline:9px; }
      #projectSettingsModal .settings-group { padding:8px; }
    }
    /* aLandi mobile interaction layer: compact visual density, generous hit area. */
    @media (max-width:640px) {
      .chat-row-menu-panel button,
      .project-row-menu-panel button,
      .toolbar-menu-option,
      .composer-popover-option,
      .voice-menu-option,
      .request-project-choice {
        min-height:44px;
      }
      .request-project-choice { align-items:center; }
      .draft-attachment-remove {
        display:grid;place-items:center;
        min-width:44px;min-height:44px;padding:0;
      }
      .chat-row-menu-panel button,
      .project-row-menu-panel button,
      .toolbar-menu-option { padding-inline:12px; }
      .composer-popover-option { gap:9px;padding:10px 12px; }
      .voice-menu-option { gap:10px;padding:10px 12px; }
      .request-project-choice { gap:10px;padding:9px 10px; }
      .chat-row-menu-panel,
      .project-row-menu-panel,
      .toolbar-menu-panel,
      .composer-popover,
      .context-popover { max-width:calc(100vw - 16px); }
    }
    @media (max-width:380px) {
      .chat-row-menu-panel button,
      .project-row-menu-panel button,
      .toolbar-menu-option { font-size:12px; }
      .composer-popover-option strong,
      .voice-menu-option strong { font-size:12px; }
    }
    @media (prefers-reduced-motion:reduce) {
      .chat-row-menu-panel,
      .project-row-menu-panel,
      .toolbar-menu-panel,
      .composer-popover,
      .context-popover { animation:none!important;transition:none!important; }
    }
  
    /* Root control system: shared semantic states, keyboard focus and responsive density. */
    .skip-link { position:fixed;top:max(env(safe-area-inset-top),.5rem);left:.75rem;z-index:1000;transform:translateY(calc(-100% - 1rem));padding:.7rem 1rem;border:2px solid var(--ui-tiffany);border-radius:var(--ui-radius-sm);background:var(--ui-surface-raised);color:var(--ui-text);font-size:var(--ui-font-size-sm);font-weight:700;box-shadow:var(--ui-shadow-overlay); }
    .skip-link:focus { transform:translateY(0);outline:3px solid var(--ui-tiffany);outline-offset:3px; }
    :where(button,a,input,textarea,select,summary,[role="button"],[tabindex]:not([tabindex="-1"])):focus-visible {
      outline:var(--ui-focus-width) solid var(--ui-tiffany)!important;outline-offset:var(--ui-focus-offset);
    }
    html[data-reading-contrast="high"] :where(button,input,textarea,select,summary,[role="button"]):focus-visible { outline:3px solid var(--ui-tiffany)!important;outline-offset:3px!important; }
    html[data-reading-contrast="high"] :is(button,input,textarea,select,summary,[role="button"]) { border-color:color-mix(in srgb,var(--ui-text) 45%,var(--ui-border))!important; }
    html[data-reading-contrast="high"] .assistant-content a { text-decoration-thickness:.12em;text-underline-offset:.18em; }
    :where(button,a,summary,[role="button"]) { touch-action:manipulation; }
    button:not(:disabled):active,[role="button"]:not([aria-disabled="true"]):active { transform:translateY(1px); }
    button:disabled,[role="button"][aria-disabled="true"] { opacity:.48;cursor:not-allowed;filter:none;transform:none; }
    [aria-busy="true"] { cursor:progress; }
    input[aria-invalid="true"],textarea[aria-invalid="true"],select[aria-invalid="true"] {
      border-color:var(--ui-danger)!important;
      box-shadow:0 0 0 1px color-mix(in srgb,var(--ui-danger) 24%,transparent)!important;
    }
    .field-error:not(.hidden) { display:block;margin-top:4px;color:var(--ui-danger)!important;font-size:11px;line-height:1.4; }
    :where(label) { color:var(--ui-text-muted); }
    :where(input,textarea,select) { accent-color:var(--ui-tiffany); }
    :where(input,textarea,select):disabled {
      opacity:.58;cursor:not-allowed;
      background-color:color-mix(in srgb,var(--ui-surface-raised) 70%,var(--ui-bg))!important;
    }
    #modeToolbar { background:var(--ui-surface)!important;border-color:var(--ui-border)!important;color:var(--ui-text); }
    #modeToolbar [role="group"] { border:1px solid var(--ui-border);background:var(--ui-bg)!important; }
    #modeToolbar [role="group"] > button {
      min-height:36px;border:1px solid transparent;color:var(--ui-text-muted);line-height:1.25;
    }
    #modeToolbar [role="group"] > button[aria-pressed="true"] {
      background:var(--ui-primary)!important;color:#fff!important;
      border-color:color-mix(in srgb,var(--ui-primary) 78%,white);
      box-shadow:0 2px 10px color-mix(in srgb,var(--ui-primary) 20%,transparent);
    }
    #modeToolbar .toolbar-menu > summary {
      min-height:38px;display:flex;align-items:center;justify-content:space-between;gap:6px;
      border-color:var(--ui-border);background:var(--ui-surface-raised);color:var(--ui-text);
    }
    #modeToolbar .toolbar-menu-panel { max-height:min(56dvh,460px);overscroll-behavior:contain;scrollbar-gutter:stable; }
    #modeToolbar .toolbar-menu-option { min-height:42px;border:1px solid transparent; }
    #modeToolbar .toolbar-menu-option:focus-visible { background:var(--ui-tiffany-soft);border-color:var(--ui-tiffany); }
    #composerFooter { background:color-mix(in srgb,var(--ui-surface) 96%,transparent)!important;border-color:var(--ui-border)!important; }
    #inputArea .composer-tool { min-width:40px;min-height:40px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto; }
    #inputArea #userInput { min-width:0;border-color:var(--ui-border);background:var(--ui-bg);color:var(--ui-text); }
    #inputArea #userInput::placeholder { color:var(--ui-text-muted);opacity:.78; }
    #inputArea #sendBtn {
      border:1px solid color-mix(in srgb,var(--ui-primary) 70%,var(--ui-border));
      background:var(--ui-primary);color:#fff;font-weight:700;
    }
    #inputArea #sendBtn:disabled { background:var(--ui-surface-raised);color:var(--ui-text-muted); }
    #inputArea #stopBtn:not(.hidden) {
      border:1px solid color-mix(in srgb,var(--ui-danger) 50%,var(--ui-border));
      background:color-mix(in srgb,var(--ui-danger) 12%,var(--ui-surface));color:var(--ui-danger);
    }
    #sidebar .sidebar-section-toggle:focus-visible,#sidebar .sidebar-section-create:focus-visible,
    #sidebar .project-nav-settings:focus-visible,#sidebar .chat-row-menu summary:focus-visible {
      outline-color:var(--ui-tiffany)!important;outline-offset:2px;
    }
    #chatList .chat-row:focus-within,#projectNavigationList .project-nav-item:focus-within {
      border-color:color-mix(in srgb,var(--ui-tiffany) 40%,var(--ui-border));
    }
    #settingsModal .settings-subpanel > summary { min-height:42px;display:flex;align-items:center;gap:8px; }
    #settingsModal .settings-subpanel > summary:focus-visible { outline-offset:-3px;border-radius:10px; }
    .toast { padding:10px 14px; }
    .toast.toast-error { border-color:var(--ui-danger); }
    @media (max-width:640px) {
      #modeToolbar { padding:6px 8px!important; }
      #modeToolbar > div { min-width:0; }
      #modeToolbar [role="group"] > button,#modeToolbar .toolbar-menu > summary,#modeToolbar .toolbar-menu-option { min-height:44px; }
      #modeToolbar .toolbar-menu-panel { max-height:min(52dvh,400px); }
      #inputArea .composer-tool,#inputArea #sendBtn,#inputArea #stopBtn { min-width:44px;min-height:44px; }
      #inputArea #userInput { min-height:44px;font-size:16px!important; }
      #sidebar .sidebar-section-toggle,#sidebar .sidebar-section-create,
      #sidebar .project-row-menu summary,#sidebar .chat-row-menu summary { min-height:44px; }
      #settingsModal .settings-subpanel > summary { min-height:48px; }
      .toast { bottom:calc(env(safe-area-inset-bottom) + 5.8rem);max-width:calc(100vw - 24px); }
    }
    @media (forced-colors:active) {
      :where(button,a,input,textarea,select,summary,[role="button"]):focus-visible { outline:2px solid Highlight!important;outline-offset:2px; }
      input[aria-invalid="true"],textarea[aria-invalid="true"],select[aria-invalid="true"] { border:2px solid Mark!important; }
      #modeToolbar [role="group"] > button[aria-pressed="true"] { outline:1px solid Highlight;outline-offset:-2px; }
    }
    @media (prefers-reduced-motion:reduce) {
      button:not(:disabled):active,[role="button"]:not([aria-disabled="true"]):active { transform:none; }
    }


    /* Root landing acceptance: balanced navigation, mobile targets and safe-area sheets. */
    #projectPanel { flex:1 1 0!important;min-height:0;max-height:none!important;overflow:hidden; }
    #projectPanel:has(#projectNavigationList:not(.hidden)) { flex:1 1 0!important;max-height:none!important; }
    #projectPanel:has(#projectNavigationList.hidden) { flex:0 0 auto!important; }
    #projectNavigationList { max-height:min(34dvh,300px)!important;overflow-y:auto!important;overscroll-behavior:contain; }
    #chatSection { flex:1 1 0!important;min-height:0; }
    #functionPanelModal > section { max-height:calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 24px);overflow-y:auto; }
    @media (max-width:640px) {
      #projectSettingsModal { padding:0!important;align-items:stretch!important;justify-content:stretch!important; }
      #projectSettingsModal > section { width:100%;max-width:none;height:100dvh;max-height:100dvh;border-radius:0;padding-bottom:calc(1rem + env(safe-area-inset-bottom)); }
      #projectSettingsModal > section > header { padding-top:calc(.75rem + env(safe-area-inset-top)); }
      #projectSettingsModal input:not([type="checkbox"]),#projectSettingsModal select,#projectSettingsModal textarea { min-height:44px;font-size:16px!important; }
      #projectSettingsModal details > summary { min-height:44px; }
      #projectNavToggle,#chatNavToggle { min-height:44px; }
      #projectPanel .sidebar-section-create { width:44px;min-width:44px;height:44px;min-height:44px; }
      #projectPanel [data-action="open-project-create"],#chatSection [data-action="new-chat"],#projectlessNavButton,#memoryToolsDetails > summary { min-height:44px; }
      #projectNavigationList .project-nav-select,#chatList .chat-row [data-action="switch-chat"] { min-height:44px; }
      #projectNavigationList .chat-row .chat-row-menu summary,#chatList .chat-row .chat-row-menu summary { width:44px;height:44px;min-width:44px;min-height:44px; }
      .chat-row-menu-panel button,#attachmentMenu .composer-popover-option,#requestContextMenu .request-project-choice,#voiceMenu .voice-menu-option { min-height:44px; }
    }
    @media (max-width:380px) {
      #inputArea { align-items:stretch; }
      #inputArea .composer-tool { width:44px;min-width:44px;height:44px;min-height:44px;flex:0 0 44px;align-self:stretch; }
    }

    /* aLandi compact interaction pass: compact visual controls, preserved touch hit areas. */
    .app-header { gap:6px!important; padding-block:6px!important; }
    .app-header .header-icon { position:relative;min-width:30px;min-height:30px;width:30px;height:30px;padding:0;font-size:14px; }
    .app-header .header-icon::before { content:"";position:absolute;inset:-7px; }
    .header-language-select { min-width:42px;min-height:36px;height:36px;font-size:10px; }
    .header-chat-title { padding:3px 7px; }
    .clock-face { width:46px;height:46px; }
    .brand-wordmark { font-size:16px; }
    .agent-work-dock { position:fixed;z-index:72;top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 132px);left:12px;right:auto; }
    .agent-work-dock #agentWorkMenu { position:relative; }
    .agent-work-dock #agentWorkSummary { position:relative;width:30px;min-width:30px;height:30px;min-height:30px;padding:0;border:1px solid var(--ui-border);border-radius:11px;background:color-mix(in srgb,var(--ui-surface) 82%,transparent);backdrop-filter:blur(16px);box-shadow:0 5px 20px rgb(0 0 0 / 18%); }
    .agent-work-dock #agentWorkSummary::before { content:"";position:absolute;inset:-7px; }
    .agent-work-dock #agentWorkGlyph { font-size:15px; }
    .agent-work-dock #agentWorkLabel,.agent-work-dock #agentWorkState,.agent-work-dock #agentWorkChevron { display:none!important; }
    .agent-work-dock .agent-work-menu-panel { position:absolute;top:auto;bottom:calc(100% + 8px);left:0;right:auto; }
    .message-actions { gap:3px!important;min-height:24px!important;opacity:.78; }
    .message-actions button,.message-viewer-actions button { position:relative;min-width:24px;min-height:24px;width:24px;height:24px;padding:2px;border:0;border-radius:8px;background:transparent;font-size:15px; }
    .message-actions button::before { content:"";position:absolute;inset:-6px; }
    .message-actions button:hover { background:var(--ui-tiffany-soft); }
    #twoModelToolbar { gap:6px;padding-bottom:5px; }
    #twoModelToolbar button,#twoModelToolbar select { min-height:32px;padding:4px 8px;font-size:10px;border-radius:8px; }
    #projectSettingsModal > section { max-width:620px;padding:12px; }
    #projectSettingsModal .settings-group { padding:10px;gap:7px; }
    #projectSettingsModal .settings-group h3 { font-size:12px; }
    #projectSettingsModal .settings-context-disclosure { padding:0!important; }
    #projectSettingsModal .settings-context-disclosure > summary { min-height:32px;padding:7px 10px;font-size:10px; }
    #projectSettingsModal .settings-group > summary { min-height:32px;padding:7px 10px;font-size:10px;font-weight:750; }
    #projectSettingsModal .settings-group > summary::marker { color:var(--ui-tiffany); }
    #projectSettingsModal .settings-context-content { padding:9px!important;gap:7px; }
    #twoModelToolbar { display:flex!important; }
    #twoModelToolbar { display:flex!important;align-items:center;gap:6px;padding:3px 0 6px; }
    #twoModelToolbar button,#twoModelToolbar select { min-height:30px;padding:4px 8px;font-size:10px;border-radius:8px; }
    #twoModelHint { flex-basis:100%;font-size:10px;line-height:1.35; }
    .comparison-grid { display:grid;grid-template-columns:minmax(0,1fr);gap:.55rem; }
    .comparison-dialogue-heading { margin:0 0 6px;font-size:11px;font-weight:750;color:var(--ui-tiffany); }
    .comparison-conductor-note { padding:7px 9px;border-left:2px solid var(--ui-tiffany);border-radius:7px;background:color-mix(in srgb,var(--ui-tiffany) 8%,var(--ui-surface-raised));font-size:11px;overflow-wrap:anywhere; }
    .comparison-conductor-actions { display:flex;flex-wrap:wrap;gap:4px;margin-top:8px; }
    .comparison-conductor-actions button,.comparison-continue-button { min-height:28px;padding:5px 8px;border:1px solid var(--ui-border);border-radius:8px;background:var(--ui-surface-raised);color:var(--ui-text);font-size:10px; }
    .comparison-continue-button { margin-top:8px;border-color:var(--ui-tiffany);background:color-mix(in srgb,var(--ui-tiffany) 8%,var(--ui-surface-raised));font-weight:750; }
    @media(pointer:coarse){.comparison-conductor-actions button,.comparison-continue-button{position:relative}.comparison-conductor-actions button::before,.comparison-continue-button::before{content:"";position:absolute;inset:-8px}}

    @media (min-width:768px) and (pointer:fine) {
      #modeToolbar [role=group] > button,#modeToolbar .toolbar-menu > summary { min-height:32px;padding:4px 8px;font-size:11px; }
      .toolbar-menu-option { min-height:30px;padding:6px 9px;font-size:10px; }
      #inputArea .composer-tool { width:32px;min-width:32px;height:32px;min-height:32px;padding:0;display:grid;place-items:center;font-size:14px; }
      #sendBtn { width:34px;min-width:34px;height:34px;min-height:34px;padding:0; }
      #projectSettingsModal button,#settingsModal button,.function-panel-action,.chat-row-menu-panel button { min-height:32px;padding-top:6px;padding-bottom:6px;font-size:10px; }
    }

    #projectSettingsModal .settings-group input:not([type=checkbox]),#projectSettingsModal .settings-group select,#projectSettingsModal .settings-group textarea { font-size:12px; }
    @media (pointer:coarse) {
      .app-header .header-icon,.agent-work-dock #agentWorkSummary { min-width:44px;min-height:44px;width:44px;height:44px; }
      .header-language-select { min-height:44px;height:44px; }
      .message-actions button { min-width:32px;min-height:32px;width:32px;height:32px; }
      .message-actions button::before { inset:-6px; }
    }
    @media (max-width:640px) {
      .app-header { padding-inline:8px!important; }
      .app-header .header-icon { min-width:40px;min-height:40px;width:40px;height:40px; }
      .header-language-select { min-width:40px;min-height:40px;height:40px; }
      .agent-work-dock { top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 132px);left:8px;right:auto; }
      .agent-work-dock #agentWorkSummary { width:40px;min-width:40px;height:40px;min-height:40px; }
      .agent-work-dock #agentWorkSummary::before { inset:-2px; }
      #projectSettingsModal .settings-group { padding:9px; }
    }

     #activeChatTitle:focus-visible { outline:2px solid var(--ui-tiffany);outline-offset:2px;border-radius:4px; }
    /* Functions IA: distinguish the available workflow from future capability catalogues. */
    #researchMethodActiveCard { border-top:2px solid var(--ui-tiffany);background:linear-gradient(145deg,color-mix(in srgb,var(--ui-tiffany) 7%,var(--ui-surface-raised)),var(--ui-surface-raised)); }
    .research-pipeline { display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:10px; }
    .research-pipeline li { min-width:0;display:flex;flex-direction:column;gap:5px;padding:8px;border:1px solid var(--ui-border);border-radius:10px;background:color-mix(in srgb,var(--ui-surface) 78%,transparent); }
    .research-pipeline li span { color:var(--ui-tiffany);font:700 9px/1 ui-monospace,monospace;letter-spacing:.08em; }
    .research-pipeline li strong { font-size:10px;line-height:1.25;overflow-wrap:anywhere; }
    .research-roadmap-list { display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px!important; }
    .research-roadmap-list li { min-width:0;padding:9px;border:1px solid var(--ui-border);border-radius:9px;background:color-mix(in srgb,var(--ui-surface) 72%,transparent); }
    #agentRuntimePanel { border-top:2px solid var(--ui-info);background:linear-gradient(145deg,color-mix(in srgb,var(--ui-info) 6%,var(--ui-surface-raised)),var(--ui-surface-raised)); }
    #agentRuntimeCapabilities { padding:8px 10px;border-left:2px solid var(--ui-info);border-radius:0 8px 8px 0;background:color-mix(in srgb,var(--ui-info) 6%,var(--ui-surface)); }
    #agentRuntimeStatus { border-radius:10px; }
    #agentBlueprintGroup { border-top:2px solid var(--ui-warning); }
    #agentBlueprintGroup > div:first-child { padding-bottom:8px;border-bottom:1px solid var(--ui-border); }
    .agent-topology-grid { display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px!important; }
    .agent-topology-grid > div { min-width:0;padding:9px;border:1px solid var(--ui-border);border-radius:10px;background:color-mix(in srgb,var(--ui-surface) 74%,transparent); }
    .agent-topology-grid > div strong { display:block;margin-bottom:4px; }
    .agent-topology-grid > div p { line-height:1.4; }
    #agentRuntimeTasks:not(.hidden),#agentRuntimeEvents:not(:empty) { padding:8px;border:1px solid var(--ui-border);border-radius:9px;background:var(--ui-surface); }
    @media(max-width:520px) { .research-pipeline { grid-template-columns:repeat(2,minmax(0,1fr)); } .research-roadmap-list,.agent-topology-grid { grid-template-columns:1fr; } }


    /* Owner-directed compact UI: established header + floating AgentRun observer. */
    .agent-work-dock{position:fixed!important;z-index:72;top:auto!important;right:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 88px)!important;left:12px!important}
    .agent-work-dock #agentWorkSummary{width:30px!important;min-width:30px!important;height:30px!important;min-height:30px!important;padding:0!important;border:1px solid color-mix(in srgb,var(--ui-tiffany) 34%,var(--ui-border));border-radius:10px;background:color-mix(in srgb,var(--ui-surface) 62%,transparent);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 4px 16px rgb(0 0 0 / 14%)}
    .agent-work-dock #agentWorkGlyph{font-size:14px!important}
    .agent-work-dock .agent-work-menu-panel{position:absolute!important;top:auto!important;bottom:calc(100% + 8px)!important;left:0!important;right:auto!important;width:min(92vw,420px);max-height:min(66dvh,520px);overflow-y:auto}
    .app-header{gap:4px!important;padding-block:4px!important}
    .app-header .header-icon{position:relative;width:30px!important;min-width:30px!important;height:30px!important;min-height:30px!important;padding:2px!important;font-size:13px!important;border-radius:8px!important}
    .app-header .header-icon::before,.app-header .header-language::before{content:"";position:absolute;inset:-7px}
    .app-header .header-language{position:relative}
    .app-header .header-language-select{width:36px!important;min-width:36px!important;height:30px!important;min-height:30px!important;padding:0 2px!important;font-size:9px!important;border-radius:8px!important}
    .app-header .clock-face{width:42px!important;height:42px!important}
    .app-header .brand-wordmark{font-size:14px!important}
    .app-header .header-chat-title{padding:2px 5px!important}
    .app-header #activeProjectTitle{font-size:9px!important}
    .app-header #activeChatTitle{font-size:11px!important}
    .message-actions{gap:2px!important;min-height:22px!important}
    .message-actions button,.message-viewer-actions button{position:relative;width:24px!important;min-width:24px!important;height:24px!important;min-height:24px!important;padding:2px!important;border:0!important;border-radius:7px!important;background:transparent!important;font-size:13px!important}
    .message-actions button::before{content:"";position:absolute;inset:-8px}
    #projectSettingsModal > section{gap:7px!important;padding:10px!important}
    #projectSettingsModal .settings-group{padding:8px!important;gap:5px!important;border-radius:10px!important}
    #projectSettingsModal .settings-group h3{font-size:11px!important;line-height:1.35!important}
    #projectSettingsModal .settings-group>summary,#projectSettingsModal .settings-context-disclosure>summary{min-height:32px!important;padding:7px 9px!important;font-size:10px!important;line-height:1.35!important;font-weight:700!important}
    #projectSettingsModal .settings-context-content{padding:8px!important;gap:6px!important}
    #projectSettingsModal .settings-group label{font-size:10px!important;line-height:1.4!important}
    #projectSettingsModal .settings-group input:not([type=checkbox]),#projectSettingsModal .settings-group select,#projectSettingsModal .settings-group textarea{font-size:11px!important;padding:7px 8px!important}
    #projectSettingsModal .settings-group button:not([data-action="delete-project"]){min-height:30px!important;padding:6px 8px!important;font-size:10px!important;border-radius:8px!important}
    @media(pointer:coarse){.agent-work-dock #agentWorkSummary::before{content:"";position:absolute;inset:-7px}}
    @media(max-width:420px){.agent-work-dock{left:8px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 82px)!important}.agent-work-dock .agent-work-menu-panel{width:min(94vw,380px)}.app-header{gap:3px!important;padding-inline:5px!important}.app-header .clock-face{width:38px!important;height:38px!important}.app-header .brand-wordmark{font-size:13px!important}.app-header .header-preferences{gap:1px!important}}


    /* Owner-directed ergonomic shell: compact visual controls, stable project/clock row,
       and a continuous chat-title lane passing behind the clock. */
    .app-header{position:relative!important;min-height:58px!important;gap:5px!important;padding:6px 8px!important;overflow:visible!important}
    .app-header .header-icon{position:relative!important;flex:0 0 30px!important;width:30px!important;min-width:30px!important;height:30px!important;min-height:30px!important;padding:0!important;font-size:13px!important;border-radius:8px!important}
    .app-header .header-icon::before,.app-header .header-language::before{content:"";position:absolute;inset:-7px}
    .app-header .header-chat-title{position:static!important;display:flex!important;flex:1 1 auto!important;flex-direction:column!important;justify-content:flex-start!important;align-self:stretch!important;min-width:0!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;overflow:visible!important}
    .app-header #activeProjectTitle{display:block!important;align-self:flex-start!important;max-width:100%!important;min-width:0!important;height:17px!important;margin:1px 0 0!important;padding:0 2px!important;border:0!important;border-radius:0!important;background:transparent!important;font-size:11px!important;font-weight:800!important;line-height:16px!important;letter-spacing:.045em!important;text-transform:uppercase!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
    .app-header #activeChatTitle{position:absolute!important;left:43px!important;right:108px!important;top:34px!important;z-index:3!important;display:block!important;width:auto!important;max-width:none!important;min-width:0!important;margin:0!important;padding:0 2px!important;border:0!important;border-radius:0!important;background:transparent!important;color:#fff!important;font-size:11px!important;font-weight:650!important;line-height:14px!important;white-space:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;text-overflow:clip!important;mix-blend-mode:difference!important;scrollbar-width:none!important;outline-offset:2px!important}
    .app-header #activeChatTitle::-webkit-scrollbar{display:none}
    .app-header #aLandiClock{position:relative!important;z-index:auto!important;flex:0 0 42px!important;width:42px!important;height:42px!important;margin:0!important;pointer-events:none!important}
    .app-header .clock-face{position:relative!important;width:42px!important;height:42px!important;background:transparent!important;overflow:visible!important}
    .app-header .clock-face::before{z-index:0!important}
    .app-header .clock-hand{z-index:2!important}
    .app-header .clock-digital{z-index:4!important;font-size:9px!important}
    .app-header .clock-pin{z-index:5!important}
    .app-header #brandWordmark{display:none!important}
    .app-header .header-preferences{position:relative!important;z-index:6!important;display:flex!important;flex:0 0 auto!important;gap:4px!important}
    .app-header .header-language-select{position:relative!important;width:36px!important;min-width:36px!important;height:30px!important;min-height:30px!important;padding:0 2px!important;font-size:9px!important;border-radius:8px!important}
    /* One compact visual scale for navigation, chat tools, menus and settings. */
    #sidebar button,#sidebar summary,#modeToolbar button,#modeToolbar summary,
    #settingsModal button,#settingsModal summary,#projectSettingsModal button,#projectSettingsModal summary,
    #functionPanelModal button,#functionPanelModal summary,#chatActionModal button,#chatActionModal summary,
    #traceModal button,#traceModal summary,.chat-row-menu-panel button,.language-menu-panel button,
    #attachmentMenu .composer-popover-option,#requestContextMenu .request-project-choice,#voiceMenu .voice-menu-option,
    .toolbar-menu-option,#twoModelToolbar button,#twoModelToolbar select,.settings-header-actions button{
      min-height:30px!important;padding:5px 8px!important;font-size:10px!important;line-height:1.25!important;border-radius:8px!important
    }
    #sidebar button,#sidebar summary,#settingsModal button,#projectSettingsModal button,#functionPanelModal button,
    #chatActionModal button,#traceModal button,.chat-row-menu-panel button,.language-menu-panel button,
    #modeToolbar button,#modeToolbar summary,.settings-header-actions button{position:relative}
    #sidebar button::before,#sidebar summary::before,#settingsModal button::before,#projectSettingsModal button::before,
    #functionPanelModal button::before,#chatActionModal button::before,#traceModal button::before,
    .chat-row-menu-panel button::before,.language-menu-panel button::before,
    #attachmentMenu .composer-popover-option::before,#requestContextMenu .request-project-choice::before,
    #voiceMenu .voice-menu-option::before,.toolbar-menu-option::before,#modeToolbar button::before,
    #modeToolbar summary::before,.settings-header-actions button::before{content:"";position:absolute;inset:-7px}
    #sidebar .sidebar-section-create{flex-basis:30px!important;width:30px!important;min-width:30px!important;height:30px!important;min-height:30px!important;padding:0!important;font-size:15px!important}
    #sidebar .chat-row-menu summary{width:28px!important;height:28px!important;min-height:28px!important;padding:0!important;font-size:15px!important}
    #inputArea{gap:5px!important}
    #inputArea .composer-tool{position:relative!important;flex:0 0 32px!important;width:32px!important;min-width:32px!important;height:32px!important;min-height:32px!important;padding:3px!important;font-size:13px!important;border-radius:8px!important}
    #inputArea .composer-tool::before{content:"";position:absolute;inset:-6px}
    #userInput{min-height:38px!important;padding:7px 9px!important;font-size:13px!important;line-height:1.4!important}
    #settingsModal .settings-surface{padding:10px!important;gap:8px!important}
    #settingsModal .settings-header{gap:6px!important;margin:-10px -10px 4px!important;padding:7px 10px!important}
    #settingsModal .settings-header h2{font-size:13px!important}
    #settingsModal .settings-subpanel>summary{padding:7px 9px!important;font-size:11px!important}
    #settingsModal .settings-group>summary{display:flex!important;align-items:center!important;min-height:30px!important;padding:6px 8px!important;font-size:11px!important;line-height:1.3!important;font-weight:750!important;color:var(--ui-text)!important;border-radius:8px!important;cursor:pointer!important}
    #settingsModal .settings-group>summary::marker{color:var(--ui-tiffany)}
    #settingsModal .settings-group[open]>summary{margin-bottom:6px!important;border-bottom:1px solid var(--ui-border)!important}
    #settingsModal .settings-group>summary:focus-visible{outline:2px solid var(--ui-focus)!important;outline-offset:2px!important}
    #composerPopoverScrim{touch-action:none!important;overscroll-behavior:contain!important}
    #settingsModal .settings-group h3{font-size:12px!important;line-height:1.35!important}
    #settingsModal .settings-group label{font-size:10px!important;line-height:1.4!important}

    #sidebar button.w-11,#sidebar button.h-11{width:30px!important;min-width:30px!important;height:30px!important;min-height:30px!important}
    #settingsModal .settings-header-actions button{min-width:30px!important;min-height:30px!important}
    #settingsModal input:not([type=checkbox]),#settingsModal select,#settingsModal textarea,
    #projectSettingsModal input:not([type=checkbox]),#projectSettingsModal select,#projectSettingsModal textarea{
      min-height:32px!important;padding:6px 8px!important;font-size:11px!important;line-height:1.35!important
    }
    #settingsModal textarea,#projectSettingsModal textarea{min-height:64px!important}
    #settingsModal .settings-surface p,#projectSettingsModal p,#functionPanelModal p,
    #settingsModal .settings-surface .text-gray-400,#settingsModal .settings-surface .text-gray-500{
      font-size:10px!important;line-height:1.4!important
    }
    .compact-explainer{margin-block:4px!important;border:1px solid var(--ui-border);border-radius:8px;background:color-mix(in srgb,var(--ui-surface) 76%,transparent)}
    .compact-explainer>summary{padding:6px 8px!important;color:var(--ui-text-muted);font-size:10px!important;line-height:1.35!important;cursor:pointer}
    .compact-explainer:has(.text-amber-200)>summary{color:var(--ui-warning);font-weight:750}

    .compact-explainer>p{margin:0!important;padding:0 8px 8px!important;font-size:10px!important;line-height:1.4!important}
    @media(pointer:coarse){
      #sidebar button::before,#sidebar summary::before,#settingsModal button::before,#projectSettingsModal button::before,
      #functionPanelModal button::before,#chatActionModal button::before,#traceModal button::before,
      .chat-row-menu-panel button::before,.language-menu-panel button::before,
      #attachmentMenu .composer-popover-option::before,#requestContextMenu .request-project-choice::before,
      #voiceMenu .voice-menu-option::before,.toolbar-menu-option::before,#modeToolbar button::before,
      #modeToolbar summary::before,.settings-header-actions button::before{inset:-7px}
      #inputArea .composer-tool::before{inset:-6px}
    }
    @media(max-width:420px){
      .app-header{gap:3px!important;padding-inline:8px!important}
      .app-header #activeChatTitle{left:41px!important;right:106px!important;top:33px!important;font-size:10px!important}
      .app-header #aLandiClock,.app-header .clock-face{width:38px!important;height:38px!important;flex-basis:38px!important}
      .app-header .header-preferences{gap:2px!important}
      .app-header .header-language-select{width:34px!important;min-width:34px!important}
      .app-header #activeProjectTitle{font-size:10px!important}
    }
    @media(max-width:360px){
      .app-header{padding-inline:8px!important}
      .app-header #activeChatTitle{left:41px!important;right:104px!important}
    }
    @media(max-width:640px){#userInput{font-size:16px!important;min-height:42px!important}}


    /* Compact sidebar hierarchy without reserving blank space for collapsed sections. */
    #sidebar .sidebar-main-section{margin:4px 8px!important;padding:6px!important;gap:4px!important;border-radius:10px!important}
    #sidebar .sidebar-section-toggle{min-height:30px!important;padding:4px 7px!important;font-size:11px!important;line-height:1.2!important}
    #sidebar .sidebar-section-create{flex-basis:30px!important;width:30px!important;min-width:30px!important;height:30px!important;min-height:30px!important;font-size:14px!important}
    #sidebar #projectNavigationList{gap:4px!important;padding:2px!important}
    #sidebar #chatNavigationContent>.chat-primary-actions{gap:3px!important}
    #sidebar #chatList{gap:2px!important;padding:2px!important}
    #sidebar #chatList .chat-row{min-height:26px!important;padding:0 3px!important;gap:3px!important}
    #sidebar #chatList .chat-row>[data-action="switch-chat"]{min-height:24px!important;padding:3px 5px!important;font-size:10px!important;line-height:1.2!important}
    #sidebar #memoryPanel{margin:4px 8px!important;padding:2px 4px!important}
    #sidebar #memoryToolsDetails>summary{min-height:30px!important;padding:5px 8px!important;font-size:10px!important}
    #sidebar .memory-group-summary{min-height:32px!important;padding:6px 8px!important;font-size:10px!important}
    #sidebar .memory-item-summary{min-height:30px!important;padding:6px!important;font-size:10px!important}
    /* Include primary composer actions and every nested menu in the same compact scale. */
    .toolbar-menu button,.toolbar-menu summary,.composer-popover button,.voice-menu-option,
    #requestContextMenu button,.function-panel-menu button,.function-panel-action{
      min-height:30px!important;padding:5px 8px!important;font-size:10px!important;line-height:1.25!important;border-radius:8px!important
    }
    .toolbar-menu button,.toolbar-menu summary,.composer-popover button,.voice-menu-option,
    #requestContextMenu button,.function-panel-menu button,.function-panel-action{position:relative}
    .toolbar-menu button::before,.toolbar-menu summary::before,.composer-popover button::before,
    .voice-menu-option::before,#requestContextMenu button::before,.function-panel-menu button::before,
    .function-panel-action::before{content:"";position:absolute;inset:-7px}
    #inputArea #sendBtn,#inputArea #stopBtn{position:relative;flex:0 0 32px!important;width:32px!important;min-width:32px!important;height:32px!important;min-height:32px!important;padding:0!important;font-size:14px!important;border-radius:8px!important}
    #inputArea #sendBtn::before,#inputArea #stopBtn::before{content:"";position:absolute;inset:-6px}

  
    /* Mobile keeps real 44px hit targets; the visible glyphs and chrome remain compact. */
    @media(max-width:640px){
      #sidebar .sidebar-section-toggle{min-height:44px!important;padding:0 6px!important;font-size:10px!important;line-height:1.1!important}
      #sidebar .sidebar-section-create{flex-basis:44px!important;width:44px!important;min-width:44px!important;height:44px!important;min-height:44px!important;padding:0!important;font-size:14px!important;background:transparent!important;border-color:transparent!important;box-shadow:none!important}
      #sidebar #projectNavToggle,#sidebar #chatNavToggle{min-height:44px!important}
      #sidebar .chat-row-menu summary{width:44px!important;height:44px!important;min-height:44px!important;padding:0!important;font-size:14px!important;background:transparent!important;border-color:transparent!important}
      #sidebar #chatList .chat-row{min-height:44px!important}
      #sidebar #chatList .chat-row>[data-action="switch-chat"]{min-height:44px!important;padding:0 5px!important;font-size:10px!important}
      #sidebar .project-nav-select,#sidebar #projectlessNavButton,#sidebar #chatScopeBackButton{min-height:44px!important;padding:4px 6px!important;font-size:10px!important}
      #sidebar #memoryToolsDetails>summary,#sidebar .memory-group-summary,#sidebar .memory-item-summary{min-height:44px!important;padding:6px 8px!important;font-size:10px!important}
    }

  
    /* Content-sized project list; chats own the remaining viewport. */
    #sidebar #projectPanel:has(#projectNavigationList:not(.hidden)){
      flex:0 1 auto!important;max-height:min(42dvh,390px)!important;overflow:hidden!important
    }
    #sidebar #projectPanel:has(#projectNavigationList.hidden){flex:0 0 auto!important}
    #sidebar #chatSection{flex:1 1 0!important;min-height:0!important}
    #sidebar #chatSection:has(#chatNavigationContent.hidden){flex:0 0 auto!important}
    #sidebar #projectNavToggle,#sidebar #chatNavToggle{
      min-height:32px!important;font-size:12px!important;font-weight:750!important;line-height:1.2!important;letter-spacing:.01em!important
    }
    #sidebar #projectNavigationList .project-nav-item.is-active{
      border-color:var(--ui-tiffany)!important;background:var(--ui-tiffany-soft)!important;
      box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ui-tiffany) 18%,transparent),0 0 12px color-mix(in srgb,var(--ui-tiffany) 8%,transparent)!important
    }
    #sidebar #chatList .chat-row:has([aria-current="page"]){
      border-color:color-mix(in srgb,var(--ui-tiffany) 62%,var(--ui-border))!important;
      background:color-mix(in srgb,var(--ui-tiffany) 11%,var(--ui-surface))!important;
      box-shadow:inset 2px 0 var(--ui-tiffany),0 0 12px color-mix(in srgb,var(--ui-tiffany) 7%,transparent)!important
    }
    #sidebar #chatList .chat-row:has([aria-current="page"])>[data-action="switch-chat"]{
      color:var(--ui-text)!important;font-weight:750!important
    }
    #sidebar #projectNavToggle:focus-visible,#sidebar #chatNavToggle:focus-visible,
    #sidebar #projectNavigationList button:focus-visible,#sidebar #chatList button:focus-visible{
      outline:2px solid var(--ui-focus)!important;outline-offset:2px!important
    }
    @media(max-width:640px){
      #sidebar #projectNavToggle,#sidebar #chatNavToggle{min-height:44px!important;font-size:12px!important}
    }

      /* Compact shell: smaller visual controls, retained touch target sizes. */
    .app-header .header-icon { width:30px!important;height:36px!important;min-width:30px!important;min-height:36px!important;padding:0!important;font-size:13px!important; }
    .app-header .header-language-select,.header-language-select { width:32px!important;min-width:32px!important;height:36px!important;min-height:36px!important;padding:2px!important;font-size:9px!important; }
    .app-header .clock-face { width:34px!important;height:34px!important; }
    .app-header .brand-wordmark { font-size:14px!important; }
    .agent-work-dock { top:auto!important;right:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 82px)!important;left:8px!important; }
    .agent-work-dock #agentWorkSummary { width:30px!important;height:30px!important;min-width:30px!important;min-height:30px!important;padding:0!important; }
    .agent-work-dock .agent-work-menu-panel { width:min(360px,calc(100vw - 16px));max-width:calc(100vw - 16px);max-height:min(72dvh,560px);overflow-y:auto; }
    .message-actions { gap:2px!important;min-height:22px!important; }
    .message-actions button,.message-viewer-actions button { position:relative;width:24px!important;height:24px!important;min-width:24px!important;min-height:24px!important;padding:2px!important;font-size:13px!important;border-radius:7px!important; }
    .comparison-pane-actions button { position:relative;width:28px!important;height:28px!important;min-width:28px!important;min-height:28px!important;padding:2px!important;border:0!important;background:transparent!important; }
    .comparison-pane-actions button::before { content:"";position:absolute;inset:-7px; }
    #modeToolbar [role="group"] > button,#modeToolbar .toolbar-menu > summary { min-height:30px;padding:4px 7px;font-size:10px; }
    #modeToolbar .toolbar-menu-option { min-height:30px;padding:5px 8px;font-size:10px; }
    #inputArea .composer-tool,#inputArea #sendBtn,#inputArea #stopBtn { position:relative;min-width:32px!important;width:32px!important;min-height:32px!important;height:32px!important;padding:4px!important;font-size:13px!important;border-radius:8px!important; }
    #inputArea #executionModeToggle { width:32px!important;min-width:32px!important; }
    #inputArea #userInput { min-height:36px;padding:7px 9px;font-size:14px!important; }
    #projectSettingsModal > section { max-width:min(560px,calc(100vw - 24px));padding:10px;gap:8px; }
    #projectSettingsModal > section > header { gap:8px;padding-block:7px; }
    #projectSettingsModal > section > header button { width:30px;height:30px;min-width:30px;min-height:30px;border-radius:8px; }
    #projectSettingsModal .settings-group { padding:8px;gap:6px;border-radius:11px; }
    #projectSettingsModal .settings-group h3 { font-size:11px;line-height:1.3; }
    #projectSettingsModal .settings-group > summary,#projectSettingsModal .settings-context-disclosure > summary { min-height:30px;padding:6px 8px;font-size:10px; }
    #projectSettingsModal .settings-context-content { padding:7px!important;gap:6px; }
    #projectSettingsModal .settings-group label { font-size:10px;line-height:1.35; }
    #projectSettingsModal .settings-group input:not([type=checkbox]),#projectSettingsModal .settings-group select { min-height:32px;padding:6px 8px;font-size:11px; }
    #projectSettingsModal .settings-group textarea { min-height:60px;padding:7px 8px;font-size:11px; }
    #projectSettingsModal .settings-group button { position:relative;min-height:30px;padding:5px 8px;font-size:10px;border-radius:8px; }
    #twoModelToolbar { display:flex!important;align-items:center;gap:6px;padding:3px 0 6px; }
    #twoModelToolbar button,#twoModelToolbar select { min-height:30px;padding:4px 8px;font-size:10px;border-radius:8px; }
    #twoModelToolbar #twoModelToggle { font-weight:750; }
    #twoModelHint { flex-basis:100%;font-size:10px;line-height:1.35; }
    .comparison-dialogue-heading { margin:0 0 6px;font-size:11px;font-weight:750;color:var(--ui-tiffany); }
    .comparison-conductor-note { padding:7px 9px;border-left:2px solid var(--ui-tiffany);border-radius:7px;background:color-mix(in srgb,var(--ui-tiffany) 8%,var(--ui-surface-raised));font-size:11px;overflow-wrap:anywhere; }
    .comparison-conductor-actions { display:flex;flex-wrap:wrap;gap:4px;margin-top:8px; }
    .comparison-conductor-actions button,.comparison-continue-button { min-height:28px;padding:5px 8px;border:1px solid var(--ui-border);border-radius:8px;background:var(--ui-surface-raised);color:var(--ui-text);font-size:10px; }
    .comparison-continue-button { margin-top:8px;border-color:var(--ui-tiffany);background:color-mix(in srgb,var(--ui-tiffany) 8%,var(--ui-surface-raised));font-weight:750; }
    @media (pointer:coarse) {
      .app-header .header-icon,.header-language-select,.agent-work-dock #agentWorkSummary,
      #inputArea .composer-tool,#inputArea #sendBtn,#inputArea #stopBtn,
      .message-actions button,.message-viewer-actions button,.comparison-pane-actions button,
      .comparison-conductor-actions button,.comparison-continue-button { position:relative; }
      .app-header .header-icon::before,.header-language-select::before,
      .agent-work-dock #agentWorkSummary::before,#inputArea .composer-tool::before,
      #inputArea #sendBtn::before,#inputArea #stopBtn::before,
      .message-actions button::before,.message-viewer-actions button::before,
      .comparison-pane-actions button::before,.comparison-conductor-actions button::before,
      .comparison-continue-button::before { content:"";position:absolute;inset:-7px; }
      .message-actions button::before,.message-viewer-actions button::before { inset:-10px; }
      .comparison-pane-actions button::before,.comparison-conductor-actions button::before,.comparison-continue-button::before { inset:-8px; }
      #projectSettingsModal .settings-group button::before,#projectSettingsModal > section > header button::before { content:"";position:absolute;inset:-7px; }
    }
    @media (max-width:640px) {
      .app-header { min-height:42px;padding:4px 6px!important;gap:3px!important; }
      .app-header .header-icon { width:30px!important;height:36px!important;min-width:30px!important;min-height:36px!important; }
      .app-header .header-language-select,.header-language-select { width:32px!important;min-width:32px!important;height:36px!important;min-height:36px!important; }
      .app-header #activeChatTitle { text-overflow:ellipsis!important;overflow-x:auto!important;white-space:nowrap!important; }
      .app-header .clock-face { width:30px!important;height:30px!important; }
      .app-header .brand-wordmark { display:inline-block!important;font-size:12px!important; }
      .agent-work-dock { bottom:calc(env(safe-area-inset-bottom,0px) + 82px)!important;left:7px!important; }
      .agent-work-dock #agentWorkSummary { width:28px!important;height:28px!important;min-width:28px!important;min-height:28px!important; }
      #projectSettingsModal > section { width:100%;max-width:none;padding:8px; }
      #projectSettingsModal .settings-group { padding:7px; }
      #inputArea #userInput { min-height:40px;font-size:16px!important; }
      .comparison-pane { padding:9px; }
    }
    @media (max-width:380px) {
      .app-header .brand-wordmark { display:inline-block!important;font-size:11px!important; }
      .app-header .clock-face { width:28px!important;height:28px!important; }
    }


    /* Compact visual dimensions with a comfortable pointer target. */
    .app-header .header-language-select { width:34px!important;min-width:34px!important;height:36px!important;min-height:36px!important;padding:2px!important;font-size:9px!important; }
    .app-header .header-icon { position:relative; }
    .app-header .header-icon::before { content:"";position:absolute;inset:-7px; }
    @media(max-width:420px) {
      .app-header .header-language-select { width:34px!important;min-width:34px!important;height:36px!important;min-height:36px!important; }
    }


    /* Keep the full chat title keyboard-scrollable at every compact breakpoint. */
    .app-header #activeChatTitle { overflow-x:auto!important;overflow-y:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;scrollbar-width:none; }
    .app-header #activeChatTitle::-webkit-scrollbar { display:none; }

    /* P0 owner visual direction: compact chrome, a title lane crossing the clock, and restrained glass surfaces. */
    .app-header {
      position:relative!important;isolation:isolate;min-height:58px;padding:6px 12px!important;
      gap:8px!important;background:linear-gradient(110deg,rgb(9 14 29 / 96%),rgb(17 23 46 / 90%) 55%,rgb(9 18 34 / 94%))!important;
      border-bottom:1px solid rgb(139 153 195 / 20%)!important;box-shadow:0 8px 28px rgb(0 0 0 / 20%);
      backdrop-filter:blur(20px) saturate(135%);
    }
    .app-header .header-chat-title { position:relative;z-index:1;flex:1 1 auto;min-width:72px;max-width:none;overflow:visible; }
    .app-header #activeProjectTitle { display:block;width:fit-content;max-width:min(100%,220px);margin:0 0 2px;padding:0;border:0;background:none;color:var(--ui-text-muted);font-size:clamp(9px,.75vw,11px)!important;font-weight:750;letter-spacing:.025em;text-transform:none;line-height:1.2; }
    .app-header #activeChatTitle {
      position:absolute;left:0;top:17px;width:calc(100% + 58px);max-width:none;overflow:hidden!important;
      color:#fff;font-size:clamp(11px,.9vw,13px)!important;font-weight:650;line-height:1.25;
      white-space:nowrap;text-overflow:clip!important;mix-blend-mode:difference;z-index:5;pointer-events:none;
      text-shadow:0 1px 2px rgb(0 0 0 / 18%);
    }
    .app-header .clock-shell { position:relative;z-index:2;flex:0 0 48px;width:48px;margin-left:-4px; }
    .app-header .clock-face { width:44px;height:44px;border-color:rgb(116 224 220 / 58%);background:radial-gradient(circle at 35% 22%,rgb(255 255 255 / 13%),transparent 52%),rgb(10 17 32 / 74%);box-shadow:inset 0 0 14px rgb(104 232 208 / 10%),0 0 18px rgb(48 190 206 / 12%); }
    .app-header .clock-digital { z-index:6;font-size:10px; }
    .app-header .clock-hand { z-index:7;mix-blend-mode:difference; }
    .app-header .clock-pin { z-index:8; }
    .app-header #brandIdentity,.app-header #brandLogoSwitch,.app-header .header-preferences { position:relative;z-index:9; }
    .app-header #brandLogoSwitch { width:24px;height:24px;min-width:24px;font-size:10px;border-radius:7px; }
    .app-header .header-icon { width:30px!important;height:30px!important;min-width:30px!important;min-height:30px!important;padding:3px!important;border-radius:9px!important;font-size:13px!important; }
    .app-header .header-language-select { width:32px!important;min-width:32px!important;height:28px!important;min-height:28px!important;padding:0 2px!important;font-size:9px!important; }
    .app-header .header-preferences { gap:4px!important; }
    /* Compact visual controls consistently; coarse-pointer hit areas remain separately protected below. */
    button:not(.header-icon):not(.agent-work-dock button):not(.message-actions button):not(.message-viewer-actions button),
    [role="button"]:not(.message-actions button) { transition:background-color .14s ease,border-color .14s ease,box-shadow .14s ease; }
    .toolbar-menu-option,.toolbar-menu summary,.sidebar-section-toggle,.project-nav-item,.chat-nav-item,
    .settings-group>summary,.settings-context-disclosure>summary {
      min-height:32px!important;padding:6px 9px!important;font-size:11px!important;line-height:1.3!important;border-radius:9px!important;
    }
    .sidebar-section-header { gap:5px!important; }
    .sidebar-section-create,.project-create-row,.chat-create-row { width:28px!important;height:28px!important;min-width:28px!important;min-height:28px!important;font-size:14px!important;border-radius:8px!important; }
    #sidebar { background:linear-gradient(180deg,rgb(13 19 37 / 98%),rgb(9 14 27 / 98%))!important;border-color:rgb(139 153 195 / 18%)!important; }
    #sidebar button { font-size:11px; }
    #settingsModal .settings-header-actions button { min-width:34px;min-height:30px;padding:5px 8px;font-size:10px; }
    #settingsModal .settings-group { padding:9px!important;gap:6px!important;border-radius:11px!important; }
    #settingsModal .settings-group h2,#settingsModal .settings-group h3 { font-size:12px!important;line-height:1.3!important; }
    #settingsModal .settings-group label,#settingsModal .settings-group p { font-size:10px!important;line-height:1.45!important; }
    #settingsModal .settings-group button { min-height:30px!important;padding:6px 9px!important;font-size:10px!important; }
    #chatBox { scrollbar-gutter:stable; }
    #chatBox .chat-welcome { max-width:900px;margin-inline:auto; }
    #chatBox .message-actions button,.message-viewer-actions button { width:26px!important;min-width:26px!important;height:26px!important;min-height:26px!important;font-size:12px!important; }
    @media(max-width:640px) {
      .app-header { min-height:54px;padding:5px 7px!important;gap:5px!important; }
      .app-header #activeProjectTitle { max-width:clamp(72px,25vw,150px);font-size:9px!important; }
      .app-header #activeChatTitle { top:16px;width:calc(100% + 46px);font-size:10px!important; }
      .app-header .clock-shell { flex-basis:42px;width:42px;margin-left:-3px; }
      .app-header .clock-face { width:38px;height:38px; }
      .app-header .header-icon { width:28px!important;height:28px!important;min-width:28px!important;min-height:28px!important; }
      .app-header #brandMarkSymbol { width:27px;height:27px; }
      .app-header #brandLogoSwitch { display:none; }
      .app-header .header-preferences { gap:2px!important; }
    }
    @media(pointer:coarse) {
      .app-header .header-icon,.app-header .header-language-select,.app-header #brandLogoSwitch,
      .message-actions button,.message-viewer-actions button { min-width:44px!important;min-height:44px!important; }
      .app-header .header-icon { width:44px!important;height:44px!important; }
      .message-actions button,.message-viewer-actions button { width:44px!important;height:44px!important; }
    }
    @media(prefers-reduced-motion:reduce) {
      .app-header *,#sidebar * { scroll-behavior:auto!important;transition-duration:.01ms!important; }
    }


    /* Desktop control density is consistent across chat, toolbars and modal surfaces. */
    @media(pointer:fine) {
      #chatBox button,.toolbar-menu button,#settingsModal button,#projectSettingsModal button,
      #sourceVaultModal button,#agentRunChatStatus button,#functionsModal button {
        min-height:30px!important;padding:6px 9px!important;font-size:10px!important;line-height:1.25!important;border-radius:8px;
      }
      #chatBox button[class*="min-w-"],.toolbar-menu button[class*="min-w-"],
      #settingsModal .settings-header-actions button { min-width:30px!important; }
      #chatBox .message-actions button,.message-viewer-actions button {
        width:26px!important;min-width:26px!important;height:26px!important;min-height:26px!important;padding:2px!important;
      }
      #sidebar .sidebar-section-create,#sidebar .project-create-row,#sidebar .chat-create-row {
        width:28px!important;min-width:28px!important;height:28px!important;min-height:28px!important;padding:0!important;
      }
    }


    /* Correct stacking for the requested clock/title optical overlap: hands blend through the title; digits stay on top. */
    .app-header .header-chat-title { z-index:auto!important; }
    .app-header .clock-shell { z-index:auto!important; }
    .app-header .clock-face { position:relative;z-index:auto; }
    .app-header #activeChatTitle { z-index:5!important; }
    .app-header .clock-hand { z-index:4!important; }
    .app-header .clock-digital { z-index:6!important; }
    .app-header .clock-pin { z-index:7!important; }


    /* Header overlap stacking: let positioned clock children and the chat title share the header stacking context. */
    .app-header .header-chat-title { position:relative!important;z-index:auto!important;isolation:auto!important; }
    .app-header #activeChatTitle { position:absolute!important;left:0!important;top:17px!important;z-index:5!important;width:calc(100% + 58px)!important;max-width:none!important;overflow:visible!important;white-space:nowrap!important;text-overflow:clip!important;mix-blend-mode:difference!important;pointer-events:none; }
    .app-header #aLandiClock { position:relative!important;z-index:auto!important;isolation:auto!important; }
    .app-header .clock-face { position:relative;z-index:auto!important;overflow:visible!important; }
    .app-header .clock-digital { z-index:6!important; }
    .app-header .clock-hand { z-index:7!important;mix-blend-mode:difference!important; }
    .app-header .clock-pin { z-index:8!important; }
    .app-header #brandIdentity,.app-header #brandLogoSwitch,.app-header .header-preferences { position:relative;z-index:9!important; }
    @media(max-width:640px) {
      .app-header #activeChatTitle { top:16px!important;width:calc(100% + 46px)!important; }
    }


     /* aLandi 2026-12: compact controls with legible icons, neutral silver/pearl surfaces and stronger active feedback. */
     :root,html[data-theme="dark"] { --ui-bg:#101419;--ui-surface:#1a2026;--ui-surface-raised:#252d35;--ui-border:#53616d;--ui-text:#f1f4f6;--ui-text-muted:#b7c2ca;--ui-tiffany:#68e8d0;--ui-tiffany-bright:#b7fff2;--ui-tiffany-soft:rgba(104,232,208,.16);--ui-primary:#177f76; }
     html[data-theme="light"] { --ui-bg:#f5f4ef;--ui-surface:#fffefa;--ui-surface-raised:#ecebe5;--ui-border:#c9cbc7;--ui-text:#1d292c;--ui-text-muted:#536368;--ui-primary:#08776c;--ui-tiffany:#08776c;--ui-tiffany-bright:#075f58;--ui-tiffany-soft:rgba(8,119,108,.12);--ui-info:#315f92;--ui-link:#245c8a; }
     .header-preferences { align-items:center; }.header-preference-stack { display:flex;flex-direction:row;align-items:center;gap:4px; }.header-preference-stack .header-language-select { width:34px;min-width:34px;min-height:30px;height:30px;padding:0 3px;border-radius:7px;font-size:10px; }
     #homeThemeToggle { display:grid;place-items:center;font-size:18px!important;line-height:1; }.settings-header-actions [data-action="close-settings"] { min-width:44px;min-height:44px;font-size:24px;line-height:1;font-weight:500; }.settings-header-actions button,.header-icon,.composer-tool { font-size:18px;line-height:1; }
     .clock-face { width:64px;height:64px; }.clock-digital { font-size:13px;letter-spacing:-.06em; }@media(max-width:640px){.clock-face{width:54px;height:54px}.clock-digital{font-size:11px}.header-preference-stack .header-language-select{width:42px;min-width:42px}}
     #executionModeToggle { display:none!important; }#inputArea { gap:8px;padding:8px;border:1px solid var(--ui-border);border-radius:18px;background:linear-gradient(145deg,color-mix(in srgb,var(--ui-surface-raised) 86%,transparent),var(--ui-surface));box-shadow:inset 0 1px rgba(255,255,255,.045),0 8px 24px rgba(0,0,0,.12); }
     #inputArea #userInput { min-height:46px;padding:11px 13px;border-radius:13px;background:color-mix(in srgb,var(--ui-bg) 92%,var(--ui-surface));font-size:15px;line-height:1.5; }#inputArea .composer-tool { width:42px;min-width:42px;height:42px;padding:0;font-size:21px; }#inputArea .composer-plus-trigger { border-color:color-mix(in srgb,var(--ui-tiffany) 60%,var(--ui-border));color:var(--ui-tiffany-bright);font-size:25px;box-shadow:0 0 14px color-mix(in srgb,var(--ui-tiffany) 15%,transparent); }#inputArea #sendBtn,#inputArea #stopBtn { min-width:44px;min-height:44px;border-radius:13px;font-size:20px; }#composerFooter { padding:8px 10px max(8px,env(safe-area-inset-bottom)); }
     .composer-plus-menu { width:min(94vw,370px);max-height:min(68dvh,540px);overflow-y:auto; }.composer-plus-menu .composer-popover-option { min-height:52px;padding:9px 10px; }.composer-plus-menu .composer-popover-option > span:first-child { width:38px;height:38px;font-size:20px; }.composer-plus-details { border:1px solid var(--ui-border);border-radius:12px;padding:0 10px;background:color-mix(in srgb,var(--ui-surface-raised) 72%,transparent); }.composer-plus-details > summary { display:flex;align-items:center;gap:10px;min-height:46px;cursor:pointer;font-size:12px; }.composer-plus-details > summary > span { display:grid;place-items:center;width:34px;height:34px;border:1px solid var(--ui-border);border-radius:10px;color:var(--ui-tiffany);font-size:19px; }
     #twoModelToolbar { display:flex;flex-direction:column;align-items:stretch;padding:0 0 9px; }#twoModelToolbar button,#twoModelToolbar select { min-height:40px;font-size:12px; }#twoModelHint { line-height:1.45; }.composer-tool-coming { display:grid;gap:3px;padding:10px 12px;border:1px dashed var(--ui-border);border-radius:11px;opacity:.7; }.composer-tool-coming strong { font-size:12px;color:var(--ui-text); }.composer-tool-coming small { font-size:10px;line-height:1.4;color:var(--ui-text-muted); }
     .two-model-auto-label { display:flex;align-items:center;gap:8px;padding:8px 2px;color:var(--ui-text-muted);font-size:11px;line-height:1.4; }.two-model-auto-label input { width:16px;height:16px;accent-color:var(--ui-tiffany); }
     .composer-context-add { display:flex;align-items:center;gap:7px;width:100%;min-height:42px;padding:8px 10px;border:1px solid var(--ui-tiffany);border-radius:10px;color:var(--ui-tiffany-bright);font-size:12px;font-weight:750; }.request-context-chip { display:inline-flex;align-items:center;gap:7px;max-width:100%;padding:5px 7px 5px 10px;border:1px solid color-mix(in srgb,var(--ui-tiffany) 48%,var(--ui-border));border-radius:999px;background:var(--ui-tiffany-soft);font-size:10px; }.request-context-chip button { display:grid;place-items:center;width:22px;height:22px;border-radius:50%;font-size:16px;color:var(--ui-text-muted); }.request-context-chip button:hover { color:var(--ui-danger);background:color-mix(in srgb,var(--ui-danger) 12%,transparent); }
     #searchStatus { padding:9px 13px;font-size:12px;background:color-mix(in srgb,var(--ui-surface-raised) 90%,transparent)!important; }#thinkingTime { font-size:12px!important;font-weight:700; }#statusText { font-size:12px;font-weight:650; }.status-thinking-dots > span { width:5px;height:5px;flex-basis:5px;box-shadow:0 0 7px var(--ui-tiffany); }
     #agentWorkProgressBar,#agentRunChatProgressBar,#agentRuntimeProgressBar { height:11px!important;border:1px solid var(--ui-border);background:repeating-linear-gradient(90deg,color-mix(in srgb,var(--ui-border) 78%,transparent) 0 4px,transparent 4px 7px)!important;border-radius:999px; }#agentWorkProgressFill,#agentRunChatProgressFill,#agentRuntimeProgressFill { background:repeating-linear-gradient(90deg,var(--ui-tiffany) 0 5px,color-mix(in srgb,var(--ui-tiffany-bright) 65%,var(--ui-tiffany)) 5px 6px,transparent 6px 8px)!important;box-shadow:0 0 12px color-mix(in srgb,var(--ui-tiffany) 55%,transparent); }.agent-work-state-chip[data-state="running"],.agent-work-state-chip[data-state="verifying"] { border-color:var(--ui-tiffany);color:var(--ui-tiffany-bright);box-shadow:0 0 14px color-mix(in srgb,var(--ui-tiffany) 22%,transparent); }
     .toolbar-menu-panel { border-color:color-mix(in srgb,var(--ui-tiffany) 24%,var(--ui-border));box-shadow:0 18px 48px rgba(0,0,0,.3),0 0 18px color-mix(in srgb,var(--ui-tiffany) 8%,transparent); }.toolbar-menu-option { border-radius:10px; }#functionsMenu .toolbar-menu-option { min-height:52px;padding:9px 11px; }#functionsMenu .toolbar-menu-option strong { display:block;font-size:13px; }#functionsMenu .toolbar-menu-option small { display:block;font-size:10px;line-height:1.4;color:var(--ui-text-muted); }
     .function-panel-surface { border:1px solid color-mix(in srgb,var(--ui-tiffany) 25%,var(--ui-border));border-radius:20px;background:var(--ui-surface);box-shadow:var(--ui-shadow-dialog),0 0 28px color-mix(in srgb,var(--ui-tiffany) 7%,transparent); }.function-panel-close { width:44px!important;height:44px!important;font-size:24px!important; }button:hover:not(:disabled),button:focus-visible:not(:disabled) { box-shadow:0 0 0 1px color-mix(in srgb,var(--ui-tiffany) 36%,transparent),0 0 16px color-mix(in srgb,var(--ui-tiffany) 19%,transparent); }#inputArea #sendBtn:hover:not(:disabled),#inputArea .composer-plus-trigger:hover { box-shadow:0 0 0 1px var(--ui-tiffany),0 0 22px color-mix(in srgb,var(--ui-tiffany) 44%,transparent),inset 0 0 12px color-mix(in srgb,var(--ui-tiffany) 15%,transparent); }html[data-motion="reduced"] button:hover:not(:disabled),html[data-motion="off"] button:hover:not(:disabled) { box-shadow:none; }

     .two-model-auto-label { display:flex;align-items:center;gap:8px;padding:8px 2px;color:var(--ui-text-muted);font-size:11px;line-height:1.4; }.two-model-auto-label input { width:16px;height:16px;accent-color:var(--ui-tiffany); }
     @keyframes alandi-neon-breathe { 0%,100%{box-shadow:0 0 0 1px color-mix(in srgb,var(--ui-tiffany) 44%,transparent),0 0 10px color-mix(in srgb,var(--ui-tiffany) 20%,transparent)}50%{box-shadow:0 0 0 2px color-mix(in srgb,var(--ui-tiffany) 82%,transparent),0 0 24px color-mix(in srgb,var(--ui-tiffany) 52%,transparent),inset 0 0 12px color-mix(in srgb,var(--ui-tiffany) 16%,transparent)} }
     #inputArea #sendBtn:hover:not(:disabled),#inputArea .composer-plus-trigger:hover:not(:disabled),#functionsMenu>summary:hover { animation:alandi-neon-breathe 1.25s ease-in-out infinite; }.agent-work-state-chip[data-state="running"],.agent-work-state-chip[data-state="verifying"] { animation:alandi-neon-breathe 1.8s ease-in-out infinite; }
     html[data-motion="reduced"] button:hover:not(:disabled),html[data-motion="off"] button:hover:not(:disabled) { box-shadow:none;animation:none!important; }@media(prefers-reduced-motion:reduce){#inputArea #sendBtn:hover:not(:disabled),#inputArea .composer-plus-trigger:hover:not(:disabled),.agent-work-state-chip[data-state="running"],.agent-work-state-chip[data-state="verifying"]{animation:none!important}}

    /* Owner UX refinement: compact chrome, legible glyphs, clearer activity and Tiffany edge light. */
    .app-header .header-icon { width:38px!important;min-width:38px!important;height:38px!important;min-height:38px!important;font-size:22px!important;line-height:1!important; }
    .app-header .header-icon::before { inset:-5px!important; }
    .settings-header-actions [data-action="close-settings"] { width:48px!important;min-width:48px!important;height:48px!important;min-height:48px!important;padding:0!important;font-size:32px!important;font-weight:400!important;line-height:1!important; }
    .settings-header-actions [data-action="close-settings"]::first-letter { font-size:32px!important; }
    .header-preference-stack { align-items:stretch!important;gap:5px!important; }
    .header-preference-stack .header-language-select,#homeThemeToggle { width:44px!important;min-width:44px!important;height:34px!important;min-height:34px!important;border:1px solid var(--ui-border)!important;border-radius:9px!important; }
    #homeThemeToggle { display:grid!important;place-items:center!important;font-size:21px!important; }
    .clock-face { width:58px!important;height:58px!important; }
    .clock-digital { font-size:15px!important;letter-spacing:-.035em!important; }
    @media(max-width:640px){.clock-face{width:52px!important;height:52px!important}.clock-digital{font-size:13px!important}.app-header .header-icon{width:38px!important;min-width:38px!important;height:38px!important;min-height:38px!important}.header-preference-stack .header-language-select,#homeThemeToggle{width:40px!important;min-width:40px!important;height:32px!important;min-height:32px!important}}
    .composer-popover-option>span:first-child,.toolbar-menu-option>span:first-child { font-size:20px!important; }
    #inputArea .composer-tool,.composer-tool,#sendBtn,#stopBtn { font-size:21px!important; }
    #agentWorkProgressBar,#agentRunChatProgressBar,#agentRuntimeProgressBar { height:13px!important;background:repeating-linear-gradient(90deg,color-mix(in srgb,var(--ui-border) 92%,var(--ui-text-muted)) 0 3px,transparent 3px 6px)!important; }
    #agentWorkProgressFill,#agentRunChatProgressFill,#agentRuntimeProgressFill { background:repeating-linear-gradient(90deg,var(--ui-tiffany-bright) 0 4px,var(--ui-tiffany) 4px 6px,transparent 6px 8px)!important;box-shadow:0 0 8px var(--ui-tiffany),0 0 18px color-mix(in srgb,var(--ui-tiffany) 65%,transparent)!important; }
    .composer-tool:hover:not(:disabled),.toolbar-menu>summary:hover,.toolbar-menu-option:hover,.composer-popover-option:hover,.settings-header-actions button:hover:not(:disabled) { border-color:var(--ui-tiffany)!important;box-shadow:0 0 0 1px var(--ui-tiffany-soft),0 0 17px color-mix(in srgb,var(--ui-tiffany) 34%,transparent)!important; }
    .composer-tool:focus-visible,.toolbar-menu>summary:focus-visible,.toolbar-menu-option:focus-visible,.composer-popover-option:focus-visible { outline:2px solid var(--ui-tiffany)!important;outline-offset:3px!important;box-shadow:0 0 20px color-mix(in srgb,var(--ui-tiffany) 40%,transparent)!important; }
    @media(prefers-reduced-motion:no-preference){.composer-tool:hover:not(:disabled),.toolbar-menu>summary:hover,.settings-header-actions button:hover:not(:disabled){animation:alandi-edge-breathe 1.25s ease-in-out infinite alternate}}
    @keyframes alandi-edge-breathe{from{box-shadow:0 0 0 1px var(--ui-tiffany-soft),0 0 10px color-mix(in srgb,var(--ui-tiffany) 22%,transparent)}to{box-shadow:0 0 0 2px var(--ui-tiffany-soft),0 0 23px color-mix(in srgb,var(--ui-tiffany) 48%,transparent)}}
    @media(prefers-reduced-motion:reduce){.composer-tool:hover:not(:disabled),.toolbar-menu>summary:hover,.settings-header-actions button:hover:not(:disabled){animation:none!important}}

  
    /* Owner target reference: persistent workspace rail, deep indigo surfaces and the supplied aLandi emblem. */
    body { background:radial-gradient(ellipse at 12% 0%,rgba(65,82,190,.18),transparent 38%),radial-gradient(ellipse at 92% 78%,rgba(30,190,177,.09),transparent 34%),linear-gradient(145deg,#090c18 0%,#111426 54%,#0b1320 100%); }
    .app-header { min-height:76px; padding-inline:18px!important; background:linear-gradient(105deg,rgba(20,22,42,.96),rgba(16,22,39,.94))!important; border-color:rgba(123,137,198,.22)!important; box-shadow:0 12px 34px rgba(0,0,0,.16); }
    #brandMarkSymbol { object-fit:contain;mix-blend-mode:screen; }
    #brandMarkSymbolFallback { display:none;width:34px;height:34px;filter:drop-shadow(0 0 7px color-mix(in srgb,var(--ui-tiffany) 22%,transparent)); }
    html[data-theme="light"] #brandMarkSymbol { mix-blend-mode:multiply; }
    .alandi-sidebar-brand { display:flex;align-items:center;gap:12px;min-height:72px;padding:14px 18px;border-bottom:1px solid rgba(128,145,205,.16); }
    .alandi-sidebar-emblem { width:44px;height:44px;flex:0 0 44px;object-fit:contain;mix-blend-mode:screen;filter:drop-shadow(0 0 12px rgba(42,211,208,.22)); }
    .alandi-sidebar-emblem-fallback { display:none;width:44px;height:44px;flex:0 0 44px;filter:drop-shadow(0 0 12px rgba(42,211,208,.22)); }
    .alandi-sidebar-brand-copy { display:flex;flex-direction:column;gap:1px;min-width:0; }
    .alandi-sidebar-brand-copy strong { color:var(--ui-text);font-size:22px;font-weight:800;letter-spacing:-.055em;line-height:1.1; }
    .alandi-sidebar-brand-copy small { color:var(--ui-text-muted);font-size:9px;letter-spacing:.11em;text-transform:uppercase; }
    .alandi-sidebar-shortcuts { display:flex;flex-direction:column;gap:5px;margin:16px 12px 14px;padding:13px 0 0;border-top:1px solid var(--ui-border); }
    .alandi-sidebar-group-label { padding:0 10px 5px;color:var(--ui-text-muted);font-size:9px;font-weight:800;letter-spacing:.16em; }
    #sidebar .alandi-sidebar-link { display:flex;align-items:center;gap:12px;width:100%;min-height:46px;padding:6px 10px;border:1px solid transparent;border-radius:12px;background:transparent;color:var(--ui-text-muted);font-size:13px;font-weight:650;text-align:left;transition:background .18s ease,border-color .18s ease,color .18s ease,box-shadow .18s ease; }
    #sidebar .alandi-sidebar-link .alandi-nav-icon { display:grid;place-items:center;width:34px;height:34px;flex:0 0 34px;border-radius:10px;background:linear-gradient(145deg,rgba(76,91,220,.22),rgba(39,160,179,.12));color:#aebcff;font-size:19px; }
    #sidebar .alandi-sidebar-link:hover,#sidebar .alandi-sidebar-link:focus-visible { border-color:color-mix(in srgb,var(--ui-tiffany) 58%,var(--ui-border));background:color-mix(in srgb,var(--ui-tiffany) 9%,var(--ui-surface));color:var(--ui-text); }
    #sidebar .alandi-sidebar-link:focus-visible { outline:2px solid var(--ui-tiffany);outline-offset:2px; }
    #sidebar .alandi-sidebar-quick-actions { display:grid;grid-template-columns:1fr;gap:7px;margin:10px 0 2px;padding:12px 0 0;border-top:1px solid var(--ui-border); }
    #sidebar .alandi-sidebar-quick-actions button { display:flex;align-items:center;gap:9px;min-height:42px;padding:8px 11px;border:1px solid var(--ui-border);border-radius:11px;background:linear-gradient(120deg,color-mix(in srgb,#4e5ce0 16%,var(--ui-surface)),var(--ui-surface-raised));color:var(--ui-text);font-size:11px;font-weight:700;text-align:left; }
    #sidebar .alandi-sidebar-quick-actions button>span:first-child { color:var(--ui-tiffany-bright);font-size:18px; }
    .alandi-sidebar-offline { display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 12px 4px;padding:12px 10px;border-top:1px solid var(--ui-border);color:var(--ui-text-muted);font-size:12px; }
    #sidebarOfflineToggle { display:flex;align-items:center;gap:10px;min-height:44px;padding:4px 0;border:0;background:transparent;color:inherit;text-align:left; }
    #sidebarOfflineSwitch { position:relative;width:42px;height:24px;flex:0 0 42px;border:1px solid var(--ui-border);border-radius:999px;background:var(--ui-surface-raised);transition:background .18s ease,border-color .18s ease; }
    #sidebarOfflineSwitch::after { content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:var(--ui-text-muted);transition:transform .18s ease,background .18s ease; }
    #sidebarOfflineToggle[aria-pressed="true"] #sidebarOfflineSwitch { border-color:var(--ui-tiffany);background:color-mix(in srgb,var(--ui-tiffany) 24%,var(--ui-surface)); }
    #sidebarOfflineToggle[aria-pressed="true"] #sidebarOfflineSwitch::after { transform:translateX(18px);background:var(--ui-tiffany-bright); }
    #sidebarOfflineToggle:focus-visible { outline:2px solid var(--ui-tiffany);outline-offset:3px;border-radius:8px; }
    #sidebarOfflineStatus { display:block;margin-top:1px;color:var(--ui-text-muted);font-size:9px;line-height:1.35; }
    @media(prefers-reduced-motion:reduce) { #sidebarOfflineSwitch,#sidebarOfflineSwitch::after { transition:none!important; } }
    #sidebar .sidebar-section-header { padding-inline:5px; }
    #sidebar .sidebar-section-toggle { min-height:46px;padding:7px 10px;border:1px solid transparent;border-radius:12px; }
    #sidebar .sidebar-section-toggle:hover { border-color:var(--ui-border);background:var(--ui-surface-raised); }
    #sidebar .sidebar-section-create { min-width:38px;min-height:38px;border-radius:10px; }
    @media(min-width:1024px) {
      body { padding-left:260px!important; }
      #sidebar { position:fixed!important;inset:0 auto 0 0!important;width:260px!important;max-width:260px!important;height:100dvh!important;transform:translateX(0)!important;visibility:visible!important;z-index:50!important;border-right:1px solid rgba(127,144,201,.22)!important;background:linear-gradient(180deg,#17192c 0%,#111626 46%,#0d1420 100%)!important;box-shadow:18px 0 44px rgba(0,0,0,.18); }
      #sidebar .sticky.top-0 { position:relative!important;top:auto!important;background:transparent!important;border:0!important;padding:10px 14px!important; }
      #sidebar [data-action="close-sidebar"],#appSidebarToggle { display:none!important; }
      #sidebar .alandi-sidebar-brand { min-height:78px; }
      .app-header { gap:12px!important; }
      .app-header .header-chat-title { margin-left:2px; }
      #chatBox { padding:24px clamp(20px,3vw,44px)!important; }
    }
    @media(max-width:1023px) {
      body { padding-left:0!important; }
      #sidebar .alandi-sidebar-brand { min-height:64px;padding:10px 14px; }
      .alandi-sidebar-emblem { width:38px;height:38px;flex-basis:38px; }
    }
    @media(max-width:640px) {
      .app-header { min-height:66px;padding-inline:10px!important; }
      .alandi-sidebar-brand-copy strong { font-size:19px; }
      .alandi-sidebar-shortcuts { margin-inline:9px; }
    }
    html[data-theme="light"] body { background:radial-gradient(ellipse at 12% 0%,rgba(94,111,221,.10),transparent 38%),linear-gradient(145deg,#f4f5fa 0%,#edf1f5 55%,#f6f5f0 100%); }
    html[data-theme="light"] .app-header { background:linear-gradient(105deg,rgba(255,255,255,.97),rgba(239,242,249,.96))!important;border-color:var(--ui-border)!important; }
    html[data-theme="light"] #sidebar { background:linear-gradient(180deg,#fff 0%,#f0f2f8 58%,#edf2f2 100%)!important; }
    html[data-theme="light"] .alandi-sidebar-emblem { mix-blend-mode:multiply;filter:none; }
    html[data-theme="light"] .alandi-sidebar-emblem-fallback { filter:none; }
    @media(prefers-reduced-motion:reduce) { #sidebar .alandi-sidebar-link { transition:none!important; } }

    /* Empty-chat home follows the owner target screenshot without displacing Direct Chat. */
    .chat-welcome-shell { width:min(100%,1360px);margin:0 auto;padding:8px 0 30px; }
    .chat-welcome-grid { display:grid;grid-template-columns:minmax(0,1fr) 286px;gap:18px;align-items:start; }
    .chat-welcome-primary { display:flex;flex-direction:column;gap:16px;min-width:0; }
    .chat-welcome-hero { position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:480px;padding:42px 28px;border:1px solid rgba(133,151,220,.22);border-radius:22px;background:radial-gradient(ellipse at 18% 8%,rgba(91,54,190,.30),transparent 44%),radial-gradient(ellipse at 92% 82%,rgba(27,130,190,.27),transparent 48%),linear-gradient(145deg,#101329 0%,#11182b 58%,#0d1728 100%);box-shadow:0 18px 50px rgba(0,0,0,.24),inset 0 1px rgba(255,255,255,.055);color:#fff;overflow:hidden;text-align:center; }
    .chat-welcome-copy { min-width:0;width:100%;max-width:760px; }
    .chat-welcome-prompt { display:flex;align-items:center;gap:14px;width:min(100%,840px);min-height:72px;margin-top:14px;padding:10px 14px 10px 22px;border:1px solid rgba(154,163,218,.34);border-radius:28px;background:rgba(25,29,55,.82);color:#aeb5d7;text-align:left;box-shadow:inset 0 1px rgba(255,255,255,.04); }
    .chat-welcome-prompt:hover,.chat-welcome-prompt:focus-visible { border-color:var(--ui-tiffany);box-shadow:0 0 0 2px var(--ui-tiffany-soft),0 10px 30px rgba(43,87,190,.16); }
    .chat-welcome-prompt-icon { color:#a78bfa;font-size:22px; }
    .chat-welcome-prompt-copy { flex:1;min-width:0;font-size:14px; }
    .chat-welcome-prompt-send { display:grid;place-items:center;width:48px;height:48px;flex:0 0 48px;border-radius:50%;background:linear-gradient(145deg,#8055ef,#5744d8);color:#fff;font-size:20px;box-shadow:0 6px 20px rgba(102,76,220,.35); }
    .chat-welcome-new-chat { display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;margin-top:2px;padding:8px 15px;border:1px solid color-mix(in srgb,var(--ui-tiffany) 38%,var(--ui-border));border-radius:999px;background:color-mix(in srgb,var(--ui-tiffany) 8%,var(--ui-surface));color:var(--ui-text);font-size:11px;font-weight:750;transition:border-color .18s,background .18s,box-shadow .18s; }
    .chat-welcome-new-chat:hover,.chat-welcome-new-chat:focus-visible { border-color:var(--ui-tiffany);background:var(--ui-tiffany-soft);box-shadow:0 0 0 2px color-mix(in srgb,var(--ui-tiffany) 12%,transparent); }
    .chat-welcome-new-chat:focus-visible { outline:2px solid var(--ui-tiffany);outline-offset:2px; }
    @media(prefers-reduced-motion:reduce){.chat-welcome-new-chat{transition:none}}
    .chat-welcome-eyebrow { margin:0 0 10px;color:rgba(224,231,255,.82);font-size:9px;font-weight:850;letter-spacing:.18em; }
    .chat-welcome-hero h2 { margin:0 0 8px;color:#fff;font-size:clamp(24px,3vw,38px);font-weight:850;letter-spacing:-.045em;line-height:1.08; }
    .chat-welcome-hero p:not(.chat-welcome-eyebrow) { margin:0;color:rgba(247,248,255,.94);font-size:14px;line-height:1.55; }
    .chat-welcome-hero small { display:block;margin-top:11px;color:rgba(228,233,255,.78);font-size:11px; }
    .chat-welcome-emblem { width:92px;height:92px;flex:0 0 92px;object-fit:contain;mix-blend-mode:screen;filter:drop-shadow(0 10px 22px rgba(0,0,0,.2)) drop-shadow(0 0 18px rgba(139,92,246,.24)); }
    .chat-welcome-actions { display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px; }
    .chat-welcome-action { display:flex;align-items:center;justify-content:flex-start;gap:10px;min-width:0;min-height:54px;padding:9px 13px;border:1px solid var(--ui-border);border-radius:15px;background:linear-gradient(140deg,var(--ui-surface-raised),var(--ui-surface));color:var(--ui-text);font-size:12px;font-weight:750;text-align:left; }
    .chat-welcome-action:hover,.chat-welcome-action:focus-visible { border-color:var(--ui-tiffany)!important;box-shadow:0 0 0 1px var(--ui-tiffany-soft),0 0 18px color-mix(in srgb,var(--ui-tiffany) 20%,transparent)!important; }
    .chat-welcome-action:focus-visible { outline:2px solid var(--ui-tiffany);outline-offset:2px; }
    .chat-welcome-action-icon { display:grid;place-items:center;width:34px;height:34px;flex:0 0 34px;border-radius:10px;background:linear-gradient(145deg,rgba(80,94,225,.22),rgba(35,190,182,.14));color:var(--ui-tiffany-bright);font-size:19px; }
    .chat-welcome-section,.chat-welcome-side-card { min-width:0;padding:17px;border:1px solid var(--ui-border);border-radius:20px;background:color-mix(in srgb,var(--ui-surface) 94%,transparent);box-shadow:0 12px 34px rgba(0,0,0,.08); }
    .chat-welcome-side .chat-welcome-projects { grid-template-columns:1fr; }
    .chat-welcome-section-heading { display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:13px; }
    .chat-welcome-section-heading h3,.chat-welcome-side-card h3 { margin:0;color:var(--ui-text);font-size:15px;font-weight:800;letter-spacing:-.02em; }
    .chat-welcome-section-heading>span { display:grid;place-items:center;min-width:25px;height:25px;padding:0 7px;border-radius:8px;background:var(--ui-surface-raised);color:var(--ui-text-muted);font-size:10px;font-weight:750; }
    .chat-welcome-projects { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px; }
    .chat-welcome-project-card { display:grid;grid-template-columns:42px minmax(0,1fr);grid-template-rows:auto auto;column-gap:10px;align-items:center;min-height:78px;padding:12px;border:1px solid var(--ui-border);border-radius:15px;background:var(--ui-surface-raised);color:var(--ui-text);text-align:left; }
    .chat-welcome-project-card:hover,.chat-welcome-project-card:focus-visible { border-color:var(--ui-tiffany);box-shadow:0 0 0 1px var(--ui-tiffany-soft); }
    .chat-welcome-project-mark { grid-row:1/3;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:linear-gradient(145deg,rgba(79,94,226,.35),rgba(39,190,182,.18));color:var(--ui-tiffany-bright);font-size:17px;font-weight:850; }
    .chat-welcome-project-card strong { overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px; }
    .chat-welcome-project-card small { color:var(--ui-text-muted);font-size:10px; }
    .chat-welcome-project-empty { grid-column:1/-1;padding:17px;border:1px dashed var(--ui-border);border-radius:14px;color:var(--ui-text-muted);font-size:12px;line-height:1.5; }
    .chat-welcome-features { display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px; }
    @media(max-width:1180px) { .chat-welcome-features { grid-template-columns:repeat(2,minmax(0,1fr)); } }
    .chat-welcome-feature { padding:14px;border:1px solid var(--ui-border);border-radius:15px;background:var(--ui-surface); }
    .chat-welcome-feature-icon { display:grid;place-items:center;width:34px;height:34px;margin-bottom:9px;border-radius:10px;background:var(--ui-surface-raised);color:var(--ui-tiffany-bright);font-size:18px; }
    .chat-welcome-feature h3 { margin:0 0 5px;color:var(--ui-text);font-size:12px;font-weight:800; }
    .chat-welcome-feature p { margin:0;color:var(--ui-text-muted);font-size:10px;line-height:1.5; }
    .chat-welcome-side { display:flex;flex-direction:column;gap:14px; }
    .chat-welcome-side-card { display:flex;flex-direction:column;gap:9px; }
    .chat-welcome-side-card h3 { margin-bottom:3px; }
    .chat-welcome-recent { display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:7px 8px;border-radius:11px;color:var(--ui-text);text-align:left; }
    .chat-welcome-recent:hover,.chat-welcome-recent:focus-visible { background:var(--ui-surface-raised);outline:2px solid var(--ui-tiffany);outline-offset:1px; }
    .chat-welcome-recent>span:first-child { display:grid;place-items:center;width:34px;height:34px;flex:0 0 34px;border-radius:10px;background:var(--ui-surface-raised);color:var(--ui-tiffany-bright); }
    .chat-welcome-recent-copy { display:flex;flex-direction:column;gap:3px;min-width:0; }
    .chat-welcome-recent-copy strong { overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px; }
    .chat-welcome-recent-copy small,.chat-welcome-muted { color:var(--ui-text-muted);font-size:10px;line-height:1.4; }
    .chat-welcome-side-card>.chat-welcome-action { min-height:42px;padding:6px 8px;font-size:11px; }
    .chat-welcome-network-row { display:flex;align-items:center;gap:11px;min-width:0;padding:5px 0 2px; }
    .chat-welcome-network-indicator { width:38px;height:38px;flex:0 0 38px;border:1px solid var(--ui-border);border-radius:50%;background:var(--ui-surface-raised); }
    #chatWelcomeNetworkStatus[data-state="online"] .chat-welcome-network-indicator { border-color:rgba(52,211,153,.42);background:rgba(16,185,129,.16);box-shadow:0 0 18px rgba(16,185,129,.13); }
    #chatWelcomeNetworkStatus[data-state="offline"] .chat-welcome-network-indicator { border-color:rgba(245,158,11,.45);background:rgba(245,158,11,.13); }
    .chat-welcome-network-copy { display:flex;flex-direction:column;gap:4px;min-width:0; }
    .chat-welcome-network-copy strong { color:var(--ui-text);font-size:12px;font-weight:800; }
    .chat-welcome-network-copy small { color:var(--ui-text-muted);font-size:10px;line-height:1.4; }
    .chat-welcome-network-card .chat-welcome-muted { margin:0;font-size:9px;line-height:1.45; }
    @media(max-width:1180px) { .chat-welcome-grid { grid-template-columns:minmax(0,1fr); }.chat-welcome-side { display:grid;grid-template-columns:repeat(2,minmax(0,1fr)); } }
    @media(max-width:760px) { .chat-welcome-actions { grid-template-columns:repeat(2,minmax(0,1fr)); }.chat-welcome-projects { grid-template-columns:repeat(2,minmax(0,1fr)); }.chat-welcome-features { grid-template-columns:1fr; }.chat-welcome-side { grid-template-columns:1fr; }.chat-welcome-hero { min-height:380px;padding:24px 18px; }.chat-welcome-emblem { width:72px;height:72px;flex-basis:72px; }.chat-welcome-prompt { min-height:62px;padding:8px 10px 8px 16px; } }
    @media(max-width:440px) { .chat-welcome-hero { align-items:flex-start; }.chat-welcome-emblem { width:58px;height:58px;flex-basis:58px; }.chat-welcome-actions { gap:7px; }.chat-welcome-action { min-height:48px;padding:7px;font-size:10px;gap:7px; }.chat-welcome-action-icon { width:29px;height:29px;flex-basis:29px; } }
    html[data-theme="light"] .chat-welcome-section,html[data-theme="light"] .chat-welcome-side-card { background:rgba(255,255,255,.9); }
    @media(prefers-reduced-motion:reduce) { .chat-welcome-action { transition:none!important; } }

/* Owner-directed aLandi UI: preserve the existing Tiffany system; borrow only compact card ergonomics. */
body{background:radial-gradient(ellipse at 14% 0%,color-mix(in srgb,var(--ui-tiffany) 8%,transparent),transparent 40%),var(--ui-bg)!important}
.app-header{position:relative;display:flex;align-items:center;gap:9px!important;min-height:64px!important;padding:8px 14px!important;background:linear-gradient(110deg,color-mix(in srgb,var(--ui-surface) 96%,var(--ui-tiffany) 4%),var(--ui-surface))!important;border-bottom:1px solid color-mix(in srgb,var(--ui-tiffany) 28%,var(--ui-border))!important;box-shadow:0 8px 28px color-mix(in srgb,var(--ui-bg) 72%,transparent);backdrop-filter:blur(18px) saturate(125%);overflow:visible}
.app-header::after{content:"";position:absolute;left:12%;right:12%;bottom:-1px;height:1px;background:linear-gradient(90deg,transparent,var(--ui-tiffany),transparent);opacity:.65;pointer-events:none}
.app-header .header-chat-title{position:relative!important;display:flex;flex:1 1 auto;flex-direction:column;justify-content:center;min-width:0;max-width:none;overflow:hidden;z-index:2}
.app-header #activeProjectTitle{display:block;width:fit-content;max-width:100%;margin:0 0 3px;padding:2px 8px;border:1px solid color-mix(in srgb,var(--ui-tiffany) 38%,var(--ui-border));border-radius:999px;background:var(--ui-tiffany-soft);color:var(--ui-tiffany-bright);font-size:9px!important;font-weight:750;letter-spacing:.04em;text-transform:none;line-height:1.25}
.app-header #activeChatTitle{position:static!important;inset:auto!important;display:block;width:100%!important;max-width:100%!important;margin:0;overflow-x:auto!important;overflow-y:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;color:var(--ui-text)!important;font-size:clamp(12px,1.1vw,15px)!important;font-weight:750;line-height:1.25;mix-blend-mode:normal!important;z-index:auto!important;pointer-events:auto!important;text-shadow:none!important;scrollbar-width:none}
.app-header #activeChatTitle::-webkit-scrollbar{display:none}
.app-header .clock-shell{position:relative!important;z-index:2;flex:0 0 40px!important;width:40px!important;margin:0!important}
.app-header .clock-face{width:40px!important;height:40px!important;overflow:hidden!important;border-color:color-mix(in srgb,var(--ui-tiffany) 58%,var(--ui-border))!important;background:var(--ui-bg)!important;box-shadow:inset 0 0 12px color-mix(in srgb,var(--ui-tiffany) 8%,transparent),0 0 14px color-mix(in srgb,var(--ui-tiffany) 12%,transparent)!important}
.app-header .clock-digital{z-index:3!important;font-size:10px!important;color:var(--ui-tiffany-bright)}
.app-header .clock-hand{z-index:2!important;mix-blend-mode:normal!important}.app-header .clock-pin{z-index:4!important}
.app-header #brandIdentity{display:grid;place-items:center;width:40px!important;height:40px!important;min-width:40px!important;min-height:40px!important;padding:3px;border:1px solid color-mix(in srgb,var(--ui-tiffany) 35%,var(--ui-border));border-radius:12px;background:color-mix(in srgb,var(--ui-tiffany) 8%,var(--ui-surface));box-shadow:0 0 18px color-mix(in srgb,var(--ui-tiffany) 12%,transparent)}
.app-header #brandIdentity[data-logo-variant="wordmark"]{width:96px!important;min-width:96px!important}
.app-header #brandLogoVisual{min-width:32px;min-height:32px}
.app-header #brandMarkSymbol{display:block;width:32px!important;height:32px!important;object-fit:contain;mix-blend-mode:normal!important;filter:drop-shadow(0 0 9px color-mix(in srgb,var(--ui-tiffany) 30%,transparent))}
.app-header #brandLogoSwitch{display:grid!important;place-items:center;width:28px!important;min-width:28px!important;height:28px!important;min-height:28px!important;padding:0!important;border:1px solid var(--ui-border)!important;border-radius:8px!important;background:var(--ui-surface-raised)!important;color:var(--ui-text-muted)!important;font-size:11px!important}
.app-header .header-preferences{display:flex;align-items:center;gap:6px!important}.app-header .header-preference-stack{display:flex;align-items:center;gap:5px!important}
.app-header .header-language-select{width:36px!important;min-width:36px!important;height:36px!important;min-height:36px!important;padding:0!important;border:1px solid var(--ui-border)!important;border-radius:10px!important;background:var(--ui-surface-raised)!important;color:var(--ui-text)!important;font-size:10px!important}
.app-header .header-icon{width:36px!important;min-width:36px!important;height:36px!important;min-height:36px!important;padding:0!important;border:1px solid var(--ui-border)!important;border-radius:10px!important;background:var(--ui-surface-raised)!important;color:var(--ui-text)!important;font-size:17px!important}
#homeThemeToggle{display:grid!important;place-items:center!important;width:36px!important;min-width:36px!important;height:36px!important;min-height:36px!important;font-size:17px!important}
#sidebar{background:linear-gradient(180deg,var(--ui-surface),var(--ui-bg))!important;border-color:var(--ui-border)!important}
#sidebar .alandi-sidebar-brand{border-color:color-mix(in srgb,var(--ui-tiffany) 18%,var(--ui-border))}#sidebar .alandi-sidebar-brand-copy strong{color:var(--ui-text)}
#sidebar .alandi-sidebar-link .alandi-nav-icon{background:linear-gradient(145deg,var(--ui-tiffany-soft),var(--ui-surface-raised));color:var(--ui-tiffany-bright)}
#workspaceSection{position:static;flex:0 0 auto;min-width:0;margin:7px 10px!important;padding:4px!important;border:1px solid var(--ui-border)!important;border-radius:14px!important;background:color-mix(in srgb,var(--ui-surface) 96%,transparent)!important;box-shadow:0 8px 24px color-mix(in srgb,var(--ui-bg) 45%,transparent)}
#workspaceSection>summary{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px!important;padding:7px 10px!important;border:1px solid transparent;border-radius:10px;list-style:none;cursor:pointer;color:var(--ui-text);font-size:12px!important;font-weight:750!important}
#workspaceSection>summary::-webkit-details-marker{display:none}#workspaceSection[open]>summary{border-color:color-mix(in srgb,var(--ui-tiffany) 32%,var(--ui-border));background:var(--ui-tiffany-soft)}
.workspace-section-title{display:flex;align-items:center;gap:10px;min-width:0}.workspace-section-title .alandi-nav-icon{display:grid;place-items:center;width:30px;height:30px;flex:0 0 30px;border-radius:9px;background:var(--ui-tiffany-soft);color:var(--ui-tiffany-bright);font-size:17px}
#workspaceNavChevron{color:var(--ui-tiffany);transition:transform .18s ease}#workspaceSection[open] #workspaceNavChevron{transform:rotate(180deg)}
#workspaceNavigationContent{min-width:0;padding:0 5px 6px}#workspaceNavigationContent .alandi-sidebar-shortcuts{display:flex;flex-direction:column;gap:3px;margin:0!important;padding:5px 0 0!important;border:0!important}
#workspaceNavigationContent .alandi-sidebar-link{min-height:42px;padding:5px 8px;border-radius:10px;font-size:12px}#workspaceNavigationContent .alandi-sidebar-link .alandi-nav-icon{width:30px;height:30px;flex-basis:30px;border-radius:9px;font-size:17px}
#workspaceNavigationContent .coding-workspace-link{margin:7px 0 0!important;min-height:42px;padding:5px 8px;border:1px solid var(--ui-border);border-radius:10px;background:var(--ui-surface-raised);color:var(--ui-text);font-size:12px;font-weight:700}
#workspaceNavigationContent .alandi-sidebar-offline{margin:8px 0 0!important;padding:8px 8px 0!important;border-top:1px solid var(--ui-border);font-size:11px}#workspaceNavigationContent #sidebarOfflineToggle{min-height:40px}
.alandi-sidebar-shortcuts .alandi-sidebar-group-label,.alandi-sidebar-quick-actions{display:none!important}
#sidebar .alandi-sidebar-link[aria-current="page"],#sidebar .alandi-sidebar-link[aria-pressed="true"]{border-color:color-mix(in srgb,var(--ui-tiffany) 38%,var(--ui-border));background:var(--ui-tiffany-soft);color:var(--ui-text);box-shadow:0 0 0 1px color-mix(in srgb,var(--ui-tiffany) 12%,transparent)}
#projectSettingsModal>section,#projectCreateModal>section{width:min(100%,680px);max-height:min(90dvh,880px);padding:18px!important;border:1px solid color-mix(in srgb,var(--ui-tiffany) 24%,var(--ui-border))!important;border-radius:18px!important;background:var(--ui-surface)!important;color:var(--ui-text);box-shadow:var(--ui-shadow-dialog),0 0 26px color-mix(in srgb,var(--ui-tiffany) 8%,transparent)!important}
#projectSettingsModal>section>header,#projectCreateModal>section>header{position:sticky;top:-18px;z-index:4;margin:-18px -18px 14px!important;padding:14px 18px!important;border-bottom:1px solid var(--ui-border)!important;background:color-mix(in srgb,var(--ui-surface) 96%,transparent);backdrop-filter:blur(14px)}
#projectSettingsModal h2,#projectCreateModal h2{color:var(--ui-text);font-size:15px!important;font-weight:800;line-height:1.3;letter-spacing:-.02em}
#settingsModal .settings-group,#settingsModal .settings-subpanel,#projectSettingsModal .settings-group,#projectSettingsModal .settings-subpanel,#projectCreateModal .settings-group{border-color:var(--ui-border)!important;border-radius:13px!important;background:color-mix(in srgb,var(--ui-surface-raised) 55%,var(--ui-surface))!important}
#settingsModal .settings-group>summary,#settingsModal .settings-subpanel>summary,#projectSettingsModal .settings-group>summary,#projectSettingsModal .settings-subpanel>summary,#projectCreateModal .settings-group>summary{display:flex;align-items:center;gap:8px;min-height:42px!important;padding:10px 12px!important;color:var(--ui-text);font-size:12px!important;font-weight:750!important;line-height:1.3!important}
#settingsModal label[for],#projectSettingsModal label[for],#projectCreateModal label[for]{display:block;margin-bottom:5px;color:var(--ui-text-muted);font-size:12px!important;font-weight:650;line-height:1.4}
#settingsModal input:not([type="checkbox"]):not([type="file"]):not([type="range"]),#settingsModal textarea,#settingsModal select,#projectSettingsModal input:not([type="checkbox"]):not([type="file"]):not([type="range"]),#projectSettingsModal textarea,#projectSettingsModal select,#projectCreateModal input:not([type="checkbox"]):not([type="file"]):not([type="range"]),#projectCreateModal textarea,#projectCreateModal select{display:block;width:100%;min-width:0;box-sizing:border-box;min-height:42px;padding:10px 12px;border:1px solid var(--ui-border)!important;border-radius:10px!important;background:var(--ui-bg)!important;color:var(--ui-text)!important;font-size:14px!important;line-height:1.45;box-shadow:none}
#settingsModal textarea,#projectSettingsModal textarea,#projectCreateModal textarea{min-height:108px;resize:vertical}
#settingsModal input:focus-visible,#settingsModal textarea:focus-visible,#settingsModal select:focus-visible,#projectSettingsModal input:focus-visible,#projectSettingsModal textarea:focus-visible,#projectSettingsModal select:focus-visible,#projectCreateModal input:focus-visible,#projectCreateModal textarea:focus-visible,#projectCreateModal select:focus-visible{outline:2px solid var(--ui-tiffany)!important;outline-offset:2px!important;border-color:var(--ui-tiffany)!important;box-shadow:0 0 0 3px var(--ui-tiffany-soft)!important}
#projectSettingsModal .settings-context-content,#projectCreateModal .settings-context-content{display:grid;gap:10px}#projectSettingsModal .settings-context-action{position:relative;isolation:isolate;display:flex;align-items:center;justify-content:center;min-height:42px;border-color:color-mix(in srgb,var(--ui-tiffany) 45%,var(--ui-border));background:var(--ui-tiffany-soft);color:var(--ui-tiffany-bright);font-size:12px;font-weight:750}
#projectSettingsModal [data-action="save-project"],#projectCreateModal [data-action="create-project"]{min-height:44px!important;padding:10px 14px!important;border:1px solid color-mix(in srgb,var(--ui-tiffany) 55%,var(--ui-border))!important;border-radius:11px!important;background:linear-gradient(135deg,var(--ui-primary),color-mix(in srgb,var(--ui-tiffany) 30%,var(--ui-primary)))!important;color:#fff!important;font-size:12px!important;font-weight:800!important;box-shadow:0 8px 20px color-mix(in srgb,var(--ui-tiffany) 18%,transparent)}
#settingsModal button,#projectSettingsModal button,#projectCreateModal button{min-height:38px;border-radius:10px}
.function-panel-surface{border-color:color-mix(in srgb,var(--ui-tiffany) 28%,var(--ui-border))!important;border-radius:18px!important;background:var(--ui-surface)!important}
.function-panel-surface h2,.function-panel-surface h3{color:var(--ui-text);font-size:14px;line-height:1.3}.function-panel-surface label[for]{display:block;color:var(--ui-text-muted);font-size:12px;line-height:1.4}
.function-panel-surface input:not([type="checkbox"]):not([type="file"]):not([type="range"]),.function-panel-surface textarea,.function-panel-surface select{width:100%;min-width:0;min-height:42px;box-sizing:border-box;padding:10px 12px;border:1px solid var(--ui-border);border-radius:10px;background:var(--ui-bg);color:var(--ui-text);font-size:14px}
.chat-welcome-hero{border-color:color-mix(in srgb,var(--ui-tiffany) 30%,var(--ui-border));background:radial-gradient(ellipse at 50% 0%,color-mix(in srgb,var(--ui-tiffany) 15%,transparent),transparent 48%),linear-gradient(145deg,var(--ui-surface),var(--ui-bg));color:var(--ui-text)}
.chat-welcome-hero h2{color:var(--ui-text)}.chat-welcome-eyebrow{color:var(--ui-tiffany-bright)}.chat-welcome-hero p:not(.chat-welcome-eyebrow){color:var(--ui-text)}.chat-welcome-hero small{color:var(--ui-text-muted)}
.chat-welcome-emblem{mix-blend-mode:normal;filter:drop-shadow(0 0 18px color-mix(in srgb,var(--ui-tiffany) 24%,transparent))}
.chat-welcome-prompt{border-color:color-mix(in srgb,var(--ui-tiffany) 35%,var(--ui-border));background:var(--ui-surface-raised);color:var(--ui-text-muted)}.chat-welcome-prompt-icon{color:var(--ui-tiffany-bright)}
.chat-welcome-prompt-send{background:linear-gradient(145deg,var(--ui-tiffany-bright),var(--ui-primary));color:var(--ui-bg);box-shadow:0 6px 20px color-mix(in srgb,var(--ui-tiffany) 22%,transparent)}
.chat-welcome-action-icon,.chat-welcome-project-mark{background:linear-gradient(145deg,var(--ui-tiffany-soft),var(--ui-surface-raised));color:var(--ui-tiffany-bright)}
.app-header .header-icon,#homeThemeToggle,#sidebar .sidebar-section-toggle,#sidebar .sidebar-section-create,#sidebar .alandi-sidebar-link,#projectSettingsModal [data-action="save-project"],#projectCreateModal [data-action="create-project"],#projectSettingsModal .settings-context-action,#settingsModal .settings-header-actions button{position:relative;isolation:isolate}
.app-header .header-icon::after,#homeThemeToggle::after,#sidebar .sidebar-section-toggle::after,#sidebar .sidebar-section-create::after,#sidebar .alandi-sidebar-link::after,#projectSettingsModal [data-action="save-project"]::after,#projectCreateModal [data-action="create-project"]::after,#projectSettingsModal .settings-context-action::after,#settingsModal .settings-header-actions button::after{content:"";position:absolute;inset:-1px;padding:1px;border-radius:inherit;pointer-events:none;background:conic-gradient(from 0deg,transparent 0 78%,var(--ui-tiffany) 85%,var(--ui-tiffany-bright) 90%,transparent 97%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:0}
@media(prefers-reduced-motion:no-preference){.app-header .header-icon:hover::after,.app-header .header-icon:focus-visible::after,#homeThemeToggle:hover::after,#homeThemeToggle:focus-visible::after,#sidebar .sidebar-section-toggle:hover::after,#sidebar .sidebar-section-toggle:focus-visible::after,#sidebar .sidebar-section-create:hover::after,#sidebar .sidebar-section-create:focus-visible::after,#sidebar .alandi-sidebar-link:hover::after,#sidebar .alandi-sidebar-link:focus-visible::after,#sidebar .alandi-sidebar-link[aria-current="page"]::after,#sidebar .alandi-sidebar-link[aria-pressed="true"]::after,#workspaceSection[open]>summary::after,#projectSettingsModal [data-action="save-project"]:hover::after,#projectSettingsModal [data-action="save-project"]:focus-visible::after,#projectCreateModal [data-action="create-project"]:hover::after,#projectCreateModal [data-action="create-project"]:focus-visible::after,#projectSettingsModal .settings-context-action:hover::after,#projectSettingsModal .settings-context-action:focus-visible::after,#settingsModal .settings-header-actions button:hover::after,#settingsModal .settings-header-actions button:focus-visible::after{opacity:.92;animation:tiffany-orbit-spin 2.6s linear infinite}@keyframes tiffany-orbit-spin{to{transform:rotate(1turn)}}}
@media(prefers-reduced-motion:reduce){.app-header .header-icon::after,#homeThemeToggle::after,#sidebar .sidebar-section-toggle::after,#sidebar .sidebar-section-create::after,#sidebar .alandi-sidebar-link::after,#projectSettingsModal [data-action="save-project"]::after,#projectCreateModal [data-action="create-project"]::after,#projectSettingsModal .settings-context-action::after,#settingsModal .settings-header-actions button::after{animation:none!important;opacity:0!important}}
html[data-motion="reduced"] .app-header .header-icon::after,html[data-motion="reduced"] #homeThemeToggle::after,html[data-motion="reduced"] #sidebar .sidebar-section-toggle::after,html[data-motion="reduced"] #sidebar .alandi-sidebar-link::after,html[data-motion="reduced"] #projectSettingsModal .settings-context-action::after,html[data-motion="off"] .app-header .header-icon::after,html[data-motion="off"] #homeThemeToggle::after,html[data-motion="off"] #sidebar .sidebar-section-toggle::after,html[data-motion="off"] #sidebar .alandi-sidebar-link::after,html[data-motion="off"] #projectSettingsModal .settings-context-action::after{animation:none!important;opacity:0!important}
@media(max-width:640px){.app-header{min-height:58px!important;padding:6px 8px!important;gap:5px!important}.app-header .clock-shell{display:none!important}.app-header #brandIdentity{width:34px!important;height:34px!important;min-width:34px!important;min-height:34px!important}.app-header #brandIdentity[data-logo-variant="wordmark"]{width:74px!important;min-width:74px!important}.app-header #brandWordmarkSymbol{width:68px;height:20px}.app-header #brandMarkSymbol{width:28px!important;height:28px!important}.app-header #brandLogoSwitch{display:none!important}.app-header .header-preferences{gap:3px!important}.app-header .header-preference-stack{gap:3px!important}.app-header .header-language-select{width:34px!important;min-width:34px!important}.app-header .header-icon{width:34px!important;min-width:34px!important;height:34px!important;min-height:34px!important}}
@media(max-width:380px){.app-header{gap:4px!important;padding-inline:6px!important}.app-header #brandIdentity{width:32px!important;height:32px!important;min-width:32px!important;min-height:32px!important}}
@media(pointer:coarse){.app-header .header-icon,.app-header .header-language-select,#homeThemeToggle{width:44px!important;min-width:44px!important;height:44px!important;min-height:44px!important}}
@media(max-width:640px){#settingsModal input:not([type="checkbox"]):not([type="file"]):not([type="range"]),#settingsModal textarea,#settingsModal select,#projectSettingsModal input:not([type="checkbox"]):not([type="file"]):not([type="range"]),#projectSettingsModal textarea,#projectSettingsModal select,#projectCreateModal input:not([type="checkbox"]):not([type="file"]):not([type="range"]),#projectCreateModal textarea,#projectCreateModal select{font-size:16px!important}}
/* Keep legacy Notebook shortcuts out of the sidebar even during cached-script transitions. */
#sidebar .shared-mode-nav-shortcut,#sidebar [data-shared-mode="notebook"],#sidebar [data-action="open-notebook-mode"],#sidebar [data-i18n-aria-label="notebookOpenAria"],#sidebar [data-i18n="notebookLinkDescriptor"],#sidebar a[href*="/notebook/"],#sidebar a[href*="#mode=notebook"]{display:none!important}
/* Keep the mode control compact despite legacy ID-specific strip rules. */
/* Touch-sized navigation controls on narrow viewports, independent of pointer emulation. */
@media(max-width:640px){
  #sidebar .sidebar-section-toggle,
  #sidebar .sidebar-section-create,
  #sidebar #projectlessNavButton,
  #sidebar #memoryToolsDetails>summary,
  #sidebar .project-nav-select,
  #sidebar .chat-row [data-action="switch-chat"]{min-height:44px!important}
  #sidebar .sidebar-section-create{width:44px!important;min-width:44px!important;height:44px!important;min-height:44px!important}
  #sidebar .project-row-menu summary.project-nav-settings,
  #sidebar .chat-row-menu summary{width:44px!important;min-width:44px!important;height:44px!important;min-height:44px!important}
}

/* aLandi owner-directed Landing polish: one coherent Tiffany component language. */
:root{--al-card-radius:15px;--al-control-radius:10px;--al-card-gap:9px;--al-glow:color-mix(in srgb,var(--ui-tiffany) 24%,transparent)}
#sidebar{background:linear-gradient(180deg,color-mix(in srgb,var(--ui-surface) 98%,#0b2429),var(--ui-bg))!important;border-color:color-mix(in srgb,var(--ui-tiffany) 22%,var(--ui-border))!important}
#sidebar .alandi-sidebar-brand{min-height:70px;padding:13px 15px;background:linear-gradient(110deg,color-mix(in srgb,var(--ui-tiffany-soft) 72%,transparent),transparent 72%);border-bottom:1px solid color-mix(in srgb,var(--ui-tiffany) 18%,var(--ui-border))}
#sidebar .alandi-sidebar-brand-copy strong{letter-spacing:.045em;color:var(--ui-tiffany-bright)}
#sidebar .sidebar-main-section{margin:8px 10px;padding:9px;gap:7px;border-radius:var(--al-card-radius);border-color:color-mix(in srgb,var(--ui-tiffany) 15%,var(--ui-border));background:linear-gradient(145deg,color-mix(in srgb,var(--ui-surface-raised) 94%,var(--ui-tiffany-soft)),var(--ui-surface));box-shadow:0 5px 18px #00000018}
#sidebar .sidebar-section-toggle,#sidebar .sidebar-section-create{border-radius:var(--al-control-radius);transition:background .18s,border-color .18s,box-shadow .18s,color .18s}
#sidebar .sidebar-section-toggle:hover,#sidebar .sidebar-section-create:hover{background:var(--ui-tiffany-soft);border-color:var(--ui-tiffany);box-shadow:0 0 0 1px var(--al-glow),0 0 16px var(--al-glow)}
#sidebar .project-nav-heading,#sidebar .chat-section-summary{min-height:38px;padding:0 9px}
#sidebar #projectNavigationList,#sidebar #chatNavigationContent{padding:3px 2px 1px}
#sidebar .project-main-section{background:linear-gradient(145deg,color-mix(in srgb,var(--ui-tiffany) 8%,var(--ui-surface-raised)),var(--ui-surface))!important}
    #sidebar .project-nav-item,#sidebar .chat-row{border-radius:11px;transition:background .16s,border-color .16s,box-shadow .16s}
#sidebar .project-nav-item:hover,#sidebar .chat-row:hover{background:color-mix(in srgb,var(--ui-tiffany-soft) 58%,var(--ui-surface));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ui-tiffany) 24%,transparent)}
#workspaceSection{order:3;margin-top:8px}
#workspaceSection:not([open]){min-height:48px}
#workspaceSection>.workspace-section-toggle{min-height:42px;padding:4px 9px;border-radius:11px}
#workspaceSection[open]{border-color:color-mix(in srgb,var(--ui-tiffany) 34%,var(--ui-border));box-shadow:0 0 0 1px color-mix(in srgb,var(--ui-tiffany) 9%,transparent),0 8px 24px #00000025}
#workspaceNavigationContent .alandi-sidebar-link{border-radius:10px;transition:background .18s,border-color .18s,box-shadow .18s,transform .18s}
#workspaceNavigationContent .alandi-sidebar-link:hover{background:var(--ui-tiffany-soft);border-color:var(--ui-tiffany);box-shadow:0 0 14px var(--al-glow);transform:translateX(2px)}
#workspaceNavigationContent .coding-workspace-link{background:color-mix(in srgb,var(--ui-tiffany-soft) 38%,var(--ui-surface-raised));border-color:color-mix(in srgb,var(--ui-tiffany) 24%,var(--ui-border))}
#sidebar .project-nav-item [data-action="open-project-settings"],#sidebar .chat-row-menu summary{border-radius:9px}
#sidebar .project-nav-item [data-action="open-project-settings"]:hover,#sidebar .chat-row-menu summary:hover{color:var(--ui-tiffany-bright);background:var(--ui-tiffany-soft)}
#projectCreateModal>section,#projectSettingsModal>section{border-color:color-mix(in srgb,var(--ui-tiffany) 27%,var(--ui-border));border-radius:18px;background:linear-gradient(155deg,color-mix(in srgb,var(--ui-surface) 96%,var(--ui-tiffany-soft)),var(--ui-bg));box-shadow:0 24px 80px #0009,0 0 0 1px color-mix(in srgb,var(--ui-tiffany) 8%,transparent)}
#projectCreateModal header,#projectSettingsModal header{border-color:color-mix(in srgb,var(--ui-tiffany) 18%,var(--ui-border))}
#projectCreateModal h2,#projectSettingsModal h2{font-size:14px;letter-spacing:.01em;color:var(--ui-tiffany-bright)}
#projectCreateModal label,#projectSettingsModal label{display:block;margin:3px 0 6px;color:var(--ui-text-muted);font-size:11px;font-weight:650;line-height:1.4}
#projectCreateModal input:not([type=checkbox]),#projectCreateModal textarea,#projectCreateModal select,#projectSettingsModal input:not([type=checkbox]),#projectSettingsModal textarea,#projectSettingsModal select{width:100%;min-height:42px;padding:10px 12px;border:1px solid var(--ui-border);border-radius:var(--al-control-radius);background:var(--ui-surface)!important;color:var(--ui-text)!important;font:inherit;font-size:12px;line-height:1.45;box-shadow:inset 0 1px 0 #ffffff08;transition:border-color .18s,box-shadow .18s,background .18s}
#projectCreateModal textarea,#projectSettingsModal textarea{min-height:84px;resize:vertical}
#projectCreateModal input:focus,#projectCreateModal textarea:focus,#projectCreateModal select:focus,#projectSettingsModal input:focus,#projectSettingsModal textarea:focus,#projectSettingsModal select:focus{outline:none;border-color:var(--ui-tiffany)!important;box-shadow:0 0 0 3px var(--ui-tiffany-soft),0 0 20px var(--al-glow)}
#projectCreateModal [data-action="create-project"],#projectSettingsModal [data-action="save-project"]{min-height:44px;border:1px solid color-mix(in srgb,var(--ui-tiffany) 55%,transparent);border-radius:11px;background:linear-gradient(110deg,color-mix(in srgb,var(--ui-tiffany) 24%,var(--ui-surface)),color-mix(in srgb,var(--ui-tiffany-bright) 13%,var(--ui-surface)));color:var(--ui-tiffany-bright);font-weight:750;box-shadow:0 0 16px color-mix(in srgb,var(--ui-tiffany) 12%,transparent)}
#projectSettingsModal .settings-group{border-color:color-mix(in srgb,var(--ui-tiffany) 18%,var(--ui-border));border-radius:13px;background:color-mix(in srgb,var(--ui-surface) 84%,transparent)}
#projectSettingsModal .settings-group>summary{min-height:42px;display:flex;align-items:center;padding:9px 12px;border-radius:11px;color:var(--ui-text);font-size:12px;font-weight:700}
#projectSettingsModal .settings-group[open]>summary{color:var(--ui-tiffany-bright);border-bottom:1px solid color-mix(in srgb,var(--ui-tiffany) 16%,var(--ui-border))}
#projectSettingsModal .settings-context-content{padding:12px;display:grid;gap:9px}
#projectSettingsModal #projectContextGroup{border-left:2px solid color-mix(in srgb,var(--ui-tiffany) 56%,transparent)}
#projectSettingsModal #chatContextGroup{border-left:2px solid color-mix(in srgb,var(--ui-tiffany-bright) 40%,transparent)}
#projectSettingsModal #projectSourcesGroup{margin-top:0;border-radius:13px}
#projectSettingsModal .settings-context-action{min-height:42px;border-color:color-mix(in srgb,var(--ui-tiffany) 28%,var(--ui-border));background:var(--ui-surface-raised)}
#projectSettingsModal .settings-context-action:hover{border-color:var(--ui-tiffany);box-shadow:0 0 15px var(--al-glow)}
.app-header{position:relative;isolation:isolate;min-height:66px;border-bottom:1px solid color-mix(in srgb,var(--ui-tiffany) 24%,var(--ui-border))!important;background:linear-gradient(100deg,color-mix(in srgb,var(--ui-tiffany-soft) 28%,var(--ui-surface)),var(--ui-surface) 42%,color-mix(in srgb,var(--ui-tiffany-soft) 12%,var(--ui-surface)))!important;box-shadow:0 5px 26px #0002}
.app-header:after{content:"";position:absolute;inset:auto 4% -1px;height:1px;background:linear-gradient(90deg,transparent,var(--ui-tiffany),color-mix(in srgb,var(--ui-tiffany-bright) 70%,white),var(--ui-tiffany),transparent);opacity:.62;pointer-events:none}
#brandIdentity{filter:drop-shadow(0 0 9px color-mix(in srgb,var(--ui-tiffany) 25%,transparent))}
#brandMarkSymbol{object-fit:contain}
.header-icon,.header-language-select{border-radius:10px!important;border-color:color-mix(in srgb,var(--ui-tiffany) 22%,var(--ui-border))!important;transition:box-shadow .2s,border-color .2s,background .2s}
.header-icon:hover,.header-language-select:hover{border-color:var(--ui-tiffany)!important;box-shadow:0 0 15px var(--al-glow)}
:where(button,.toolbar-menu-summary,.header-icon,.header-language-select,.sidebar-section-create){position:relative}
:where(button,.toolbar-menu-summary,.header-icon,.header-language-select,.sidebar-section-create):not(:disabled):hover{box-shadow:0 0 0 1px color-mix(in srgb,var(--ui-tiffany) 30%,transparent),0 0 16px color-mix(in srgb,var(--ui-tiffany) 14%,transparent)}
@keyframes alandi-tiffany-orbit{0%{background-position:0% 50%}100%{background-position:200% 50%}}
#projectCreateModal [data-action="create-project"]:hover,#projectSettingsModal [data-action="save-project"]:hover{background-image:linear-gradient(100deg,transparent 0%,color-mix(in srgb,var(--ui-tiffany) 22%,transparent) 35%,transparent 65%);background-size:200% 100%;animation:alandi-tiffany-orbit 1.9s linear infinite}
#projectCreateModal button:focus-visible,#projectSettingsModal button:focus-visible{outline:2px solid var(--ui-tiffany);outline-offset:3px}
@media(max-width:640px){#projectCreateModal{padding:12px}#projectCreateModal>section{max-height:calc(100dvh - 24px);padding:16px}#projectSettingsModal>section{padding:12px 13px 18px}#projectSettingsModal .settings-group{padding:8px;gap:7px}.app-header{min-height:58px}}
@media(prefers-reduced-motion:reduce){#sidebar *,#projectCreateModal *,#projectSettingsModal *,#sharedModeSwitcher *{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}


#projectSettingsModal #projectSourcesDetails{margin:0;border:1px solid color-mix(in srgb,var(--ui-tiffany) 20%,var(--ui-border));border-radius:13px;background:color-mix(in srgb,var(--ui-surface) 84%,transparent)};#projectSettingsModal #projectSourcesDetails>summary{min-height:42px;padding:10px 12px;color:var(--ui-text);font-size:12px;font-weight:700}#projectSettingsModal #projectSourcesDetails>div{display:grid;gap:9px;padding:12px}#projectSettingsModal #projectSourcesDetails button{min-height:40px;border-radius:10px}
#projectSettingsModal #projectSourcesDetails>summary{min-height:42px;padding:10px 12px;color:var(--ui-text);font-size:12px;font-weight:700}
#projectSettingsModal #projectSourcesDetails[open]>summary{color:var(--ui-tiffany-bright);border-bottom:1px solid color-mix(in srgb,var(--ui-tiffany) 16%,var(--ui-border))}
#projectSettingsModal #projectSourcesDetails>div{display:grid;gap:9px;padding:12px}
#projectSettingsModal #projectSourcesDetails button{min-height:40px;border-radius:10px}
#projectSettingsModal #chatContextGroup #projectSummary{display:none}


/* Stage 1 usability: model choice, consistent utility controls and voice fallback. */
#quickModelPickerWrap{display:flex;align-items:center;min-width:0;position:relative}
#quickModelSelect{width:100%;min-width:0;min-height:34px;padding:6px 25px 6px 10px;border:1px solid color-mix(in srgb,var(--ui-tiffany) 34%,var(--ui-border));border-radius:10px;background:var(--ui-surface-raised);color:var(--ui-text);font-size:11px;font-weight:700;line-height:1.2;outline:none;text-overflow:ellipsis}
#quickModelSelect:focus-visible{outline:2px solid var(--ui-tiffany);outline-offset:2px;box-shadow:0 0 14px var(--ui-tiffany-soft)}
#modeToolbar .toolbar-model-picker{flex:1 1 112px}
#modeToolbar #searchModeMenu,#modeToolbar #functionsMenu{flex:1 1 100px}
#settingsModal .settings-group>summary,#settingsModal .settings-subpanel>summary,#projectSettingsModal .settings-group>summary,#projectSettingsModal .settings-subpanel>summary{transition:background .18s,border-color .18s,color .18s}
#settingsModal .settings-group>summary:hover,#settingsModal .settings-subpanel>summary:hover,#projectSettingsModal .settings-group>summary:hover,#projectSettingsModal .settings-subpanel>summary:hover{color:var(--ui-tiffany-bright);background:var(--ui-tiffany-soft)}
#composerFooter #inputArea .composer-tool:not(:disabled),#composerFooter #sendBtn{transition:background .18s,border-color .18s,box-shadow .18s,transform .18s}
#composerFooter #inputArea .composer-tool:hover:not(:disabled),#composerFooter #sendBtn:hover{border-color:var(--ui-tiffany);box-shadow:0 0 14px var(--ui-tiffany-soft)}
#voiceMenu .voice-menu-option{min-height:44px;border-radius:11px}
#stopBrowserDictationButton{min-height:40px}
#ttsMiniPlayer[data-speech-engine="browser"]{border-color:color-mix(in srgb,var(--ui-tiffany) 48%,var(--ui-border))}
@media(max-width:520px){#modeToolbar>div.flex.items-center.gap-2.text-xs{flex-wrap:wrap}#quickModelPickerWrap{flex:1 1 100%;width:100%}#quickModelSelect{min-height:40px}#modeToolbar #searchModeMenu,#modeToolbar #functionsMenu{flex:1 1 calc(50% - 5px)}}
@media(prefers-reduced-motion:reduce){#quickModelSelect,#composerFooter #inputArea .composer-tool,#composerFooter #sendBtn,#voiceMenu .voice-menu-option{transition:none!important}}

    /* Owner-directed Landing refinement — 2026-12-19 */
    #functionsMenu .toolbar-menu-panel {
      display:grid;
      grid-template-columns:repeat(2,minmax(0,1fr));
      gap:8px;
      width:min(94vw,560px);
      max-height:min(68dvh,560px);
      padding:10px;
    }
    #functionsMenu .toolbar-menu-option {
      display:flex;
      min-height:108px;
      flex-direction:column;
      align-items:center;
      justify-content:center;
      gap:7px;
      padding:12px 10px;
      border:1px solid color-mix(in srgb,var(--ui-tiffany) 22%,var(--ui-border));
      border-radius:14px;
      background:linear-gradient(145deg,color-mix(in srgb,var(--ui-tiffany) 8%,var(--ui-surface)),var(--ui-surface-raised));
      text-align:center;
      transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease,background .18s ease;
    }
    #functionsMenu .toolbar-menu-option strong { font-size:12px;line-height:1.3; }
    #functionsMenu .toolbar-menu-option small { max-width:25ch;margin:0;text-align:center;font-size:10px;line-height:1.35; }
    #functionsMenu .toolbar-menu-option:hover,
    #functionsMenu .toolbar-menu-option:focus-visible {
      transform:translateY(-2px);
      border-color:var(--ui-tiffany);
      background:color-mix(in srgb,var(--ui-tiffany) 13%,var(--ui-surface));
      box-shadow:inset 0 0 0 1px var(--ui-tiffany-soft),0 0 18px color-mix(in srgb,var(--ui-tiffany) 26%,transparent);
    }
    #functionsMenu .toolbar-menu-option:active { transform:scale(.985); }
    .header-preference-stack {
      flex-direction:column!important;
      align-items:stretch!important;
      justify-content:center!important;
      gap:4px!important;
    }
    .header-preference-stack .header-language-select,
    .header-preference-stack #homeThemeToggle {
      width:42px!important;
      min-width:42px!important;
      height:32px!important;
      min-height:32px!important;
      border-radius:9px!important;
    }
    #projectContextGroup label[for="currentProjectSelect"],
    #projectContextGroup #currentProjectSelect,
    #projectDataGroup [data-action="detach-current-chat"] { display:none!important; }
    @media(max-width:640px) {
      .chat-welcome-actions { display:none!important; }
      #functionsMenu .toolbar-menu-panel { width:min(94vw,440px); }
      #functionsMenu .toolbar-menu-option { min-height:92px; }
    }
    @media(prefers-reduced-motion:reduce) {
      #functionsMenu .toolbar-menu-option { transition:none!important; }
      #functionsMenu .toolbar-menu-option:hover,
      #functionsMenu .toolbar-menu-option:focus-visible,
      #functionsMenu .toolbar-menu-option:active { transform:none!important; }
    }


    /* 2026-12-19 Landing batch: workspace, header and toolbar alignment. */
    #sidebar { min-height:0; }
    #projectPanel,#chatSection,#workspaceSection { position:relative!important; }
    #projectPanel,#chatSection { z-index:2; }
    #sidebar #projectPanel:has(.project-row-menu[open]) { z-index:4!important; }
    #workspaceSection { z-index:1; }
    #workspaceSection[open] {
      flex:0 0 auto!important;
      max-height:none!important;
      overflow:visible!important;
      border-color:color-mix(in srgb,var(--ui-tiffany) 42%,var(--ui-border))!important;
      box-shadow:0 0 0 1px color-mix(in srgb,var(--ui-tiffany) 9%,transparent),0 8px 24px color-mix(in srgb,var(--ui-bg) 45%,transparent);
    }
    #workspaceSection>summary { transition:border-color .2s ease,background .2s ease,box-shadow .2s ease; }
    #workspaceSection:hover>summary { border-color:color-mix(in srgb,var(--ui-tiffany) 38%,var(--ui-border));box-shadow:0 0 14px color-mix(in srgb,var(--ui-tiffany) 9%,transparent); }
    #workspaceSection[open]>summary { box-shadow:inset 0 0 16px color-mix(in srgb,var(--ui-tiffany) 8%,transparent); }
    #workspaceNavigationContent { position:relative!important;max-height:none!important;overflow:visible!important; }
    .app-header { position:relative;z-index:8; }
    .app-header #aLandiClock { order:2; }
    .app-header #brandIdentity { order:3; }
    .app-header #activeProjectTitle {
      cursor:pointer;
      max-width:min(100%,32rem);
      transition:max-width .18s ease,background .18s ease,border-color .18s ease;
    }
    .app-header #activeProjectTitle:focus-visible { outline:2px solid var(--ui-tiffany);outline-offset:2px; }
    .app-header #activeProjectTitle.is-expanded {
      position:absolute;
      left:0;
      top:calc(100% + 3px);
      z-index:30;
      display:block;
      width:max-content;
      max-width:min(82vw,34rem);
      padding:8px 11px;
      white-space:normal;
      overflow-wrap:anywhere;
      border-radius:10px;
      background:var(--ui-surface-raised);
      border-color:var(--ui-tiffany);
      color:var(--ui-text);
      box-shadow:var(--ui-shadow-dialog),0 0 18px var(--ui-tiffany-soft);
      text-transform:none;
      letter-spacing:0;
      font-size:11px;
    }
    .header-chat-title { position:relative; }
    #modeToolbar {
      display:grid!important;
      grid-template-columns:repeat(3,minmax(0,1fr));
      align-items:center;
      column-gap:8px!important;
      row-gap:7px!important;
    }
    #modeToolbar>.mode-hint-row { grid-column:1/-1;grid-row:1; }
    #modeToolbar>div:has(#modeFast),
    #modeToolbar>div:has(#quickModelPickerWrap) { display:contents!important; }
    #modeToolbar #modeFast { grid-column:1;grid-row:2; }
    #modeToolbar #modeDeep { grid-column:2;grid-row:2; }
    #modeToolbar #searchModeMenu { grid-column:3;grid-row:2;min-width:0; }
    #modeToolbar #quickModelPickerWrap { grid-column:1/span 2;grid-row:3;min-width:0; }
    #modeToolbar #functionsMenu { grid-column:3;grid-row:3;min-width:0; }
    #modeToolbar #modeFast,#modeToolbar #modeDeep,
    #modeToolbar #searchModeSummary,#modeToolbar #quickModelSelect,
    #modeToolbar #functionsMenuSummary {
      width:100%;min-width:0;min-height:40px;
      display:flex;align-items:center;justify-content:center;
      text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
    }
    #modeToolbar #searchModeSummary { padding-inline:5px;font-size:10px; }
    #modeToolbar #quickModelSelect { text-align:left;justify-content:flex-start; }
    #modeToolbar .toolbar-menu-panel { z-index:60; }
    @media(max-width:520px) {
      #modeToolbar { column-gap:5px!important;row-gap:6px!important; }
      #modeToolbar #modeFast,#modeToolbar #modeDeep,#modeToolbar #searchModeSummary,
      #modeToolbar #quickModelSelect,#modeToolbar #functionsMenuSummary { min-height:38px;font-size:10px; }
      #modeToolbar #searchModeSummary { font-size:9px;padding-inline:3px; }
      .app-header #activeProjectTitle.is-expanded { max-width:min(88vw,34rem); }
    }
    @media(prefers-reduced-motion:reduce) {
      #workspaceSection>summary,.app-header #activeProjectTitle { transition:none!important; }
    }

    /* Keep the Workspace drawer subordinate to the Projects and Chats lists. */
    #workspaceSection[open] #workspaceNavigationContent {
      max-height:min(22vh,190px);
      overflow-y:auto!important;
      overscroll-behavior:contain;
      scrollbar-gutter:stable;
    }
    #sidebar #projectPanel { order:1; }
    #sidebar #chatSection { order:2; }
    #sidebar #workspaceSection { order:3; }
    #sidebar #memoryPanel { order:4; }
    #sidebar #chatSection { min-height:min(180px,24vh)!important; }
    #sidebar #chatList { min-height:4rem; }


    #settingsModal #memoryPanel {
      margin:0!important;padding:10px!important;
      border:1px solid var(--ui-border)!important;
      border-radius:12px!important;
      background:var(--ui-surface)!important;
    }
    #settingsModal #memoryToolsDetails {
      border:1px solid var(--ui-border)!important;
      background:var(--ui-surface-raised)!important;
    }
    #settingsModal #memoryToolsDetails>summary { min-height:42px; }

    /* Motion language: tactile, restrained, and never required to understand state. */
    :root {
      --motion-spring:cubic-bezier(.34,1.42,.64,1);
      --motion-glide:cubic-bezier(.22,1,.36,1);
    }
    .ambient-control,#modeToolbar button,.header-language-select,.composer-tool,.header-icon {
      transition:transform 320ms var(--motion-glide),background-color var(--motion-fast) var(--motion-ease),border-color var(--motion-fast) var(--motion-ease),box-shadow var(--motion-fast) var(--motion-ease),color var(--motion-fast) var(--motion-ease);
      transform-origin:center;
    }
    .ambient-control:active,#modeToolbar button:active,.header-language-select:active,.composer-tool:active,.header-icon:active {
      transform:scaleX(1.045) scaleY(.975);
      transition-timing-function:var(--motion-spring);
    }
    .ambient-control[aria-pressed="true"],#modeToolbar button[aria-pressed="true"] {
      transform:scaleX(1.018);
    }
    button[data-action^="close-"] {
      display:inline-grid;
      place-items:center;
      min-width:44px;
      min-height:44px;
    }
    #settingsModal .settings-header-actions [data-action="close-settings"],
    #messageViewerModal [data-action="close-message-viewer"] {
      min-width:44px;
      min-height:44px;
    }
    @keyframes ui-success-pulse {
      0% { box-shadow:0 0 0 0 color-mix(in srgb,var(--pulse-color,var(--ui-success)) 52%,transparent); }
      100% { box-shadow:0 0 0 11px transparent; }
    }
    .cloud-status-indicator[data-state="connected"],
    .api-key-row[data-state="connected"] .key-lamp {
      --pulse-color:var(--ui-success);
      animation:ui-success-pulse 620ms ease-out;
    }
    @keyframes ui-theme-wipe {
      from { clip-path:circle(0 at var(--theme-x,50vw) var(--theme-y,50vh)); }
      to { clip-path:circle(150vmax at var(--theme-x,50vw) var(--theme-y,50vh)); }
    }
    ::view-transition-old(root) { animation:none; }
    ::view-transition-new(root) { animation:ui-theme-wipe 480ms var(--motion-glide) both; }
    @media (prefers-reduced-motion:reduce) {
      .ambient-control,#modeToolbar button,.header-language-select,.composer-tool,.header-icon { transition:none!important; }
      .ambient-control:active,#modeToolbar button:active,.header-language-select:active,.composer-tool:active,.header-icon:active { transform:none!important; }
      .ambient-control[aria-pressed="true"],#modeToolbar button[aria-pressed="true"] { transform:none!important; }
      .cloud-status-indicator[data-state="connected"],.api-key-row[data-state="connected"] .key-lamp { animation:none!important; }
      ::view-transition-new(root) { animation:none!important; }
    }
    html[data-motion="off"] .ambient-control,
    html[data-motion="off"] #modeToolbar button,
    html[data-motion="off"] .header-language-select,
    html[data-motion="off"] .composer-tool,
    html[data-motion="off"] .header-icon { transition:none!important; }
    html[data-motion="off"] .ambient-control:active,
    html[data-motion="off"] #modeToolbar button:active,
    html[data-motion="off"] .header-language-select:active,
    html[data-motion="off"] .composer-tool:active,
    html[data-motion="off"] .header-icon:active,
    html[data-motion="off"] .ambient-control[aria-pressed="true"],
    html[data-motion="off"] #modeToolbar button[aria-pressed="true"] { transform:none!important; }
    html[data-motion="off"] .cloud-status-indicator[data-state="connected"],
    html[data-motion="off"] .api-key-row[data-state="connected"] .key-lamp { animation:none!important; }
    html[data-motion="off"]::view-transition-new(root) { animation:none!important; }
    html[data-motion="reduced"] .ambient-control,
    html[data-motion="reduced"] #modeToolbar button,
    html[data-motion="reduced"] .header-language-select,
    html[data-motion="reduced"] .composer-tool,
    html[data-motion="reduced"] .header-icon { transition-duration:.01ms!important; }
    html[data-motion="reduced"] .cloud-status-indicator[data-state="connected"],
    html[data-motion="reduced"] .api-key-row[data-state="connected"] .key-lamp,
    html[data-motion="reduced"]::view-transition-new(root) { animation:none!important; }


/* aLandi interaction polish — restrained motion, consistent hit areas, no layout jumps */
:root {
  --alandi-motion-fast: 160ms;
  --alandi-motion-normal: 240ms;
  --alandi-motion-spring: cubic-bezier(.22,1,.36,1);
  --alandi-motion-bounce: cubic-bezier(.34,1.56,.64,1);
}
:where(button,[role="button"],a,input,select,textarea,.toggle,.pill) {
  -webkit-tap-highlight-color: transparent;
}
:where(button,[role="button"],a) {
  transition:
    transform var(--alandi-motion-normal) var(--alandi-motion-spring),
    box-shadow var(--alandi-motion-normal) ease,
    border-color var(--alandi-motion-fast) ease,
    background-color var(--alandi-motion-fast) ease,
    color var(--alandi-motion-fast) ease,
    opacity var(--alandi-motion-fast) ease;
}
:where(button,[role="button"],a):focus-visible,
:where(input,select,textarea):focus-visible {
  outline: 2px solid var(--tiffany, #62d6c7);
  outline-offset: 3px;
}
@media (hover:hover) and (pointer:fine) {
  :where(button,[role="button"],a):not(:disabled):not([aria-disabled="true"]):hover {
    transform: translateY(-1px);
  }
}
:where(button,[role="button"],a):not(:disabled):not([aria-disabled="true"]):active {
  transform: scale(.975);
  transition-duration: 90ms;
}
:where(.toggle,[role="switch"]) {
  transform-origin: center;
  transition: transform 360ms var(--alandi-motion-bounce), background-color 180ms ease;
}
:where(.toggle.active,[role="switch"][aria-checked="true"]) {
  transform: scaleX(1.045);
}
:where(.pill,[role="tab"][aria-selected="true"],[aria-pressed="true"]) {
  transition: transform 300ms var(--alandi-motion-spring), background-color 180ms ease, box-shadow 180ms ease;
}
:where(.toast,.toast-item,[role="status"].toast) {
  animation: alandi-toast-in 240ms var(--alandi-motion-spring) both;
}
@keyframes alandi-toast-in {
  from { opacity: 0; transform: translate3d(12px,5px,0) scale(.985); }
  to { opacity: 1; transform: translate3d(0,0,0) scale(1); }
}
:where(.provider-status.success,.connection-status.success,.status-indicator.success) {
  animation: alandi-success-pulse 620ms ease-out both;
}
@keyframes alandi-success-pulse {
  0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--tiffany, #62d6c7) 48%, transparent); }
  100% { box-shadow: 0 0 0 9px transparent; }
}
:where(.modal-close,.dialog-close,[data-action*="close"],[aria-label*="Закрыть"],[aria-label*="Close"]) {
  min-width: 44px;
  min-height: 44px;
  display: inline-grid;
  place-items: center;
}
:where(.project-list-item,.chat-list-item,.file-list-item) {
  contain: layout style;
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    scroll-behavior: auto !important;
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    transition-delay: 0ms !important;
  }
}

#composerFooter #inputArea #voiceUnavailableButton{position:relative!important;flex:0 0 44px!important;width:44px!important;min-width:44px!important;height:44px!important;min-height:44px!important;padding:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important}

    @media (max-width:420px) { header.app-header { gap:.35rem!important;padding-inline:.5rem!important; } #brandLogoSwitch { width:24px;min-width:24px;height:24px; } .brand-word-label { font-size:11px;letter-spacing:-.06em; } }
  
/* Mobile acceptance fixes: keep the chat menu anchor narrow and the header title inside its lane. */
@media(max-width:640px){
  .app-header #activeChatTitle{width:calc(100% + 40px)!important;max-width:calc(100vw - 84px)!important}
  #sidebar .chat-row-menu{flex:0 0 44px!important;width:44px!important;min-width:44px!important}
  #sidebar .sidebar-section-create,
  #sidebar #projectPanel [data-action="open-project-create"],
  #sidebar #chatSection [data-action="new-chat"]{
    width:45px!important;min-width:45px!important;min-height:45px!important
  }
}


/* Keep chat action panels inside the narrow sidebar; the menu anchor is the containing block. */
#sidebar .chat-row-menu{position:relative;flex:0 0 44px;width:44px;min-width:44px}
#sidebar .chat-row-menu-panel{position:absolute!important;left:auto!important;right:0!important;top:calc(100% + 5px)!important;bottom:auto!important;max-width:calc(100vw - 16px)!important}
@media(max-width:640px){
  .app-header #brandIdentity{filter:drop-shadow(0 0 2px color-mix(in srgb,var(--ui-tiffany) 18%,transparent))!important}
  #sidebar .chat-row-menu{flex:0 0 44px!important;width:44px!important;min-width:44px!important}
}
/* Service-worker updates wait for an explicit owner action; keep the prompt reachable above safe areas. */
.alandi-update-prompt{position:fixed;z-index:220;inset-inline:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);display:flex;align-items:center;justify-content:space-between;gap:12px;width:min(480px,calc(100vw - 24px));margin-inline:auto;padding:12px 14px;border:1px solid var(--ui-tiffany);border-radius:14px;background:var(--ui-surface-raised);color:var(--ui-text);box-shadow:0 12px 38px #0008}
.alandi-update-prompt p{margin:0;font-size:12px;line-height:1.4}
.alandi-update-prompt button{flex:0 0 auto;min-width:84px;min-height:44px;padding:8px 12px;border:1px solid var(--ui-tiffany);border-radius:10px;background:var(--ui-tiffany-soft);color:var(--ui-text);font-size:12px;font-weight:700}
.alandi-update-prompt button:disabled{opacity:.65;cursor:wait}
@media(max-width:420px){.alandi-update-prompt{align-items:stretch;flex-direction:column}.alandi-update-prompt button{width:100%}}
@media(prefers-reduced-motion:reduce){.alandi-update-prompt *{transition:none!important;animation:none!important}}

/* Closed native disclosure menus must not leak their absolute panels into layout/overflow. */
.toolbar-menu:not([open])>.toolbar-menu-panel{display:none!important}
@media(max-width:640px){
  .app-header #brandIdentity{filter:none!important;overflow:hidden!important}
  #modeToolbar .toolbar-menu{position:relative;min-width:0;max-width:100%}
  #modeToolbar .toolbar-menu:not([open])>.toolbar-menu-panel{display:none!important}
  #modeToolbar .toolbar-menu[open]>.toolbar-menu-panel{
    left:auto!important;right:0!important;max-width:calc(100vw - 16px)!important
  }
  #functionsMenu .toolbar-menu-panel{width:min(94vw,440px);max-width:calc(100vw - 16px)!important}
}
@media(max-width:360px){.app-header #brandWordLabel{display:none!important}}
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
        <a href="{{ '/workspace/' | relative_url }}" data-i18n-aria-label="codingStudioOpenAria" aria-label="Открыть aCodingi" class="alandi-sidebar-link coding-workspace-link"><span class="alandi-nav-icon" aria-hidden="true">⌘</span><span>aCodingi</span><span data-i18n="codingStudioLinkDescriptor" class="ml-auto text-[10px] font-normal">Код</span></a>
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
      <section id="providerHubPanel" class="settings-subpanel rounded-xl border border-gray-700 p-3 space-y-3" aria-labelledby="providerHubTitle">
        <div><h3 id="providerHubTitle" class="text-sm font-semibold">Провайдеры моделей</h3><p class="mt-1 text-[11px] leading-relaxed text-gray-400">Managed — ключи хранятся на aLandi Gateway. BYOK — собственный ключ действует только в текущей вкладке.</p></div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button type="button" data-action="select-provider-card" data-provider="managed_openrouter" data-provider-card class="provider-choice-card rounded-xl border border-gray-700 p-3 text-left" aria-pressed="false"><span class="flex items-center justify-between gap-2"><strong class="text-sm">OpenRouter</strong><span class="text-[9px] uppercase tracking-wide text-cyan-300">Managed</span></span><span data-provider-status="openrouter" class="mt-1 block text-[10px] text-gray-400">Проверяю Gateway…</span></button>
          <button type="button" data-action="select-provider-card" data-provider="managed_kilo" data-provider-card class="provider-choice-card rounded-xl border border-gray-700 p-3 text-left" aria-pressed="false"><span class="flex items-center justify-between gap-2"><strong class="text-sm">Kilo AI Gateway</strong><span class="text-[9px] uppercase tracking-wide text-cyan-300">Managed</span></span><span data-provider-status="kilo" class="mt-1 block text-[10px] text-gray-400">Проверяю Gateway…</span></button>
          <button type="button" data-action="select-provider-card" data-provider="managed_groq" data-provider-card class="provider-choice-card rounded-xl border border-gray-700 p-3 text-left" aria-pressed="false"><span class="flex items-center justify-between gap-2"><strong class="text-sm">Groq</strong><span class="text-[9px] uppercase tracking-wide text-cyan-300">Managed</span></span><span data-provider-status="groq" class="mt-1 block text-[10px] text-gray-400">Проверяю Gateway…</span></button>
          <button type="button" data-action="select-provider-card" data-provider="managed_gemini" data-provider-card class="provider-choice-card rounded-xl border border-gray-700 p-3 text-left" aria-pressed="false"><span class="flex items-center justify-between gap-2"><strong class="text-sm">Google AI Studio</strong><span class="text-[9px] uppercase tracking-wide text-cyan-300">Managed</span></span><span data-provider-status="gemini" class="mt-1 block text-[10px] text-gray-400">Проверяю Gateway…</span></button>
          <button type="button" data-action="select-provider-card" data-provider="huggingface" data-provider-card class="provider-choice-card rounded-xl border border-violet-900/70 bg-violet-950/15 p-3 text-left" aria-pressed="false"><span class="flex items-center justify-between gap-2"><strong class="text-sm">Hugging Face</strong><span class="text-[9px] uppercase tracking-wide text-violet-300">BYOK</span></span><span data-provider-status="huggingface" class="mt-1 block text-[10px] text-gray-400">Нужен собственный ключ</span></button>
          <button type="button" data-action="select-provider-card" data-provider="xai" data-provider-card class="provider-choice-card rounded-xl border border-violet-900/70 bg-violet-950/15 p-3 text-left" aria-pressed="false"><span class="flex items-center justify-between gap-2"><strong class="text-sm">xAI · Grok</strong><span class="text-[9px] uppercase tracking-wide text-violet-300">BYOK</span></span><span data-provider-status="xai" class="mt-1 block text-[10px] text-gray-400">Нужен собственный ключ</span></button>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 border-t border-gray-700/70 pt-3">
          <p id="providerDisconnectHint" class="min-w-0 flex-1 text-[10px] text-gray-400">Подключение управляется для выбранного провайдера.</p>
          <div class="flex shrink-0 gap-2">
            <button type="button" id="connectSelectedProvider" data-action="connect-selected-provider" class="hidden rounded-lg border border-cyan-700/70 bg-cyan-950/35 px-4 py-2 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-900/50">Подключить</button>
            <button type="button" id="disconnectSelectedProvider" data-action="disconnect-selected-provider" class="hidden rounded-lg border border-rose-900/70 px-3 py-2 text-[11px] font-semibold text-rose-300 hover:bg-rose-950/30">Отключить</button>
          </div>
        </div>
      </section>
      <details id="legacyProviderSettings" class="settings-subpanel rounded-xl border border-gray-700">
        <summary class="px-3 py-3 text-sm font-semibold cursor-pointer select-none" data-i18n="thirdPartySettingsTitle">Сторонние провайдеры</summary>
        <div class="p-3 space-y-3"><label for="providerPreset" data-i18n="providerLabel" class="sr-only">Сторонний API</label>
       <select id="providerPreset" data-i18n-aria-label="providerLabel" aria-label="Сторонний API-провайдер" class="w-full p-2 bg-gray-900 rounded-lg border border-gray-700 text-sm advanced-field"><option value="" selected disabled data-i18n="providerSelectPlaceholder">Выберите стороннего провайдера</option><optgroup id="managedProviderGroup" label="aLandi Gateway"><option value="managed_openrouter">OpenRouter · Managed</option><option value="managed_kilo">Kilo · Managed</option><option value="managed_groq">Groq · Managed</option><option value="managed_gemini">Google AI Studio · Managed</option></optgroup><optgroup id="providerExternalGroup" label="Сторонние провайдеры"><option value="kilo">Kilo</option><option value="gemini">Google AI Studio · Gemini</option><option value="groq">Groq</option><option value="xai">xAI · Grok</option><option value="pollinations">Pollinations.ai</option><option value="cloudflare">Cloudflare Workers AI</option><option value="openrouter">OpenRouter</option><option value="nvidia">NVIDIA NIM</option><option value="huggingface">Hugging Face</option><option value="custom" data-i18n="customProviderOption">Свой OpenAI-совместимый API</option></optgroup></select>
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
       <p id="managedProviderNotice" class="hidden rounded-lg border border-cyan-900/60 bg-cyan-950/20 p-2 text-[11px] leading-relaxed text-cyan-100" role="status" aria-live="polite"></p><div id="apiKeyShell" class="api-key-row" data-state="empty"><span class="key-lamp" aria-hidden="true"></span><input type="password" id="apiKey" autocomplete="off" aria-describedby="apiKeyStatus" class="w-full p-2 bg-gray-900 rounded-lg border border-gray-700 text-sm outline-none advanced-field" data-i18n-placeholder="apiKeyPlaceholder" placeholder="Ключ API"><button type="button" data-action="paste-provider-key" class="shrink-0 rounded-md border border-gray-700 px-2 py-1 text-[11px] text-gray-300" data-i18n="pasteProviderKey" title="Вставить ключ">↓</button></div><p id="apiKeyStatus" class="field-error hidden" role="status" aria-live="polite"></p>
<div id="pollinationsAuthGroup" class="hidden rounded-lg border border-cyan-900/60 bg-cyan-950/20 p-3 space-y-2">
        <details class="compact-explainer"><summary data-i18n="compactPkceSession">PKCE; временный ключ — только в этой вкладке</summary><p class="text-[11px] leading-relaxed text-cyan-100/90" data-i18n="pollinationsAuthHelp">Используй App Key pk_ и OAuth PKCE. Временный sk_ хранится только в sessionStorage этой вкладки.</p></details>
        <button type="button" data-action="connect-pollinations" data-i18n="pollinationsConnect" class="w-full bg-cyan-900/50 hover:bg-cyan-800/70 border border-cyan-700/50 py-2 rounded-lg text-xs text-cyan-100">Подключить аккаунт Pollinations · PKCE</button>
        <button type="button" data-action="disconnect-pollinations" data-i18n="pollinationsDisconnect" class="w-full bg-gray-800 hover:bg-gray-700 border border-gray-700 py-1.5 rounded-lg text-[11px] text-gray-300">Завершить сессию Pollinations</button>
      </div>
      <div class="flex gap-2"><button type="button" data-action="test-connection" data-i18n="testProviderConnection" aria-busy="false" class="flex-1 bg-emerald-900/70 hover:bg-emerald-800 border border-emerald-700/50 py-2 rounded-lg text-xs text-emerald-100">Проверить соединение и модель</button><button type="button" data-action="clear-provider-key" data-i18n="clearProviderKey" class="bg-gray-700 hover:bg-gray-600 border border-gray-600 py-2 px-3 rounded-lg text-xs text-gray-300">Удалить ключ</button></div>
             <input type="text" id="modelName" data-i18n-aria-label="modelNameLabel" aria-label="Модель" autocomplete="off" class="w-full p-2 bg-gray-900 rounded-lg border border-gray-700 text-sm outline-none advanced-field" data-i18n-placeholder="modelNamePlaceholder" placeholder="ID модели"></div>
      </details>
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
      <details id="searchModeMenu" class="toolbar-menu shrink-0">
        <summary id="searchModeSummary" class="toolbar-menu-summary whitespace-nowrap text-[11px]">🌐 Веб: выкл. ▾</summary>
        <div class="toolbar-menu-panel">
          <button type="button" data-action="select-search-mode" data-search-mode="normal" class="toolbar-menu-option"><strong data-i18n="searchModeNormal">Обычный</strong><small data-i18n="searchModeNormalHelp">Стандартный охват результатов и источников.</small></button>
          <button type="button" data-action="select-search-mode" data-search-mode="more" class="toolbar-menu-option"><strong data-i18n="searchModeMore">Расширенный</strong><small data-i18n="searchModeMoreHelp">Больше результатов и источников на каждый поиск; не увеличивает число раундов.</small></button>
          <button type="button" data-action="select-search-mode" data-search-mode="offline" class="toolbar-menu-option"><strong data-i18n="searchModeOffline">Выкл.</strong><small data-i18n="searchModeOfflineHelp">Веб-инструменты выключены; облачному API всё ещё может требоваться интернет.</small></button>
        </div>
      </details>
    </div>
    <div class="flex items-center gap-2 text-xs">
      <label id="quickModelPickerWrap" class="toolbar-model-picker flex-1 min-w-0"><span class="sr-only" data-i18n="quickModelLabel">Модель чата</span><select id="quickModelSelect" aria-label="Модель чата" data-i18n-aria-label="quickModelLabel"></select></label>
      
      <details id="functionsMenu" class="toolbar-menu flex-1 min-w-0">
        <summary id="functionsMenuSummary" class="toolbar-menu-summary" data-i18n="functionsMenuLabel">Функции ▾</summary>
        <div class="toolbar-menu-panel toolbar-menu-panel-right">
          <button type="button" data-action="open-function-panel" data-function="research" class="toolbar-menu-option"><strong data-i18n="functionDeepResearch">🔬 Исследования</strong><small data-i18n="functionResearchHelp">Deep Research · тщательность и веб-поиск отдельно</small></button>
          <button type="button" data-action="open-function-panel" data-function="agents" class="toolbar-menu-option"><strong data-i18n="functionAgents">🧭 Агенты</strong><small data-i18n="functionAgentsHelp">AgentRun · ограниченное выполнение через Gateway</small></button>
          <button type="button" data-action="open-function-panel" data-function="skills" class="toolbar-menu-option"><strong data-i18n="functionSkills">🧩 Скиллы</strong><small data-i18n="functionSkillsHelp">Профиль задачи · инструкции только для этого чата</small></button>
          <button type="button" data-action="open-function-panel" data-function="connectors" class="toolbar-menu-option"><strong data-i18n="functionConnectors">🔌 Интеграции</strong><small data-i18n="functionConnectorsHelp">Подключения появятся после регистрации реальных интеграций</small></button>
        </div>
      </details>
    </div>
    <input type="checkbox" id="toggleSearch" class="hidden">
    <input type="checkbox" id="toggleMultiAgent" class="hidden">
    <span id="offlineToggle" class="sr-only" aria-live="polite"></span>
  </div>

  <main id="chatBox" tabindex="-1" class="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 text-sm" aria-live="off" data-i18n-aria-label="chatMessagesAria" aria-label="Сообщения чата"></main>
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
      <button type="button" data-action="voice-chat-preview" class="voice-menu-option"><span class="voice-direction" data-voice-icon="waveform" aria-hidden="true">〰</span><span><strong data-i18n="voiceChatTitle">ГОЛОСОВОЙ ДИАЛОГ</strong><small data-i18n="voiceChatHelp">Локально · реплики по очереди</small></span></button>
      <button type="button" data-action="voice-message-preview" class="voice-menu-option"><span class="voice-direction" data-voice-icon="play" aria-hidden="true">▶</span><span><strong data-i18n="voiceMessageTitle">ГОЛОСОВОЕ СООБЩЕНИЕ</strong><small data-i18n="voiceMessageHelp">Записать → локально расшифровать → отредактировать</small></span></button>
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
          <option value="custom">Свой вариант</option>
        </select>
        <div class="space-y-1 pt-2 border-t border-[var(--ui-border)]">
          <h3 id="skillOutputGroupTitle" class="text-xs font-bold" data-i18n="skillOutputGroupTitle">Цель и формат результата</h3>
          <p class="function-panel-muted text-[11px]" data-i18n="skillOutputGroupHelp">Настрой, на какой тип задачи и форму ответа ориентироваться.</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <label class="function-panel-muted block text-[11px]">Задача по ответам
            <select id="skillGoalSelect" class="advanced-control function-panel-field mt-1 w-full rounded-lg border"><option value="planning">Планирование</option><option value="research">Исследование</option><option value="code-review">Код и ревью</option><option value="data-analysis">Анализ данных</option><option value="agent-systems">Системы агентов</option><option value="multimodal">Мультимодальные задачи</option><option value="custom">Свой вариант</option></select>
          </label>
          <label class="function-panel-muted block text-[11px]">Формат результата
            <select id="skillOutputSelect" class="advanced-control function-panel-field mt-1 w-full rounded-lg border"><option value="summary">Краткое резюме</option><option value="checklist">Чек-лист</option><option value="steps">Пошагово</option><option value="table">Таблица</option><option value="report">Отчёт</option><option value="custom">Свой вариант</option></select>
          </label>
        </div>
        <div id="skillCustomFields" class="hidden function-panel-card space-y-2 p-3">
          <input id="customSkillName" maxlength="80" class="advanced-field function-panel-field w-full rounded-lg border" placeholder="Название своего навыка">
          <textarea id="customSkillInstructions" rows="3" maxlength="3000" class="advanced-field function-panel-field w-full resize-y rounded-lg border" placeholder="Свои инструкции для задачи"></textarea>
          <textarea id="customSkillOutput" rows="2" maxlength="500" class="advanced-field function-panel-field w-full resize-y rounded-lg border" placeholder="Свой формат результата (необязательно)"></textarea>
        </div>
        <button type="button" data-action="apply-skill-quiz" class="function-panel-action function-panel-action-primary w-full">Подобрать навык</button>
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