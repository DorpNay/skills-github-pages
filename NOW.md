# aLandi — NOW / live checkpoint

## Repository and authority
- **Main before this checkpoint refresh:** `5fe0f6225e6d88c6a8f5f9ea5288496c07dffc67`; this commit updates only the operational checkpoint.
- **Authority:** root `AGENTS.md` v6.0; `docs/ALANDI_MASTER_PLAN_RU.md` remains the sole P0–P8 acceptance registry; `INTEL.md` records external provenance and reuse verdicts.
- **Queue:** 0 open PRs. Open issues #111 (release), #197 (Offline Core/portability), #198 (Direct Chat).
- **Owner gates unchanged:** no VPS/SSH/SCP, DNS/Tunnel/Access, firewall, secrets, permissions, billing, primary-model download, host changes, manual deployment or Pages workflow/settings changes.

## Exact evidence
- **Code/evidence parent `43b2a31e1bfef099d1be86657b9e5015f9e186f9`:** License and Artifact Provenance Gate #47670467884 — PASS; Server Release Pack #47670468046 — PASS. The current main after that is docs-only checkpoint SHA `5fe0f6225e6d88c6a8f5f9ea5288496c07dffc67`.
- **P2 code `c9e119030e2c90b7bfc61965699f5edfb976a65b`:** Quality Sentinels #47668670666 is IN_PROGRESS. Integrity, Security, Context, required root boot and Jekyll build passed; built-app Chromium is running. Published-site stage has not started. Older run #47666948267 was cancelled in Chromium and is not a pass.
- **P2 browser change:** current-turn context manifest is cleared before digest generation; context source digest requires Web Crypto SHA-256; a digest failure cannot reuse a previous turn manifest or send a durable/legacy request. E2E regression first creates a valid prior manifest, then injects a digest failure on the next turn.
- **P5 code `9f333e438d4a4b16b2d209ff21c97ae380162cef`:** Lite Gateway Tests #47669836668 — PASS on Python 3.12/3.13/3.14; each matrix leg reports 465 Gateway tests and 93 repository tests + 8 subtests. OpenAPI TypeScript generation and six-layer offline evaluation passed.
- **P5 provenance gate:** License and Artifact Provenance Gate #47669836673 — PASS on the P5 code SHA. The packer rejects mismatched source run ID/SHA, branch/workflow, embedded manifest/lock snapshots and non-Ollama payload files/required paths.
- **Support-assets run #47669836692** on `9f333e4...`: all three package artifacts uploaded and all jobs report success; the overall Actions run has not yet finalized its conclusion. Runtime/speech artifact: 8,726,702,763 bytes, SHA-256 `df9296e34761b1cea19e76e7b09257d23e9cf2449d8f1fd5f52a8014bc27fe62`; helper/server artifact: 5,157,355,796 bytes, SHA-256 `15b7e585986bf07726d0e17b1d83372506aed4126c8679b46c240a6699a438ef`; bootstrap: 193,350 bytes, SHA-256 `9e8a9eaad997f6baa70690ec61bd72590d3719bd3caf65d07143b26e2346b59f`. These are staging assets from an older code SHA, not Offline Core mini.
- **Current-main support-assets run #47670467891** on code parent `43b2a31...`: source resolution and bootstrap job passed; bootstrap artifact #15997036634 uploaded at 221,383 bytes, SHA-256 `f4350360183d5dbc1cda23d59bef25d8f18ac5401240ae203c6dbb6e54612194`. It includes the provenance verifier, downloader and all required manifest/lock inputs. Runtime/speech and helper/server package jobs remain IN_PROGRESS.
- **Graphify:** #47669836857 — PASS on P5 code SHA `9f333e4...`; code-only graph, no model calls.

## P0 — responsive header and UI acceptance
- The 320 px overflow was measured at 1.86 px and fixed by reducing only the narrow-header preference gap; four direct header controls retain 44×44 px.
- Playwright checks responsive viewport bounds, header group boundary and 44×44 px controls; exact-code Quality Chromium run is still active. Native iPhone/iPad Safari, keyboard/VisualViewport, safe-area and screen-reader checks remain open.
- Live geometry on the preceding Pages revision was verified at 320/360/390 px. This focused measurement is not full P0 acceptance.
- P0.21 30-point matrix and P0.25–P0.32 remain partially implemented; exact browser, accessibility and device evidence is required before marking them VERIFIED.

## P2 — Direct Chat
- Durable first-party text-only turns retain idempotency, encrypted payload storage, event sequencing, SSE replay/cursor, cancellation and recovery.
- Route consent binds provider, model, serialized body, data-scope ID and complete effective endpoint including query; browser revalidates after confirmation.
- Provider URL builders append paths before query strings, preserve query parameters and remove fragments.
- Context manifests reject malformed SHA-256, more than 64 sources and duplicate IDs; stale prior-turn manifests are cleared before every new request.
- Still open: attachment-aware durable turns, exact provider tokenizers/multimodal budgets, project/memory/source ownership lifecycle, stale-source invalidation, sibling-tab divergent-history resolution, edit/branch/regenerate and per-chat draft lifecycle, full RU/EN/accessibility matrix, and owner Gateway/model acceptance.

## P5 — Offline Core and portability
- Offline Core mini remains **CANDIDATE_NOT_SHIPPABLE**: no single compact archive with complete dependency/license closure, install/remove/rollback or network-denied first run.
- Support-pack cache provenance fails closed on mismatched source run, SHA, workflow, manifest snapshots or any current artifact file/required path.
- Piper engine GPL source and pinned RU/EN voice model cards are retained; Dmitri's Hi-Fi TTS Reader 92 CC BY 4.0 attribution is recorded. TTS stays disabled pending P6 and owner legal review.
- Support-assets are separate staging artifacts. Current-main runtime/speech and helper/server builds remain in progress; no support bundle is a shippable Offline Core mini.
- Whisper 1.9.5 CPU CLI and VAD wheelhouse remain staged, not installed. FFmpeg/libopus and Tesseract/Leptonica target-host installation, rollback and network-denied first run remain open.

## Owner prompts and archived requirements
- Accepted requirements live in `docs/ALANDI_MASTER_PLAN_RU.md`; owner decisions D-001…D-024 live in `DECISIONS.md`.
- `docs/LEGACY_UX_REQUEST_AUDIT_RU.md` preserves the historical UX request audit. Archived checklists point to the master plan, not competing active registries.
- The repository does not establish a complete raw transcript archive of every past chat prompt. Treat the master plan and decision records as recoverable accepted requirements, not verbatim transcripts.

## P8 — release and owner gates
- `docs/ALANDI_IMPLEMENTATION_GUIDE_RU.md` has a current registration/download/launch route and labels old VPS commands as historical.
- Hosting policy revalidation is recorded in P8.0/INTEL; GitHub Pages remains preview/dev, Cloudflare Pages is a candidate only. No migration, signup, DNS or paid-resource action.
- Target VPS OS/architecture/RAM/disk/Ollama/auth/Caddy/ingress and native voice devices remain uninspected.

## Next
1. Finish Quality Sentinels #47668670666 and inspect the exact Chromium result for the P2 stale-manifest regression.
2. Finish current-main support-assets run #47670467891; verify the runtime/speech and helper/server artifact checksums and provenance report before recording them as staged.
3. Continue P2 source lifecycle and P5 compact mini archive/install/rollback/network-denied acceptance without weakening privacy or owner gates.
