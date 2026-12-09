# aLandi — NOW / live checkpoint

## Repository and authority
- Current main before this checkpoint commit: `7367172a18c07555c950954e234696c826d907d8` (this commit changes NOW only).
- Last functional code/test SHA: `1f5241444ff53d7ce0a2623dbd6acd239ead1f41`.
- Last P4 resource-test SHA: `87508350d0d1c464cf1f61994f8eee450b2c0be2`.
- Canonical authority: root `AGENTS.md`; sole P0–P8 registry `docs/ALANDI_MASTER_PLAN_RU.md`; upstream provenance `INTEL.md`.
- Open PRs: 0. Open Issues: #111 release gates, #197 Offline Core/portability, #198 Direct Chat.
- Owner gates unchanged: host/VPS/SSH, DNS/Tunnel/Access, firewall, secrets/permissions, billing, primary-model download, manual deployment, Pages workflow/settings.

## Exact verified slices
- **P4.7 OOXML archive preflight resource limits — partial, exact-head VERIFIED:** SHA `87508350d0d1c464cf1f61994f8eee450b2c0be2`. Lite Gateway Tests #48252337776 SUCCESS (Python 3.12/3.13/3.14); Server Release Pack #48252337763 SUCCESS; Graphify #48252337772 SUCCESS; Pages build #48252335928 SUCCESS. Added regressions for >500 ZIP entries, >20 MiB expanded size and >200:1 compression ratio. Earlier ZIP path/type/collision guards remain. No broader Source Vault acceptance implied.
- **P5.6 registry downloader hardening VERIFIED:** SHA `123ad87ec7fdbeca4ad00eefeb417b8a6cf9e549`; Server Release Pack #48065747161, Graphify #48065747026 and Pages #48065744736 SUCCESS. Pinned manifest SHA/media types fail closed; lock writes are symlink-safe and atomic.
- **P5.6 server TAR path preflight VERIFIED:** SHA `f213a584b4da60dbb0ed156a441cd53581f6afc9`; Server Release Pack #48063832180 (25 tests), Graphify #48063832098 SUCCESS.
- **P3.12 offline dataset preparation/verifier VERIFIED:** SHA `9b84d281b8cd4307c5bc1c6a8d314c3c62d8e18c`; Lite Gateway Tests #48061447309 across Python 3.12/3.13/3.14 and Graphify/Server Pack/Pages SUCCESS. No worker/training run.

## Active exact-SHA verification
- **P2 provider-route helper and two-model SSE fixtures:** current functional SHA `1f5241444ff53d7ce0a2623dbd6acd239ead1f41`. Quality Sentinels #48252520984 was QUEUED at checkpoint; Graphify #48252521366 and Pages #48252519746 were in progress. No browser pass claimed.
- Previous Quality Sentinels #48070236251 on `865239d803da9eeb7d562eacc2d30f4e37965e21`: Jekyll, root smoke, Integrity, Context and Security SUCCESS; real Chromium job was CANCELLED. Not a browser pass.

## Open acceptance / blockers
- **P0/P1:** broad 320–1440px RU/EN Chromium/published-site matrix, keyboard/screen-reader and native-device acceptance remain open; P1.6–P1.8 and complete mode lifecycle/Coding runtime remain open.
- **P2:** exact-head browser acceptance, context/privacy contract, image/tool durable-turn recovery, edit/branch/regenerate, full route/error/recovery and accessibility matrix remain open.
- **P3:** one Gateway worker/concurrency=1; real independent subagents, isolated coder runner, full Skills lifecycle and training/evaluation remain open. Risky AgentRun stays default-off.
- **P4:** only scoped partial extraction/OOXML preflight and conversion slices exist; full ArtifactRecord/lineage, parsers, durable jobs, lifecycle, retrieval eval and Notebook acceptance remain open.
- **P5:** Offline Core mini is CANDIDATE_NOT_SHIPPABLE; support-assets are not the mini-edition. No compact archive, target-host install, network-denied acceptance, shared data round-trip or rollback proof. Signature trust gate still awaits supported Ollama trust contract.
- **P6:** no verified RU/EN/TH device ASR/TTS/VAD pipeline, voice profiles, barge-in or real mic/Bluetooth lifecycle.
- **P7:** provider consent/retry hardening is implemented but exact-head Security/Integrity/Chromium acceptance remains pending; provider set/catalog and complete error matrix remain open.
- **P8:** no production deployment. VPS/Tunnel/Ollama/hardware, secrets/permissions, Pages settings/workflow changes, DNS and billing are owner-only gates.

## Next
1. Resolve Quality Sentinels Chromium run #48252520984 on exact code/test SHA `1f5241444ff53d7ce0a2623dbd6acd239ead1f41`; diagnose first deterministic failure and continue to the next independent P0–P8 acceptance slice without weakening checks.
