# aLandi — NOW

**Current main HEAD:** `772d9254cde38be3cf6f902153e49d80a87c6cfc` · **Branch:** `main` · **Repository:** `DorpNay/skills-github-pages`.  
**UI implementation commits:** `46334e93` (hierarchy/layers/header), `44f80030` (complete provider cards), `ca318098` (truthful direct-provider status); E2E `5a2a725a`, `445b1dea`; docs `dba95441`, `e26a1335`.  
**Goal:** finish Stage 1 — Landing Core.

## One-step start
1. Read this file.
2. Open only the relevant E1 section in [the single requirements register](docs/ALANDI_MASTER_PLAN_RU.md).
3. Check only the matching source entry in [INTEL.md](INTEL.md), then implement.

## Latest implementation slices
- **E1.2 IMPLEMENTED / NOT VERIFIED (2026-12-25):** compact header language/theme controls; clock/title/project overlap preserved; main settings disclosures larger than nested provider settings; scrim/trigger/panel stacking clarified; decorative provider/menu bounce removed; coarse-pointer targets retain 44px width/height.
- **E1.2 IMPLEMENTED / NOT VERIFIED:** Provider Hub now exposes all existing registry routes as selectable cards: 4 Gateway-managed routes plus direct Kilo/Gemini/Groq/OpenRouter/NVIDIA/Cloudflare, Pollinations, Hugging Face, xAI and custom API. aServi remains mutually exclusive. Direct-card status is explicitly unverified, never fake-connected. No new provider accounts or key lifecycle added.
- **E1.2 IMPLEMENTED / NOT VERIFIED:** header preference controls are visually compact; clock remains visible on narrow screens; project title is constrained before the clock and chat title keeps the intended optical overlap. Settings disclosure hierarchy is normalized. Agent/function/composer overlays have stronger stacking and dimming.
- **E1.2 IMPLEMENTED / NOT VERIFIED:** aServi and model-provider settings now have a mutually exclusive two-way switch; model providers are the default visible mode, and aServi is shown only when selected. Provider selection remains wired to the existing provider route. Attachment button now always opens its menu immediately (not a toggle that can leave stale state).
- **Historical UI baseline:** commits `26584b8f`, `615ab1cc`, `4f24cc02`; Quality/Search Browser/Server Pack/Graphify runs listed below belong to older SHA `4f24cc02`, not current HEAD.
- **E1.24 IMPLEMENTED / NOT VERIFIED:** portable transfer maps browser `QuotaExceededError` to actionable RU/EN guidance. It warns restore may be partial, says aLandi did not auto-delete data, and directs the owner to inspect/backup/free space before retry. Focused regression contract added.
- **E1.12 IMPLEMENTED / NOT VERIFIED:** selected chat Skills fail closed on HTTP/network failure; no model request is sent, draft/context/attachments are restored, localized warning is shown. Added regression contract. Code commits: `5c7259e3ec09924ec6575a6c727f3ddcfbb19d58`, `4cc2ab9cf916b2ea4675d4ac12710d07e172e46d`.
- **Quota syntax correction:** run `51612480454` had 25 passed / 2 failed; source inspection found a missing comma in both localized COPY maps, which prevented the lazy File Library module from initializing. Corrected in `440dd56257a8c9858fbc81d9cdb585e0997599cf`. Root cause is confirmed; rerun is intentionally deferred until implementation pass is complete.
- **Quality run 51612480454:** FAILURE on pre-fix SHA `452114870ee685e0ea4dc12218bb7f060fd3f4a2`. Security, integrity, published Pages contract, Jekyll and context sentinels passed. Chromium, Lightpanda and static analysis were SKIPPED.
- **Graphify run 51612480541:** FAILURE (advisory, not Stage 1 acceptance).
- **Pages run 51610734120:** SUCCESS on older SHA `cc6cb30e1fdda21959355e541c38b57e6466e00e`; stale for later code.
- **Server Pack 51610246418:** SUCCESS on `20a23f9f3424ce0c7fc766037a2df755e60260ee`; artifact `17778296066`, 2,525,137 bytes, SHA-256 `9df0c088628b617d80148a6aebc1d26a44f8da4562013013720297b990c2afe6`. Not final-SHA pack.
- **Latest Server Pack 51625369994:** SUCCESS on exact runtime SHA `4f24cc024fc9ec9f2e973098e13ab7227824e57b`; verified `source_commit` and `built_site_revision` match. Release tar SHA-256 `42a6c5710384ee68c060131da7315df8e8b1fb6ffc1eebb3594c64a6ff6db08f`; uploaded artifact `17785015084`, 2,524,020 bytes; uploaded ZIP digest `31719758951e1ba0afd5ac724257933c3b60079d3a930103fca330efcb5ae3b4`.

## Documentation consolidation
- Sole active requirements checklist: `docs/ALANDI_MASTER_PLAN_RU.md`; `ACCEPTANCE.md` is evidence-only; `INTEL.md` is source/reuse catalogue.
- 58 legacy/research/snapshot documents moved intact to `docs/archive/reference/`. Eight active Markdown files remain directly under `docs/`.
- README, AGENTS, dev skill and project instructions now point to canonical docs. Internal Markdown links across the active navigation set were checked against the repo tree: **0 broken links**.
- Prior catalogue audit: 351 unique GitHub repository URLs; separate snapshot 1,197 URL mentions. Not 1,197 unique repos or 500 fully verified repos.

## Current exact-SHA verification
- `772d9254cde38be3cf6f902153e49d80a87c6cfc`: combined commit status currently has no status checks; push workflow runs are Quality Sentinels `51642251064` (pending), Search Browser `51642251068` (pending), Graphify advisory `51642251082` (queued). No pass is claimed while they are pending.
- Server Pack run `51642072007` was started on the immediately previous code SHA `af6fc99d98339bfe5d2680896fcce7a7f3fe0f8d`; it is not evidence for the new exact SHA.
- The provider-card route test assertion ordering was corrected before this checkpoint. The new provider-card/hierarchy assertions are committed and awaiting exact-SHA runs.

## Stage 1 state
- Root app, Direct Chat, Gateway routes, Fast/Thorough, Internet gate/search, scoped memory/projects, File Library/portable v1-v2, browser voice fallbacks and bounded chat-native worker: code paths exist.
- Remaining implementation and acceptance are itemized only in [Master Plan E1.1–E1.30](docs/ALANDI_MASTER_PLAN_RU.md).
- Partial/unverified: RU/EN accessibility sweep; user-facing tools/Skills walkthrough; live context/project/memory isolation; clean-profile chronological transfer/recovery; iOS Safari; half-duplex/local voice; exact final Server Pack; owner Gateway/model/search/worker.
- **E1.30 OPEN.** Full Stage 1 completion is not claimed.

## Parallel execution availability
- Agent Relay shared-session search found no matching aLandi coding sessions and the workspace roster had no active coding agents. Replicas is not connected, so no isolated per-project coding agent could be launched. No fictitious parallel work is claimed.

## Owner gates
Owner host install/configuration, credentials, local ASR/TTS installation, DNS/Tunnel/TLS, paid resources, secrets and production deployment require separate direct approval. They do not block independent implementation.

## Next action
Continue the remaining independent E1.1–E1.29 implementation slices; then run exact-SHA browser, responsive/performance, Pages and Server Pack acceptance. do not call Stage 1 complete until the consolidated exact-SHA E1.30 gate passes and owner-host/device gates are explicitly resolved.
