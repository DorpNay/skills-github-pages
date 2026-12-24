# aLandi — NOW

**Implementation base SHA:** `452114870ee685e0ea4dc12218bb7f060fd3f4a2`.  
**Requirements register refreshed:** `3f2b9632a4cc606ceafda0982547c3207c274b59`. This checkpoint edit is a later docs-only commit; read live `main` for the resulting HEAD.  
**Repository:** `DorpNay/skills-github-pages` · **Branch:** `main` · **Goal:** finish Stage 1 Landing Core.

## One-step start
1. Read this file.
2. Open only the relevant E1 section in [the single requirements register](docs/ALANDI_MASTER_PLAN_RU.md).
3. Check only the matching source entry in [INTEL.md](INTEL.md), then implement. No separate backlog.

## Latest implementation slice
- **IMPLEMENTED:** portable transfer maps browser `QuotaExceededError` to actionable RU/EN guidance. It warns restore may be partial, says aLandi did not auto-delete data, and directs the owner to inspect/backup/free space before retry.
- **Regression added, NOT VERIFIED:** `tests/e2e/local-directory.spec.mjs` includes a quota-failure contract. Code/test commits: `e8a7f80d9726b696b6cf8a41c3aa060c6d2fa360`, `bc57c8ceaf340254cca8bb0fba170d803add0a3c`, `452114870ee685e0ea4dc12218bb7f060fd3f4a2`.
- **Source decision recorded:** `INTEL.md`, commit `cf0e4c4f81c9603fe5b4096fc3a8b0e3cb8a28f3`; MDN quota guidance reused, no dependency added.
- **Automatic Quality on implementation SHA:** run `51612480454` FAILURE. Root smoke: 25 passed, 2 existing local-directory tests failed waiting for `window.AlandiLocalDirectory` initialization. Security, integrity, published Pages contract, Jekyll and context sentinels passed. Chromium, Lightpanda and static analysis were SKIPPED. Root cause OPEN; no product-wide regression claim.
- **Graphify run `51612480541`:** FAILURE (advisory, not Stage 1 acceptance).
- **Pages run `51610734120`:** SUCCESS on older SHA `cc6cb30e1fdda21959355e541c38b57e6466e00e`; stale for later code.
- **Server Pack `51610246418`:** SUCCESS on `20a23f9f3424ce0c7fc766037a2df755e60260ee`; artifact `17778296066`, 2,525,137 bytes, SHA-256 `9df0c088628b617d80148a6aebc1d26a44f8da4562013013720297b990c2afe6`. Not final-SHA pack.

## Stage 1 state
- Root app, Direct Chat, Gateway routes, Fast/Thorough, Internet gate/search, scoped memory/projects, File Library/portable v1-v2, browser voice fallbacks and bounded chat-native worker: code paths exist.
- Remaining implementation and acceptance are itemized only in [Master Plan E1.1–E1.30](docs/ALANDI_MASTER_PLAN_RU.md).
- Known partial/unverified: RU/EN accessibility sweep; user-facing tools/Skills; live context/project/memory isolation; clean-profile chronological transfer/recovery; iOS Safari; half-duplex/local voice; exact final Server Pack; owner Gateway/model/search/worker.
- **E1.30 OPEN.** Full Stage 1 completion is not claimed.

## Owner gates
Owner host install/configuration, credentials, local ASR/TTS installation, DNS/Tunnel/TLS, paid resources, secrets and production deployment require separate direct approval. They do not block independent implementation.

## External-source catalogue
`INTEL.md` is the single source catalogue. Prior audit: 351 unique GitHub repository URLs; separate snapshot: 1,197 total URL mentions. Neither means 1,197 unique repositories or 500 fully verified repositories.

## Next action
Continue implementation with the next unblocked incomplete slice: E1.3 RU/EN accessibility/copy sweep, then E1.12 chat-connected tools/Skills. Do not start broad browser/performance suites until implementation pass E1.1–E1.29 is complete.
