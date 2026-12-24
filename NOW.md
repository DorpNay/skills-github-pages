# aLandi — NOW

**Checkpoint base HEAD:** `21bab63546628bbb52093b9247460a2a49d766ec` (this NOW refresh is a docs-only successor).  
**Latest implementation SHA:** `440dd56257a8c9858fbc81d9cdb585e0997599cf` · **Branch:** `main` · **Repository:** `DorpNay/skills-github-pages`.  
**Goal:** finish Stage 1 — Landing Core.

## One-step start
1. Read this file.
2. Open only the relevant E1 section in [the single requirements register](docs/ALANDI_MASTER_PLAN_RU.md).
3. Check only the matching source entry in [INTEL.md](INTEL.md), then implement.

## Latest implementation slices
- **E1.24 IMPLEMENTED / NOT VERIFIED:** portable transfer maps browser `QuotaExceededError` to actionable RU/EN guidance. It warns restore may be partial, says aLandi did not auto-delete data, and directs the owner to inspect/backup/free space before retry. Focused regression contract added.
- **E1.12 IMPLEMENTED / NOT VERIFIED:** selected chat Skills fail closed on HTTP/network failure; no model request is sent, draft/context/attachments are restored, localized warning is shown. Added regression contract. Code commits: `5c7259e3ec09924ec6575a6c727f3ddcfbb19d58`, `4cc2ab9cf916b2ea4675d4ac12710d07e172e46d`.
- **Quota syntax correction:** run `51612480454` had 25 passed / 2 failed; source inspection found a missing comma in both localized COPY maps, which prevented the lazy File Library module from initializing. Corrected in `440dd56257a8c9858fbc81d9cdb585e0997599cf`. Root cause is confirmed; rerun is intentionally deferred until implementation pass is complete.
- **Quality run 51612480454:** FAILURE on pre-fix SHA `452114870ee685e0ea4dc12218bb7f060fd3f4a2`. Security, integrity, published Pages contract, Jekyll and context sentinels passed. Chromium, Lightpanda and static analysis were SKIPPED.
- **Graphify run 51612480541:** FAILURE (advisory, not Stage 1 acceptance).
- **Pages run 51610734120:** SUCCESS on older SHA `cc6cb30e1fdda21959355e541c38b57e6466e00e`; stale for later code.
- **Server Pack 51610246418:** SUCCESS on `20a23f9f3424ce0c7fc766037a2df755e60260ee`; artifact `17778296066`, 2,525,137 bytes, SHA-256 `9df0c088628b617d80148a6aebc1d26a44f8da4562013013720297b990c2afe6`. Not final-SHA pack.

## Documentation consolidation
- Sole active requirements checklist: `docs/ALANDI_MASTER_PLAN_RU.md`; `ACCEPTANCE.md` is evidence-only; `INTEL.md` is source/reuse catalogue.
- 58 legacy/research/snapshot documents moved intact to `docs/archive/reference/`. Eight active Markdown files remain directly under `docs/`.
- README, AGENTS, dev skill and project instructions now point to canonical docs. Internal Markdown links across the active navigation set were checked against the repo tree: **0 broken links**.
- Prior catalogue audit: 351 unique GitHub repository URLs; separate snapshot 1,197 URL mentions. Not 1,197 unique repos or 500 fully verified repos.

## Stage 1 state
- Root app, Direct Chat, Gateway routes, Fast/Thorough, Internet gate/search, scoped memory/projects, File Library/portable v1-v2, browser voice fallbacks and bounded chat-native worker: code paths exist.
- Remaining implementation and acceptance are itemized only in [Master Plan E1.1–E1.30](docs/ALANDI_MASTER_PLAN_RU.md).
- Partial/unverified: RU/EN accessibility sweep; user-facing tools/Skills walkthrough; live context/project/memory isolation; clean-profile chronological transfer/recovery; iOS Safari; half-duplex/local voice; exact final Server Pack; owner Gateway/model/search/worker.
- **E1.30 OPEN.** Full Stage 1 completion is not claimed.

## Owner gates
Owner host install/configuration, credentials, local ASR/TTS installation, DNS/Tunnel/TLS, paid resources, secrets and production deployment require separate direct approval. They do not block independent implementation.

## Next action
Continue E1.3 RU/EN accessibility/copy implementation and E1.12 Tools/Skills user journey. No broad browser/performance suites until implementation pass E1.1–E1.29 is complete.
