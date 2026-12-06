# aLandi — NOW / live checkpoint

## Repository and authority
- **Main before this checkpoint refresh:** `9959d6e703e6bc46eddf811da4f5f66e11c35477`; this commit refreshes the P5 readiness record and one browser regression. Resolve live `main` before the next write.
- **Authority:** root `AGENTS.md` v6.0; `docs/ALANDI_MASTER_PLAN_RU.md` is the sole P0–P8 acceptance registry; `INTEL.md` records external provenance and reuse verdicts.
- **Queue:** 0 open PRs. Open issues #111 (release), #197 (Offline Core/portability), #198 (Direct Chat).
- **Owner gates unchanged:** no VPS/SSH/SCP, DNS/Tunnel/Access, firewall, secrets, permissions, billing, primary-model download, host changes or deployment performed.

## Exact evidence
- **Lite Gateway Tests #47659586224 — PASS** on `f6235887359a5148a69be014e209edff959832d7`: Python 3.12/3.13/3.14, gateway contract/security suite, repository regression suite, deterministic six-layer evaluation and OpenAPI → TypeScript generation/compile. Includes Direct Chat context-manifest and first-pass artifact-symlink tests.
- **Server Release Pack #47659586167 — PASS** on the same SHA: production Jekyll pack build, source revision check, Gateway OpenAPI export, verify/install/rollback simulation, transfer-set/checksum and Git-bundle portability tests.
- **Pages #47660974645 — PASS** on `9959d6e703e6bc46eddf811da4f5f66e11c35477`; Server Release Pack #47660975039 was in progress on that SHA at checkpoint.
- **License/Artifact Provenance #47660901970 — PASS** on `52d19307b70bc9efa5ae68f128c1ebf2d83f81ff`. Support-assets #47660901868 is pending on the same corrected sealer SHA.
- **Quality Sentinels #47659774422** remains pending on older UI test SHA `b0f9edf811be0222b27d42ab7635f7084830e5eb`; no full browser acceptance is claimed.

## P0 — responsive header
- The 320 px overflow was measured at 1.86 px and fixed by reducing only the narrow-header preference gap; four direct header controls retain 44×44 px.
- Playwright checks the responsive viewport matrix, header group boundary and four 44×44 px controls; this checkpoint adds accessible-name assertions. Exact-head Quality/browser acceptance remains pending. Native iPhone/iPad Safari, keyboard, safe-area and screen-reader checks remain open.
- Live geometry on the preceding Pages revision was verified at 320/360/390 px: document/body widths matched each viewport; header preference group right edges were 318.86/356/382 px; visible controls were 44×44 px. This is a focused check, not full P0 acceptance.

## P2 — Direct Chat
- Durable first-party text-only turns retain idempotency, encrypted payload storage, event sequencing, SSE replay/cursor, cancellation and recovery.
- Context manifest is versioned/content-free and includes the explicitly selected project-context source kind; server validates chat/model binding, source digests, unique IDs and chat scope. Manifest metadata is separate from upstream model request content.
- Still open: attachment-aware durable turns, exact provider tokenizers/multimodal budgets, project/memory/source ownership lifecycle, stale-source invalidation, sibling-tab divergent-history resolution, version history/rollback and owner Gateway/model acceptance.

## P5 — Offline Core and portability
- Offline Core mini remains **CANDIDATE_NOT_SHIPPABLE**: 15 components, 5,176,135,619 B known pinned payload; no single compact archive, complete dependency/license closure, install/remove/rollback or network-denied first run.
- Canonical symlink normalizer/sealer integration passed on `f623588...`; wrapper consolidation and executable-mode repair await exact support-pack verification.
- Run #47660302114 on older SHA `a87161a...` uploaded bootstrap artifact #15992123542 only; helper/server-runtime failed with exit 126 because the sealer was not executable, while ASR/TTS remained in progress. Commit `52d1930...` restores mode `100755`; run #47660901868 is pending on that SHA. This checkpoint update triggers a new exact-main run. Do not download or use stale artifacts.
- Whisper 1.9.5 CPU CLI and VAD wheelhouse are CI-verified/staged, not installed. FFmpeg 9.1/libopus 1.6.1 and Tesseract 5.5.5/Leptonica 1.87.0 integrated builds remain pending exact support-pack build and artifact upload.

## Owner prompts and archived requirements
- Current accepted requirements live in `docs/ALANDI_MASTER_PLAN_RU.md`; owner decisions D-001…D-024 live in `DECISIONS.md`.
- `docs/LEGACY_UX_REQUEST_AUDIT_RU.md` preserves the historical UX request audit (last status refresh 2026-10-30). Old request checklists, requirements-register and task-registry files are archived pointers to the master plan; they are not competing active lists.
- The repository does not establish a complete raw transcript archive of every past chat prompt. Treat the master plan and decision records as the recoverable accepted requirements, not as verbatim transcripts.

## P8 — release and owner gates
- The owner guide `docs/ALANDI_IMPLEMENTATION_GUIDE_RU.md` has a current registration/download/launch route and labels old VPS commands as historical.
- Hosting policy revalidation is recorded in P8.0/INTEL; GitHub Pages remains preview/dev, Cloudflare Pages is a candidate only. No migration, account signup, DNS or paid resource action.
- Target VPS OS/architecture/RAM/disk/Ollama/auth/Caddy/ingress and native voice devices remain uninspected.

## Next
1. Resolve support-assets #47660901868 and the exact-main run triggered by this checkpoint; inspect all three artifact uploads and checksums.
2. Resolve Quality Sentinels on the final UI test SHA and the published-site browser matrix; keep P0 partial until it passes.
3. Continue P2 context/source lifecycle and P5 mini archive/install/rollback/network-denied acceptance without weakening owner gates.
