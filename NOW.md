# aLandi — NOW / live checkpoint

## Repository and authority
- **Main at checkpoint:** `32a280c21888d727e5540829c731a7198a926197`.
- **Binding contract:** root `AGENTS.md` v6.0. `docs/ALANDI_MASTER_PLAN_RU.md` remains the sole P0–P8 acceptance registry; `INTEL.md` records upstream provenance and reuse verdicts.
- **Queue:** 0 open PRs. Open issues #111 (release), #197 (Offline Core/portability), #198 (Direct Chat).
- **Latest exact-main check:** Pages build/deployment #47531726668 PASS on exact SHA above. Server Release Pack #47531494171 PASS on parent SHA `c9207f9785a0543fc0e7124e46eac4c7920f742a`; only the documentation-only INTEL update is newer. Lite Gateway Tests #47531479119 PASS on SHA `3e22a26e33701099ef3ab61b2294a23640e78bb2`; License/Artifact Provenance Gate #47531019722 PASS on SHA `390c5c268b63cd0063ae5dd1364dc394d8293595`.
- **Owner gates:** no VPS/SSH/SCP, DNS, Tunnel, Cloudflare Access, firewall, secrets, permissions, billing, main-model download or server deployment performed. Pages auto-publishes; no manual deployment or Pages workflow/settings changes.

## P0 — landing and browser acceptance
- Public UI remains the bilingual static Jekyll/Pages root client; Pages is not a backend.
- Pages build/deployment passed on exact main SHA above.
- Quality Sentinels #47528886128 remains **in progress** on code/test SHA `41351cbb73689ac6539bd67810506a5ea2686d04`; the Chromium job is still exercising the built app, and the published-site ladder has not started. Responsive RU/EN, keyboard/accessibility and mobile acceptance are therefore not complete.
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
- **Current runtime package state:** run #47531019732 is still in progress on older SHA `390c5c268b63cd0063ae5dd1364dc394d8293595` and uses the earlier OCR fixture. Corrected integrated support-pack run #47531296634 is pending on SHA `06c7af7b786d29084f1f0c2d134643459cd1cd4a`; the later main commits are documentation-only. Do not mark FFmpeg or Tesseract VERIFIED until the corrected package, source/license closure and artifact upload pass.
- **Still open:** target-host RAM/latency/device measurements, full license/notice closure, compact single mini archive, reversible install/remove/rollback, local data continuity, network-denied first run and final model-quality acceptance. Support-assets remain staging inputs, not Offline Core.

## P8 — release and owner gates
- Target VPS OS/architecture/RAM/disk/Ollama/auth/Caddy/ingress remain uninspected. Live host, real-device voice, owner credentials and branch ruleset configuration require owner/environment evidence.

## Canonical next actions
1. Resolve Quality Sentinels; fix the first causal browser regression and complete the exact-head published-site ladder.
2. Resolve the corrected Tesseract/FFmpeg integrated support-pack run; capture exact binary/source/license hashes and upload evidence.
3. Continue P2 sibling-tab history reconciliation, versioning and context-source lifecycle while CI runs.
4. Build the compact mini archive and reversible installer only from the verified component closure; test a network-denied first run and preserve the NOT_SHIPPABLE gate until target-host acceptance.
