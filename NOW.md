# aLandi — NOW / live checkpoint

## Repository and authority
- **Main at checkpoint start:** `51e626be4e6103d616439e29591947953593285c`; this checkpoint records the Direct Chat cross-tab fallback and its source review.
- **Binding contract:** live root `AGENTS.md` v6.0. `NOW.md` is a short operational pointer; `docs/ALANDI_MASTER_PLAN_RU.md` remains the sole P0–P8 acceptance registry.
- **Queue:** 0 open PRs. Open issues #111 (release), #197 (Offline Core/portability), #198 (Direct Chat).
- **Owner gates:** no VPS/SSH/SCP, DNS, Tunnel, Cloudflare Access, firewall, secrets, permissions, billing, main-model download or server deployment performed. Pages auto-publishes; no manual deploy or Pages workflow/settings changes.

## P0 — landing and browser acceptance
- Public UI is the bilingual static Jekyll/Pages root client; Pages is not a backend.
- Quality Sentinels #47527271143 is pending on exact checkpoint SHA `51e626be4e6103d616439e29591947953593285c`; it includes the new P2 browser regressions and the full Chromium/published-site ladder. Do not infer pass from a pending run.
- Pages build/deployment #47527270105 passed; Graphify #47527271057 passed; License and Artifact Provenance Gate #47527271160 passed. These do not replace browser acceptance.
- **P0 remains NOT VERIFIED** until the exact-main Chromium and published-site ladder completes, including responsive RU/EN and accessibility evidence.

## P2 — Direct Chat
- Ordinary no-tool Direct Chat streams. Durable first-party text turns use stable chat/turn IDs, idempotency, encrypted payload vault, sequenced events, SSE replay/cursor, cancellation, restart fencing and recovery without reposting prompts.
- Context manifest stores metadata/digests, not message bodies; UI reports omitted history and current-turn budget overflow. Estimator is still heuristic; exact model tokenizers, multimodal accounting, Source Vault/Notebook BlockRefs and stale-source invalidation remain open.
- **Cross-tab fallback IMPLEMENTED:** commits `0d9e1efc31cb553aea23a3f1091964d912d151e7` and `16b88478f2f8b7b239f08f0609cf0db9035328f4` add IndexedDB lease coordination when Web Locks are absent, shared by sends and replay recovery; no IndexedDB/secure randomness means fail closed. Regression tests are included.
- **Verification:** Quality Sentinels #47527271143 is pending on SHA `51e626be4e6103d616439e29591947953593285c`; cross-tab fallback is IMPLEMENTED, NOT VERIFIED until Chromium passes.
- Still open: divergent sibling-tab history resolution, edit/branch/version/regenerate, full context-source lifecycle, complete mobile/accessibility browser matrix, owner Gateway/model acceptance.

## P5 — Offline Core and portability
- Server Release Pack #47527271131 passed on SHA `51e626be4e6103d616439e29591947953593285c`; support-assets run #47527271129 is still in progress. Use only artifacts from a successful exact-SHA run.
- Offline Core mini remains `CANDIDATE_NOT_SHIPPABLE`: 14 components / 5,172,942,979 B known payload; no single archive or network-denied first-run. Open runtime closure includes Whisper CLI/FFmpeg, Tesseract engine + libraries, final license closure, reversible install/removal/rollback and target-host resource/device proof.
- Support-assets and Server Release Pack are delivery inputs, not the Offline Core product and not an installed server. Full-product portability remains separate from mini-edition acceptance.

## P8 — release and owner gates
- Target VPS OS/architecture/RAM/disk/Ollama/auth/Caddy/ingress remain uninspected. Live host, real-device voice, owner credentials and branch ruleset configuration require owner/environment evidence.

## Canonical next actions
1. Finish the exact-SHA Quality Sentinels Chromium + published-site ladder and fix any first causal failure.
2. Continue the P0 browser matrix and P2 continuity/context gaps while P5 support-assets builds independently.
3. Continue P5 runtime closure and implement the compact mini-edition archive/install lifecycle only when its actual component closure is ready; do not relabel staging packs as Offline Core.
