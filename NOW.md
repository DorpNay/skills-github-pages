# NOW — aLandi Stage 1

Updated: 2026-12-31

## WHERE
- Repository: https://github.com/DorpNay/skills-github-pages
- Branch: `main`
- Main HEAD before this checkpoint: `dc140818e142a4619164c2a2845bca6174d63f5e` (INTEL reconciles calculator, model-quality and owner-handoff decisions).
- Latest application/runtime source: `b8bb2e25ade5330ca697ad6e7fbd860573f89d06` (safe calculator on known tool-capable routes; Unicode arithmetic, CLS viewport-height fix, portal-menu fix and explicit correction-first behavior). Latest calculator E2E: `92bbbb8c2dbf440098968de5fcf1dbfec45234c6`; latest provider prompt contract: `26e037bbce2f1acbd02f6e94a3ea4cf7d22588f6`; latest UI regression test: `58a9d358c1a116b5f92f9174cba8c918d632b516`.
- Latest model-eval code: `e44daa8d256e58585d7fab80bda10300c8e6ba94` (Thorough requires calculator; false-premise test rejects affirmative openings and requires a clear correction); eval unit tests: `87d3d28808cc8fb1fce9626d4246e88480a7be0d`.
- Latest requirements checkpoint: `b3aae38d5f718b76198a1fc3d5a50bdac7ee9b7a`.
- Latest external-source/decision reconciliation: `dc140818e142a4619164c2a2845bca6174d63f5e`.
- Offline Core trigger isolation: `286be56fe68fab4b9eae8ee228a06eaaf41f7b2d`.
- Latest QA workflow correction: `d7d6f59eb4dc701e7af10f40b3e3beb159ed6f40` (Lightpanda manual opt-in only); latest focused browser test: `73c572b261cdf13c44a14bbeccb84b42a83d3190`.
- Owner handoff docs: `OWNER.md` `f13c41d372aeb1f4953567119b9827e4f15a617f`; Quickstart `3f1e9cbc82297fd1ff557d86fe32f4faa461e370`; Deployment Runbook `f44c03d66c9427f474cb4eacbb56831ae03b2d40`.

## WHAT — implemented
- Direct Chat: bilingual evidence-first Core System Prompt; explicit anti-sycophancy/critical-thinking; Fast/Thorough; request-scoped Internet; source attribution; bounded tool loop; streaming lifecycle, cancel/retry, history/drafts/recovery.
- Model quality eval loads the exact frontend Core Prompt from `assets/js/landing-app.js`; includes arithmetic, RU, factual restraint, multi-turn recall, Thorough calculator-tool call, false-premise correction, bounded worker call and 2B structured-memory helper. Calculator is independent of Internet search and is exposed only on known tool-capable routes (aServi, Managed, Anthropic); its parser accepts bounded numeric syntax, rejects code, and uses safe arithmetic limits.
- Provider Hub: exactly four Managed routes (OpenRouter, Kilo, Groq, Gemini), two BYOK (Hugging Face, Anthropic), and Custom. Automatic refresh-all is restricted to this approved roster; hidden legacy adapters are compatibility-only.
- UI: one-tap native file picker from paperclip; obsolete two-choice menu and duplicate media input removed; transient overlays close before dialogs; redundant Workspace→coding shortcut removed while three-way mode rail remains. Existing compact header/clock, provider selector, mobile first screen, fixed composer, readability, agent/research cards and viewport-safe project/chat menus retained.
- Source catalogue: W3C Reflow, Floating UI shift, web.dev CLS and official Lightpanda sources reviewed and recorded in `INTEL.md`. Lightpanda remains optional manual DOM/JS smoke only; it cannot paint and is not a reliable mobile-layout replacement. Chromium remains the visual acceptance gate.
- Owner docs: `OWNER.md`, `docs/OWNER_QUICKSTART_RU.md`, `docs/OWNER_DEPLOYMENT_RUNBOOK_RU.md` aligned. Server Runtime Pack includes Ollama + 4B primary + 2B helper + Python wheelhouse + SearXNG/Valkey images.

## CHECKS — do not overclaim
- Previous pinned model gate: 4B/2B x86_64 7/7 and native ARM64 4B inference PASS on its recorded SHA; these results are not transferred to newer code.
- The x86_64 model smoke on SHA `03a4b4c` produced `55688` for `123 × 456` — a genuine 4B arithmetic error. Direct Chat now exposes a deterministic safe `calculate` tool on known tool-capable routes; Thorough evaluation requires a real tool call and validates the final result. A later run also failed the false-premise correction golden despite containing `391`; the Core Prompt now requires a clear correction-first opening, and the validator rejects affirmative openings. Output budget is 2048; fresh exact-SHA model smoke must confirm both behaviors.
- Latest final code/docs checkpoint triggers fresh exact-SHA Pages, Quality (Chromium; Lightpanda optional/manual), model/Gateway smoke and Server Release Pack. Running/queued/cancelled/skipped is not PASS. Do not transfer results from an earlier SHA.
- Lighthouse on pre-fix SHA `03a4b4c` measured median CLS `0.309` (target ≤0.1), with `#chatBox` as the impacted flex child. Root cause addressed: `syncComposerViewport()` wrote an inline body height on every viewport resize, including initial non-keyboard changes. New code only writes it while an editable control is focused and the visual viewport is genuinely shorter; a startup regression asserts no inline body height. Final Lighthouse run must confirm improvement.
- No VPS, Cloudflare or Hostinger account inventory was inspected; no owner server, DNS, Tunnel, secrets or paid resources were created/changed.

## OWNER-GATED
- Owner provisions the selected VM, installs the matching SHA-bound source/runtime pair, creates secrets locally, starts Gateway, and verifies `/livez`, `/readyz`, authenticated completion and search.
- Owner controls DNS/Tunnel/Caddy and Pages Settings; do not ask for secrets.
- Physical iOS Safari Files, microphone, dictation/read-aloud and half-duplex voice acceptance require the owner's devices.
- Offline Core and isolated coding-agent sandbox remain Stage 2, not Landing Core. Stage 2 pack builds no longer trigger on Stage 1 NOW/owner/plan/INTEL documentation changes; they remain manifest/script/manual/asset-driven.

## NEXT
Obtain terminal results for the final exact-SHA Pages, Quality/Lightpanda/Chromium, model/Gateway and Server Release Pack workflows. If any fails, fix only the reproduced root cause and rebuild all SHA-bound artifacts. Then hand the owner the exact artifact links and the five-step quickstart; owner performs host setup.
