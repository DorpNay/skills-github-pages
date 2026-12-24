# aLandi — NOW

**Checkpoint:** 2026-12-24 · **Repository:** `DorpNay/skills-github-pages` · **Branch:** `main`
**Checkpoint base HEAD:** `f6f55e5b294029cb48a579ff91a9525d7089a08a`. This file update creates a new documentation commit; read the live `main` ref for the resulting HEAD rather than treating this base SHA as the post-update HEAD.
**Latest app/test code SHA:** `6d5c6bec0befac945565ec406d70f28029cc4c79`; runtime bootstrap change `ab01ddd5b501351b5c49d951281873c5b15a5882`. Later commits in this checkpoint are documentation-only.
**Pages:** deployment run [51023435233](https://github.com/DorpNay/skills-github-pages/actions/runs/51023435233) SUCCESS on exact SHA `f6f55e5b294029cb48a579ff91a9525d7089a08a`; build, deploy and report-build-status jobs all SUCCESS.
**Server Release Pack:** run [51023349045](https://github.com/DorpNay/skills-github-pages/actions/runs/51023349045) SUCCESS on exact SHA `29175e20684502c6085cbcbc4dc12af247ed637c`; artifact `alandi-server-release-29175e20684502c6085cbcbc4dc12af247ed637c`, ID `17531464926`, 2,524,386 bytes, SHA-256 `62029669ff25aa56f1e7e8fff575fa14de40cb6c2a23dca028da8891b2074b57`. Prepared package only; not installed. This pack predates the latest docs-only commit `f6f55e5…`.
**Quality / full Chromium:** NOT VERIFIED on the latest app/test SHA. Do not mark E1.30 VERIFIED.
**Docs cleanup:** 20 retired stub files deleted; docs entries reduced from 89 to 69. Historical archives retained. `INTEL.md` remains the source catalogue (729 GitHub URLs counted; 351 unique GitHub repository URLs).
**Session map:** `docs/STAGE1_EXECUTION_MAP_RU.md` · **Active register:** `docs/ALANDI_MASTER_PLAN_RU.md` · **Evidence:** `ACCEPTANCE.md` · **Sources:** `INTEL.md` · **Owner gates:** `OWNER.md`

## Mission and scope

Stage 1 is the Russian-first online Landing Core on root GitHub Pages, with English in key/common surfaces. Third-party provider/BYOK lifecycle is deferred by owner override. Full coding sandbox (E2.1), Offline Core and deep RAG remain Stage 2. Consult relevant entries in `INTEL.md` for each implementation slice and record material upstream decisions there.

## Delivery status

- **IMPLEMENTED (code):** latest app/test implementation is `6d5c6bec0befac945565ec406d70f28029cc4c79`; runtime bootstrap update is `ab01ddd5b501351b5c49d951281873c5b15a5882`. Features listed in the active master plan remain implementation claims until their applicable acceptance evidence passes.
- **VERIFIED:** Pages deployment on `f6f55e5b294029cb48a579ff91a9525d7089a08a`; portable server pack build, install/rollback, checksum and portability tests on `29175e20684502c6085cbcbc4dc12af247ed637c`.
- **NOT VERIFIED:** exact-SHA full Quality/Chromium, root browser smoke, responsive/accessibility/localization sweep and Lighthouse/Core Web Vitals; clean-profile chronological export/import round-trip, quota/failure recovery and iOS Safari ZIP/file-picker; authenticated live model completion, Gateway search and a real bounded worker task on the owner Gateway; real browser/device voice.
- **OWNER-GATED:** owner-host installation/configuration, live credentials, DNS/Tunnel, billing, secrets, production host actions and local Gateway ASR/TTS. These require the owner's direct action/approval.

## Documentation state

- `docs/ALANDI_MASTER_PLAN_RU.md` is the active requirements and acceptance register; `docs/STAGE1_EXECUTION_MAP_RU.md` is navigation.
- `INTEL.md` is the curated upstream/source catalogue.
- Retired duplicate stubs were removed in commit `29175e20684502c6085cbcbc4dc12af247ed637c`; historical research and `docs/archive/` / `docs/upstream-archive/` were retained. The docs tree now has 69 entries (down from 89).

## Next action

Run Independent Quality Sentinels on the latest app/test SHA with full Chromium and live Pages verification enabled. Fix only confirmed regressions, then complete the clean-profile portability round-trip and live Gateway/device checks. Rebuild the server pack on the final accepted SHA before declaring E1.30 complete. Keep owner-host/device gates explicit.
