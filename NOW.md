# aLandi — NOW / live checkpoint

## Repository and authority
- **Main at snapshot start:** `53cfe632c38bfaf40a3dc1bdaa377da8052978c7`; this checkpoint updates docs/manifests and CI path filters and adds one RU/EN UI regression.
- **Binding contract:** live root `AGENTS.md` v6.0. Uploaded `AGENTS.md` v4.0 is a stale mirror.
- **Queue:** 0 open PRs. Open issues #111, #197, #198.
- **Owner gates:** no VPS/SSH/SCP, DNS, Tunnel, Cloudflare Access, firewall, secrets, permissions, billing, main-model download or server deployment performed. Pages auto-publishes; no manual deploy or Pages workflow/settings changes.

## P0 — landing and browser acceptance
- Public UI remains the bilingual static Jekyll/Pages root client; Pages is not a backend.
- Quality run #47526431350 is queued on SHA `53cfe632c38bfaf40a3dc1bdaa377da8052978c7`. The quality workflow now lets main push runs finish; only superseded PR runs may be cancelled. This checkpoint adds a context-meter regression and triggers a new exact-head Chromium + published-site run.
- Earlier quality run #47525426321 on SHA `afd763fa1df63b977b75f7e8bfc90168a0da11ee` was cancelled during Chromium; its Jekyll, Context, Integrity, Security and root-app smoke jobs passed, but cancellation is not a browser pass. **P0 is not VERIFIED** until the exact-main Chromium and published-site ladder completes.

## P2 — Direct Chat and context
- **MIR-01 — IMPLEMENTED, NOT VERIFIED:** alternate provider/model routing requires fresh one-request consent bound to exact request, destination/provider/model/endpoint and data-scope; 60-second expiry, no persistence, fail-closed without consent/WebCrypto. Personal memory remains aServi-only.
- **MIR-02 — IMPLEMENTED SLICE:** ordinary no-tool Direct Chat streams; durable turns use stable chat/turn IDs, idempotency, encrypted payload vault, sequenced events, SSE replay/cursor, cancellation and cross-tab arbitration. RU/EN tests cover non-current-chat recovery, overlapping and cross-tab recovery, interrupted partial output and one-active-turn behavior.
- **2026-12-05 recovery fix:** ambiguous 5xx/timeout-like/conflict responses retain the exact turn ID and request fingerprint; explicit pre-commit rejection statuses clear it. Reload status/SSE recovery reuses the original idempotency key and never reposts the prompt. RU/EN regression simulates durable commit followed by 503 and asserts one POST. Commits `84b56db7` and `afd763fa`; exact-head browser result pending.
- **P2.15 context:** client stores only metadata/digests, shows omitted-history and current-turn budget-overflow warnings in RU/EN, and distinguishes compaction from truncation. Estimator remains heuristic (`characters/1.25`); exact provider tokenizers, image/audio token accounting, Source Vault/Notebook BlockRefs and stale-source invalidation remain open.
- **Still open:** divergent sibling-tab history resolution, exact-main Chromium and published-site RU/EN/mobile acceptance, owner Gateway/model checks, edit/branch/regenerate and full context-source lifecycle. PR #199 was closed unmerged; useful recovery tests are now on main.

## P5 — server pack, model assets and Offline Core
- **Server Release Pack:** run #47525497250, source SHA `526b00cfe24a683e24b774a646fa06e56a16e4cc`, artifact #15934234788, 664,987 B, SHA-256 `faecddfc3b2dc00bca9946a7764691de58d851b215b8bd5dc3df27a6bf089d83`, expires 2027-03-05 13:31:50 UTC. Downloaded and verified in this session: outer digest, internal SHA256SUMS, SOURCE binding, `server_pack.py verify --archive`, `verify --pack-root` and isolated install dry-run passed. No model weights, secrets or user data are included.
- **Support-assets:** run #47525497289, same source SHA `526b00cfe24a683e24b774a646fa06e56a16e4cc`; three artifacts:
  - bootstrap #15935251394 — 127,387 B; SHA-256 `af4e13803b2ab3da343ecd8cc4819bdedd4a56fabff8b458ab1b4a3aa7109d39`
  - runtime/speech #15935276975 — 8,637,192,833 B; SHA-256 `532f65a8922b309c41c958be400fa0ec0d7e2832bb0125fecb32507331cb56b6`
  - helpers/server-runtime #15934959184 — 5,157,355,768 B; SHA-256 `4ca2964a484f00fd3f398e9d144f77cd69d3ba9a950752164f9856ce646c4183`
  - Total ZIP 13,794,675,988 B (~13.79 GB / 12.85 GiB); 90-day expiry 2027-03-05 13:31:50 UTC. Bootstrap ZIP downloaded and its internal SHA256SUMS passed; large archives were not downloaded.
- **VAD runtime:** CI built a 44,010,743 B five-wheel CPU wheelhouse for CPython 3.12 / Ubuntu 24.04 x86_64, installed it offline, and opened the pinned Silero ONNX graph with CPUExecutionProvider. This is CI packaging evidence, not owner-host install/activation.
- **Offline Core mini — CANDIDATE_NOT_SHIPPABLE:** 14 components; 5,172,942,979 B known pinned payload, excluding transitive wheelhouse overhead. No single archive or network-denied product acceptance. Missing whisper-cli/FFmpeg/ffprobe closure, Tesseract 5.5.5 engine + Leptonica/shared libraries, target-host fit, final license closure and reversible install/removal/rollback.
- **Full external non-Ollama cache:** run #47521475596, artifact #15933392213, 8,568,886,108 B, SHA-256 `e9db467be7f1bac5f6d5d2c5b7c7a729838622be37a055764d0fe5136c8e0b9e`, expires 2027-01-04. Includes evaluation-only Qwen3.5-4B base comparator; not part of deployable support-assets.
- **Transfer:** latest common successful pair is source SHA `526b00cfe24a683e24b774a646fa06e56a16e4cc` (server run #47525497250 + support run #47525497289). `scripts/download_server_transfer_set.py` selects a matched pair and verifies all four artifacts; it creates a transfer directory, not a single compressed Offline Core installer.

## P8 — host and release gates
- Target VPS OS/architecture/RAM/disk/Ollama/auth/Caddy/ingress remain uninspected. Python caches target Ubuntu 24.04 x86_64 and their pinned CPython ABIs; verify host preflight before use.
- Owner runbook is inside the Server Release Pack. Owner performs server, DNS, tunnel, secrets, firewall, permissions and deployment actions.

## Canonical next order
1. Let the exact-head Quality Sentinels Chromium + published-site run finish; record the actual conclusion and failing tests, if any.
2. Let the new manifest/runbook pack builds finish and use only the newest common successful server/support SHA for transfer.
3. Continue Whisper/Tesseract runtime closure and Offline Core mini acceptance; do not call staged assets an autonomous product.
