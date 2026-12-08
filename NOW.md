# aLandi — NOW / live checkpoint

## Repository and authority
- **Current main before this checkpoint commit:** `611be61798d7a84794ad5ebd69f829ae2f77c767`; this checkpoint is documentation-only. Last verified functional SHA: `611be61798d7a84794ad5ebd69f829ae2f77c767`.
- **Canonical records:** root `AGENTS.md` v6.0; `docs/ALANDI_MASTER_PLAN_RU.md` is the only P0–P8 acceptance registry; `INTEL.md` records external provenance.
- **Queue:** 0 open PRs; open issues #111 (release gates), #197 (Offline Core/portability), #198 (Direct Chat).
- **Owner gates unchanged:** no host/VPS/SSH, DNS/Tunnel/Access, firewall, secrets/permissions, billing, primary-model download, manual deployment or Pages workflow/settings changes.

## Exact verified slices
- **P4.7 OOXML ZIP metadata preflight — PARTIAL, exact-head VERIFIED:** SHA `611be61798d7a84794ad5ebd69f829ae2f77c767`; Lite Gateway Tests #48068012328 — SUCCESS, 525 Gateway tests + 129 repository tests and 13 subtests passed on CPython 3.12.16/3.13.18/3.14.10; OpenAPI generation, Server Release Pack #48068012246 and Graphify #48068012281 — SUCCESS. Rejects ZIP symlink/special entries, non-canonical paths, collisions and file-parent conflicts before in-memory XML extraction. Full P4.7 remains open.
- **P5.6 Registry downloader hardening VERIFIED:** SHA `123ad87ec7fdbeca4ad00eefeb417b8a6cf9e549`; Server Release Pack #48065747161 (27 tests), Graphify #48065747026 and Pages #48065744736 — SUCCESS. Mandatory pinned raw manifest SHA-256 and unique pinned media types fail closed before network access; artifacts lock writes are symlink-safe and atomic (commit `4a752e542210adc8536d9b980cd4586ca5411d09`).
- **P5.6 server TAR path preflight VERIFIED:** SHA `f213a584b4da60dbb0ed156a441cd53581f6afc9`; Server Release Pack #48063832180 (25 server-pack tests) and Graphify #48063832098 — SUCCESS. Bounded release-pack validation only; generic model archive isolation remains open.
- **P3.12 offline dataset preparation/verifier VERIFIED:** SHA `9b84d281b8cd4307c5bc1c6a8d314c3c62d8e18c`; Lite Gateway Tests #48061447309 (522 per Python matrix) plus Graphify, Server Release Pack and Pages — SUCCESS. No worker or training run.
- **P5.6 signature gate:** upstream signature/referrer verification remains BLOCKED pending a supported Ollama trust contract. Four auxiliary model packages exist only in Actions artifact storage (run #48064345617; 7,728,830,473 B, expiry 2027-01-07); not downloaded to the owner workspace or installed. Acquisition workflow is manual-only.

## Open acceptance and limitations
- **P2.17/P2.22 browser acceptance:** UI SHA `d2272e3f45da85c90b1ee686c7b43c398938f3f6`. Quality Sentinels #48056563880 attempt 1 was CANCELLED; Chromium logged 359 tests on one worker, with widespread 30 s timeouts and assertion failures. Attempt 2 was queued/pending at the last check and had no job record exposed. No browser pass or P2.17/P2.22 VERIFIED claim.
- **P3.12:** metadata preflight and dataset tooling only; no isolated worker, model training, held-out evaluation or Training Studio.
- **P4:** in-memory OOXML hardening only; broader ingestion, Source Vault lifecycle, conversion graph, retrieval evaluation and browser acceptance remain open.
- **P5:** Offline Core mini remains CANDIDATE_NOT_SHIPPABLE; no compact offline-closed package, target-host install, local/server parity, activation or rollback proof.
- **P8:** hosting, VPS and combined branch-protection verification remain owner-gated; no deployment performed.

## Next
1. Diagnose the queued/rerun Chromium job in Quality Sentinels #48056563880 for exact UI SHA `d2272e3f45da85c90b1ee686c7b43c398938f3f6`; investigate the first deterministic failure rather than increasing timeouts or weakening assertions.
