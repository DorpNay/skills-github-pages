# aLandi — NOW / live checkpoint

## Repository and authority
- **Main at checkpoint start:** `e7c276a6c0dc9489b913b59bd0da7ec99944faef`; this checkpoint records the P2 non-destructive edit/branch/regenerate slice and P5 Whisper CPU runtime build.
- **Binding contract:** root `AGENTS.md` v6.0. `docs/ALANDI_MASTER_PLAN_RU.md` is the sole P0–P8 acceptance registry; `INTEL.md` records upstream sources and reuse verdicts.
- **Queue:** 0 open PRs. Open issues #111 (release), #197 (Offline Core/portability), #198 (Direct Chat).
- **Owner gates:** no VPS/SSH/SCP, DNS, Tunnel, Cloudflare Access, firewall, secrets, permissions, billing, main-model download or server deployment performed. Pages auto-publishes; no manual deploy or Pages workflow/settings changes.

## P0 — landing and browser acceptance
- Public UI remains the bilingual static Jekyll/Pages root client; Pages is not a backend.
- Pages build/deployment #47528962449 is in progress on exact SHA `e7c276a6c0dc9489b913b59bd0da7ec99944faef`.
- Quality Sentinels #47528886128 is pending on code/test SHA `41351cbb73689ac6539bd67810506a5ea2686d04`, which contains the current P2 UI and E2E changes; it has not started executing jobs yet.
- **P0 is NOT VERIFIED** until exact-main Chromium and published-site acceptance completes, including responsive RU/EN, keyboard/accessibility and mobile evidence.

## P2 — Direct Chat
- Ordinary no-tool Direct Chat streams. Durable first-party text turns use stable chat/turn IDs, idempotency, encrypted payload vault, sequenced events, SSE replay/cursor, cancellation, restart fencing and recovery without reposting prompts.
- Context manifest stores metadata/digests, not message bodies; UI reports omitted history and current-turn budget overflow. Exact provider tokenizers, multimodal accounting, Source Vault/Notebook BlockRefs, stale-source invalidation and server context contract remain open.
- **Cross-tab fallback IMPLEMENTED:** Web Locks preferred; IndexedDB lease fallback coordinates sends and replay recovery; unavailable IndexedDB/secure randomness fails closed. Cleanup, duplicate-send and fail-closed regressions are committed; Chromium verification remains pending.
- **Edit/branch/regenerate IMPLEMENTED:** plain-text user-message edit creates a separate chat branch from the selected turn, keeps the original conversation and later messages unchanged, carries the applicable route/processing profile, disables project-memory inheritance, records parent provenance and regenerates from the revised prompt. E2E regression is committed in `41351cbb73689ac6539bd67810506a5ea2686d04`; browser execution is pending.
- Still open: version-history browsing/rollback, attachment-aware editing and branch navigation, divergent sibling-tab history resolution, full context-source lifecycle, complete mobile/accessibility matrix and owner Gateway/model acceptance.

## P5 — Offline Core and portability
- Offline Core mini remains `CANDIDATE_NOT_SHIPPABLE`: the manifest still describes 14 components / 5,172,942,979 B known payload, not one compact archive or a network-denied first run.
- **Whisper CPU runtime build/smoke IMPLEMENTED and CI step passed** in support-assets run #47528509001 on SHA `6b65c4c531fed416ccc8c48ef57c1a381b277687`: pinned whisper.cpp 1.9.5, Ubuntu 24.04 x86_64 generic CPU build, static ggml and real JFK sample transcription with pinned large-v3-turbo Q5_0. Runtime/speech artifact upload was still in progress at last check. WAV-only CLI; FFmpeg/ffprobe input conversion remains open.
- On the same SHA: external model acquisition #47528508937, Server Release Pack #47528508985, license/provenance #47528508988 and Gateway contract tests #47528508967 passed. Latest Server Release Pack #47528963333 is in progress on checkpoint SHA `e7c276a6c0dc9489b913b59bd0da7ec99944faef`.
- Still open: Tesseract 5.5.5 engine + Leptonica/shared libraries, final license closure, compact single mini archive, reversible install/remove/rollback, no-network first run, full local/server data round-trip and target-host resource/device proof. Support-assets remain staging inputs, not Offline Core.

## P8 — release and owner gates
- Target VPS OS/architecture/RAM/disk/Ollama/auth/Caddy/ingress remain uninspected. Live host, real-device voice, owner credentials and branch ruleset configuration require owner/environment evidence.

## Canonical next actions
1. Resolve Quality Sentinels; fix the first causal browser regression and complete the exact-head published-site ladder.
2. Continue P2 context-source lifecycle, versioning and sibling-tab history reconciliation while browser CI runs.
3. Continue P5 Tesseract runtime closure and compact mini-edition design only against the actual pinned component closure; do not relabel support-assets as Offline Core.
