# aLandi — NOW

**Checkpoint base HEAD:** `134650b621221a97f33cfc43518ec424ffbde846` (the next NOW edit is a docs-only successor).  
**Implementation base SHA:** `452114870ee685e0ea4dc12218bb7f060fd3f4a2` · **Branch:** `main` · **Repository:** `DorpNay/skills-github-pages`.  
**Goal:** finish Stage 1 — Landing Core.

## One-step start
1. Read this file.
2. Open only the relevant E1 section in [the single requirements register](docs/ALANDI_MASTER_PLAN_RU.md).
3. Check only the matching source entry in [INTEL.md](INTEL.md), then implement.

## Latest implementation slice
- **IMPLEMENTED:** portable transfer maps browser `QuotaExceededError` to actionable RU/EN guidance. It warns restore may be partial, says aLandi did not auto-delete data, and directs the owner to inspect/backup/free space before retry.
- **Regression added, NOT VERIFIED:** `tests/e2e/local-directory.spec.mjs` includes a quota-failure contract. Code/test commits: `e8a7f80d9726b696b6cf8a41c3aa060c6d2fa360`, `bc57c8ceaf340254cca8bb0fba170d803add0a3c`, `452114870ee685e0ea4dc12218bb7f060fd3f4a2`.
- **Source decision recorded:** `INTEL.md`, commit `cf0e4c4f81c9603fe5b4096fc3a8b0e3cb8a28f3`; MDN quota guidance reused, no dependency added.
- **Automatic Quality on implementation SHA:** run `51612480454` FAILURE. Root smoke: 25 passed, 2 failed waiting for `window.AlandiLocalDirectory` initialization in ZIP fallback and File Library tests. Security, integrity, published Pages contract, Jekyll and context sentinels passed. Chromium, Lightpanda and static analysis were SKIPPED. Root cause OPEN.
- **Graphify run `51612480541`:** FAILURE (advisory, not Stage 1 acceptance).
- **Pages run `51610734120`:** SUCCESS on older SHA `cc6cb30e1fdda21959355e541c38b57e6466e00e`; stale for later code.
- **Server Pack `51610246418`:** SUCCESS on `20a23f9f3424ce0c7fc766037a2df755e60260ee`; artifact `17778296066`, 2,525,137 bytes, SHA-256 `9df0c088628b617d80148a6aebc1d26a44f8da4562013013720297b990c2afe6`. Not final-SHA pack.

## Documentation consolidation
- One active requirements checklist: `docs/ALANDI_MASTER_PLAN_RU.md`; `ACCEPTANCE.md` is evidence-only; `INTEL.md` is the source/reuse catalogue.
- 58 legacy/research/snapshot documents moved intact to `docs/archive/reference/`. Eight active Markdown documents remain directly under `docs/`, plus the archive/superpowers/upstream directories.
- Updated README, AGENTS, dev skill and project instructions to point to the canonical files. Internal Markdown links across the active navigation set were checked against the repository tree: **0 broken links**.
- Source catalogue remains curated: prior audit found 351 unique GitHub repository URLs; separate snapshot contained 1,197 URL mentions. Do not present 1,197 as unique repositories or claim 500 fully verified repositories.

## Stage 1 state
- Root app, Direct Chat, Gateway routes, Fast/Thorough, Internet gate/search, scoped memory/projects, File Library/portable v1-v2, browser voice fallbacks and bounded chat-native worker: code paths exist.
- Remaining implementation/acceptance is itemized only in [Master Plan E1.1–E1.30](docs/ALANDI_MASTER_PLAN_RU.md).
- Known partial/unverified: RU/EN accessibility sweep; user-facing tools/Skills; live context/project/memory isolation; clean-profile chronological transfer/recovery; iOS Safari; half-duplex/local voice; exact final Server Pack; owner Gateway/model/search/worker.
- **E1.30 OPEN.** Full Stage 1 completion is not claimed.

## Owner gates
Owner host install/configuration, credentials, local ASR/TTS installation, DNS/Tunnel/TLS, paid resources, secrets and production deployment require separate direct approval. They do not block independent implementation.

## Next action
Continue implementation with E1.3 RU/EN accessibility/copy sweep, then E1.12 chat-connected tools/Skills. Do not start broad browser/performance suites until implementation pass E1.1–E1.29 is complete.
