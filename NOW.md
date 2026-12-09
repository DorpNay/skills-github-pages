# aLandi — NOW / live checkpoint

## Repository
- Repository: DorpNay/skills-github-pages, branch main.
- Main HEAD before this checkpoint refresh: a8bd09df3c0a08a477efb59dae8437a66ba96990.
- Last functional code SHA: 2026bede63810075af33d7e39759bae8c26a216f.
- Regression-test integration SHA: 87ecbdd6409a69ca419a1287b985d0f957b73b2e.
- Open PRs: #201 (P0 shell + P2.22 dialogue), #202 (P1.5 local workspace), #203 (P5.7 offline-shell regression). All target main at base 327cca207e28a8770712d52b725c1e8e47240af4 and are not mergeable. #202 and #203 were built on top of #201's candidate work; do not merge them independently or lose their useful changes.
- Open Issues: #111, #197, #198.
- Canonical records: AGENTS.md; docs/ALANDI_MASTER_PLAN_RU.md; INTEL.md; docs/ENGINEERING_PLAYBOOK.md.

## P0 ergonomic shell — PARTIAL IMPLEMENTED; exact-head browser acceptance open
- Header hierarchy on main: compact project label before the fixed clock; chat title starts at the same left edge and crosses the transparent clock face using difference blending; digital time and pin stay above the title; redundant wordmark is hidden.
- Global compact scale covers navigation, nested menus, composer, message actions, settings and dialogs. Visual controls retain enlarged pointer/touch hit regions; text fields remain readable.
- Seven long explanatory paragraphs are behind short bilingual native disclosures, initially collapsed. Compact disclosure and RU/EN regressions exist.
- P0.35.6 integrated on main: project navigation is content-sized and bounded; Chats receives the remaining sidebar height; collapsed sections do not reserve space; active project/chat feedback and visible keyboard focus are improved.
- Settings IA partially tightened: layout and system prompt are prioritized; advanced Offline Core/privacy/transfer/provider/appearance sections remain collapsed until opened.
- P0.35.5, P0.35.6, P0.35.7 and P0.35.8 remain PARTIAL; see the exact open criteria in docs/ALANDI_MASTER_PLAN_RU.md. Do not claim VERIFIED.

## P2.22 — SPECIFIED on main; implementation remains on PR candidate
- Main still does not contain the sequential conductor-led two-model dialogue.
- PR #201 candidate describes sequential model A → conductor handoff → model B with request-scoped consent, same-provider restriction, pause/stop/retry and bounded transcript context. It is not accepted or merged.
- PR #201 Quality Sentinels run #48296015164 was CANCELLED; Graphify run #48296015169 succeeded on its head c3d0468408e9df7644425f2f96bcc05c3a1ee0cd. Cancellation is not a pass.

## Verification
- Server Release Pack #48264110396 succeeded on older main SHA 327cca207e28a8770712d52b725c1e8e47240af4; it is not exact-head evidence for current main.
- Server Release Pack #48304390175 was pending on main SHA a8bd09df3c0a08a477efb59dae8437a66ba96990 at checkpoint time.
- No exact-head browser/accessibility/device verification is claimed for the P0 ergonomic changes.
- No manual deployment or Pages workflow/settings modification was performed.

## Next
1. Finish the P0.35.6/P0.35.8 responsive, RU/EN, keyboard and settings-state acceptance on current main; then reconcile PR #201–#203 without creating additional PRs or discarding their useful work.
