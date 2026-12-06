# aLandi — NOW / live checkpoint

## Repository and authority
- **Main at checkpoint:** `e9c2521fdb8ea4ab980246637fc98d5530d03f91`.
- **Binding contract:** root `AGENTS.md` v6.0. `docs/ALANDI_MASTER_PLAN_RU.md` remains the sole P0–P8 acceptance registry; `INTEL.md` records upstream provenance and reuse verdicts.
- **Queue:** 0 open PRs. Open issues #111 (release), #197 (Offline Core/portability), #198 (Direct Chat).
- **Latest exact-main check:** Pages #47645014596 PASS on SHA `01a33231fb4f918407f0bedeed638d550b29e560`; current Pages run #47645158569 and Lite Gateway Tests #47645159614 are running/queued on exact main SHA above. Server Release Pack #47645015698 PASS on SHA `01a33231fb4f918407f0bedeed638d550b29e560`. Support-assets run #47644730050 remains in progress on code SHA `388996425400b0238138048830e82432e312d808`; it includes the `-fPIC` libopus fix. Recheck full run and artifact uploads before updating P5 to VERIFIED.
- **Owner gates:** no VPS/SSH/SCP, DNS, Tunnel, Cloudflare Access, firewall, secrets, permissions, billing, main-model download or server deployment performed. Pages auto-publishes; no manual deployment or Pages workflow/settings changes.

## P0 — landing and browser acceptance
- Public UI remains the bilingual static Jekyll/Pages root client; Pages is not a backend.
- Pages build/deployment passed on exact main SHA above.
- Quality Sentinels #47528886128 remains **in progress/old SHA** `41351cbb73689ac6539bd67810506a5ea2686d04`; its result cannot verify current main. Trigger/obtain a current-head browser run before claiming browser acceptance. Responsive RU/EN, keyboard/accessibility and mobile acceptance are therefore not complete.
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
- **Current runtime package state:** run #47531019732 is still in progress on older SHA `390c5c268b63cd0063ae5dd1364dc394d8293595` and uses the earlier OCR fixture. Corrected integrated support-pack run #47531296634 failed on SHA `06c7af7b786d29084f1f0c2d134643459cd1cd4a`; latest run #47643355421 failed on SHA `15d8ac8b04094a9dfc072dd00a05e1524dccba1a` because static libopus was not compiled with PIC. Fix is committed as `388996425400b0238138048830e82432e312d808`; run #47644730050 queued. Do not mark FFmpeg or Tesseract VERIFIED until corrected package, source/license closure and artifact upload pass.
- **Still open:** target-host RAM/latency/device measurements, full license/notice closure, compact single mini archive, reversible install/remove/rollback, local data continuity, network-denied first run and final model-quality acceptance. Support-assets remain staging inputs, not Offline Core.

## P8 — release and owner gates
- Target VPS OS/architecture/RAM/disk/Ollama/auth/Caddy/ingress remain uninspected. Live host, real-device voice, owner credentials and branch ruleset configuration require owner/environment evidence.

## Canonical next actions
1. Resolve support-assets run #47644730050; if green, record artifact IDs/digests and update P5 evidence; if red, fix the first causal error.
2. Trigger/resolve exact-main Quality Sentinels and published-site RU/EN/browser/accessibility acceptance; prior run is stale.
3. Continue P2 context contract, sibling-tab reconciliation, version history and source lifecycle.
4. Build the compact mini archive and reversible installer only from verified component closure; test network-denied first run and preserve NOT_SHIPPABLE until target-host acceptance. Owner setup guide refreshed at `docs/ALANDI_IMPLEMENTATION_GUIDE_RU.md`; INTEL revalidated GitHub Pages, Cloudflare Pages and Vercel free-tier policies on 2026-12-06. Destructive archive cleanup remains gated and existing orienters are explicitly archived.
