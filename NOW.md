# aLandi — NOW / live checkpoint

- Repository: `DorpNay/skills-github-pages`, branch `main`.
- Live main HEAD before this checkpoint update: `8d2bd4d0dad26c28d57fc5eb0ba86fb8e10c7e9f`; this NOW refresh is a direct documentation child.
- Latest functional UI + E2E source SHA: `398ff006d9dae6152294b950f6bdc304d251caf8`. Changes are committed directly to main; no PR was opened.
- Open PRs: none. Open Issues: #111 (release gates), #197 (Offline Core/portability), #198 (Direct Chat 2.0).
- Exact Actions on functional SHA `398ff006...`: Quality Sentinels #48654385889 PENDING; Graphify #48654386333 IN_PROGRESS; Server Release Pack #48654386265 SUCCESS; Pages build/deploy #48654383898 CANCELLED after a later documentation-only push. No PR-triggered workflow run; combined status API returned no contexts.
- Exact Actions on documentation HEAD `8d2bd4d0...`: Lite Gateway Tests #48654493270 IN_PROGRESS; Pages #48654490602 PENDING. No Quality run was returned for this docs-only SHA. Do not treat any pending run as a pass.
- **P0.35.14 — PARTIAL IMPLEMENTED, not VERIFIED:** composer plus menu; one-tap composer pin (top/bottom); removable project-context chips beside the composer and in the context panel; AgentRun button removed from the chat field and Agents entry added to plus; model-dialogue controls moved into plus; segmented progress styling, stronger active glow, larger icons/close control/clock, stacked language/theme controls, compact menus, silver/pearl + Tiffany/teal palettes.
- **P2.22 — IMPLEMENTED extension, not VERIFIED:** ordinary send now invokes the sequential A→B two-model dialogue when enabled. Optional auto-handoff sends A's completed turn to B after a fresh one-request consent; privacy gates, same-provider and text-only limits remain. New E2E covers the auto handoff.
- Mode selector now uses a horizontal three-choice rail with a distinct icon/accent per mode and automatic collapse; mode changes affect accent/control colors while preserving the underlying canvas/surface.
- User-visible budget wording was removed from the affected workflow/status copy; internal API/state field names remain unchanged.
- Regression coverage updated in `tests/e2e/app.spec.mjs` and `tests/e2e/shared-modes.spec.mjs`. Tests have not yet completed on the exact functional SHA; no browser/device VERIFIED claim.
- URL parsing, Library import and always-on/boostable knowledge databases remain BLOCKED pending a reviewed aServi extraction/retrieval contract, scoped permissions, provenance, deletion and explicit egress consent. The plus menu labels these as unavailable rather than simulating functionality.
- Design reference: official LibreChat README and MIT LICENSE reviewed; reference-only. No code, assets or private data copied. See `INTEL.md`.
- Screenshot mentioned by the owner was not present among this session's accessible attachments; visual acceptance against it remains open.
- No deployment, Pages workflow/settings change, DNS/host/secrets/permissions change, external private-data transfer or paid-resource activation was performed.
- Status: requested UI slice IMPLEMENTED in source with tests added; Quality/Chromium, published-site, accessibility and real-device acceptance remain OPEN. P0–P8 remain partially implemented; the canonical acceptance registry is `docs/ALANDI_MASTER_PLAN_RU.md`.

## Next
1. Poll Quality Sentinels #48654385889 and inspect the real Chromium job/logs against exact code/test SHA `398ff006...`; fix genuine regressions without weakening assertions.
2. Confirm Lite Gateway Tests #48654493270 and Pages #48654490602 for current main after the checkpoint commit.
3. Continue the blocked URL/library/knowledge-source implementation only after the private Gateway API and permission contract is specified; do not invent endpoints or access scopes.
