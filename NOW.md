# aLandi — NOW / live checkpoint

## Repository and authority
- Current main before this checkpoint commit: `4d884030b9096aa1502feec475ea28d92c96bf80` (this commit updates NOW only).
- Latest functional code SHA: `d9d6cfd29e8c5ec0960e5e24e3425f214816cc02`; latest regression-test SHA: `469b0ba9d208809556428e329682b01f014e6489`.
- Canonical authority: root `AGENTS.md`; sole P0–P8 registry `docs/ALANDI_MASTER_PLAN_RU.md`; upstream provenance `INTEL.md`.
- Open PRs: 0. Open Issues: #111 release gates, #197 Offline Core/portability, #198 Direct Chat.
- Owner gates unchanged: host/VPS/SSH, DNS/Tunnel/Access, firewall, secrets/permissions, billing, primary-model download, manual deployment, Pages workflow/settings.

## Exact verified slices
- **P4.7 OOXML ZIP preflight — PARTIAL, exact-head VERIFIED:** SHA `d9d6cfd29e8c5ec0960e5e24e3425f214816cc02`. Tests reject >500 ZIP entries, >20 MiB expanded size, >200:1 member compression ratio and corrupted DOCX member CRC. `_xml_from_archive` maps `zipfile.BadZipFile` / `zlib.error` to the bounded 400 invalid-document response. Lite Gateway Tests #48252989355 SUCCESS on Python 3.12/3.13/3.14 (529 passed per version); Server Release Pack #48252988559 SUCCESS; Graphify #48252988532 SUCCESS; Pages #48252988094 SUCCESS. In-memory OOXML preflight only, not full P4.
- **P5.6 duplicate-digest installer regression — exact test SHA VERIFIED:** `469b0ba9d208809556428e329682b01f014e6489`; Server Release Pack #48254574490 SUCCESS; pinned Ollama registry installer/acquisition suite 28 passed, 2 existing pytest config warnings. Test proves config/layer digest collision cannot mask a tampered source and no blob is published before all source hashes pass. Test-only; no model downloaded or activated.
- **P5.6 registry downloader hardening VERIFIED:** SHA `123ad87ec7fdbeca4ad00eefeb417b8a6cf9e549`; Server Release Pack #48065747161, Graphify #48065747026 and Pages #48065744736 SUCCESS.
- **P5.6 server TAR path preflight VERIFIED:** SHA `f213a584b4da60dbb0ed156a441cd53581f6afc9`; Server Release Pack #48063832180 (25 tests), Graphify #48063832098 SUCCESS.
- **P3.12 offline dataset preparation/verifier VERIFIED:** SHA `9b84d281b8cd4307c5bc1c6a8d314c3c62d8e18c`; Lite Gateway Tests #48061447309 across Python 3.12/3.13/3.14 and Graphify/Server Pack/Pages SUCCESS. No worker/training run.

## Active exact-SHA verification
- **P2 provider-route helper, visible settings assertion and two-model SSE fixtures:** Quality Sentinels #48252520984 on code/test SHA `1f5241444ff53d7ce0a2623dbd6acd239ead1f41`. Jekyll, Integrity, Security, Context and required root boot/interaction smoke SUCCESS; real Chromium browser job still IN_PROGRESS. Published-site stage not started. No browser pass claimed.
- Previous Quality Sentinels #48070236251 on `865239d803da9eeb7d562eacc2d30f4e37965e21`: Chromium job CANCELLED. Not a browser pass.

## Research decisions
- Ollama main `71716689cea7a39ea61fd0a27d4bb056c65ad001` is MIT; current SHA-256 blob integrity does not authenticate publisher identity. PR #11526 remains open metadata-only; #11573 remains draft. Merged upstream fix #15504 closes duplicate-digest skipVerify overwrite.
- Sigstore Model Transparency `94648e62e9af5b5ff4924e99fa2a15dc86ed5faf` (Apache-2.0): INSPIRE detached DSSE/in-toto signatures and identity verification; no integration. CNCF Model Pack `a908e67da52357911da6d091e7ff31f12fdcb3bc` (Apache-2.0): INSPIRE OCI packaging only, not a signature policy. Native publisher trust remains blocked on a trust root/signer policy/revocation/offline contract.

## Open acceptance / blockers
- **P0/P1:** broad RU/EN Chromium/published-site responsive matrix, keyboard/screen-reader and native-device acceptance; P1.6–P1.8 and complete Coding runtime remain open.
- **P2:** exact-head Chromium acceptance, context/privacy, image/tool durable-turn recovery, edit/branch/regenerate, route/error/recovery and accessibility matrix remain open.
- **P3:** one Gateway worker/concurrency=1; real independent subagents, isolated coder runner, full Skills lifecycle and training/evaluation remain open. Risky AgentRun default-off.
- **P4:** scoped partial extraction/OOXML preflight and conversion slices; full ArtifactRecord/lineage, parsers, durable jobs, lifecycle, retrieval evaluation and Notebook acceptance remain open.
- **P5:** Offline Core mini CANDIDATE_NOT_SHIPPABLE; support-assets are not the mini-edition. No compact archive, target-host install, network-denied acceptance, shared data round-trip or rollback proof.
- **P6:** no verified RU/EN/TH device ASR/TTS/VAD pipeline, voice profiles, barge-in or real mic/Bluetooth lifecycle.
- **P7:** provider consent/retry hardening implemented but exact-head Security/Integrity/Chromium acceptance pending; provider set/catalog and complete error matrix open.
- **P8:** no production deployment. VPS/Tunnel/Ollama/hardware, secrets/permissions, Pages settings/workflow changes, DNS and billing are owner-only gates.

## Next
1. Resolve Quality Sentinels Chromium run #48252520984 on exact code/test SHA `1f5241444ff53d7ce0a2623dbd6acd239ead1f41`; diagnose its first deterministic failure and continue with the next independent P0–P8 implementation slice.