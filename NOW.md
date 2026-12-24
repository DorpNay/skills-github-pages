# aLandi — NOW

**Repository:** DorpNay/skills-github-pages · **Branch:** main  
**Runtime implementation SHA:** `a743a80247fa8020d524ac3531438a6ec290728b`  
**Runtime status:** IMPLEMENTED; Gateway/ARM64/search regression evidence PASS on that SHA. **E1.30 OPEN.**

## Current implementation

- Root Landing / Direct Chat remains in `index.md`; this is the root runtime source of truth. `assets/js/app.js` is not loaded by the root route.
- Provider Hub: six approved visible providers + Custom; 4 Managed routes through Gateway, 2 tab-scoped BYOK routes. aServi and external model modes remain mutually exclusive; cross-provider fallback requires per-failure explicit consent.
- UX changes include compact header controls with separate touch targets, provider switch/color families, project/chat clock-title layout, modal/scrim stacking, row-menu focus/portal behavior, fixed composer, equal-size action controls, compact readability, and mobile-first layout. Full browser acceptance is being run separately.
- Direct Chat includes stream/stop/retry/history/drafts/recovery paths, scope-safe context manifest, project and memory lifecycle, File Library and portable export/import.
- Voice paths include browser dictation/read-aloud and Gateway ASR/TTS fallbacks. Browser speech is not claimed to be on-device/offline.
- Bounded `delegate_agent_task` worker is text-only and has no tools/web/shell/filesystem/network. Full coding agent remains Stage 2 pending genuine isolated per-project sandbox.
- **Internet Off fixed:** browser request intent header, Gateway local and managed provider tool filtering, direct search 403 before outbound I/O, browser guard against hallucinated web calls, and tests for zero search requests. Preserves local bounded delegation and old tool history. This disables web/search/fetch tools; it does not claim zero network while selected remote model inference is used.
- Independent Exa research and Cloudflare docs were reviewed and recorded in `INTEL.md`. Reused capability gating and test patterns; no second framework/runtime added. Cloudflare Workers/DO migration deferred because current Gateway requires local Ollama and host filesystem.

## Evidence on runtime SHA a743a802

- Pages build/deploy PASS: run `51683664037`.
- Native ARM64 Gateway + model smoke PASS: run `51683666247`; 602 Gateway tests + 54 repo tests; pinned Qwen 3.5 4B model inference completed.
- Search Browser Regression PASS: run `51683666181`, 5 tests.
- Lite Gateway Tests PASS: run `51683666105`, Python 3.12/3.13/3.14.
- Server Release Pack PASS: run `51683666167`, artifact `17807798837`, SHA-256 `598b9e30dc2a53cc4b13ed5df8d8f25c9af377dabb07210c5a27910b74be9315`.
- Graphify PASS (advisory): run `51683666102`.

## Final release checkpoint

A docs/workflow-only successor commit is configured to trigger Independent Quality Sentinels, root smoke, full Chromium, static analysis, live Pages exact-revision smoke and a fresh SHA-bound server pack. Read the terminal results on that exact SHA before calling the code VERIFIED.

## Remaining gates

- Owner-host install and authenticated owner Gateway/model/search/worker smoke.
- Clean-profile transfer/recovery and cross-project isolation.
- Physical iOS/Safari, Files round-trip, real microphone, speech and device viewport/keyboard.
- No production host, DNS/Tunnel, billing, secrets or paid resources were changed.

**E1.30 OPEN.** IMPLEMENTED is not VERIFIED.

**Next action:** complete the exact-SHA release checkpoint, then close only the owner/device gates that can actually be exercised in the target environment.
