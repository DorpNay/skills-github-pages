# Stage 1 — evidence ledger

**Purpose:** observed evidence only. Requirements live exclusively in [the master plan](docs/ALANDI_MASTER_PLAN_RU.md); current work point lives in [NOW.md](NOW.md).

## Runtime implementation checkpoint

**Runtime SHA:** `a743a80247fa8020d524ac3531438a6ec290728b`

- **Pages build/deploy:** PASS, run `51683664037`.
- **Gateway + repository regression on native ARM64:** PASS, run `51683666247`; 602 Gateway tests and 54 repository tests passed. The same run installed Ollama ARM64, pulled the pinned `huihui_ai/qwen3.5-abliterated:4B` model and completed real inference: “The local aLandi ARM64 model smoke is working.” This is CI-host evidence, not owner-host installation.
- **Search/source attribution Chromium regression:** PASS, run `51683666181`; 5 passed.
- **Lite Gateway Tests:** PASS, run `51683666105`; Python 3.12, 3.13 and 3.14 matrices passed.
- **Server Release Pack:** PASS, run `51683666167`; artifact `17807798837`, 2,542,519 bytes, SHA-256 `598b9e30dc2a53cc4b13ed5df8d8f25c9af377dabb07210c5a27910b74be9315`.
- **Graphify:** PASS (advisory only), run `51683666102`.
- **Internet Off regression:** missing/off request intent filters web tools before local and managed-provider inference; direct `/v1/search/web` denies before outbound I/O; explicit On is required; bounded local delegation and historical tool messages remain. Browser rejects model-generated search calls when Off. Deterministic tests are included in the Gateway and E2E suites above.
- **Cloudflare architecture:** no account resource, Worker, DNS, Tunnel, billing or deployment was created. Official docs were checked; Pages + self-hosted Python Gateway remains the Stage 1 runtime.

## Final exact-SHA release checkpoint

A documentation/workflow-only successor commit to the runtime checkpoint triggers:

- Independent Quality Sentinels and root app smoke;
- full Stage 1 Chromium via `[full-chromium]`;
- Ruff/Bandit/Semgrep via `[static-analysis]`;
- published Pages exact-revision smoke;
- SHA-bound Server Release Pack.

These results must be read from the Actions runs attached to that exact successor SHA. Do not transfer a PASS from an older SHA to a newer runtime.

## Not verified / owner gates

- Owner-host Gateway installation, actual owner credentials, live inference/search and worker round-trip.
- Clean-profile export/import/recovery and cross-project isolation on a fresh browser profile.
- Physical iOS/Safari Files round-trip, real microphone permissions, browser speech/TTS and real-device viewport/keyboard.
- No production host, secrets, DNS/Tunnel, paid resource or provider account was changed.

**E1.30 remains OPEN until the exact-SHA release gates and the owner/device gates are satisfied.** IMPLEMENTED is not VERIFIED; queued/running/skipped/stale-SHA is not PASS.

## 2026-12-26 Stage 1 implementation pass — evidence

**App/runtime source SHA:** `c4be4d640d6992b396e68ea5c059868371262273`
**Verification/test/CI SHA:** `609310fd6232ab751168b19118ec677493171bc0`

- IMPLEMENTED: Managed Provider Hub status scope fix; static HTML Direct Chat boot surface; lower-priority root module preload; one-screen mobile welcome with compact New Chat action; settings/function-panel hierarchy; generic hover glow and project Create/Save orbit removal.
- IMPLEMENTED: Quality workflow CSS path filter includes `assets/css/**`; Stage 1 browser regression checks mobile first-use at 320×740 and 390×844, New Chat visibility/position, composer viewport and no document overflow.
- PASS on verification SHA so far: Jekyll build, Integrity, Security, Context, Published Pages release contract and GitHub Pages deployment (run `51932619227`); Graphify advisory (run `51932620830`).
- PASS on runtime SHA: Server Release Pack (run `51932389612`, artifact `17906490308`, SHA-256 `47eb37dddc71d36bf7ec068c5001d74221e498690d9676eef5159f08bb26e4d7`); Gateway Lite (run `51932389630`).
- Full Chromium and required root app boot on run `51932620874` were still in progress when this record was prepared. Record only their terminal outcomes; queued/running/cancelled/skipped is not PASS.
- Owner-host Gateway installation and live authenticated model/search/worker smoke remain unverified because no Google Cloud/SSH host connection or owner credentials are exposed here. iOS/Safari/voice and clean-profile transfer remain owner/device gates.
- Offline Core remains separate Stage 2. **E1.30 remains OPEN** pending exact-SHA browser acceptance plus owner/device gates.


## 2026-12-26 server/runtime packaging clarification

- Inspected the actual Server Release ZIP and inner TAR: approximately 2.55 MB outer ZIP, 208 TAR entries / 168 files. This is intentionally a source/configuration artifact, not a complete runtime image. It includes Gateway, frontend, SQLite-backed code/contracts, SearXNG/Valkey Compose, Caddy templates, model manifests, runbooks and install/verify scripts; it excludes model weights, Ollama binary, Python interpreter/wheelhouse, ASR/TTS/OCR binaries, knowledge archives, secrets and user databases.
- Corrected the pack omission: scripts/download_ollama_registry_models.py is now included and required by scripts/server_pack.py; tests/test_server_pack.py asserts it. Exact-SHA build pending.
- Current Stage 1 main model is huihui_ai/qwen3.5-abliterated:4B from models/manifest-ollama-registry.json (3,315,333,475 bytes). The qwen35_uncensored_main entry in models/artifacts.manifest.json is a separate owner-supplied HauhauCS GGUF alternative; it is not the selected Stage 1 Ollama primary. README now states this distinction.
- 2B huihui_ai/qwen3.5-abliterated:2B is allow-listed and optional, sequential only; ALANDI_HELPER_MODEL remains blank by default. RAG, local ASR/TTS and document/OCR capabilities remain opt-in/disabled until their runtime packages and target-host smoke pass.
- Existing real primary-model inference evidence: native ARM64 Gateway + abliterated 4B smoke PASS on runtime SHA a743a80247fa8020d524ac3531438a6ec290728b, run 51683666247. It does not prove x86_64 owner-host execution or 2B helper operation. Added an x86_64 workflow to exercise 4B and 2B through the authenticated Gateway; exact-SHA result pending.
- Diagnosed prior Offline Core support workflow failure: required OpenShell/Bonsai Stage 2 candidate artifacts were absent; bootstrap copied a deleted active-path document; symlink regression lacked repository root on PYTHONPATH. Updated support workflow/package to exclude deferred Stage 2 candidates, copy the archived Offline Core spec, and run the test with PYTHONPATH=.; exact-SHA support build pending. The three support assets are still not the complete Offline Core mini-edition.
- Owner runbook now pins Ollama 0.40.16 and verifies the installed primary model against the raw registry manifest and all referenced blob SHA-256 values. No owner VM has been modified.


## 2026-12-26 model/runtime evidence update

- Server Release source artifact built successfully on SHA 9da21bafb184bc8ce05213bbdeab2814c336763c, run 51937921452, artifact 17907902068 (2,552,438 bytes; SHA-256 c3e01d3e8dfce40d0c3d3a7534ff7837724f299378efa50672e104ce76a42303).
- Companion x86_64 Server Runtime artifact built successfully on the same SHA/run, artifact 17908066934 (6,806,535,668 bytes; SHA-256 df6e64a8baeeb219fceffc28eee6db622eb3a129d8c80df9353772b9ef23878d). Contains Ollama 0.40.16, selected 4B primary and 2B fallback. Final-SHA rebuild still required.
- Native x86_64 Gateway inference for both 4B and 2B and native ARM64 Gateway inference for 4B passed on SHA 5752ba9dd9ab62219ff94ff3682fd502c50b0ce5, run 51938240154. These are CI host smokes, not owner VPS evidence.
- Corrected missing full raw registry SHA-256 pins for selected 4B/2B models and synced Offline Core mini manifest provenance. Downloader no longer weakens digest validation.
- Refreshed runtime-stack.lock.json to unexpired external-cache run 50489746295, Ollama auxiliary run 48064345617 and Python runtime run 50576479899. Deferred Bonsai/OpenShell Stage 2 artifacts are no longer required by Stage 1 or support-pack CI.
- Previous Offline Core support-assets bundle run 51936875323 succeeded at SHA 411901b7b9a209fc13e69360c0f6ed1dd6150407, artifact 17907263778 (8,726,724,571 bytes; SHA-256 9785b7cb4205a47e8ac0a4477f8ec858b70e426d1f681b78c9dffbcd7ba7aed9). It is not the complete Offline Core edition and not final-SHA transfer material.

## 2026-12-27 finalization checkpoint

- Fixed Offline Core mini inventory total: computed 8,248,231,083 bytes; prior manifest was 2,114 bytes higher. Gateway Lite passed on SHA b693932699ffd27aa830eba4ff247781fa886939 for Python 3.12/3.13/3.14, repository regressions, preflight and deterministic six-layer eval.
- Server Release pair and x86_64/ARM64 model smokes passed on SHA b693932699ffd27aa830eba4ff247781fa886939 (run 52016065940 source/runtime build; run 52016065945 model smoke). Runtime artifact is CI-host verified, not installed on owner VPS.
- Added Core System Prompt, Fast/Thorough reasoning mapping regression, SHA-bound server runtime installer, and owner runbook update. The first full Chromium run on SHA 6d224adf950d8588c9653774036a2ff97eeb6536 passed 27 tests but failed the new test because its aServi mock omitted /healthz. Fixed the test fixture on SHA 51d2ab1951bc2e6a66d0d410c240c6c184f27170; exact-SHA rerun pending.
- E1.30 remains OPEN. No owner VPS, credentials, live SearXNG, Tunnel, physical iOS/Safari or clean-profile transfer acceptance was performed. Offline Core support bundles remain Stage 2 staging assets, not a full Offline Core product.

## 2026-12-27 server dependency closure update

- Expanded the SHA-bound companion runtime beyond Ollama/models: includes a hash-locked Python 3.12 wheelhouse and preloaded SearXNG/Valkey OCI images. Build records wheel count, requirements SHA-256, image IDs and registry RepoDigests in SOURCE.json; SHA256SUMS covers every file.
- Compose uses local `alandi-pinned` tags with `pull_policy: never`; owner runbook loads the OCI archive and performs `uv pip sync --offline --no-index --find-links --require-hashes` from the exported requirements file. The PyPI `uv.lock` is not directly synced against the local wheelhouse because locked URLs may point to remote wheels. No package or container image pull is required on the VPS for Gateway Python dependencies and the private search stack after artifact transfer.
- Docker Engine, host Python 3.12, Caddy/cloudflared, credentials and live databases remain host/owner provisioning. ASR/TTS/OCR/embedding/large knowledge remain optional support assets and are not silently activated.
- Final exact-SHA rebuild and smoke are pending after this dependency-closure change.

## 2026-12-27 server bundle closure — final pass

- Source pack generator `scripts/server_pack.py` now emits a correct paired-runtime handoff: Ollama 0.40.16 + 4B/2B model packages, locked Python wheelhouse, SearXNG/Valkey OCI image archive, offline install instructions, and owner-only host prerequisites. Added a regression for generated README content.
- Server runtime workflow now downloads the locked runtime requirements from `uv.lock`, stores all wheels with hashes, pulls pinned SearXNG digest + Valkey 9.2.2 image, retags both as local `alandi-pinned`, saves one OCI archive, and records image IDs/RepoDigests and wheelhouse SHA in SOURCE.json. `SHA256SUMS` covers the full artifact.
- Compose sets `pull_policy: never`, so search stack cannot silently reach out to registries at startup. Owner runbook loads the bundled OCI archive and performs locked `uv sync --offline --no-index --find-links` from the wheelhouse.
- Host Docker Engine, CPython 3.12 interpreter, Caddy/cloudflared and owner secrets remain explicit host/owner provisioning; live SQLite state is created on host and is not shipped.
- Final exact-SHA runtime build, server pack test and Gateway/browser acceptance are pending after this change.

## Final server bundle integrity additions

- `scripts/install_server_runtime_bundle.sh` now compares the Python requirements SHA-256, actual wheel count and complete OCI image lock against runtime SOURCE.json after checking the complete SHA256SUMS inventory.
- Owner runbook verifies Docker-loaded SearXNG/Valkey image IDs and RepoDigests against `container-images/images.lock.json` before Compose startup.
- `scripts/server_pack.py` generated README now describes the paired runtime and offline dependencies; a new test asserts the generated handoff includes the same-SHA runtime, wheelhouse, Docker image load and offline sync.
- Final exact-SHA builds and browser acceptance remain pending.

## Exact SHA e73b70b — server artifacts and focused browser regression

- Server Release Pack completed successfully on `e73b70b0770109a09885581830a303be91d59b72`. GitHub artifact sizes: source release ZIP 2,561,679 bytes; companion runtime ZIP 7,173,948,247 bytes. Runtime build emitted 65 payload files / 7,173,932,310 uncompressed bytes, 27 Python wheels, Ollama 0.40.16, exact 4B primary + 2B fallback, SearXNG and Valkey images, SOURCE.json and SHA256SUMS.
- Runtime image lock recorded SearXNG `sha256:c281bde50694745180b854bc01ee829216bade6cc70accf28912b1dc1a383f99` and Valkey `sha256:63acba13b60aa26caba528dd1db935fc635607daf043cd49f76162187059784c`. Next build now pulls both by immutable registry digest (not a mutable tag), saves OCI archive and verifies RepoDigests after load.
- Exact-SHA model/Gateway smoke passed x86_64 (4B + 2B) and ARM64 (4B). This is CI-host evidence, not owner-VPS deployment.
- Quality/root smoke: 27 browser tests passed; one Direct Chat contract test failed because the second assertion could accept the first assistant response before the second request had been sent. Fixed test to wait for two captured `/v1/chat/turns` requests and verify the second user turn; duplicate `/healthz` mock removed. This was an acceptance-test race, not a Gateway/model failure.
- On `e73b70b`, independent sentinels, Pages contract, Pages build/deployment passed; root smoke failed on that one race; full Chromium was still running at last observation. New exact-SHA rerun is pending after the test fix and immutable Valkey digest change.
- External implementation decisions added to INTEL.md from official Docker and pip documentation: immutable OCI digests, local archive loading, `pull_policy: never`, hash-checked Python wheelhouse, offline `--no-index --find-links`.

## Focused Direct Chat profile and packaging fixes

- Fixed a test synchronization defect: the Thorough-turn test now waits for the second captured turn request, not merely text already rendered by the first turn. It additionally checks the Thorough request contains the local planning profile.
- Private task profile prompts for planning/code-review/data-analysis/agent-systems now live as compact local instructions in the app. Only public research and multimodal skill assets are fetched from Pages; internal task/coder skill files remain excluded. This prevents spurious 404 requests and keeps private Skills off the public site.
- Valkey runtime OCI source is now pinned by exact digest `sha256:63acba13b60aa26caba528dd1db935fc635607daf043cd49f76162187059784c`, based on the prior successful build's RepoDigest; both search images are immutable-digest pulls.
- These changes are implemented on `47d9e5ef9e940225120f784e59cdbb8ea3ba1e1d`. Exact-SHA acceptance and paired artifact rebuild are still pending; do not reuse the earlier `e73b70b` artifacts as final.

## Final checkpoint before exact-SHA release rebuild

- Fixed Direct Chat regression synchronization: wait for the second captured `/v1/chat/turns` request before asserting Thorough effort and its prompt.
- Kept internal planning/code-review/data-analysis/agent-systems profiles local and bounded; only research/multimodal assets are fetched from public Pages. The private Skills tree remains excluded from the public build.
- Corrected the final prompt assertion to match the real Core System Prompt wording: `Достоверность: не выдумывай факты`.
- Valkey is now pulled by immutable digest `sha256:63acba13b60aa26caba528dd1db935fc635607daf043cd49f76162187059784c`; SearXNG is pinned by digest too. Prior runtime build confirmed 27 Python wheels and image RepoDigests; final pair must be rebuilt on this exact checkpoint SHA.
- Previous successful same-SHA server artifacts on `e73b70b`: source ZIP 2,561,679 bytes; runtime ZIP 7,173,948,247 bytes. Prior x86_64 4B+2B and ARM64 4B model/Gateway smoke passed. These artifacts are not the final checkpoint release.
- Final exact-SHA Pages, root smoke, Chromium, Gateway/model, Server Release and Offline support-assets results are pending. Owner VPS, secrets, domain/Tunnel and physical-device acceptance remain owner-gated.

## Offline wheelhouse install correction

- Official Astral uv lockfile implementation confirms that `uv sync` on a PyPI-generated lock uses the exact wheel URLs recorded in `uv.lock`; a separate `--find-links` directory is not a reliable substitute for those locked URLs. The server installer therefore uses `uv pip sync` against the hash-locked `uv export` requirements file, with `--offline --no-index --find-links --require-hashes` and explicit target Python.
- Server build now downloads binary wheels only (`--only-binary=:all:`) and performs a clean-venv offline `uv pip sync` smoke before packaging. This verifies that the full dependency set installs without a package index or network access.
- Source: Astral uv `uv pip sync` docs/source: https://docs.astral.sh/uv/reference/cli/#uv-pip-sync and https://github.com/astral-sh/uv/blob/main/crates/uv-pip-commands/src/sync.rs; lockfile source behavior: https://github.com/astral-sh/uv/blob/main/crates/uv-lock/src/lock/mod.rs.

## 2026-12-31 Stage 1 final hardening checkpoint — pre-final SHA evidence

- **Application/tooling implementation:** malformed/non-object model tool JSON fails with a distinct input-validation result; cancellation results are bilingual. Focused regression authored in `tests/e2e/agent-chat-delegation.spec.mjs`.
- **Accessibility regression:** custom Agent blueprint textareas preserve explicit accessible names and placeholders when switching RU ↔ EN. Test added to `tests/e2e/stage1-interaction-regression.spec.mjs`.
- **Test maintenance:** fixed one brittle voice setup assertion that compared `gateway` instead of the UI's canonical `Gateway`. No application behavior change was required.
- **Server Release Pack #1322 — PASS on SHA `3e36989c019539e3d80e2a65d1cd67187ee54b29`:** source artifact `18325118246`, 2,589,635 bytes, SHA-256 `d0a6911399d45672d01c5e767320068a11c1a79f1902e4ec425094cb8f4717e4`; runtime artifact `18326147606`, 7,173,948,275 bytes, SHA-256 `241fa6fc9560dc460390be0531088fd05ca1b158547306be82e373ce40a023ce`. Both artifacts are bound to the same full SHA.
- **Gateway/model smoke #165 — PASS on the same SHA:** native x86_64 authenticated Gateway inference for pinned 4B and 2B; native ARM64 inference for pinned 4B.
- **Search Browser Regression #326 — PASS on test successor SHA `b534ac24020412c5041a61124711c7fc77b28935`:** 5/5 passed.
- **Root app smoke on the same test successor — PASS:** 28 passed. Jekyll build, Integrity, Security, Context and published Pages release contract also passed.
- **Graphify code-only architecture pilot #3043 — advisory PASS:** 3,855 AST nodes / 11,733 edges, no import cycles; deterministic UI surface extension reported zero dangling edges. Its selector mismatches include dynamic/runtime-only classes and are not safe grounds for deleting CSS or controls; no unverified code was removed.
- **Independent Quality Sentinels full Chromium on the test successor was still running when this record was prepared.** It is superseded by the final documentation checkpoint run; it is not counted as PASS. Static analysis was not run on this predecessor.
- **Final exact-SHA gate:** the documentation checkpoint now triggers the complete Quality/Chromium + static-analysis + Server Release Pack + Gateway/model smoke set. Record terminal outcomes and exact artifacts below only after completion.

## 2026-12-31 Static-analysis remediation — verification pending

- Static analysis on `65da41585fa20059dca9dbb8f655fbd91888e71e` failed its Ruff gate with six style findings in `gateway/evals/local_chat_quality.py` (one import line and five one-line compound statements). These are corrected in the following code checkpoint.
- Bandit reported 25 advisory findings (0 high, 4 medium, 21 low); Semgrep reported 11 advisory findings. Manual triage: both SQLite SQL findings are bounded placeholder-count interpolation with all data values bound as parameters; service-state `0o750` and private temporary-directory `0o700` findings concern directories, not public data files; graphify string tokens are parser token names, not passwords. META4 stdlib XML parsing was a genuine hardening gap and is now guarded against DTD/entity declarations before parsing.
- `gateway/evals/local_chat_quality.py` now validates the Gateway base URL: only HTTP(S), loopback-only HTTP, HTTPS for remote hosts, no userinfo/path/query/fragment. Unit tests added for accepted and rejected origins.
- `scripts/download_knowledge_packs.py` now rejects DTD/entity declarations before XML parsing; parametrized hostile-META4 regression added. The first run exposed an over-escaped regex and failed 2 new tests (641 other Gateway tests passed); regex corrected before the final retry.
- Final confirmation remains pending until Ruff, Bandit/Semgrep scanner execution, Gateway tests, Chromium and release/model workflows finish on the final code SHA.

## 2026-12-31 Final code checkpoint — `eb2f1f88ed689453b45b0fe96f4a857ce4d63773`

- **Server Release Pack #1322 — PASS:** source artifact `18328895239`, 2,592,259 bytes, SHA-256 `42e3f61d69e91c40d359a2a39f4a7b2f3b5cd682ab7864de7f1463484e39b326`; x86_64 runtime artifact `18327947378`, 7,173,948,247 bytes, SHA-256 `5db88008ac0d9830c3bb76b55d99c1649b2600471080017b24556dafde587181`. Both artifacts record the exact same source commit.
- Downloaded the 2.59 MB source artifact and independently verified `SHA256SUMS`; `SOURCE.json` records `source_commit` and `built_site_revision` as this SHA, `secrets_included=false`, `user_data_included=false`, `host_mutated=false`, and `deployment_performed=false`.
- **Lite Gateway Tests — PASS:** 652 passed / 2 warnings on each of Python 3.12, 3.13 and 3.14. This includes the hostile META4 DTD/entity rejection and Gateway base URL validation regressions.
- **Search Browser Regression — PASS.**
- **Independent Quality Sentinels:** Context, Jekyll build, Security, root app smoke (28 passed), published Pages release contract, Integrity and static-analysis job all PASS. Static analysis: Ruff exit 0, Bandit exit 1 (advisory findings only; 0 high, 2 medium, 20 low), Semgrep exit 0 (11 findings manually triaged; SQL query values remain bound parameters; dynamic URL is guarded; directory permission findings are intentionally restrictive).
- **Native model smoke — PASS:** x86_64 4B + 2B authenticated Gateway evaluation, 8/8 cases (math-fast, Russian, factual restraint, conversation recall, Thorough calculator, critical-thinking calculator, tool call, 2B memory helper); ARM64 native 4B inference PASS.
- **Graphify code-only architecture pilot — PASS (advisory):** 3,855 AST nodes / 11,733 edges, no import cycles; UI graph extension reported zero dangling edges. No dead-code deletion was made from unproven CSS selector mismatches.
- **Lighthouse lab-only baseline (6 runs):** median performance 100, accessibility 100, best practices 92, SEO 100; median LCP 1,214 ms, CLS 0.000039, TBT 83.5 ms. p75 CLS was 0.315 because two mobile runs attributed a shift to `#chatBox`; this is a lab outlier requiring field/Core Web Vitals confirmation, not a claim that field p75 meets the CLS target.
- **Full Chromium built-app + live-site regression:** still running at the time of this checkpoint record; it is NOT counted as PASS. This is the only remaining repository/browser acceptance job.
- **Owner/device gates remain:** install on the owner's VPS and authenticated live inference/search/worker smoke; physical iOS/Safari microphone and file interactions; final clean-profile transfer/isolation on the owner's target browser. No host/DNS/Tunnel/secrets/billing changes were made.


## 2026-12-31 Live Pages and publication-pipeline closeout

- **18/18 upstream-derived UI improvements are IMPLEMENTED** (6 ergonomics, 6 motion/visual, 6 UI engineering) across the 9 reviewed repositories; source map: `docs/ALANDI_DESIGN_SYSTEM_RU.md`. Four focused Playwright regressions are authored; their pass status is not inferred from authorship.
- Application/runtime source SHA: `eb2f1f88ed689453b45b0fe96f4a857ce4d63773`.
- Freshly fetched live root `https://dorpnay.github.io/skills-github-pages/` reports `alandi-build-revision=be6b52a5773598c8eb04a484a1921fc65810cf7c`. GitHub Pages build/deploy run `52962853039` completed successfully on that exact main SHA; artifact `18329336589`, SHA-256 `342abddf7f8ded5c16d6bc7f31bf1eeb3ebdfdf63e3dd246792e44ab02e4546a`.
- The root site uses Jekyll from `index.md`; `assets/css/tailwind.generated.css` is committed and deployed as part of repository contents. The quality workflow now regenerates Tailwind and compares the result to the committed CSS, so stale generated CSS fails the quality gate. `NOW.md` was removed from the heavy workflow path filter to prevent status-only documentation edits from starting the full browser matrix.
- On exact code SHA `eb2f1f88...`: Lite Gateway 652 passed / 2 warnings on Python 3.12–3.14; Search Browser Regression PASS; root smoke 28 passed; native model/Gateway smoke 8/8 x86_64 and ARM64 4B inference PASS; Server Release Pack PASS with matching source/runtime SHA and independently verified source checksum manifest; static-analysis execution PASS (Ruff exit 0, Bandit advisory findings only, Semgrep exit 0 with findings triaged).
- Full Chromium built-app + live-site job `163974391700` in quality run `52961222688` was still `in_progress` at the last poll and is NOT counted as PASS. Lighthouse mobile lab p75 CLS outlier 0.315 remains a field-CWV follow-up. Owner VPS/live Gateway and physical iOS/Safari/clean-profile acceptance remain open.
- The new Tailwind parity guard is IMPLEMENTED in workflow source but awaits its new exact-SHA run; do not label it VERIFIED until that run passes.


## 2026-12-31 Final CSS parity, live Pages and release-pack checkpoint

- 18/18 upstream-derived Landing UI improvements are IMPLEMENTED (6 ergonomics, 6 motion/visual, 6 UI engineering) across the 9 reviewed repositories; see `docs/ALANDI_DESIGN_SYSTEM_RU.md`. Four focused Playwright regressions are authored and included in the current Chromium acceptance run.
- Regenerated `assets/css/tailwind.generated.css` with pinned Tailwind CSS 3.4.17 and merged PR #222. Git blob SHA `ce20a440da5b1f33452b4dd1c9a3e929f5e1492d` (25,774 bytes) matches the release-pack file; SHA-256 `65ab03dff424e90931172c45deb670c80a957cc7bc9531f41752333fe1de6ddb`. New quality run passed the parity guard and Jekyll build.
- Main HEAD `c5c9931c5eea8b0e6afadd3c55eed0ae48ca991a`; live Pages meta `alandi-build-revision` equals that SHA. Pages run `52966407500` succeeded. Published-site release contract job passed in quality run `52966409195`.
- Quality run `52966409195`: root app smoke 28/28 PASS; integrity, security, context, Tailwind parity, Jekyll, generated-site and published Pages release contract PASS. Chromium job `163991469370` remained in progress at the built-app test step at the time of this update; not counted as PASS. Static analysis skipped in this run; the prior static-analysis pass on unchanged application code SHA `eb2f1f88...` is retained as separate evidence.
- Server Release Pack run `52966362795` PASS for SHA `292a65ea8c712bdcc6c75d9242dab85145509d39`. Source artifact `18330252151`, SHA-256 `95e9dd804a208ebc3696b76785b19a97d4252a2bc251dfd1300c1e80a87f9bc9`; runtime artifact `18330134332`, SHA-256 `0ba4d248b8c023b58b8466ec82939a1f0e95045fcb9e3043e544aacf77e2726a`. Source archive SHA256SUMS verified locally; source/runtime commit match; no secrets or user data included; no host mutation/deployment.
- Lighthouse lab (6 runs): median Performance 100, Accessibility 100, Best Practices 92, SEO 100; median LCP 1,214 ms, CLS 0, TBT 61.5 ms; p75 LCP 1,360 ms, CLS 0. Field CWV and physical iOS remain unverified.
- Owner gates remain: GCP install, VM-local secrets, real authenticated Gateway inference/search/helper acceptance, optional Tunnel/domain, UI connection, physical iOS/Safari voice/files, clean-profile portability and scope isolation.
