# Stage 1 — evidence ledger

**Purpose:** observed evidence only. Requirements/checklists live exclusively in [the master plan](docs/ALANDI_MASTER_PLAN_RU.md); current work point lives in [NOW.md](NOW.md).

## Current implementation checkpoint
- **Latest implementation SHA:** `440dd56257a8c9858fbc81d9cdb585e0997599cf`.
- **E1.24 quota recovery:** IMPLEMENTED; localized RU/EN copy syntax corrected. Focused regression added, NOT VERIFIED.
- **E1.12 selected Skills:** fail-closed loading, draft/context/attachment recovery and localized warning IMPLEMENTED. Focused regression added, NOT VERIFIED.
- **Quality run 51612480454:** FAILURE on pre-fix SHA `452114870ee685e0ea4dc12218bb7f060fd3f4a2`. Root smoke 25 passed, 2 failed waiting for `window.AlandiLocalDirectory`; root cause was a missing comma in the RU/EN copy object. Fixed in `440dd56257a8c9858fbc81d9cdb585e0997599cf`; no rerun yet. Security, integrity, published Pages contract, Jekyll and context sentinels passed. Real Chromium, Lightpanda and static analysis were SKIPPED.
- **Graphify 51612480541:** FAILURE (advisory architecture pilot; not Stage 1 acceptance).
- **Pages 51610734120:** SUCCESS on older `cc6cb30e1fdda21959355e541c38b57e6466e00e`; stale for current code.
- **Server Pack 51610246418:** SUCCESS on `20a23f9f3424ce0c7fc766037a2df755e60260ee`; artifact `17778296066`, 2,525,137 bytes, SHA-256 `9df0c088628b617d80148a6aebc1d26a44f8da4562013013720297b990c2afe6`. Not final-SHA pack.

## Verification rules
- Success on an older SHA does not verify newer code.
- IMPLEMENTED is not VERIFIED. Queued/running/cancelled/skipped/stale-SHA is not PASS.
- No final Stage 1 acceptance has been completed. **E1.30 OPEN.**
- Owner Gateway/model/search/worker, host installation, physical mobile/iOS and voice runtime require owner environment/approval; no result is inferred from GitHub CI.
