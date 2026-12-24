# aLandi — NOW

**Repository:** DorpNay/skills-github-pages · **Branch:** main
**Runtime implementation SHA:** 41aad5f56ad0fb909ee8156e9f7bb558fd23258
**Current documentation/contract HEAD before this checkpoint:** 2ce6e203bf0549e3ed174d3fac73d82aff36f43f
**Status:** Stage 1 implementation advanced; E1.30 OPEN. IMPLEMENTED is not VERIFIED.

## Implemented in this pass

- **Provider Hub scope:** exactly six visible providers + Custom: OpenRouter, Kilo, Groq, Google AI Studio/Gemini (Managed through the existing Gateway), Hugging Face and Anthropic (tab-scoped BYOK). The provider selector exposes the same seven choices; legacy adapters remain only in a hidden compatibility optgroup. aServi and external model mode are mutually exclusive.
- **Provider switch and palette:** active mode expands, inactive mode contracts to its icon; aServi and external models have separate Tiffany-compatible color families. Removed decorative press/glow behavior from provider/settings controls.
- **Header:** visual theme/language controls constrained to 24px with separate enlarged hit areas; project title occupies its lane before the clock; chat title overlays the lower clock area with hands above it. Existing title/clock intent preserved.
- **Menus:** fixed the actual portal event-boundary bug: a click inside a body-portaled project/chat menu was treated as outside and stopped before action handlers. Added owner IDs, touch scrolling and keyboard focus traversal. Updated E2E locators to target the portal.
- **Composer/settings:** 44×44 action controls, voice button aligned with the rest, mobile composer dock restored to sticky bottom, text area grows vertically without resizing the action row, readability controls compacted. Paperclip remains a direct menu opener.
- **Gateway/retry:** one cancellable same-route retry for transient network/408/5xx and eligible short Retry-After before streaming; no mid-stream replay and no automatic cross-provider transfer. Anthropic honors x-should-retry/Retry-After and avoids enforced-spend-limit loops. Gateway preserves sanitized 401/402/403/429, safely forwards Retry-After, bounds inspected upstream error body to 8 KiB and never returns raw provider errors/keys.
- **Contracts/tests:** added or updated focused provider, menu, composer, header, mobile, retry and Gateway error regressions; updated deterministic quality sentinels for the six-provider roster and explicit-consent routing.
- **Docs:** updated PROVIDER_SETUP.md, Gateway README, Master Plan, owner runbook, OWNER.md, active project instructions and INTEL.md.

## External-source reuse decisions

- Read OmniRoute release/v3.8.56 reference docs (MIT) and current official OpenRouter, Kilo, Groq, Gemini, Hugging Face and Anthropic docs; checked HTTPX async streaming lifecycle via Context7.
- ADAPT: typed provider errors, bounded same-route retries, Retry-After, model/account/provider health separation, safe catalog projection and pre-stream retry boundary.
- DO NOT copy OmniRoute's automatic cross-provider failover: aLandi still requires per-failure user consent for the exact destination/data scope. Personal Memory remains first-party-only.
- No second Gateway, new dependency, secret harvesting, account auto-creation, billing bypass or live provider key was introduced. Multi-account OAuth refresh/rotation and durable cooldown state are not implemented and remain separate work requiring secure owner credentials/storage.

## Exact-SHA evidence

- **Search Browser Regression:** PASS, 5 passed, run 51663595448, SHA 41aad5f56ad0fb909ee8156e9f7bb558fd23258. This is the focused search/source-attribution suite, not the full Stage 1 browser suite.
- **Server Release Pack:** PASS, run 51663595569, same SHA 41aad5f56ad0fb909ee8156e9f7bb558fd23258. Source/build revision matched; artifact 17799202684, 2,540,856 bytes, SHA-256 fa52ef242b1851edcdd79f92a165b4979a32d1452c9b8fc40e2d788df8d25fce.
- **Pages build:** PASS, run 51663782862, SHA e5a8c1516dc722941e76182878e9b9b2a7ea4461; later changes were docs/quality-contract changes, not runtime UI changes.
- **Quality Sentinels:** an earlier run 51663696085 on 0c8add0dc2a01b2638452b630f88eca2baa0040e failed one integrity assertion because its provider-route expectation was stale. Updated the assertion and added exact six-provider roster checks in a3ddbcd80a415167353f25a18f6a99f2c3468e38; the rerun was cancelled by a newer documentation push. Current Quality status is NOT VERIFIED.
- **Full Chromium Stage 1:** NOT YET VERIFIED. A focused five-test search regression is not a substitute.
- **Graphify:** advisory run 51663696012 passed on 0c8add0dc2a01b2638452b630f88eca2baa0040e; advisory only.
- No live provider smoke was dispatched; no provider credentials or inference entitlement are assumed.

## Owner/environment gates

- Target host is already documented in OWNER.md: Google Cloud Compute Engine e2-standard-4, Ubuntu 24.04 LTS, x86_64, 4 vCPU / 16 GB RAM, 100 GB pd-balanced. No VM was created.
- GCP free trial is not activated. Region/eligibility/cost and trial activation are owner-controlled; no billing, VM, DNS, Tunnel, secret or production mutation was performed.
- Managed provider credentials remain absent until configured on the private Gateway host. BYOK is tab-scoped. Real authenticated model/search smoke, worker round-trip and Gateway host install remain NOT VERIFIED.
- Physical iOS/Safari, device voice/ASR/TTS and real keyboard viewport checks remain NOT VERIFIED.

## Stage 1 state

- Root app, Direct Chat, Gateway paths, search, memory/projects, File Library/transfer, browser voice fallbacks and bounded worker have code paths, but this pass does not prove end-to-end release acceptance.
- The canonical task register is docs/ALANDI_MASTER_PLAN_RU.md; source/reuse decisions are in INTEL.md.
- **E1.30 OPEN. Stage 1 is not declared complete.**

## Next action

Run the consolidated Quality Sentinels and full Chromium suite on the final exact SHA; fix any regressions found, rebuild the SHA-bound server pack, then close the owner-host/live-provider/physical-device gates without inventing PASS results.
