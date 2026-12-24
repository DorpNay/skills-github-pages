# aLandi — NOW

**Checkpoint date:** 2026-12-24 · **Repository:** `DorpNay/skills-github-pages` · **Branch:** `main`
**Checkpoint base HEAD:** `362f51ec29edb4c04bf3a7047ba2d430e15721be`. This checkpoint commit updates documentation only; read live `main` for the resulting HEAD.
**Latest app/test code SHA:** `6d5c6bec0befac945565ec406d70f28029cc4c79`; runtime bootstrap change `ab01ddd5b501351b5c49d951281873c5b15a5882`. Commits after the app/test SHA are documentation-only.
**Pages:** deployment run [51023435233](https://github.com/DorpNay/skills-github-pages/actions/runs/51023435233) SUCCESS on docs-only SHA `f6f55e5b294029cb48a579ff91a9525d7089a08a`; it contains the same app/test code SHA `6d5c6bec`.
**Server Release Pack:** run [51608198010](https://github.com/DorpNay/skills-github-pages/actions/runs/51608198010) SUCCESS on exact source SHA `362f51ec29edb4c04bf3a7047ba2d430e15721be`; artifact `alandi-server-release-362f51ec29edb4c04bf3a7047ba2d430e15721be`, ID `17775564583`, 2,524,379 bytes, SHA-256 `62f6767709e1eb6aaaa93daf9365d9b702230a43a569f11d960422a92eeae7ec`. Prepared package only; not installed.
**Quality:** run [51013122527](https://github.com/DorpNay/skills-github-pages/actions/runs/51013122527) on app/test SHA `6d5c6bec` initially failed only at the published Pages release-contract job; integrity, context, security, Jekyll and root interaction smoke passed. The failed job was re-run and was still IN PROGRESS at checkpoint. Full Chromium, static analysis and Lightpanda were SKIPPED (not passed). E1.30 remains OPEN.
**Docs audit:** `docs/` currently has 69 entries (down from 89). The 20 removed files were three-line retired pointer stubs, not full requirement documents; several historical snapshots still mention their former paths. Do not restore placeholder stubs as active plans. Current active sources are listed below.
**Source catalogue:** `INTEL.md` is the single catalogue. Recorded metrics are different measures: 729 GitHub URL occurrences and 351 unique GitHub repository URLs counted in the prior audit; the catalogue also records 1,197 total URL mentions at a separate historical checkpoint. These are not counts of 1,197 unique repositories.

## Mission and scope

Stage 1 is the Russian-first online Landing Core on root GitHub Pages, with English in key/common surfaces. Third-party provider/BYOK lifecycle is deferred by owner override. Full coding sandbox (E2.1), Offline Core and deep RAG remain Stage 2. Consult relevant entries in `INTEL.md` for every implementation slice and record material decisions there.

## Delivery status

- **IMPLEMENTED (code):** latest app/test SHA `6d5c6bec0befac945565ec406d70f28029cc4c79`; module-bootstrap runtime change `ab01ddd5b501351b5c49d951281873c5b15a5882`. Existing Stage 1 journeys remain subject to their exact acceptance gates.
- **VERIFIED:** Pages build/deploy on code-equivalent SHA `f6f55e5`; Server Release Pack build, install/rollback, checksum and portability tests on source SHA `362f51ec29edb4c04bf3a7047ba2d430e15721be`.
- **NOT VERIFIED:** exact-SHA full Chromium; final responsive/accessibility/RU-EN and Lighthouse/Core Web Vitals acceptance; clean-profile chronological export/import round-trip and quota/failure recovery; iOS Safari ZIP/file-picker; authenticated live model completion, Gateway search and one real bounded worker task on owner Gateway; real browser/device voice.
- **OWNER-GATED:** owner-host installation/configuration, credentials, DNS/Tunnel, billing, secrets, production host actions and local Gateway ASR/TTS. No such owner-only action was performed.

## Documentation state

- `docs/ALANDI_MASTER_PLAN_RU.md` — only active requirements and acceptance register.
- `docs/STAGE1_EXECUTION_MAP_RU.md` — navigation and implementation order.
- `ACCEPTANCE.md` — evidence ledger only.
- `INTEL.md` — external sources, upstream provenance and reuse decisions.
- `OWNER.md`, `docs/OWNER_QUICKSTART_RU.md`, `docs/OWNER_DEPLOYMENT_RUNBOOK_RU.md` — owner-only gates and handoff.
- `docs/ALANDI_DESIGN_SYSTEM_RU.md` exists and remains the design reference. `docs/ALANDI_SYSTEMS_MAP_RU.md` and older research files are historical snapshots, not active task registers.
- Retired pointer stubs were removed in commit `29175e20684502c6085cbcbc4dc12af247ed637c`; archive and upstream-archive directories remain.

## Next action

Run Independent Quality Sentinels on current `main` with `run_chromium=true` and `verify_live_pages=true`; resolve only confirmed failures. Then finish clean-profile portability acceptance and available owner Gateway/device checks. Rebuild the Server Pack on the final accepted SHA before marking E1.30 VERIFIED. Do not wait for owner-gated work to continue independent implementation.
