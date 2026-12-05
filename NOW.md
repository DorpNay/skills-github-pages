# aLandi — NOW / live checkpoint

## Repository and authority
- **Main at checkpoint start:** `77fa24c3908c7f30f11d9e40958a7ce58e507e71`; this checkpoint records the Direct Chat IndexedDB fallback and its regression coverage.
- **Binding contract:** live root `AGENTS.md` v6.0. `docs/ALANDI_MASTER_PLAN_RU.md` is the sole P0–P8 acceptance registry; `INTEL.md` records reviewed upstream sources and verdicts.
- **Queue:** 0 open PRs. Open issues #111 (release), #197 (Offline Core/portability), #198 (Direct Chat).
- **Owner gates:** no VPS/SSH/SCP, DNS, Tunnel, Cloudflare Access, firewall, secrets, permissions, billing, main-model download or server deployment performed. Pages auto-publishes; no manual deploy or Pages workflow/settings changes.

## P0 — landing and browser acceptance
- Public UI remains the bilingual static Jekyll/Pages root client; Pages is not a backend.
- Pages build/deployment #47527552763 passed on exact SHA `77fa24c3908c7f30f11d9e40958a7ce58e507e71`; Graphify #47527553522 passed on the same SHA.
- Quality Sentinels #47527553621 is pending on the exact SHA. The Chromium job is queued behind older run #47525936400, whose built-app Chromium step remains in progress; no browser or published-site pass is claimed.
- **P0 is NOT VERIFIED** until the exact-main Chromium and published-site ladder completes, including responsive RU/EN and accessibility evidence.

## P2 — Direct Chat
- Ordinary no-tool Direct Chat streams. Durable first-party text turns use stable chat/turn IDs, idempotency, encrypted payload vault, sequenced events, SSE replay/cursor, cancellation, restart fencing and recovery without reposting prompts.
- Context manifest stores metadata/digests, not message bodies; UI reports omitted history and current-turn budget overflow. Estimator is heuristic; exact model tokenizers, multimodal accounting, Source Vault/Notebook BlockRefs and stale-source invalidation remain open.
- **Cross-tab fallback IMPLEMENTED:** commits `0d9e1efc31cb553aea23a3f1091964d912d151e7` and `16b88478f2f8b7b239f08f0609cf0db9035328f4` add IndexedDB lease coordination when Web Locks are absent, shared by sends and replay recovery; unavailable IndexedDB/secure randomness fails closed. Commit `77fa24c3908c7f30f11d9e40958a7ce58e507e71` adds lease-cleanup regression coverage.
- **Verification pending:** Quality Sentinels #47527553621 must run the new fallback, cleanup and fail-closed regressions in Chromium on exact SHA. Do not mark VERIFIED until it passes.
- Still open: divergent sibling-tab history resolution, edit/branch/version/regenerate, full context-source lifecycle, complete mobile/accessibility browser matrix, owner Gateway/model acceptance.

## P5 — Offline Core and portability
- Server Release Pack #47527271131 passed on SHA `51e626be4e6103d616439e29591947953593285c`; support-assets run #47527271129 is still in progress on that older SHA. Neither is a current-HEAD matched transfer set.
- Offline Core mini remains `CANDIDATE_NOT_SHIPPABLE`: 14 components / 5,172,942,979 B known payload; no single archive or network-denied first-run. Open runtime closure includes Whisper CLI/FFmpeg, Tesseract engine + libraries, final license closure, reversible install/removal/rollback and target-host resource/device proof.
- Support-assets and Server Release Pack are delivery inputs, not the Offline Core product and not an installed server. Full-product portability remains separate from mini-edition acceptance.

## P8 — release and owner gates
- Target VPS OS/architecture/RAM/disk/Ollama/auth/Caddy/ingress remain uninspected. Live host, real-device voice, owner credentials and branch ruleset configuration require owner/environment evidence.

## Canonical next actions
1. Resolve the queued exact-SHA Quality Sentinels Chromium run; fix the first causal browser regression, then complete the published-site ladder.
2. Continue P0 browser acceptance and P2 divergent-history / edit-branch-regenerate / context-source work while P5 runtime packaging proceeds independently.
3. Continue P5 runtime closure and implement the compact mini-edition archive/install lifecycle only when its actual component closure is ready; never relabel staging packs as Offline Core.
