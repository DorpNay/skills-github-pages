# aLandi — NOW / live checkpoint

**Last reconciled:** 2026-12-17  
**Repository:** `DorpNay/skills-github-pages`  
**Branch:** `main`  
**Current main after audit/fix commit:** `b8ae0bd05995a8ada9330ac35b74b5b4b8783c46`
**Audited baseline before the fix:** `4f53ebdf78cbcad6c812746e3103cb861eb4e138`

## Mission

RADICAL LANDING DELIVERY remains active. Stage 1 Landing Core is the only dominant priority. Do not expand Stage 2 to compensate for incomplete Stage 1. The full current Stage 1 acceptance backlog is in `docs/ALANDI_MASTER_PLAN_RU.md`, section 1.7. That file is the sole active requirements/acceptance register.

## Exact-SHA evidence at the audit baseline (pre-fix SHA)

| Workflow | Run | Result |
|---|---:|---|
| GitHub Pages build/deploy | 49848412829 | SUCCESS |
| Server Release Pack | 49848416893 | SUCCESS |
| Graphify Code-Only Pilot | 49848416616 | SUCCESS |
| Independent Quality Sentinels | 49848416840 | FAILURE |

Quality detail:
- Security sentinel: SUCCESS.
- Context sentinel: SUCCESS.
- Integrity sentinel: SUCCESS.
- Jekyll build sentinel: SUCCESS.
- Required root app smoke: FAILURE (22 passed, 2 failed).
- Real Chromium full regression: CANCELLED.
- Published Pages release-contract check: SKIPPED.
- Optional static-analysis / Lighthouse path: not completed; do not describe as a pass.

The two root-smoke issues were:
1. Project create button lost its accessible name after RU → EN.
2. Research/Agent E2E used a global selector matching four valid entry points instead of the Functions menu entry.

The corrective code/test increment is included in main commit `b8ae0bd05995a8ada9330ac35b74b5b4b8783c46`: explicit locale-aware project action accessible name and Functions-menu-scoped Agents E2E selector. It is **IMPLEMENTED, not VERIFIED** until exact-SHA Quality and Chromium pass.

## Release artifact

The successful Server Release Pack run produced:
- Artifact: `alandi-server-release-4f53ebdf78cbcad6c812746e3103cb861eb4e138`
- Artifact ID: `17023988021`
- Size: 2,223,241 bytes.
- GitHub artifact digest: `sha256:ad500dc16bfc0d7cfd41a3a86f99e80608e6b962a5feb9ded758756ef7081a92`
- Expiry: 2027-03-16.

This package is SHA-bound and CI-verified. It is **not installed** on an owner host. Gateway, Ollama/model weights, API secrets, TLS/DNS and provider runtime still require owner-side configuration. No DNS, host, paid resource or production deployment action has been performed.

## Implemented slices — not a claim of full acceptance

- Direct Chat: SSE streaming, Stop/partial output, Retry/regenerate/edit branches, duplicate-turn protection, per-chat drafts and attachments, restore/recovery behavior.
- Model catalog and quick model selection; provider settings and bounded fallback rules.
- Fast/Thorough and per-chat Internet/search preferences with request-level behavior and tests.
- Online search tool paths and public-source fallback; live owner-Gateway search remains unverified.
- Project/chat context, personal/shared/project memory scopes, source upload/deduplication and recovery tests.
- Chat-native bounded AgentRun path; actual execution depends on enabled Gateway capability. Full code execution sandbox is deferred to E2.1.
- Local attachment library; ZIP can include available attachment Blob/data-URL bytes (32 MiB/file, 64 MiB total) and restore them by chat ID. Remote Project Sources bytes are not part of this ZIP.
- User-selected folder export with ZIP fallback; native iOS device acceptance remains open.
- Browser dictation, browser/OS TTS fallback and half-duplex voice conversation code. Local Gateway ASR/TTS capabilities are off by default and need real host validation.
- Owner deployment runbook exists and is included in the release pack; target-host execution is not done.

## Current open work order

1. Fix root smoke issues, then obtain green Quality and full Chromium on the current HEAD; run live Pages revision contract and performance/Lighthouse checks.
2. Validate one authenticated model completion and a live online search using the owner-selected Gateway/provider route.
3. Consolidate main chat, Fast/Thorough, Internet On/Off, retry/stop/recovery and model-switch checks.
4. Complete memory/project scope validation and a clean-profile chat/project/memory/attachment export-import round trip.
5. Test browser dictation/TTS and the Gateway half-duplex voice loop; only enable ASR/TTS where the runtime is really installed.
6. Simplify the owner runbook and confirm it against the target host platform once the owner explicitly authorizes host actions.
7. Close E1.30 only after the consolidated Stage 1 release gate passes.

## Stage boundary

- E1.15 coding-agent boundary is resolved: full coding sandbox belongs to E2.1 and must not delay Landing.
- Offline Core, advanced RAG/Source Vault, Notebook Studio, full-duplex/AEC/barge-in, model training and broad provider expansion remain Stage 2.
- Never call IMPLEMENTED items VERIFIED without exact-SHA evidence.
- While CI runs, continue independent implementation work; do not sit idle waiting for runs.
- No host/DNS/paid resources/secrets/destructive actions or production deployment without the owner's separate direct permission.


## Workflows on current main

- Quality Sentinels run `49966802161`: QUEUED on `b8ae0bd05995a8ada9330ac35b74b5b4b8783c46`.
- Server Release Pack run `49966802132`: IN PROGRESS on `b8ae0bd05995a8ada9330ac35b74b5b4b8783c46`.
- Graphify run `49966802050`: IN PROGRESS on `b8ae0bd05995a8ada9330ac35b74b5b4b8783c46`.
- Pages build/deploy run `49966800160`: IN PROGRESS on `b8ae0bd05995a8ada9330ac35b74b5b4b8783c46`.

Do not report these pending runs as successful. The exact-SHA acceptance status updates only after the job results are fetched.
