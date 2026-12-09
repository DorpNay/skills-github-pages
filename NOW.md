# aLandi — NOW / live checkpoint

## Repository
- Repository: DorpNay/skills-github-pages, branch main.
- Main HEAD before this checkpoint refresh: 28c7fbb3aa46b89e5a114cd94d2cf9312a8b7672.
- Functional UI/Settings SHA: 2026bede63810075af33d7e39759bae8c26a216f.
- Regression-test SHA: 28c7fbb3aa46b89e5a114cd94d2cf9312a8b7672.
- Acceptance/documentation SHA: a8bd09df3c0a08a477efb59dae8437a66ba96990.
- Open PRs: #201 (P0 shell + P2.22 dialogue), #202 (P1.5 local workspace), #203 (P5.7 offline-shell regression). All were created against base 327cca207e28a8770712d52b725c1e8e47240af4 and are not mergeable. #202 and #203 describe themselves as stacked on PR #201 candidate work; do not merge independently or discard their useful changes.
- Open Issues: #111, #197, #198.
- Canonical records: AGENTS.md; docs/ALANDI_MASTER_PLAN_RU.md; INTEL.md; docs/ENGINEERING_PLAYBOOK.md.

## P0 ergonomic shell — PARTIAL IMPLEMENTED; exact-head browser acceptance open
- Header: compact project label before fixed clock; chat title starts at the same left edge and crosses the transparent clock face using difference blending; digital time and pin stay above the title; redundant wordmark is hidden.
- One compact visual scale covers navigation, nested menus, composer, message actions, settings and dialogs. Small visual controls retain enlarged pointer/touch hit regions; text fields remain readable.
- Seven long explanatory paragraphs are behind short bilingual native disclosures, initially collapsed. Compact disclosure and RU/EN regressions exist.
- Projects/Chats: content-sized project section with bounded expanded height; Chats receives remaining sidebar height; collapsed sections stop reserving space; selected project/chat feedback and keyboard focus are improved. The Playwright test preserves semantic create-control selectors, expanded flex allocation, heading hierarchy and 44px coarse-pointer targets.
- Settings IA: advanced settings no longer start expanded; layout/system prompt are prioritized; Offline Core/privacy/transfer/provider/appearance sections remain collapsed until requested.
- P0.35.5/.6/.7/.8 are PARTIAL, not VERIFIED. Exact open criteria remain in docs/ALANDI_MASTER_PLAN_RU.md.

## P2.22 — SPECIFIED on main; candidate implementation remains in PR #201
- Main still does not contain the sequential conductor-led two-model dialogue.
- PR #201 proposes model A → conductor handoff → model B, request-scoped consent, same-provider restriction, pause/stop/retry and bounded transcript context. It is not merged.
- PR #201 Quality Sentinels #48296015164 was CANCELLED; Graphify #48296015169 succeeded on head c3d0468408e9df7644425f2f96bcc05c3a1ee0cd. Cancellation is not a pass.

## Verification
- Quality Sentinels #48304741580: PENDING on test SHA 28c7fbb3aa46b89e5a114cd94d2cf9312a8b7672.
- Graphify #48304741007: IN_PROGRESS on the same SHA.
- Server Release Pack #48304136174: SUCCESS on functional code SHA 2026bede63810075af33d7e39759bae8c26a216f.
- Earlier Quality/Graphify runs #48304136147/#48304136029 and #48304152922/#48304152955 were CANCELLED after newer commits; they are not passes.
- No exact-head browser/accessibility/device verification is claimed. No manual deployment or Pages workflow/settings modification was performed.

## Next
1. Continue main-first with P2.22 only after the P0 responsive/browser slice is stable; then port useful PR #202/#203 work directly to main and close superseded PRs only after proving their content is represented.
