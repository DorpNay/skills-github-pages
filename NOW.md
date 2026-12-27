# aLandi — NOW

**Repository:** DorpNay/skills-github-pages · **Branch:** main
**Latest implementation SHA:** `29c574a93b49b6bbe98bb3f3db2ef5ab827fed74` (local model golden-evaluation gate, workflow corrections, server handoff reconciliation). This NOW checkpoint is documentation-only; read the exact current `main` SHA from GitHub before treating an artifact as final.
**Runtime/application source SHA:** `1d334b9c2269a7e4ee49b9f2a6a7d32182fe7da7`
**Runtime source of truth:** `index.md`, `assets/js/landing-app.js`, `assets/css/landing-app.css`
**Runtime source of truth:** `index.md`, `assets/js/landing-app.js`, `assets/css/landing-app.css`.
**Status:** Landing Core implementation remains substantially present; E1.30 is open only for exact-SHA consolidated acceptance and owner-host/device gates. Direct Chat has the evidence-first Core Prompt, durable streaming lifecycle, Fast/Thorough and request-scoped Internet control. The new authenticated local-model quality gate exercises 4B arithmetic, RU output, factual restraint, multi-turn recall, Thorough reasoning and a bounded tool call; it exercises the 2B model through its actual JSON-schema memory-helper route and secret filtering. The final exact-SHA run must pass before marking these new probes VERIFIED. Server/Gateway owner-host, live search, clean-profile transfer and physical-device acceptance remain owner-gated.

## This finalization pass — 2026-12-27
- Reconciled Offline Core candidate payload inventory: computed `8,248,231,083` bytes; stale total differed by 2,114 bytes. Manifest fix is committed and the full Gateway matrix passed on SHA `b693932699ffd27aa830eba4ff247781fa886939` (Python 3.12/3.13/3.14, repository regressions, deployment preflight, deterministic six-layer eval).
- Added a bilingual evidence-first Core System Prompt to Direct Chat. It instructs direct answers, language matching, factual honesty, uncertainty disclosure, search toggle compliance, citation provenance, untrusted retrieval handling and explicit chat/project/personal scope. User prompt remains additive preferences; research/workflow overrides retain the core contract.
- Confirmed local Ollama reasoning mapping: Fast `reasoning_effort=none`, Thorough `high` for selected Qwen3.5 abliterated model; official Ollama compatibility maps these through model metadata to the native thinking control. No unsupported `think` field is sent to OpenAI-compatible `/v1/chat/completions`.
- Added browser contract regression requiring the exact model, evidence-first system prompt and distinct Fast/Thorough effort in Direct Chat. The aServi fixture now models OPTIONS, `/healthz`, `/v1/models`, the actual model-probe `POST /v1/chat/completions`, chat turn POST and SSE streaming.

- Added `gateway/evals/local_chat_quality.py` and focused unit tests. The x86_64 Gateway smoke now checks five deterministic 4B dialogue cases, one bounded `delegate_agent_task` call, and the 2B project-memory helper route with a synthetic secret-filter fixture. This tests the helper in its intended role rather than pretending it is a second general chat model.
- Pinned the ARM64 Ollama smoke to the same 0.40.16 runtime and the same one-model/one-parallel/4096-context baseline as x86_64. Exact-SHA model/Gateway workflow rerun is pending.
- Corrected the owner runbook and INTEL bundle inventory: the 7,173,948,247-byte runtime contains 27 hash-locked Python wheels and preloaded SearXNG/Valkey OCI images as well as Ollama and both model packages. Docker Engine/Compose, Python 3.12 interpreter, Caddy, cloudflared, credentials and live databases remain explicit host/owner provisioning; they are not falsely counted as bundled.
- Refreshed relevant model/runtime decisions from the existing Exa research catalogue and official Ollama, FastAPI and Cloudflare documentation. The streaming parser already rejects missing `[DONE]`; upstream cancellation cleanup is already present, so no redundant framework was added.
- Added and validated `scripts/install_server_runtime_bundle.sh`: SHA-binds source + runtime artifacts, verifies all runtime files, checks Ubuntu 24.04 x86_64/Ollama 0.40.16/4B+2B provenance, installs Ollama loopback-only and both exact registry packages, verifies installed blob SHA-256, starts the service, and checks model tags. It does not run inference or enable helper routing.
- Expanded the companion runtime to include a hash-locked Python 3.12 wheelhouse plus preloaded SearXNG/Valkey OCI images. Compose now uses the preloaded `alandi-pinned` tags with `pull_policy: never`; owner runbook loads the OCI archive and installs dependencies with `uv pip sync --offline --no-index --find-links --require-hashes` from the exported requirements file. A PyPI-generated `uv.lock` can retain remote wheel URLs; the lock is used to export exact pins/hashes, while the target install consumes the local requirements export. Runtime SOURCE records wheel count/requirements SHA and image IDs/RepoDigests; installer validates these assets.
- Updated generated `PACK_README_RU.md` in `scripts/server_pack.py` so it correctly describes the paired runtime artifact, offline wheelhouse, OCI image load and one-command model installer; added a regression protecting the generated handoff text.
- Tightened runtime verification: installer checks requirements SHA-256, actual wheel count and OCI image lock against runtime SOURCE.json. Owner runbook verifies Docker-loaded SearXNG/Valkey image IDs and RepoDigests before Compose startup.
- Server pack regression on SHA `4c0404be99296a0ad1a4d7da9a40a9e91d8a8968` exposed an outdated validator still requiring the old remote SearXNG digest and mutable Valkey tag. Updated `scripts/server_pack.py` to require the new local preloaded tags and `pull_policy: never` in commit `0998141`; exact-SHA rerun pending.
- Updated owner runbook and quickstart to use the single verified installer and distinguish the two same-SHA artifacts. Source pack remains a small source/config package; companion runtime now carries inference runtime/models, Python wheelhouse and search OCI images. Docker Engine, host Python, Caddy/cloudflared, secrets and live databases remain owner provisioning; optional ASR/TTS/OCR/embedding/knowledge packages are not silently claimed as Stage 1 runtime.
- External research used: repository `docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md` and `MODEL_INTERACTION_ARCHITECTURE_AND_IMPROVEMENTS_RU.md` (MIR-01/MIR-09); official Ollama v0.40.16 source/API docs; FastAPI StreamingResponse/disconnect docs; Cloudflare Tunnel docs; Chrome Modern Web Guidance and web.dev sources already indexed in INTEL.md. Reuse disposition is COPY/ADAPT/KEEP/DEFER; no parallel Base44 app or Cloudflare resource created.
- Connected tools checked: GitHub source/workflows/artifacts, Context7, Exa, Context.dev, Cloudflare docs/account read, Base44, Hercules and Agent Relay. Base44/Hercules apps lists are empty; Cloudflare account has no Pages/Workers/Tunnels; Agent Relay shared-session search had no matching session and Replicas is not connected. No external service/account/production resource was created.

## Current verification
- Quality workflow change: full Stage 1 Chromium acceptance now runs automatically on every `main` push and when NOW.md changes; the earlier opt-in/tag gate is removed. aServi smoke now models the actual POST /v1/chat/completions probe and subsequent GET /healthz. This final checkpoint triggers a fresh exact-SHA run.
- Previous exact-SHA Server Release run `52016065940` PASS on `b693932699ffd27aa830eba4ff247781fa886939`: both source pack and 6.8GB runtime artifact built successfully.
- Previous exact-SHA x86_64 and ARM64 model/Gateway smoke `52016065945` PASS on `b693932699ffd27aa830eba4ff247781fa886939`: x86_64 4B+2B authenticated Gateway inference; ARM64 4B inference. These are CI-host results, not owner VPS evidence.
- Gateway Lite run `52016065885` PASS on the same SHA across Python 3.12/3.13/3.14, repository tests, preflight and deterministic offline evaluation.
- License/provenance run `52016065960` PASS; Pages build/deploy run `52016064457` PASS on the same SHA.
- Latest full Chromium attempt `52016853781` on SHA `6d224adf950d8588c9653774036a2ff97eeb6536`: 27 tests passed; new Direct Chat contract test failed before sending because its mock lacked `/healthz`. The first fixture correction added `/healthz` but missed the preceding model-probe POST; logs identified this precisely. Both calls are now mocked in `9648722`; the final checkpoint below triggers exact-SHA reruns. Do not treat the previous run as PASS.
- Offline Core support artifacts are staging support packages only, not a complete standalone Offline Core installer; Stage 2 remains separate.
- Optional Lightpanda and static-analysis jobs were skipped, not PASS. The final consolidated exact-SHA CI is still required after the latest server dependency-closure and provenance checks.

## Architecture and capability boundaries
- Landing Core is the live online product and self-hosted Gateway integration. Offline Core is separate Stage 2; never treat the two as synonyms.
- Provider Hub is four Managed routes + Hugging Face BYOK + Anthropic disabled BYOK + Custom. xAI remains hidden legacy compatibility, not an approved visible card. No automatic key rotation or cross-provider fallback is claimed; fallback requires per-request user consent.
- aServi and third-party provider routing are mutually exclusive; project/chat context and local memory remain scoped.
- Internet Off blocks browser/Gateway web/search/fetch tools, not the network transport needed for remote model inference.
- Gateway AgentRun is a bounded worker, not a full isolated coding agent. Full per-project coding sandbox remains Stage 2.
- Root route source of truth is `index.md`; do not edit obsolete app entrypoints as substitutes.

## External source adaptations recorded in INTEL.md
- Chrome Modern Web Guidance: critical rendering path, content-first responsive navigation, menus/dialogs and natural interactions.
- web.dev: LCP and CLS optimisation.
- Impeccable and Anthropic frontend-design: concrete component critique, fresh-context interaction review, anti-pattern removal and robust states.
- Taste Skill, Hallmark and OpenUI were evaluated as inspiration/prototyping only; no redundant runtime, framework or dependency was added.
- Native popover/CSS anchor/focusgroup migration is deferred until real iOS/Safari keyboard/focus acceptance.

## Current verification
- Full Quality Sentinels run `51932620874` is running on verification SHA `609310fd6232ab751168b19118ec677493171bc0`. This verification commit adds the CSS path trigger and browser regression only; runtime source files are unchanged from `c4be4d640d6992b396e68ea5c059868371262273`.
- On run `51932620874`: Jekyll, Integrity, Security, Context and Published Pages release contract have passed; root boot smoke and full Chromium were still running at the last read. Lightpanda and full static analysis are optional/skipped, not PASS.
- Pages deployment PASS: run `51932619227`, SHA `609310fd6232ab751168b19118ec677493171bc0`.
- Server Release Pack PASS on runtime SHA `c4be4d640d6992b396e68ea5c059868371262273`: run `51932389612`, artifact `17906490308`, 2,544,388 bytes, SHA-256 `47eb37dddc71d36bf7ec068c5001d74221e498690d9676eef5159f08bb26e4d7`. ZIP and internal `SHA256SUMS` verified. It is a source package, not an installed Gateway.
- Gateway Lite PASS on runtime SHA `c4be4d64...`: run `51932389630`.
- Graphify PASS (advisory) on verification SHA `609310fd...`: run `51932620830`.
- Historical CI model evidence: earlier ARM64 Gateway/model smoke on CI host passed (run `51683666247`); it does not verify the owner VM.
- Earlier Lighthouse lab snapshot: Performance 61, Accessibility 100, Best Practices 92, SEO 100; median LCP 6.46 s, CLS 0.309, TBT 110 ms. This is old lab evidence, not field p75. Re-measure after first-screen changes.

## Environment and owner/device gates
- Cloudflare read-only inventory: 0 Pages projects, 0 Workers scripts and 0 Tunnels in the connected account; no Cloudflare resources were changed. Current architecture remains GitHub Pages + owner-hosted Gateway.
- Base44 account has 0 apps; no parallel frontend was created.
- Hostinger connection has no VPS. Agent Relay roster/spawn target discovery returned upstream 500; no agent launched. No Google Cloud/SSH connection is exposed in this session.
- Owner-host installation, real credentials, Ollama/model weights, live Gateway/model/search/worker round-trip, clean-profile recovery/project isolation, physical iOS/Safari, Files transfer and real microphone/speech remain BLOCKED on host/device access.
- No production host, DNS/Tunnel, secrets, paid resources or billing were changed.

**Next action:** finish the exact-SHA Chromium run; refresh the Server Release Pack at the final release SHA; then complete owner-host and physical-device gates through authorized connections.
