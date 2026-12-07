# aLandi — NOW / live checkpoint

## Repository and authority
- **Functional code/test SHA:** `b3171b5ee1eaab1b353c43a4aee8d70682bf5abe`; current main documentation/checkpoint parent SHA: `b3171b5ee1eaab1b353c43a4aee8d70682bf5abe`.
- **Authority:** root `AGENTS.md` v6.0; `docs/ALANDI_MASTER_PLAN_RU.md` remains the sole P0–P8 acceptance registry; `INTEL.md` records external provenance and reuse verdicts.
- **Queue:** 0 open PRs. Open issues #111 (release), #197 (Offline Core/portability), #198 (Direct Chat).
- **Owner gates unchanged:** no VPS/SSH/SCP, DNS/Tunnel/Access, firewall, secrets, permissions, billing, primary-model download, host changes, manual deployment or Pages workflow/settings changes.

## Exact evidence
- **P5.12 local Git bundle restore VERIFIED:** Server Release Pack #47795991651 — SUCCESS on code/test SHA `2a1b1f50e8ee44354f30ed8a4da182474541af49`; Ubuntu 24.04 / Python 3.12; `python tests/test_repo_portability_bundle.py` — 3 tests passed, including clean clone of main + secondary branch + tag + file-content checks. Cross-host/server relocation remains open.
- **P0.26 accessibility localization:** jump-to-latest updates accessible name/title in RU/EN; RU → EN → RU Playwright regression is integrated on code/test SHA `8db590cd258fef548d25cc37a2ab2e778bd915e5`. Quality Sentinels #47795308415 remains PENDING behind the older main run #47790704727, whose Chromium job is still IN_PROGRESS. No browser acceptance is claimed.
- **P2 chat continuity:** import preserves bounded draft, validated execution/agent/Skill/research profile, team settings and private-memory barrier; malformed/oversized fields report partial recovery. Composer flushes immediately when the page becomes hidden, before its debounce. RU/EN Playwright regressions cover import/reload and background flush.
- **P2.16 branch lineage navigation IMPLEMENTED:** `36d2b58a7fc62b0d7e73f47045cc585b194642e5` adds a localized source-chat return control for edited branches, validates parent chat/message provenance, and scrolls back to the edited turn. RU/EN Playwright assertions extend the existing non-destructive branch test. Quality Sentinels #47797869745 is still IN_PROGRESS on this code/test SHA; its built-app Chromium job remains active. Predecessor #47790704727 was CANCELLED. Do not mark VERIFIED until the browser job passes.
- **P5 portability output-path hardening VERIFIED:** Server Release Pack #47798608056 — SUCCESS on exact code/test SHA `efddce54644e0002165904293d5326e681ecb589`; Ubuntu 24.04 / CPython 3.12.16; `python tests/test_repo_portability_bundle.py` — 4 tests passed, including dangling symlinks at bundle, checksum and manifest paths. Pack checksums passed.
- **P5 transfer-set destination guard VERIFIED:** Server Release Pack #47799466341 — SUCCESS on exact code/test SHA `00a6255b0727e30c130eca839f20f50affbd6f61`; Ubuntu 24.04 / CPython 3.12.16; `python tests/test_server_transfer_set.py` — 9 tests passed, including dangling destination symlink rejection before GitHub discovery/staging. The pack also reran 4 repository portability tests and all archive checksums.
- **P5 transfer archive metadata hardening VERIFIED:** Server Release Pack #47800082737 — SUCCESS on exact code/test SHA `8d34fa097a5d40a0b0300e791093e6e54bccbc1e`; Ubuntu 24.04 / CPython 3.12.16; `python tests/test_server_transfer_set.py` — 10 tests passed, including rejection of a symlink `SOURCE.json`; 4 repository portability tests and archive checksums also passed.
- **P5 bare-target bundle import VERIFIED:** Server Release Pack #47800738625 — SUCCESS on exact code/test SHA `16b84e365b5c1ce4dc121ad31116d60407ed9b3a`; Ubuntu 24.04 / CPython 3.12.16; 4 repository portability tests passed, including fetch of all branches/tags into a separate bare repo and clone verification. Transfer-set tests — 10 passed; checksums passed. This remains a local bare-host simulation, not network cross-host proof.
- **P5 transfer archive metadata hardening VERIFIED:** Server Release Pack #47801865832 — SUCCESS on exact code/test SHA `b3171b5ee1eaab1b353c43a4aee8d70682bf5abe`; Ubuntu 24.04 / CPython 3.12.16; `python tests/test_server_transfer_set.py` — 12 tests passed, including duplicate `SOURCE.json` rejection and 64 KiB metadata cap; repository portability tests — 4 passed; archive checksums passed. Graphify #47801865758 — SUCCESS on the same SHA.
- **Exact code/test SHA `2a1b1f50e8ee44354f30ed8a4da182474541af49`:** Server Release Pack #47795991651 — PASS; Pages build #47795991871 — PASS, deploy stage CANCELLED (not deployment evidence). Server Release Pack #47796093311 — PASS on docs-only child `a2d33ab...` with the same code/test. Previous functional SHA `8db590c...`: Graphify #47795308450 — PASS; Server Release Pack #47795308365 — PASS; Pages build/deploy #47795307812 — PASS. No exact-head P0 Chromium verification is claimed.
- **P5.12 code/test SHA `2a1b1f50...`:** Server Release Pack #47795991651 PASS; Pages build #47795991871 PASS, deploy stage CANCELLED (no deployment claim). P2.16 code/test SHA `36d2b58...`: Graphify #47797869899 PASS; Server Release Pack #47797869810 PASS; Quality Sentinels #47797869745 IN_PROGRESS with built-app Chromium active. P5 metadata-hardening code/test SHA `b3171b5...`: Server Release Pack #47801865832 PASS; Graphify #47801865758 PASS.
- **P2 context-manifest code `c9e1190...`:** Quality Sentinels #47668670666 ended with its Chromium job CANCELLED; no browser acceptance is claimed. Integrity, Security, Context, root boot and Jekyll build had passed.
- **P2 browser change:** current-turn context manifest is cleared before digest generation; context source digest requires Web Crypto SHA-256; a digest failure cannot reuse a previous turn manifest or send a durable/legacy request. E2E regression first creates a valid prior manifest, then injects a digest failure on the next turn.
- **P5 code `9f333e438d4a4b16b2d209ff21c97ae380162cef`:** Lite Gateway Tests #47669836668 — PASS on Python 3.12/3.13/3.14; each matrix leg reports 465 Gateway tests and 93 repository tests + 8 subtests. OpenAPI TypeScript generation and six-layer offline evaluation passed.
- **P5 provenance gate:** License and Artifact Provenance Gate #47669836673 — PASS on the P5 code SHA. The packer rejects mismatched source run ID/SHA, branch/workflow, embedded manifest/lock snapshots and non-Ollama payload files/required paths.
- **Support-assets run #47669836692** on `9f333e4...`: all three package artifacts uploaded and all jobs report success; the overall Actions run has not yet finalized its conclusion. Runtime/speech artifact: 8,726,702,763 bytes, SHA-256 `df9296e34761b1cea19e76e7b09257d23e9cf2449d8f1fd5f52a8014bc27fe62`; helper/server artifact: 5,157,355,796 bytes, SHA-256 `15b7e585986bf07726d0e17b1d83372506aed4126c8679b46c240a6699a438ef`; bootstrap: 193,350 bytes, SHA-256 `9e8a9eaad997f6baa70690ec61bd72590d3719bd3caf65d07143b26e2346b59f`. These are staging assets from an older code SHA, not Offline Core mini.
- **Support-assets run #47670467891** on code parent `43b2a31...` — COMPLETED / SUCCESS. Bootstrap artifact: 221,383 bytes, SHA-256 `f4350360183d5dbc1cda23d59bef25d8f18ac5401240ae203c6dbb6e54612194`; runtime/speech: 8,726,702,688 bytes, artifact digest `93df32d61fbb1d104f690e0f42aaf999af261818212348836f4e8e90bd9deb06`; helpers/server: 5,157,355,796 bytes, artifact digest `7c35c50f33a94eb1e98693a4d5597ad63838324c2795346a9f36c7ad020ec0cb`. These are support-assets only, not Offline Core mini.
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
- Exact response cache rejects legacy/malformed/expired records, requires SHA-256-only keys and binds source identity/type/scope/inclusion reason/content/truncation/offsets. SHA-256 failure bypasses cache; ordinary direct text turns are streamed, so response-cache reads/writes are explicitly disabled for them. E2E seeds stale FNV and valid SHA-256 entries and asserts neither is served. P2.9 remains PARTIAL: browser-shell and inference KV contracts plus full source-mutation acceptance remain open.
- Still open: attachment-aware durable turns, exact provider tokenizers/multimodal budgets, project/memory/source ownership lifecycle, stale-source invalidation, sibling-tab divergent-history resolution, edit/branch/regenerate and per-chat draft lifecycle, full RU/EN/accessibility matrix, and owner Gateway/model acceptance.

## P5 — Offline Core and portability
- Offline Core mini remains **CANDIDATE_NOT_SHIPPABLE**: no single compact archive with complete dependency/license closure, install/remove/rollback or network-denied first run.
- Support-pack cache provenance fails closed on mismatched source run, SHA, workflow, manifest snapshots or any current artifact file/required path.
- Piper engine GPL source and pinned RU/EN voice model cards are retained; Dmitri's Hi-Fi TTS Reader 92 CC BY 4.0 attribution is recorded. TTS stays disabled pending P6 and owner legal review.
- Support-assets run #47670467891 completed successfully on code parent `43b2a31...`; all three artifacts and digests are recorded above. They are staging only; no support bundle is a shippable Offline Core mini.
- Fresh primary-source recheck recorded in INTEL.md: llama.cpp v1.1.1, whisper.cpp v1.9.6 and sherpa-onnx v2.0.3; all deferred pending target hardware, complete dependency/model-license closure and offline install/rollback evidence. Whisper 1.9.5 CPU CLI and VAD wheelhouse remain staged, not installed. FFmpeg/libopus and Tesseract/Leptonica target-host installation, rollback and network-denied first run remain open.

## Owner prompts and archived requirements
- Accepted requirements live in `docs/ALANDI_MASTER_PLAN_RU.md`; owner decisions D-001…D-024 live in `DECISIONS.md`.
- `docs/LEGACY_UX_REQUEST_AUDIT_RU.md` preserves the historical UX request audit. Archived checklists point to the master plan, not competing active registries.
- The repository does not establish a complete raw transcript archive of every past chat prompt. Treat the master plan and decision records as recoverable accepted requirements, not verbatim transcripts.

## P8 — release and owner gates
- `docs/ALANDI_IMPLEMENTATION_GUIDE_RU.md` has a current registration/download/launch route and labels old VPS commands as historical.
- Hosting policy revalidation is recorded in P8.0/INTEL; GitHub Pages remains preview/dev, Cloudflare Pages is a candidate only. No migration, signup, DNS or paid-resource action.
- Target VPS OS/architecture/RAM/disk/Ollama/auth/Caddy/ingress and native voice devices remain uninspected.

## Next
1. Diagnose/complete Quality Sentinels #47797869745 built-app Chromium for P2.16; then obtain exact-head built-app + published-site Chromium evidence for P0.26. Keep native-device and live owner-server gates separate.
