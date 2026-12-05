# aLandi — NOW / live checkpoint

## Repository and authority
- **Main at snapshot start:** `385c690a528b5e225967d0aca2f9dfbcec2e2da8`; this NOW-only commit advances main by one documentation checkpoint. UI/browser code checkpoint: `e628c67c7d7ecfd2d6c1b12c459a75012c4dc099`. Gateway/OpenAPI/codegen checkpoint: `caeb7a0c3f597cf4a137a2b3b3552d42aa6944b1`. P5 manifest/validator/test checkpoint: `46232c40c2f771ea39f3229828ce22478e276aed`.
- **Binding contract:** live root `AGENTS.md` v6.0. Uploaded AGENTS v4.0 is a stale mirror; README and master plan now point to v6.0.
- **Queue:** no open PRs. Open issues #111, #197, #198.
- **Owner gates:** no VPS/SSH/SCP, DNS, Tunnel, Cloudflare Access, firewall, secrets, permissions, billing, main-model download or server deployment performed. Pages auto-publish only; no manual deploy or Pages workflow/settings changes.

## P0 — landing and browser acceptance
- Bilingual static Jekyll/Pages shell remains the public UI; Pages is not a backend.
- Quality run #47519906391 on UI SHA `e628c67c7d7ecfd2d6c1b12c459a75012c4dc099`: Context, Jekyll, Integrity, root-app boot/interaction smoke and Security sentinels succeeded. Real Chromium built-app exercise remained `IN_PROGRESS`; published-site Chromium stage had not started at last check. Earlier run #47518656972 was cancelled and is not a pass. **P0 browser acceptance is not VERIFIED.**
- Pages build #47522236520 on main SHA `421c5be8b347a826e9ab8d73f5aa64e2ef3cab18` succeeded. This is build evidence, not live published-site browser acceptance.

## P2 — Direct Chat and contracts
- **MIR-01 — IMPLEMENTED, NOT VERIFIED:** alternate provider/model routing requires fresh one-request consent bound to exact serialized body, destination/provider/model/endpoint and data-scope ID; 60-second expiry, no persistence, fail-closed without consent/WebCrypto. Decline restores draft/attachments/route. Personal memory remains aServi-only; no cross-provider attachment fallback. Full RU/EN Chromium and published-site acceptance remains open.
- **MIR-02 — PARTIAL / IMPLEMENTED:** strict versioned Pydantic Direct Chat + AgentRun contracts, typed event-page/SSE envelopes and private OpenAPI 3.1.2 export. Existing `index.md` fetch bridge is the sole browser lifecycle owner: durable local text-only turns, idempotency, status/replay, persisted event cursor, cross-tab recovery, cancellation and partial-output preservation. Request binding uses SHA-256; turn IDs require WebCrypto secure randomness; insecure non-loopback HTTP and redirects are rejected; recovery state must persist before POST. Storage/WebCrypto failure fails closed. A duplicate experimental transport was removed.
- Gateway run #47519226103 on SHA `caeb7a0c3f597cf4a137a2b3b3552d42aa6944b1`: Python 3.12/3.13/3.14 contract/security suites and pinned Hey API types-only generation/double-run/strict TypeScript compile succeeded. Generated type artifact #15932780093 is short-lived CI output, not a committed runtime client; transitive npm dependencies are not lockfile-pinned.
- **P5 manifest/validator tests:** Lite Gateway Tests #47521573695 passed on SHA `46232c40c2f771ea39f3229828ce22478e276aed`, including VAD/Tesseract file-hash drift and missing-hash regressions. License and Artifact Provenance Gate #47522237635 passed on SHA `421c5be8b347a826e9ab8d73f5aa64e2ef3cab18`.
- **Still open:** shared Python/TypeScript fixtures, generated-type consumption/lockfile strategy, exact-head browser acceptance and remaining Gateway route inventory.

## P5 — server pack, model assets and Offline Core
- **Latest verified Server Release Pack:** run #47522237708, source SHA `421c5be8b347a826e9ab8d73f5aa64e2ef3cab18`, artifact #15933887405, 656,315 B, ZIP SHA-256 `c2af5460b53d57c480f960a819e8d918aae5fb1e97a63c0403143b2a8edba9af`, expiry 2027-03-05 12:55:49 UTC. Downloaded to this session and verified: outer digest, internal `SHA256SUMS`, SOURCE binding, `server_pack.py verify` and non-mutating installer dry-run passed. It contains source/UI/Gateway/manifests/scripts and the owner runbook, but no model weights, secrets, user data or host state. No server was changed.
- **Support-assets — STAGING SUCCESS, NOT OFFLINE CORE:** completed run #47521710196 on SHA `46232c40c2f771ea39f3229828ce22478e276aed`:
  - bootstrap #15933841226 — 115,753 B; SHA-256 `d08be9ed4ff84f38097dba4529d1f1921af81e2eca2dcf417121606c787e9aa8`
  - runtime/speech #15933792240 — 8,593,173,212 B; SHA-256 `5134c6cfe5e5f81a5aeb4151c35f59463ef2af510f8f5c1375fbfe6df932372e`
  - helpers/server-runtime #15933322195 — 5,157,355,796 B; SHA-256 `aee9276ab98d5710fba737e20753fb142867363c4ae5b369493142c3b5c518ed`
  - Total 13,750,644,761 B; 90-day expiry 2027-03-05 12:49:41 UTC. Bootstrap ZIP downloaded and its `SHA256SUMS` passed; large archives were not downloaded in this session. Refreshed pack run #47521805118 is packaging current docs; #47522237686 is queued against the observed-size/source-provenance manifest. Use the newest successful run, not the older pack.
- **Full external non-Ollama model cache:** run #47521475596 succeeded; artifact #15933392213, 8,568,886,108 B, SHA-256 `e9db467be7f1bac5f6d5d2c5b7c7a729838622be37a055764d0fe5136c8e0b9e`, expires 2027-01-04 12:48:35 UTC. It contains all enabled non-Ollama artifacts, including the optional Qwen3.5-4B base comparator and helper models. The deployable support-assets bundle intentionally excludes the comparator. It is separate from the 13.75-GB support-assets pack.
- **Main model:** owner-supplied Qwen3.5-4B checkpoint is intentionally excluded. The base comparator is optional, not required for launch.
- **Offline Core mini — CANDIDATE_NOT_SHIPPABLE:** 13 components; 5,145,162,768 B known candidate payload; no single archive or proven offline first-run. Ollama runtime archive, Whisper weights, Piper runtime/voices, Python cache, OpenShell and helper model archives have pinned SHA-256/archive provenance. VAD and ENG/RUS/THA Tesseract traineddata now have exact per-file SHA-256 bound across `artifacts.manifest.json`, `offline-core-mini.manifest.json` and `runtime-stack.lock.json`. Remaining blockers: ONNX Runtime CPU pin/install; built whisper-cli and FFmpeg/ffprobe/C++/CMake closure; Tesseract 5.5.5 engine and Leptonica/shared libraries; install/removal/rollback; target-host RAM/latency/device proof; network-denied acceptance.
- **Runtime freshness decision (2026-12-05):** upstream Ollama v0.40.21 vs pinned v0.40.16; whisper.cpp v1.9.6 vs v1.9.5; Tesseract v5.5.5 vs v5.5.4; Piper v1.9.0 vs v1.8.0. Pins remain until target-host/quality proof; Tesseract 5.5.5 is a priority before OCR activation due security fixes. Sources/verdicts are in `INTEL.md`.
- **Portability:** Git bundle and versioned server releases are separate from owner state. Secrets, SQLite/WAL data, encryption keys and Ollama blobs require owner-controlled backups; no such data was copied or transferred.

## P8 — host and release gates
- Target VPS OS/architecture/RAM/disk/Ollama/auth/Caddy/ingress remain uninspected. Reference Python caches are Ubuntu 24.04 x86_64 / CPython ABI-specific; do not use on another platform without preflight.
- Runbook is inside the verified server pack and in `docs/OWNER_DEPLOYMENT_RUNBOOK_RU.md`. Owner performs server, DNS, tunnel, secrets, firewall, permissions and deployment actions.

## Canonical next order
1. Let the exact-head Chromium and refreshed support-assets runs finish; record their actual outcomes and artifact IDs.
2. Close P0 built-app/published-site browser defects; do not mark MIR-01/P0 verified before the full browser ladder passes.
3. Continue P5 runtime closure only against the declared target platform; do not call staged assets an autonomous Offline Core.
