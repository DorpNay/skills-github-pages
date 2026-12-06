# aLandi — NOW / live checkpoint

## Repository and authority
- **Main at checkpoint:** `4a68b6d42f84f9fa2262e1a85f9115ee23c8cc89`.
- **Binding contract:** root `AGENTS.md` v6.0. `docs/ALANDI_MASTER_PLAN_RU.md` remains the sole P0–P8 acceptance registry; `INTEL.md` records upstream provenance and reuse verdicts.
- **Queue:** 0 open PRs. Open issues #111 (release), #197 (Offline Core/portability), #198 (Direct Chat).
- **Latest exact-main check:** Pages #47660550332 PASS and License/Artifact Provenance #47660551175 PASS on parent SHA `e8429b454ff1cc8184855ed5eae4ca8ab907095a`; Graphify #47660551613 PASS on that SHA. Support-assets #47660551249 is queued behind #47660302114; the older run has passed the safe-symlink regression and bootstrap upload, with helper/runtime and ASR/TTS jobs still running. The new normalizer/sealer hardening is on main; wait for the exact-head run and all three artifact uploads.
- **Owner gates:** no VPS/SSH/SCP, DNS, Tunnel, Cloudflare Access, firewall, secrets, permissions, billing, main-model download or server deployment performed. Pages auto-publishes; no manual deployment or Pages workflow/settings changes.

## P0 — landing and browser acceptance
- Public UI remains the bilingual static Jekyll/Pages root client; Pages is not a backend.
- Narrow-header overflow was measured at 1.86px at 320px and corrected by removing the 1px preferences gap only at the narrow breakpoint. E2E matrix now checks the group right edge and 44px controls. The live pre-fix probe is diagnostic only; exact-head Chromium remains pending. Quality Sentinels #47659774422 on parent SHA `b0f9edf811be0222b27d42ab7635f7084830e5eb` remains pending with no jobs exposed; it cannot verify current main.
- **P0 is NOT VERIFIED** until exact browser and published-site acceptance evidence is complete.

## P2 — Direct Chat
- Ordinary no-tool Direct Chat streams text. Durable first-party turns use stable chat/turn IDs, idempotent submission, encrypted payload vault, sequenced events, SSE replay/cursor, cancellation, restart fencing and recovery without reposting prompts.
- Context manifest stores metadata/digests, not message bodies; UI reports omitted history and current-turn budget overflow. Exact provider tokenizers, multimodal accounting, Source Vault/Notebook BlockRefs, stale-source invalidation and server context contract remain open.
- **Cross-tab fallback IMPLEMENTED:** Web Locks preferred; IndexedDB lease fallback coordinates ordinary sends and replay recovery; missing IndexedDB/secure randomness fails closed. Duplicate-send, lease-cleanup and fail-closed regressions are committed; Chromium verification remains pending.
- **Edit/branch/regenerate IMPLEMENTED:** editing a plain-text user turn creates a separate chat branch, keeps the original conversation/later messages unchanged, preserves the applicable route/processing profile, disables project-memory inheritance, records parent provenance and regenerates from the revised prompt. E2E regression is committed on SHA `41351cbb73689ac6539bd67810506a5ea2686d04`; browser execution is pending.
- Still open: version-history browsing/rollback, attachment-aware editing and branch navigation, divergent sibling-tab history resolution, full context-source lifecycle, complete mobile/accessibility matrix and owner Gateway/model acceptance.

## P5 — Offline Core and portability
- Offline Core mini remains **CANDIDATE_NOT_SHIPPABLE**: 15 components, 5,176,135,619 B known pinned payload; this is not one compact archive, not an installer and not a network-denied first run.
- **Whisper CPU runtime BUILT and CI-VERIFIED:** support-assets run #47528509001 PASS on source SHA `6b65c4c531fed416ccc8c48ef57c1a381b277687`. Pinned whisper.cpp 1.9.5 CLI binary: 3,192,640 B, SHA-256 `e8cf934279dbb45bde3b495aa74a23f4baa36e4d6a1b22737010502efc05106d`; pinned large-v3-turbo Q5_0 CPU transcription smoke passed. Runtime/speech artifact #15935983243: 8,650,025,395 B, SHA-256 `860791f6a866eadd5c01170d429df25c72f548d3db0ef75d6ab933b892014338`. CI-staged, not installed.
- **Tesseract/Leptonica:** v5.5.5 + 1.87.0 compiled in run #47530031757, but its hand-drawn low-resolution PGM fixture was misrecognized; no artifact was uploaded. The fixture is replaced with a high-resolution Pillow/DejaVuSans PNG; the exact fixture passed local Tesseract 5.5.0/Leptonica 1.84.1, which validates the fixture only. Upstream GCC serialisation warnings are retained, not suppressed.
- **FFmpeg audio conversion:** pinned FFmpeg 9.1 + static libopus 1.6.1 LGPL-only builder is integrated. It disables network/devices/GPL/nonfree and tests WebM/Opus → 16 kHz mono WAV → Whisper on the pinned JFK speech fixture.
- **Current runtime package state:** FFmpeg LGPL guard and static-libopus PIC fix are implemented. Integrated support run #47646710500 built Whisper/FFmpeg/Tesseract but failed at final sealing because package-local symlinks were rejected. `scripts/normalize_artifact_symlinks.py` now safely hard-links only regular-file targets inside the package root; escaping, broken/cyclic and directory symlinks remain rejected. Regression test passed in #47660302114 on ancestor SHA `a87161a8cebcd95188d6089b5280ee8e93d1010f`; bootstrap artifact uploaded. Helper/runtime and ASR/TTS jobs were still running. Exact-head run #47660551249 queued; do not mark FFmpeg/Tesseract VERIFIED until it and all uploads pass.
- **Still open:** target-host RAM/latency/device measurements, full license/notice closure, compact single mini archive, reversible install/remove/rollback, local data continuity, network-denied first run and final model-quality acceptance. Support-assets remain staging inputs, not Offline Core.

## P8 — release and owner gates
- Target VPS OS/architecture/RAM/disk/Ollama/auth/Caddy/ingress remain uninspected. Live host, real-device voice, owner credentials and branch ruleset configuration require owner/environment evidence.

## Canonical next actions
1. Resolve support-assets #47660551249 (exact main) and inspect all jobs/artifact uploads; do not promote staging packs to Offline Core.
2. Obtain exact-head Quality/Chromium for the 320px header, 44px controls, RU/EN and full accessibility matrix; prior parent run is not current evidence.
3. Reconcile preserved owner requirements in the master-plan traceability map and open issues #198/#197/#111 against implementation; prioritize context privacy, attachment-aware recovery, version history and P0 interaction gaps.
4. Keep Offline Core mini NOT_SHIPPABLE until one compact archive, complete dependency/license closure, install/remove/rollback, network-denied first run and target-host acceptance. Owner guide refreshed; INTEL/P8.0 hosting policy revalidated 2026-12-06. Destructive archive cleanup remains gated.
