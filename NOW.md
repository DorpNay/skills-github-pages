# aLandi — NOW / checkpoint для немедленного продолжения

## 2026-11-30 — P2 Direct Chat delivery
- Implementation HEAD before this documentation commit: `5f790eb9f2ae657f49d04ed6463a1f3d6a777708`.
- **IMPLEMENTED, not VERIFIED:** Direct Chat turn API + encrypted AgentRun payloads/events + browser bridge and reload replay; text-only, no tools.
- Privacy/lifecycle: payload text encrypted at rest; content-free event metadata; idempotent turn IDs; one active turn per conversation; cancel endpoint; restart fences orphaned turns.
- Limits: browser resumes from event sequence 0 (server cursor API exists; client cursor persistence is pending); vision/tools/agent tasks stay on their separate paths.
- **OPEN:** exact-HEAD Gateway CI, RU/EN browser acceptance, owner Gateway/server and device checks. No production-server readiness claim.
- **NEXT:** confirm the Gateway/browser slice, then continue P2 state continuity and P3 real agent orchestration.

Срез: 2026-11-29 · repo `DorpNay/skills-github-pages` · branch `main`
Code/test checkpoint: `bd203f4433b1212b831de442b1f54416dfcef49a`; previous docs parent `58bcff2b60410ac5968c44d7eeee2e7eb31700db`; last functional source SHA `4de57fc4b708bd15cabe32cae11199923119dac6`.
Canon: AGENTS.md v4.0 · P0–P8: `docs/ALANDI_MASTER_PLAN_RU.md` · sources/licenses: `INTEL.md`.

## Owner gates and invariants
- Main-first, exact parent + guarded fast-forward; no force-push/rebase/reset.
- No unscoped merge/close PR, destructive delete, branch delete, manual Pages deploy, Pages workflow/settings, DNS/Tunnel/host/firewall/secrets/permissions, billing.
- Pages auto-publish protected; normal main commit may trigger standard publication.
- Direct Chat is default; no silent provider/model fallback; private prompt/file/voice stays local unless explicit consent.
- Largest main chat model is owner-supplied; do not download. No private/heavy/unlicensed assets in Git/Pages.
- VERIFIED only on exact SHA + named environment; CI, Pages, live browser, owner server/model and native device are separate evidence.

## Priority and implementation
- **Owner priority 2026-11-29:** P2 Direct Chat 2.0 together with P0 visual/UI/site/interaction surface. Preserve P0 release blockers; deliver Direct Chat as end-to-end slices. Issue #198.
- **P2 Slice A IMPLEMENTED:** normal direct no-tool turns request `stream:true`; browser parses SSE and updates assistant bubble incrementally; partial text is retained on abort/error/truncation; retry shown; no route replay after visible text; JSON response fallback preserved; search/tool/research and image paths remain unchanged. Safe final Markdown render, concise lifecycle status, no token-by-token aria-live, follow-to-latest only while user is near bottom.
- E2E added: successful SSE response and incomplete-stream partial recovery; EN status path included. No cancellation-after-first-token test yet. Existing Gateway supports SSE and has upstream cancellation tests; ordinary Direct Chat server-side replay is not implemented.
- Code/test commits: `6faa76a3be7c8d896d303c4ba618801f934107f9`, `c4a49b081a337303f197a0b197ad71c350c98d49`, `4de57fc4b708bd15cabe32cae11199923119dac6`, `bd203f4433b1212b831de442b1f54416dfcef49a`.
- Next P2 slices: (B) durable turn identity/idempotency/replay/reconnect using existing Gateway/SQLite patterns; (C) bounded provenance-aware context and privacy; (D) composer/drafts/attachments/message versions; (E) route/model diagnostics; (F) integrated research/AgentRun/Coding work surface and responsive visual/accessibility finish.
- P3 AgentRun journal/replay partial; reuse it, do not create a second event store. P4 source/artifact lifecycle partial. P5 Offline Core mini-edition is specified, not implemented; full portability separate; issue #197. P6 Qwen3-TTS is evaluation candidate only, not production voice.
- Support-assets archives (~14.15 GB) are auxiliary assets only, not Offline Core or full installer; preserve and do not duplicate.

## External-source decisions (reviewed 2026-11-29)
- TanStack AI streaming: ADAPT SSE lifecycle, abort propagation, truncation/backpressure; no framework dependency.
- Vercel Chat SDK 4.45.0: INSPIRE typed events and bounded rendering; hidden reasoning is never surfaced.
- LibreChat 0.8.8 (2026-09-30): INSPIRE steer/queue/approval, context/tool timing/traces; enable only with durable state.
- OpenAI Agents JS 0.22.0-alpha.2 (2026-11-08): DEFER runtime; INSPIRE typed interruption, exact-step steering, budgets and reconciliation.
- OpenAI human-review docs: ADAPT same-run pause/approve/resume for side-effecting tools.
- Evidence and verdicts: `INTEL.md`; acceptance: P2.13–P2.21 and `docs/CHAT_SETTINGS_INFORMATION_ARCHITECTURE_RU.md`.

## Queues and checks
- Open PR #195, PR #187, issue #111, issue #197 and new issue #198. No PR merged/closed.
- Exact code/test SHA `bd203f4433b1212b831de442b1f54416dfcef49a`: Pages build/deploy SUCCESS (run #46270219601); Graphify SUCCESS (#46270219993); Integrity, Security, Context, root-app smoke and Jekyll SUCCESS in Quality run #46270220030. Real Chromium regression still IN_PROGRESS; published-site browser step is pending. Do not claim VERIFIED.
- Agent Relay search for `Direct Chat streaming aLandi` returned no shared sessions; no parallel agent work claimed.
- No owner server/model, host, DNS/Tunnel, secrets or native device actions performed.

## Next step
1. Finish the exact-head Chromium/published-site gate for Slice A; repair only evidence-backed failures.
2. Implement P2 Slice B with stable turn IDs, idempotency, single-active-turn and replay/reconnect on existing SQLite/Gateway foundations.
3. Continue P0 UI blockers and P5 #197 in the canonical registry; keep owner-only infra gates untouched.
