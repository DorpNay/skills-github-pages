# Stage 1 — evidence ledger

**Purpose:** observed evidence only. Requirements/checklists live exclusively in [the master plan](docs/ALANDI_MASTER_PLAN_RU.md); current work point lives in [NOW.md](NOW.md).

## Current implementation checkpoint
- **Implementation/test base SHA:** `452114870ee685e0ea4dc12218bb7f060fd3f4a2`.
- **Quota recovery UX:** IMPLEMENTED in `assets/js/local-directory.js`; regression added in `tests/e2e/local-directory.spec.mjs`. NOT VERIFIED.
- **Quality run 51612480454:** FAILURE. Required root smoke: 25 passed, 2 failed at `openTransferPanel()` waiting for `window.AlandiLocalDirectory` in ZIP fallback and File Library tests. Security, integrity, published Pages contract, Jekyll and context sentinels passed. Real Chromium, Lightpanda and static analysis were SKIPPED. Root cause OPEN.
- **Graphify 51612480541:** FAILURE (advisory architecture pilot; not Stage 1 acceptance).
- **Pages 51610734120:** SUCCESS on older `cc6cb30e1fdda21959355e541c38b57e6466e00e`; stale for current code.
- **Server Pack 51610246418:** SUCCESS on `20a23f9f3424ce0c7fc766037a2df755e60260ee`; artifact `17778296066`, 2,525,137 bytes, SHA-256 `9df0c088628b617d80148a6aebc1d26a44f8da4562013013720297b990c2afe6`. Not final-SHA pack.

## Verification rules
- Success on an older SHA does not verify newer code.
- IMPLEMENTED is not VERIFIED. Queued/running/cancelled/skipped/stale-SHA is not PASS.
- No final Stage 1 acceptance has been completed. **E1.30 OPEN.**
- Owner Gateway/model/search/worker, host installation, physical mobile/iOS and voice runtime require owner environment/approval; no result is inferred from GitHub CI.
