# aLandi — NOW / live checkpoint

- Repository: `DorpNay/skills-github-pages`, branch `main`.
- Live main HEAD before this checkpoint update: `ee3353e1ebecc602d1ebb71c8219d0cac47dfe8a`; this NOW refresh is a direct documentation child.
- Latest functional UI + E2E source SHA: `450ed876607729d6db8fbf587b2fe3889085fc19`. All requested changes in this slice were committed directly to main; no PR was opened.
- Open PRs: none. Open Issues: #111 (release gates), #197 (Offline Core/portability), #198 (Direct Chat 2.0).
- Exact Actions on functional SHA `450ed876...`: Quality Sentinels #48655468021 PENDING; Graphify #48655467998 IN_PROGRESS; Pages #48655466354 CANCELLED after later documentation pushes. No PR-triggered workflow run; combined status API returned no contexts.
- Lite Gateway Tests #48654493270 SUCCESS on docs child `8d2bd4d0...`; gateway files were not changed in this UI slice. Server Release Pack #48654462419 SUCCESS on prior docs child `15b80e5a...`. Neither is a full exact-head UI/browser pass.
- **P0.35.14 — PARTIAL IMPLEMENTED, not VERIFIED:** plus menu groups pin, project context, AgentRun mode, Agents panel, two-model controls, project sources and local knowledge catalog. One-tap composer pin switches top/bottom; removable project-context chips appear beside the composer and in its context panel. AgentRun is hidden from the composer row but remains reachable from plus and the Agents panel. Project Sources opens the current project's existing import/index manager.
- **P2.22 — IMPLEMENTED extension, not VERIFIED:** normal send invokes the sequential A→B two-model dialogue when enabled. Optional auto-handoff passes A's completed turn to B only after a fresh one-request consent. Same-provider, text-only and privacy gates remain.
- The local knowledge UI uses authenticated GET /v1/knowledge/kiwix/packs and displays actual pinned-pack metadata. Gateway reports Kiwix enabled=false by default and each pack availability=not_verified; no archive was activated/downloaded and no retrieval is claimed. Always-on/boost retrieval is BLOCKED pending owner-approved server runtime/pack availability and privacy review. Arbitrary URL parsing is BLOCKED pending a safe Gateway fetch/extract route with SSRF policy and provenance.
- Mode selector is a horizontal three-choice rail with distinct icons/accents and automatic collapse. Mode changes affect accents and controls while preserving the same canvas/surface. Dark uses graphite/silver neutrals with Tiffany; light uses pearl/warm-neutral surfaces with deep teal.
- Agent/Skills/Integrations menus, AgentRun status surfaces, composer hierarchy, larger icons/close control/clock and segmented progress styling were refined. Visible workflow/status copy no longer exposes internal budget terminology; internal API/state names remain unchanged.
- Regression coverage updated in `tests/e2e/app.spec.mjs` and `tests/e2e/shared-modes.spec.mjs`, including plus/context pins, project sources, Kiwix disabled catalog state, AgentRun through plus, two-model auto handoff, and mode accent/background invariants. Exact-head Chromium has not completed; no browser/device VERIFIED claim.
- LibreChat README and MIT LICENSE were reviewed as a reference only; no code, assets or private data copied. See `INTEL.md`.
- Owner's screenshot was not present among this session's accessible attachments; visual acceptance against it remains open.
- No deployment, Pages workflow/settings change, DNS/host/secrets/permissions change, external private-data transfer or paid-resource activation was performed.
- Canonical acceptance registry remains `docs/ALANDI_MASTER_PLAN_RU.md`; P0–P8 remain partially implemented.

## Next
1. Poll Quality Sentinels #48655468021 and inspect the real Chromium job/logs against exact code/test SHA `450ed876...`; fix genuine regressions without weakening assertions.
2. Verify current main's Pages and Server Release Pack workflows after the checkpoint commit.
3. Continue URL extraction and always-on/boostable knowledge retrieval only after the missing safe Gateway/API and owner-approved runtime/pack contracts are resolved.