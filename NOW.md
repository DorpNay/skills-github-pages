# aLandi — NOW / live checkpoint

## Repository and authority
- **Main before this checkpoint refresh:** `2c01a11ff70f2d43bf8683de66bc41cdca94dc9a`; this commit updates only the operational checkpoint. Exact-head code checks are still pending as listed below.
- **Authority:** root `AGENTS.md` v6.0; `docs/ALANDI_MASTER_PLAN_RU.md` remains the sole P0–P8 acceptance registry; `INTEL.md` records external provenance and reuse verdicts.
- **Queue:** 0 open PRs. Open issues #111 (release), #197 (Offline Core/portability), #198 (Direct Chat).
- **Owner gates unchanged:** no VPS/SSH/SCP, DNS/Tunnel/Access, firewall, secrets, permissions, billing, primary-model download, host changes, manual deployment or Pages workflow/settings changes.

## Exact evidence
- **Main before this checkpoint refresh:** `6654f29e79f1638457208731eaea805609e4fd9b`; this commit updates only run outcomes below.
- **Server Release Pack #47667719206 — PASS** on code SHA `2c01a11ff70f2d43bf8683de66bc41cdca94dc9a`: production Jekyll build, revision check, Gateway OpenAPI export, install/rollback simulation, transfer-set/checksum and Git-bundle portability checks.
- **Graphify #47667719176 — PASS** on the same code SHA; code-only graph, no model calls.
- **Quality Sentinels #47667719208 — PENDING** on the same code SHA. Older Quality browser run #47666948267 remains IN_PROGRESS in its built-app Chromium job; no full browser or published-site acceptance is claimed.
- **Server Release Pack #47667569508 — PASS** on parent `608280676c101563b2165fde6a0c96dedfb7f4aa`: production Jekyll build, revision check, Gateway OpenAPI export, install/rollback simulation, transfer-set/checksum and Git-bundle portability checks.
- **Graphify #47667569526 — PASS** on the same parent SHA; code-only graph, no model calls.
- **Quality Sentinels #47666948267** on older `86ec608...`: integrity, security, root boot, context and Jekyll jobs passed; built-app Chromium remains IN_PROGRESS. Published-site/browser acceptance is not verified.
- **Lite Gateway Tests #47666948346 — FAIL** on `86ec608...`: 88 passed, one stale assertion expected the old broken-symlink message. The canonical implementation correctly raised `Dangling or cyclic artifact symlink: broken.bin`. Test expectation was corrected in `cb6a8b1...` and now also asserts the unsafe symlink remains untouched.
- **Support-assets #47667232102** on `cb6a8b1...`: targeted “Test safe package symlink materialization” passed. Helper/runtime artifact #15994782849 uploaded at 5,157,355,824 bytes (SHA-256 `cfc9a6adb65d839d409de6ac571ad32cb3d1868ddbb72eaface63151655cdd02`); speech/runtime packaging remains IN_PROGRESS. This is a support pack, not Offline Core mini; do not treat it as a shippable mini archive or download it as a substitute.

## P0 — responsive header
- The 320 px overflow was measured at 1.86 px and fixed by reducing only the narrow-header preference gap; four direct header controls retain 44×44 px.
- Playwright checks the responsive viewport matrix, header group boundary and four 44×44 px controls; accessible-name assertions are included. Exact-head Quality/browser acceptance remains pending. Native iPhone/iPad Safari, keyboard, safe-area and screen-reader checks remain open.
- Live geometry on the preceding Pages revision was verified at 320/360/390 px: document/body widths matched each viewport; header preference group right edges were 318.86/356/382 px; visible controls were 44×44 px. This is a focused check, not full P0 acceptance.

## P2 — Direct Chat
- Durable first-party text-only turns retain idempotency, encrypted payload storage, event sequencing, SSE replay/cursor, cancellation and recovery.
- Route consent now binds provider, model, serialized body, data-scope ID and the complete effective endpoint including its query string. The browser revalidates the binding after confirmation; a regression rejects a digest mutation before alternate-provider POST.
- Provider API/model URL builders now append paths before query strings, preserve query parameters and remove fragments; custom endpoint regression covers both `/models` and `/chat/completions`.
- Context-manifest normalization now fails closed on non-lowercase/non-64-hex SHA-256 source digests, more than 64 sources and duplicate source IDs. Regression injects a source-digest failure and asserts no durable or legacy completion POST is sent.
- Local Node URL-builder smoke: 3/3 cases passed. This is a focused helper check, not browser acceptance. Current Quality Sentinels #47667719208 is pending on the code SHA above.
- Still open: attachment-aware durable turns, exact provider tokenizers/multimodal budgets, project/memory/source ownership lifecycle, stale-source invalidation, sibling-tab divergent-history resolution, edit/branch/regenerate and per-chat draft lifecycle, full accessibility/RU/EN viewport matrix, and owner Gateway/model acceptance.

## P5 — Offline Core and portability
- Offline Core mini remains **CANDIDATE_NOT_SHIPPABLE**: there is no single compact archive with complete dependency/license closure, install/remove/rollback or network-denied first run.
- Server Release Pack passed on parent SHA `6082806...`; exact current-main run #47667719206 is still in progress.
- Canonical symlink normalizer/sealer rejects dangling, cyclic, escaping and directory symlinks. The corrected targeted test passed in Support-assets #47667232102; the full Lite Gateway suite has not yet been rerun on current main.
- Support-assets are separate staging artifacts, not Offline Core. The 5.16 GB helper/runtime artifact is not a compact mini edition. The speech/runtime pack remains in progress; no stale or mismatched artifact is to be used.
- Whisper 1.9.5 CPU CLI and VAD wheelhouse remain CI-verified/staged, not installed. FFmpeg/libopus and Tesseract/Leptonica integrated builds, target-platform install/remove/rollback and network-denied first run remain open.

## Owner prompts and archived requirements
- Current accepted requirements live in `docs/ALANDI_MASTER_PLAN_RU.md`; owner decisions D-001…D-024 live in `DECISIONS.md`.
- `docs/LEGACY_UX_REQUEST_AUDIT_RU.md` preserves the historical UX request audit. Archived checklists and registries are pointers to the master plan, not competing active lists.
- The repository does not establish a complete raw transcript archive of every past chat prompt. Treat the master plan and decision records as the recoverable accepted requirements, not verbatim transcripts.

## P8 — release and owner gates
- `docs/ALANDI_IMPLEMENTATION_GUIDE_RU.md` has a current registration/download/launch route and labels old VPS commands as historical.
- Hosting policy revalidation is recorded in P8.0/INTEL; GitHub Pages remains preview/dev, Cloudflare Pages is a candidate only. No migration, account signup, DNS or paid resource action.
- Target VPS OS/architecture/RAM/disk/Ollama/auth/Caddy/ingress and native voice devices remain uninspected.

## Next
1. Resolve Quality Sentinels #47667719208 and Server Release Pack #47667719206 on the current code SHA; inspect browser results and exact artifact checksums.
2. Continue P2 context/source lifecycle and P5 compact mini archive/install/rollback/network-denied acceptance without weakening privacy or owner gates.
3. Keep Offline Core and full aLandi portability as separate acceptance tracks; never promote support-assets packs to a shippable mini edition.
