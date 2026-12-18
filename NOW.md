# aLandi — NOW / live checkpoint

**Last reconciled:** 2026-12-19  
**Repository:** `DorpNay/skills-github-pages`  
**Branch:** `main`  
**Verified parent SHA before this increment:** `c1d5a3f8691eb12a1afe41eb26cbca05f99dbeb2`  
**Checkpoint rule:** this commit advances `main`; resolve its resulting SHA from the live branch ref / exact-SHA workflow runs (the file intentionally does not self-reference its own commit).

## Mission

RADICAL LANDING DELIVERY remains active. Stage 1 Landing Core is the only dominant priority. `docs/ALANDI_MASTER_PLAN_RU.md` is the single active acceptance register. The owner’s 2026-12-19 interaction requirements refine E1.2/E1.3/E1.6–E1.14/E1.20–E1.27 and Stage 2 boundaries; they do not create a competing backlog.

## Exact-SHA evidence on verified parent

| Workflow | Run | Result |
|---|---:|---|
| GitHub Pages build/deploy | [49967394366](https://github.com/DorpNay/skills-github-pages/actions/runs/49967394366) | SUCCESS |
| Server Release Pack | [49967395971](https://github.com/DorpNay/skills-github-pages/actions/runs/49967395971) | SUCCESS |
| Graphify Code-Only Pilot | [49967396402](https://github.com/DorpNay/skills-github-pages/actions/runs/49967396402) | SUCCESS |
| Independent Quality Sentinels | [49967395949](https://github.com/DorpNay/skills-github-pages/actions/runs/49967395949) | CANCELLED |

Quality facts on the exact parent SHA:
- Required root app smoke: SUCCESS.
- Context, Integrity and Security sentinels: SUCCESS.
- Pages/Jekyll build and SHA-in-artifact checks: SUCCESS.
- Full Chromium: CANCELLED.
- Published Pages release-contract: SKIPPED.
- Lighthouse output was advisory; no enforced performance budget.
- Therefore no full Stage 1 acceptance claim is allowed.

## Server release artifact

- Artifact: `alandi-server-release-c1d5a3f8691eb12a1afe41eb26cbca05f99dbeb2`
- Artifact ID: `17075958873`
- Size: 2,223,345 bytes.
- GitHub digest: `sha256:2db108d8aab18d9665ca92ca2a0e521dc98d112f5e2dd3ecfcf7ecbe4dbe25eb`.
- Exact parent SHA is bound into the pack. Build gate passed; package is **not installed** on an owner host.
- No provider secrets, owner-host install, DNS, paid resources or production deployment were performed.

## Implemented but not yet fully verified

- Direct Chat: SSE streaming, stop/partial output, retry/regenerate, edit branches, duplicate-turn protection, per-chat drafts and recovery.
- Fast/Thorough and per-chat Internet preferences have request-level code and regression coverage; live Gateway verification remains open.
- Online search paths exist; one live owner-Gateway search with URL attribution remains open.
- Personal/shared/project/chat memory and context scopes exist; actual final payload, iOS persistence and complete clean-profile round trip remain open.
- Chat-native bounded AgentRun exists; actual enabled worker and one delegated task on the owner Gateway remain unverified. Full coding execution sandbox is E2.1.
- Local attachment library and ZIP include available attachment bytes (32 MiB per file / 64 MiB total); remote Project Sources are not part of the ZIP.
- User-selected directory/ZIP fallback exists; native iOS Safari acceptance remains open.
- Browser dictation, browser/OS TTS and half-duplex voice code exist; owner-Gateway ASR/TTS capabilities are off by default and the live cycle remains unverified.
- Owner runbook is included in the release pack; target-host commands have not been run.

## 2026-12-19 UI increment in this push

- Functions menu: large 2-column action tiles with hover/press and reduced-motion handling.
- Header language/theme controls: vertical stack with equal rectangular geometry.
- Composer plus menu: removed separate Agents and AgentRun launch entries; agents remain chat-native and the existing status dock is retained.
- Mobile welcome: large feature cards hidden at phone widths.
- Project membership: assignment/detach controls hidden in Project Settings; existing chat-row `…` menu remains the user-facing move/add/detach path.
- Removed the visible “Объём” label while preserving the independent Fast/Thorough controls.
- Regression assertions were updated in `tests/e2e/landing.spec.mjs` and `tests/e2e/research-studio.spec.mjs`.
- The changes are committed in this checkpoint; exact-SHA CI status is pending until the workflow runs are read from the resulting main SHA.

## Current work order

1. Read exact-SHA Quality, Chromium and Pages results for the increment above; do not report pending/cancelled jobs as green.
2. Fix any real product regression in one batched patch; keep E2E waits deterministic.
3. Validate authenticated owner-Gateway completion and live web search with attribution.
4. Complete actual context-payload, memory/project-scope and clean-profile attachment/export-import acceptance.
5. Verify browser voice and the half-duplex Gateway loop on supported devices/capabilities.
6. Prepare the owner’s short first-run handoff; never perform host/DNS/secrets/production deployment without explicit authorization.
7. Close E1.30 only after the consolidated Stage 1 gate and owner confirmation pass.

## Stage boundary

- Full coding agent with isolated sandbox: E2.1, first priority in Stage 2.
- Independent multi-agent orchestration: E2.6.
- Local knowledge bases / multilingual retrieval / Source Vault: E2.10–E2.11.
- Universal file converters and durable processing jobs: E2.12.
- Model training/adaptation: E2.9.
- No API keys are copied from public repositories or embedded in GitHub Pages. Provider-managed credentials must live only in the server/Gateway secret environment.
- IMPLEMENTED is not VERIFIED without exact-SHA evidence.
- No host/DNS/paid resource/secrets/destructive action/production deployment without the owner’s separate direct permission.
