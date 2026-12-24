# aLandi — NOW

**Repository:** DorpNay/skills-github-pages · **Branch:** main  
**Latest runtime implementation SHA:** c46db3a54b2824cbb14d3de8728a9df8129ea520  
**Docs-only main HEAD before this checkpoint:** d92077bc53b0bf90e4ed161aec15816c014db82b  
**Status:** Stage 1 implementation advanced; E1.30 OPEN. IMPLEMENTED is not VERIFIED.

## Latest implementation and review integration

- **Provider Hub:** exactly six visible providers + Custom: OpenRouter, Kilo, Groq, Google AI Studio/Gemini (Managed through the existing Gateway), Hugging Face and Anthropic (tab-scoped BYOK). Legacy adapters remain only in a hidden compatibility group. aServi and external model mode are mutually exclusive.
- **Provider switch/palette:** active mode expands, inactive mode contracts to its icon; aServi and external models use separate Tiffany-compatible color families. Decorative press/glow removed.
- **Header/navigation/composer:** compact header preferences with separate touch targets; clock/project/chat title geometry preserved; 44px composer actions; paperclip directly opens its menu; textarea grows without resizing the action row; mobile composer remains docked.
- **Composer scrim and menus:** commit d1ce26e raises the footer stacking context while a composer popover is open; the root smoke includes and passes the one-tap voice-menu interaction. Escape returns focus from row-menu triggers; portaled menu selectors and project/chat menu expectations are corrected.
- **Provider integrity:** stale assertion that expected Gemini/Custom inside BYOK was replaced by exact checks for Managed, BYOK, Custom and hidden legacy groups.
- **Model catalog sentinel:** compact source expression is checked with a whitespace-tolerant regex.
- **Voice privacy copy:** commit c46db3a clarifies that voice conversation and uploaded voice-message transcription use the configured aLandi Gateway; “local” means the Gateway host, not necessarily the user's device. RU/EN regression added.
- **Gateway/retry:** browser same-route retry is limited to one pre-stream attempt for eligible transient failures; no mid-stream replay or automatic cross-provider transfer. Gateway preserves sanitized provider errors and safe Retry-After.
- **Review archive:** incoming Library review is archived at docs/reviews/incoming/2026-12-25-principal-review-source.md. Verified decisions and corrected findings are in docs/reviews/2026-12-25-principal-review-decisions.md. The Master Plan now links both and names index.md as the actual root runtime entry point.
- **Runtime source of truth:** root route code is in index.md. assets/js/app.js is not loaded by the root page and must not be edited as the Landing Core runtime.

## Current workflow evidence

### Runtime SHA c46db3a54b2824cbb14d3de8728a9df8129ea520

- **Pages build:** PASS, run 51679332460.
- **Search Browser Regression:** PASS, run 51679334710.
- **Lite Gateway Tests:** PASS, run 51679334775; test Gateway only, not a live owner host.
- **Server Release Pack:** PASS, run 51679335002.
- **Graphify:** PASS, run 51679334678; advisory only.
- **ARM64 model/Gateway smoke workflow:** PASS, run 51679334631; does not prove the owner host is installed.
- **Independent Quality Sentinels:** run 51679334657 was still IN PROGRESS at last inspection. Context, Integrity, Root app smoke (27 passed), Jekyll/build, Published Pages contract and Security jobs were PASS. Real Chromium was still running. Lightpanda and static analysis were skipped by input-gated design, not failed.

### Docs-only HEAD d92077bc53b0bf90e4ed161aec15816c014db82b

- **Pages build:** PASS, run 51680426571.
- **Server Release Pack:** PASS, run 51680428516. Artifact 17805709310, 2,541,352 bytes, SHA-256 ae31b47ca92105a9561bed23888505505c68b85371df34d83f753707286bdac2.
- Runtime paths were not changed by the documentation commits after c46db3a. The release pack is bound to the docs-only HEAD, but the independent Quality/Chromium workflow has not yet been rerun on that exact HEAD.

**Exact-SHA caveat:** the full Chromium run 51679334657 was started on c46db3a. Later documentation-only commits caused a newer Pages deployment. Do not combine the built-app result on c46db3a with the live-site revision on d92077 as one exact-SHA PASS. After the final docs/runtime edits, freeze one release SHA and run all required release gates against that exact revision.

## External-source reuse decisions

- Reviewed the incoming report's provider references and the pinned OmniRoute release/source references already recorded in INTEL.md.
- ADAPT only bounded typed errors, safe Retry-After, same-route pre-stream retry and clear route/model/account status boundaries.
- Do not copy automatic cross-provider failover: aLandi requires explicit user consent for the exact alternate destination and data scope.
- No second Gateway, new runtime dependency, secret harvesting, auto-created provider account, billing bypass or live key was introduced.
- Multi-account OAuth rotation and durable provider cooldown state remain DEFERRED until real owner credentials and an actual need exist.

## Remaining Stage 1 gates

- Confirm server-side enforcement that Internet Off blocks all web/search/fetch tool execution; a client toggle alone is not proof. Add a deterministic Gateway test asserting zero outbound calls.
- Complete full Chromium and exact-SHA Pages verification on one frozen release SHA.
- Confirm the final SHA-bound server pack and acceptance ledger.
- Owner-host installation, authenticated live model/search inference and worker round-trip remain NOT VERIFIED.
- Clean-profile export/import/recovery, physical iOS/Safari, real microphone, browser speech and device keyboard/viewport checks remain NOT VERIFIED.
- No production host, DNS, Tunnel, billing, secret or paid resource was created or modified.

## Stage 1 state

- Root app, Direct Chat, Gateway paths, search, memory/projects, File Library/transfer, browser voice fallbacks and bounded worker have implementation paths; full end-to-end acceptance remains incomplete.
- **E1.30 OPEN. Stage 1 is not declared complete.**

## Next action

Verify and, if missing, implement fail-closed server-side Internet Off enforcement with deterministic Gateway tests; then finish one frozen exact-SHA Quality/Chromium/Pages/Release-Pack acceptance. Continue independent code work while owner/device gates remain open.
