# aLandi — NOW / live checkpoint

**Last reconciled:** 2026-12-19  
**Repository:** `DorpNay/skills-github-pages`  
**Branch:** `main`  
**Verified parent SHA:** `7f606f079f4d8864abe48fcfc9a1fca9b9b189a5`  
**Current correction batch:** superseded E2E header-row assertion + grid-test regex + RU/EN mode naming; this commit's resulting SHA must be read from main after push.

## Mission

RADICAL LANDING DELIVERY remains active. Stage 1 Landing Core is the only dominant priority. `docs/ALANDI_MASTER_PLAN_RU.md` is the sole active acceptance register. The owner's 2026-12-19 UI/provider decisions refine existing Stage 1/Stage 2 criteria.

## Exact-SHA evidence on verified parent

| Workflow | Run | Result |
|---|---:|---|
| GitHub Pages build/deploy | [50395364040](https://github.com/DorpNay/skills-github-pages/actions/runs/50395364040) | SUCCESS |
| Lite Gateway Tests | [50395366592](https://github.com/DorpNay/skills-github-pages/actions/runs/50395366592) | SUCCESS — Python 3.12 / 3.13 / 3.14 |
| Server Release Pack | [50395366548](https://github.com/DorpNay/skills-github-pages/actions/runs/50395366548) | SUCCESS |
| Graphify | [50395366648](https://github.com/DorpNay/skills-github-pages/actions/runs/50395366648) | SUCCESS |
| Independent Quality | [50395366659](https://github.com/DorpNay/skills-github-pages/actions/runs/50395366659) | IN PROGRESS at last read; root app smoke had one failure described below |

Quality facts from the exact SHA:
- Context, Integrity, Security and Jekyll/build+SHA sentinels: SUCCESS.
- Root app smoke: 23 passed, 1 failed. The only failure was an obsolete E2E assertion expecting header preferences to occupy one horizontal row (height ≤36 px). The owner has explicitly requested a vertical language/theme stack; actual measured preferences height was 67 px and no horizontal overflow assertion failed. Correct the test contract; do not revert the UI.
- Full Chromium job was still running at last read; no pass claim.
- Published Pages contract / actual published-site run had not yet completed at last read.
- Lighthouse remains advisory; no enforced performance budget.

## Server release artifact

- Artifact: `alandi-server-release-7f606f079f4d8864abe48fcfc9a1fca9b9b189a5`
- Artifact ID: `17270022420`
- Size: 2,223,725 bytes.
- GitHub digest: `sha256:8c1cd91a96f30fef7421fbab4fee2833647d12b63bf489af016807ef9e9e86de`.
- Artifact build/verification passed on exact parent SHA. It is **not installed** on an owner host and does not contain the owner-supplied primary checkpoint.
- No provider secrets, owner-host install, DNS, paid resources or production deployment were performed.

## Implemented but not fully verified

- Direct Chat: SSE streaming, stop/partial output, retry/regenerate, edit branches, duplicate-turn protection, per-chat drafts and recovery.
- Fast/Thorough and per-chat Internet preferences have request-level code and regression coverage; live Gateway verification remains open.
- Online search paths exist; one live owner-Gateway search with URL attribution remains open.
- Personal/shared/project/chat memory and context scopes exist; actual final payload, iOS persistence and complete clean-profile round trip remain open.
- Chat-native bounded AgentRun exists; actual enabled worker and one delegated task on owner Gateway remain unverified. Full coding execution sandbox is E2.1.
- Local attachment library and ZIP include available attachment bytes (32 MiB per file / 64 MiB total); remote Project Sources are not part of ZIP.
- User-selected directory / ZIP fallback exists; native iOS Safari acceptance remains open.
- Browser dictation, browser/OS TTS and half-duplex voice code exist; owner-Gateway ASR/TTS capabilities are off by default.
- Owner runbook is included in release pack; target-host commands are not executed.

## 2026-12-19 owner UI increment on verified parent

- Functions menu: two-column action tiles with hover/pressed/focus and reduced-motion handling.
- Header language/theme controls: stacked equal rectangular geometry.
- Composer plus menu: no separate Agents/AgentRun launch entries; chat-native status dock retained.
- Mobile welcome feature cards hidden on phone widths.
- Project membership controls hidden in Project Settings; row `…` remains the move/add/detach path.
- Removed visible “Объём” label; Fast/Thorough remain independent.
- E2E expectations updated; exact-SHA correction verification follows this checkpoint.

## Current work order

1. Read exact-SHA Quality/Chromium and live Pages release-contract results after the test-contract correction.
2. Continue owner-directed UI refinements in small slices: true submenu Back navigation, header branding/clock composition, model/Web toolbar, memory navigation, scroll anchoring and mobile quick actions.
3. Implement provider card/connection/catalog flow only behind private Gateway credential routing; never embed managed API secrets into Pages.
4. Validate authenticated owner-Gateway completion and live web search with attribution.
5. Complete actual context payload, memory/project scope and clean-profile file/export/import acceptance.
6. Verify browser voice and half-duplex Gateway loop on supported devices.
7. Close E1.30 only after consolidated Stage 1 gates and owner confirmation.

## Stage boundary

- Full coding agent with isolated sandbox: E2.1, first priority in Stage 2.
- Independent multi-agent orchestration: E2.6.
- Local knowledge packs / advanced multilingual retrieval: E2.2 and E2.10–E2.11.
- Universal file conversion and durable jobs: E2.12.
- Model training/adaptation: E2.9.
- No API keys copied from public repositories or embedded in GitHub Pages. Server-managed credentials must be owner-configured in private Gateway environment.
- IMPLEMENTED is not VERIFIED without exact-SHA evidence.
- No host/DNS/paid resource/secrets/destructive action/production deployment without separate direct owner permission.
