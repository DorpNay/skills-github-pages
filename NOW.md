# aLandi — NOW

**Repository:** DorpNay/skills-github-pages · **Branch:** main  
**Latest runtime implementation SHA:** 704d526acfe393ad0b4d6cff755734623104dbf3  
**Documentation/contract HEAD before this checkpoint:** f0a61e5bec94df726eb083093f8b05a605c72e4e  
**Status:** Stage 1 implementation advanced; E1.30 OPEN. IMPLEMENTED is not VERIFIED.

## Implemented in the latest runtime slice

- **Provider Hub:** exactly six visible providers + Custom: OpenRouter, Kilo, Groq, Google AI Studio/Gemini (Managed through the existing Gateway), Hugging Face and Anthropic (tab-scoped BYOK). Legacy adapters remain only in a hidden compatibility group. aServi and external model mode are mutually exclusive.
- **Provider switch/palette:** active mode expands, inactive mode contracts to its icon; aServi and external models use separate Tiffany-compatible color families. Decorative press/glow removed.
- **Header/navigation:** compact language/theme preferences with separate larger hit targets; clock/project/chat title geometry preserved.
- **Project/chat menus:** implemented fix for the body-portal event-boundary bug; added portal owner IDs, touch scrolling and keyboard focus traversal; E2E locators target the portal. Latest browser run found remaining Escape/overlay behavior and a contradictory project-menu assertion; see failures below.
- **Composer/settings:** 44×44 action controls, voice button aligned with the rest, mobile composer dock sticky at bottom, textarea grows without resizing action row, readability controls compact. Paperclip directly opens its menu.
- **Gateway/retry:** one cancellable same-route retry for transient network/408/5xx and eligible short Retry-After before streaming; no mid-stream replay or automatic cross-provider transfer. Anthropic honors x-should-retry/Retry-After and avoids enforced-spend-limit loops. Gateway preserves sanitized 401/402/403/429, safely forwards Retry-After, bounds inspected upstream error body to 8 KiB, never returns raw provider errors/keys.
- **Contracts/tests:** provider, menu, composer, header, mobile, retry and Gateway error regressions were added/updated. Deterministic quality sentinels now assert the six-provider roster and explicit-consent routing.
- **Docs and expert brief:** updated PROVIDER_SETUP.md, Gateway README, Master Plan, owner runbook, OWNER.md, active project instructions, INTEL.md and the NOW handoff. Added docs/EXPERT_REVIEW_50_QUESTIONS_RU.md with exactly 50 questions in 10 equal parts of five.

## External-source reuse decisions

- Read OmniRoute release/v3.8.56 reference docs (MIT) and inspected release/v3.8.57 source at commit 087002f37f5edf0a84eef261e2973ace728c3aca. Also checked current official OpenRouter, Kilo, Groq, Gemini, Hugging Face and Anthropic docs plus HTTPX async streaming lifecycle.
- ADAPT: typed provider errors, bounded same-route retries, Retry-After, separate model/account/provider health scopes, safe catalog projection and pre-stream retry boundary.
- DO NOT copy automatic cross-provider failover: aLandi requires per-failure user consent for the exact alternate destination/data scope. Personal Memory remains first-party-only.
- No second Gateway, new runtime dependency, secret harvesting, auto-created account, billing bypass or live provider key was introduced. Multi-account OAuth refresh/rotation and durable cooldown state are not implemented.

## Exact-SHA evidence — runtime SHA 704d526acfe393ad0b4d6cff755734623104dbf3

- **Pages build:** PASS, run 51664611532.
- **Search Browser Regression:** PASS, run 51664613125. This is the focused search/source-attribution suite, not full Stage 1 E2E.
- **Server Release Pack:** PASS, run 51664613177. Source/build revision matched. Artifact 17799667471, 2,541,081 bytes, SHA-256 dd68f733da0f5310fa3cb146464c14740dd608a1bf84d98f719fd44112116deb.
- **Graphify:** PASS, run 51664613192; advisory only, not acceptance.
- **Quality Sentinels:** run 51664613127 is NOT PASS. Context, security and Jekyll/build sentinels passed. Integrity failed on stale assertion "External providers must remain selectable." Root app boot/interaction smoke: 24 passed / 3 failed. Published Pages exact-SHA contract failed due a newer docs-only published SHA. Full Chromium job was still running at last inspection; no final conclusion is claimed. Static analysis and Lightpanda were skipped.
- **Specific root app failures from run 51664613127:**
  1. "voice mode menu opens with one tap": #composerPopoverScrim intercepts pointer events and blocks the next click.
  2. "chat row menu supports keyboard traversal": Escape does not close the open portaled details menu.
  3. "opening a project menu closes the chat menu": after clicking the project menu summary, the test expects the project menu to be closed, which contradicts the intended opening action. Correct the test sequence/assertion and independently prove the chat menu closes and project actions are clickable.
- **Published Pages SHA mismatch:** Quality run expected 704d526 while the live page served docs-only SHA ea5c613b8e1e118706e7208afde59cd89625373d. The runtime did not change in that docs-only commit, but the strict SHA gate correctly refused to call it a match. Final acceptance needs one frozen release SHA and no intervening docs commits while the check runs, or an explicit tested policy for documentation-only successors.
- Do not use earlier PASS runs from older SHAs to claim the current runtime is accepted.

## Expert review handoff

- **Canonical independent brief:** docs/EXPERT_REVIEW_50_QUESTIONS_RU.md — 10 equal parts × 5 questions. It asks for source-verified decisions, concrete patches/code/contracts, tests, acceptance evidence, risks and Top-10 patch queue using current stable technology/source context through 2026-12-25.
- The brief records the exact known failure snapshot above; the expert must re-check everything against the current main HEAD and not assume the old runtime SHA is current.
- Canonical task register remains docs/ALANDI_MASTER_PLAN_RU.md; source/reuse decisions remain in INTEL.md.

## Owner/environment gates

- Target host is recorded in OWNER.md: Google Cloud Compute Engine e2-standard-4, Ubuntu 24.04 LTS x86_64, 4 vCPU / 16 GB RAM, 100 GB pd-balanced. No VM was created.
- GCP free trial is not activated. Region/eligibility/cost and trial activation remain owner-controlled; no billing, VM, DNS, Tunnel, secret or production mutation was performed.
- Managed provider credentials remain absent until configured on the private Gateway host. BYOK is tab-scoped. Real authenticated model/search smoke, worker round-trip and Gateway host installation are NOT VERIFIED.
- Physical iOS/Safari, device voice/ASR/TTS, real keyboard viewport and clean-profile transfer/recovery remain NOT VERIFIED.

## Stage 1 state

- Root app, Direct Chat, Gateway paths, search, memory/projects, File Library/transfer, browser voice fallbacks and bounded worker have code paths; exact end-to-end acceptance remains incomplete.
- **E1.30 OPEN. Stage 1 is not declared complete.**

## Next action

Fix the three root app regressions and the stale integrity expectation; rerun focused tests and Quality Sentinels on one frozen exact SHA; finish the full Chromium and live Pages checks; rebuild/verify the SHA-bound Server Pack; then close owner-host, live-provider, clean-profile and physical-device gates.
