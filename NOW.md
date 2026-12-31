# NOW — aLandi Stage 1

Updated: 2026-12-31

## WHERE
- Repository: https://github.com/DorpNay/skills-github-pages
- Branch: `main`
- Main HEAD before this checkpoint: `e81a1f31362263d906064c1433c999faa48d7e93` (adds p75 Lighthouse reporting to the Quality workflow; this is the verified current main HEAD at checkpoint time).
- Latest application/runtime source: `46a0e9b7366724f85aeb2be9838897894979e2a2` (safe calculator is offered only for arithmetic-intent turns on known tool-capable routes; ordinary aServi text turns retain durable-turn v1). Latest Gateway source: `4b2fc2c2bfb203e6c39e6ab02ea263ceb3188645` (Internet-Off allowlist preserves local calculate). Latest model eval: `1536c1b51a952bdff6abd2a11019d9d14b6af628` (Thorough and false-premise cases both require calculator calls).
- Latest Gateway test: `cb2507ca56b9eb016e14a49df622f3a3b3fb127c`; calculator/eval unit tests: `12b8e8234a275edb46fad2dfc375b12cf2ee4302`; provider E2E contract: `26e037bbce2f1acbd02f6e94a3ea4cf7d22588f6`; calculator equality E2E: `e7ae2f77c623fb43186e910d5c23daada143dfe6`; UI regression: `58a9d358c1a116b5f92f9174cba8c918d632b516`; status overlay regression: `c93bfbf5585272cf0d22694b9738cede607c5396`.
- Latest requirements checkpoint: `b3aae38d5f718b76198a1fc3d5a50bdac7ee9b7a`.
- Latest external-source/decision reconciliation: `90a102f1155340022259bb70d9e7b4f9278d547b`.
- Offline Core trigger isolation: `286be56fe68fab4b9eae8ee228a06eaaf41f7b2d`.
- Latest QA workflow correction: `d7d6f59eb4dc701e7af10f40b3e3beb159ed6f40` (Lightpanda manual opt-in only); latest focused browser test: `73c572b261cdf13c44a14bbeccb84b42a83d3190`.
- Owner handoff docs: `OWNER.md` `f13c41d372aeb1f4953567119b9827e4f15a617f`; Quickstart `3f1e9cbc82297fd1ff557d86fe32f4faa461e370`; Deployment Runbook `f44c03d66c9427f474cb4eacbb56831ae03b2d40`.

## WHAT — implemented
- Direct Chat: bilingual evidence-first Core System Prompt; explicit anti-sycophancy/critical-thinking; Fast/Thorough; request-scoped Internet; source attribution; bounded tool loop; streaming lifecycle, cancel/retry, history/drafts/recovery.
- Model quality eval loads the exact frontend Core Prompt from `assets/js/landing-app.js`; includes arithmetic, RU, factual restraint, multi-turn recall, Thorough calculator-tool call, false-premise correction, bounded worker call and 2B structured-memory helper. Calculator is exposed only when the latest user message expresses arithmetic intent and the selected route is known tool-capable (aServi, Managed, Anthropic). Gateway treats it as a local no-Internet tool; the parser accepts bounded numeric syntax, rejects code, and uses safe arithmetic limits. Ordinary text-only aServi turns retain durable-turn v1; calculator/search tool turns use the existing streaming completion path because durable-turn v1 remains text-only.
- Provider Hub: exactly four Managed routes (OpenRouter, Kilo, Groq, Gemini), two BYOK (Hugging Face, Anthropic), and Custom. Automatic refresh-all is restricted to this approved roster; hidden legacy adapters are compatibility-only.
- UI: one-tap native file picker from paperclip; obsolete two-choice menu and duplicate media input removed; transient overlays close before dialogs; redundant Workspace→coding shortcut removed while three-way mode rail remains. Existing compact header/clock, provider selector, mobile first screen, fixed composer, readability, agent/research cards and viewport-safe project/chat menus retained.
- Source catalogue: W3C Reflow, Floating UI shift, web.dev CLS and official Lightpanda sources reviewed and recorded in `INTEL.md`. Lightpanda remains optional manual DOM/JS smoke only; it cannot paint and is not a reliable mobile-layout replacement. Chromium remains the visual acceptance gate.
- Owner docs: `OWNER.md`, `docs/OWNER_QUICKSTART_RU.md`, `docs/OWNER_DEPLOYMENT_RUNBOOK_RU.md` aligned. Server Runtime Pack includes Ollama + 4B primary + 2B helper + Python wheelhouse + SearXNG/Valkey images.

## CHECKS — do not overclaim
- Previous pinned model gate: 4B/2B x86_64 7/7 and native ARM64 4B inference PASS on its recorded SHA; these results are not transferred to newer code.
- Model smoke on older SHAs exposed two real 4B weaknesses: wrong arithmetic (`55688` instead of `56088`) and an unclear affirmative opening on a false-premise correction. Direct Chat now attaches the safe calculator only for arithmetic-intent turns; model eval requires calculator calls for both Thorough arithmetic and false-premise verification, then checks the exact result and correction-first answer. Output budget is 2048. The latest model smoke on the pre-gating SHA failed anti-sycophancy; the fresh exact-SHA run must confirm the new path.
- Final acceptance remains OPEN. The Quality workflow on `e81a1f31362263d906064c1433c999faa48d7e93` was observed running as run `52901522027`; this is not PASS. This NOW checkpoint is intended to trigger a new exact-SHA Quality and Server Release Pack run because both workflows include `NOW.md` in their push path filters. Full Chromium is a separate manual workflow input and must not be assumed to run in the default Quality job. Running/queued/cancelled/skipped/stale-SHA is not PASS.
- Lighthouse per-run diagnostics showed intermittent `#chatBox` shifts on cold-profile samples 1 and 4 (0.309); the other four samples were zero. The hidden `#searchStatus` was a flex sibling that could expand during initial Gateway status checks. It is now nested in `#composerFooter` and absolutely overlaid above the composer; a mobile regression verifies that revealing it does not change the chat rectangle. Final Lighthouse p75/per-run confirmation remains OPEN.
- No VPS, Cloudflare or Hostinger account inventory was inspected; no owner server, DNS, Tunnel, secrets or paid resources were created/changed.

## OWNER-GATED
- Owner provisions the selected VM, installs the matching SHA-bound source/runtime pair, creates secrets locally, starts Gateway, and verifies `/livez`, `/readyz`, authenticated completion and search.
- Owner controls DNS/Tunnel/Caddy and Pages Settings; do not ask for secrets.
- Physical iOS Safari Files, microphone, dictation/read-aloud and half-duplex voice acceptance require the owner's devices.
- Offline Core and isolated coding-agent sandbox remain Stage 2, not Landing Core. Stage 2 pack builds no longer trigger on Stage 1 NOW/owner/plan/INTEL documentation changes; they remain manifest/script/manual/asset-driven.

## NEXT
Collect terminal results for the exact-SHA Quality and Server Release Pack workflows triggered by this checkpoint; separately dispatch the Quality workflow with `run_chromium=true` and `verify_live_pages=true` if the available GitHub action interface supports it. Trigger/obtain exact-SHA Gateway + model x86_64/ARM64 smoke through its configured workflow. Fix only reproduced failures, then rebuild the source/runtime pair on the resulting final SHA. Owner VPS, clean-profile and physical iOS/Safari acceptance remain owner-gated.
