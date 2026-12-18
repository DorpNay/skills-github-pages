# aLandi — NOW / live checkpoint

**Last reconciled:** 2026-12-18  
**Repository:** DorpNay/skills-github-pages  
**Main HEAD:** c1d5a3f8691eb12a1afe41eb26cbca05f99dbeb2  
**Active implementation branch:** work/landing-provider-hub  
**Current code candidate:** 66f3fa01f09a9252ef78fcc364f28cc07bec3909  
**Latest branch head:** docs-only follow-up after that code candidate; no code changed after 66f3fa0  
**PR:** #214 — open, not merged  
**Base:** main at c1d5a3f8691eb12a1afe41eb26cbca05f99dbeb2

## Mission

RADICAL LANDING DELIVERY remains active. Stage 1 Landing Core is the only dominant priority. The single active requirements and acceptance register is docs/ALANDI_MASTER_PLAN_RU.md. Full coding sandbox remains E2.1.

## Main baseline evidence

On exact main SHA c1d5a3f8691eb12a1afe41eb26cbca05f99dbeb2, the previous baseline showed:
- aLandi Server Release Pack: SUCCESS.
- Graphify Code-Only Architecture Pilot: SUCCESS.
- Independent Quality Sentinels: not accepted on that baseline.
- No Pages release acceptance is inferred from the other workflows.

Main has not been modified by this work. No merge or production deployment has been performed.

## Implemented on work/landing-provider-hub

### Provider Hub and Landing UX
- Six provider cards: Google AI Studio, Groq, OpenRouter, Hugging Face, Kilo AI Gateway and NVIDIA NIM. Google is first.
- Reuses existing per-provider key storage/replacement, clipboard paste, auto-connect, model catalog and real completion probe. Kilo AI Gateway and NVIDIA NIM require manually supplied API keys; the first four key-based routes restore their saved keys automatically.
- Connect/Disconnect, confirmed server/third-party route switching, catalog refresh on panel open, route status and retained saved keys on disconnect.
- Three-mode aLandi/aCodingi/aNotebooki switcher, fixed aLandi wordmark, expandable project title, clock placement, two-column Functions tiles, compact toolbar/settings, memory placement, project/chat menu ergonomics, welcome actions, mobile layout and composer scroll guard.

### Unified File Library and portable Project Sources — code candidate 66f3fa0
- One File Library view combines local chat attachments, remote Project Sources from the configured aServi Gateway, and local portable copies restored from ZIP.
- Project documents show project owner, source name, size/date/chunk count and available original/derived artifacts. Artifacts can be downloaded; deleting a remote document requires confirmation and removes it through the existing project-scoped Gateway API.
- ZIP and directory export include available remote original/derived artifact bytes under Library/project-sources/, a source index with project/document/artifact IDs, role, SHA-256, archive path and explicit availability status.
- ZIP import verifies SHA-256 and restores source bytes as local IndexedDB copies. It does not silently upload them back to a Gateway. Existing copies with the same key but different content are not overwritten.
- Provider keys, tokens and server credentials are never included in the archive. The ZIP is not encrypted.
- Added Playwright coverage for remote source listing, artifact export, archive integrity and local-copy restore.

## Verification status

- V8 syntax parse: PASS for updated index.md inline scripts, assets/js/local-directory.js and tests/e2e/local-directory.spec.mjs.
- New Project Sources export/import E2E: authored; exact-SHA browser run pending.
- Exact-SHA Quality/root smoke/Chromium checks are pending on the current PR head; see PR #214 Checks. A previous candidate run was cancelled by subsequent branch commits and is not a pass.
- Previous candidate 53e995b270109102fb9dada2e26c70a81d744008: Integrity, Security, Context, Tailwind/Jekyll, SHA artifact and inline AST checks passed; root smoke was cancelled and Chromium was still running when superseded. Do not treat that run as a complete pass.
- Live authenticated provider/Gateway checks, iOS Safari, microphone and real ASR/TTS: NOT_RUN.
- This work is IMPLEMENTED, not VERIFIED, and not a published release.

## Next

1. Finish Quality/root smoke/Chromium on the exact current PR SHA; inspect logs and fix product defects rather than weakening assertions.
2. Verify the File Library export/import test, including a clean browser profile and integrity/conflict behavior.
3. Continue the next Stage 1 package: memory/project/chat continuity and remaining voice/owner-Gateway acceptance without delaying Landing Core.
4. Keep PR #214 isolated until owner-authorized integration. Do not merge or deploy production.

## Operational boundaries

- Do not place API keys or tokens in Git, Pages or chat.
- Do not claim provider availability from a model catalogue alone.
- No host/DNS/paid-resource/secrets/destructive operation or production deployment without separate direct owner authorization.
- Never mark NOT_RUN work as VERIFIED.
