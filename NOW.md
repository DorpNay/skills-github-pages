# NOW — aLandi Stage 1 closeout

Updated: 2026-12-31 23:22 ICT

## WHERE
- Repository: https://github.com/DorpNay/skills-github-pages
- Branch: `main`
- Current exact main HEAD: `157c33a8fae4ecd20ce290b5fbd0ccf2ab37e0e8`.
- Application/Gateway implementation checkpoint used by the latest live model and Gateway acceptance: `9d5c0a9937d8415e0fe41d63cb11441c53328ef2`. The current HEAD is a workflow/docs-only successor; no model or runtime behavior changed after that implementation checkpoint.
- Latest docs/CI reconciliation commit: `157c33a8fae4ecd20ce290b5fbd0ccf2ab37e0e8`.

## WHAT IS IMPLEMENTED
- Landing Core: Direct Chat, streaming lifecycle, history/drafts/recovery, Fast/Thorough, Internet On/Off enforcement, source-attributed search, project-scoped RAG, portable archive and local storage continuity, browser voice, bounded AgentRun worker.
- Gateway security: scope identifiers are strict; Internet Off removes web/search/fetch capabilities before inference and the search endpoint rejects before outbound I/O. This guarantee does not disable the intentionally remote model request.
- Models: pinned 4B primary plus 2B helper weights are both included in the runtime pack. The helper route remains off until owner opt-in; it is not an automatic fallback.
- Live CI model smoke on current main SHA: x86_64 authenticated Gateway + 4B/2B and native ARM64 4B passed. The x86_64 suite loads the exact bilingual frontend Core System Prompt, checks Fast, Russian response, factual restraint, recall, Thorough calculator (56088), critical-thinking correction (391), model-generated `delegate_agent_task` followed by a real bounded AgentRun worker, durable Direct Chat SSE/status/event journal/idempotent replay, and helper secret filtering. Worker result was persisted with a 7-event journal. Raw model outputs and secrets are not printed.
- Release pack on current main SHA: source and runtime artifacts built successfully. Runtime job verified the pinned 4B/2B model layers, Ollama 0.40.16, Python wheelhouse and pinned SearXNG/Valkey images. Source archive was downloaded and its inner SHA256SUMS independently verified in the prior release verification. No host mutation/deployment.
- Pages build and deploy for current main SHA: PASS; published release-contract job: PASS.
- Quality/root checks for current main SHA: root app boot/interaction smoke PASS; Integrity, Security, Context, Jekyll build and published Pages release contract PASS. Full Chromium built-app + actual published-site browser test is currently RUNNING after rerunning the cancelled job. Do not call it PASS until terminal success.
- Search Browser Regression 5/5, Lite Gateway 652 passed / 2 warnings on Python 3.12, 3.13 and 3.14, repository tests 137 + 13 subtests, deploy preflight/six-layer offline smoke, ARM64 inference and Graphify pilot passed on the preceding exact implementation checkpoint. These results are recorded in the review/master plan.
- Static analysis on the unchanged runtime source previously passed: Ruff exit 0; Bandit advisory findings (0 high, 2 medium, 20 low); Semgrep exit 0 with findings triaged. The current closeout run skipped optional static analysis; this is not represented as a fresh pass.

## EXACT CURRENT ARTIFACTS
- Quality sentinels run: https://github.com/DorpNay/skills-github-pages/actions/runs/52973495540 (Chromium job rerun currently running).
- Model/Gateway smoke: https://github.com/DorpNay/skills-github-pages/actions/runs/52973495666 — PASS.
- Server Release Pack: https://github.com/DorpNay/skills-github-pages/actions/runs/52973495588 — PASS.
- Pages build/deploy: https://github.com/DorpNay/skills-github-pages/actions/runs/52973493525 — PASS.
- Source pack artifact: https://github.com/DorpNay/skills-github-pages/actions/runs/52973495588/artifacts/18332123932 (2,603,470 bytes).
- Runtime pack artifact: https://github.com/DorpNay/skills-github-pages/actions/runs/52973495588/artifacts/18333622348 (7,173,948,247 bytes).
- Both artifact names are bound to exact source SHA `157c33a8fae4ecd20ce290b5fbd0ccf2ab37e0e8`; download both from the same successful run.

## OPEN / OWNER-GATED
- Install the exact-SHA source/runtime pair on the chosen owner VM; configure secrets on that host only.
- Verify authenticated owner-host 4B inference, real SearXNG search, bounded worker and 2B helper opt-in.
- Configure optional domain/DNS/Tunnel and connect the published Pages UI to the owner's Gateway.
- Verify clean-profile export/import, project/user scope isolation and storage recovery on the target browser.
- Physically verify iOS/Safari microphone, files and half-duplex voice.
- No VPS, DNS, Tunnel, billing, production secrets or owner resources were changed by this session.

## NEXT
1. Poll the Chromium job in quality run `52973495540`, job `164099777188`. Confirm both built-app and actual published-site steps finish successfully.
2. If it fails, inspect the job logs and fix only the demonstrated root cause; rerun final exact-SHA acceptance.
3. Then follow `OWNER.md`, `docs/OWNER_QUICKSTART_RU.md` and `docs/OWNER_DEPLOYMENT_RUNBOOK_RU.md` to perform the owner-controlled VM, secret, DNS/Tunnel and physical-device steps.
