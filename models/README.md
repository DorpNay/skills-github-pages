# aLandi model artifact cache

No model weights are committed to Git or Git LFS. The current Stage 1 primary is **huihui_ai/qwen3.5-abliterated:4B** (Q4_K_M, Apache-2.0, approximately 3.3 GB), pinned in models/manifest-ollama-registry.json and pulled from the official Ollama registry on the owner Gateway. The optional abliterated 2B variant is a sequential fallback only. The base qwen3.5:4b package is an evaluation comparator, not the selected primary. The historical 2026-11 acquisition artifacts do not contain the selected abliterated primary. The `qwen35_uncensored_main` entry in `artifacts.manifest.json` is a separate owner-supplied GGUF alternative (HauhauCS revision), not the selected Stage 1 primary; `scripts/download_primary_model.sh` downloads only that alternate checkpoint. The Stage 1 primary is acquired from the exact pinned Ollama registry tag in `manifest-ollama-registry.json`. The canonical inventory is models/artifacts.manifest.json; runtime versions are in models/runtime-stack.lock.json; the step-by-step install guide is models/runtime-install.md.

## Acquire and verify

    python -m pip install "huggingface_hub>=0.34,<2"
    python scripts/download_model_artifacts.py --dry-run
    python scripts/download_model_artifacts.py --skip-ollama
    python scripts/download_model_artifacts.py --verify-only --skip-ollama

The 2026-11-21 acquisition runs staged auxiliary Hugging Face/raw-GitHub assets plus four historical Ollama packages (base Qwen3.5-4B comparator, base Qwen3.5-2B helper, Qwen3 embedding and GLM-OCR). These are checksum-verified staging artifacts, not the selected Stage 1 primary. The current manifest is the source of truth for newer registry tags. The Ollama runtime archive and Piper wheel are downloaded, not installed.

For Stage 1, download both same-SHA GitHub Actions artifacts: the small source release and the separate x86_64 runtime bundle. The runtime bundle contains the pinned Ollama 0.40.16 archive plus exact 4B primary and 2B fallback registry packages. Install both packages with `scripts/install_ollama_registry_model.py`, then run `--verify-installed-model-id` for each; the Gateway/Ollama service is configured to load only one model at a time. The 2B helper route remains opt-in and is not enabled by default. Do not run the all-model acquisition script on the small Gateway unless the owner explicitly wants additional auxiliary packages. The full HF embedding weights remain provenance-only; the smaller official Ollama Q8_0 embedding model is the runtime choice.

The downloader pins immutable upstream revisions, resumes interrupted raw GitHub transfers with validated HTTP Range/Content-Range, verifies exact size plus SHA-256/Git blob SHA-1 before atomic promotion, and uses `snapshot_download` for pinned Hugging Face snapshots. It does not execute downloaded files. Keep the accompanying model cards and voice provenance metadata.

## Artifact acquisition state

- **Server source release:** built successfully on SHA `9da21bafb184bc8ce05213bbdeab2814c336763c`, run [#51937921452](https://github.com/DorpNay/skills-github-pages/actions/runs/51937921452), artifact `17907902068`, 2,552,438 bytes, outer SHA-256 `c3e01d3e8dfce40d0c3d3a7534ff7837724f299378efa50672e104ce76a42303`.
- **Server runtime bundle:** same SHA and run, artifact `17908066934`, 6,806,535,668 bytes, outer SHA-256 `df6e64a8baeeb219fceffc28eee6db622eb3a129d8c80df9353772b9ef23878d`. Contains Ollama 0.40.16 x86_64 runtime plus exact 4B primary and 2B fallback packages. Both artifacts expire 2027-03-26. This is the first successful complete companion runtime build; a fresh build is required for the final release SHA.
- The selected 4B raw registry manifest SHA-256 is `9acbd90c2645120ea1e4a5fe7ec9c4fe000e547ccebc8a24f950315d582003e6`; the selected 2B manifest SHA-256 is `ff8b5c8b4197bde89c5d2f16a1d60c93762efc41bb8907190baaa5a16231f315`. Every referenced config/model/projector/template/license/params layer is verified by the downloader before packaging.
- **Real model inference:** native x86_64 Gateway smoke for both 4B and 2B passed on SHA `5752ba9dd9ab62219ff94ff3682fd502c50b0ce5`, run [#51938240154](https://github.com/DorpNay/skills-github-pages/actions/runs/51938240154). The same workflow's native ARM64 4B Gateway smoke also passed. This proves CI runner behavior, not the owner's VPS.
- **Auxiliary acquisition caches:** external model/runtime cache run `50489746295`, artifact `17310163073`, 8,568,894,668 bytes, SHA-256 `a5e17d9a2775e159218ad2bb356c445cedcd2d9c6a3c7fc0ff5cf9c5c917cfe4`, 11 packages. Ollama auxiliary package run `48064345617` has four packages plus lock; Python runtime cache run `50576479899` has CPython 3.12/3.13/3.14 caches. Runtime lock now points to these unexpired artifact IDs and expiries.
- **Offline Core support assets:** previous complete support-assets build run [#51936875323](https://github.com/DorpNay/skills-github-pages/actions/runs/51936875323), artifact `17907263778`, 8,726,724,571 bytes, SHA-256 `9785b7cb4205a47e8ac0a4477f8ec858b70e426d1f681b78c9dffbcd7ba7aed9`, source SHA `411901b7b9a209fc13e69360c0f6ed1dd6150407`. This is an auxiliary support-assets bundle, not the complete Offline Core edition and not current-SHA transfer material; rebuild on the final SHA.
- Historical November 2026 artifact IDs in older sections are expired and must not be used. The current manifests and runtime lock are authoritative.
- Server runtime bundle deliberately excludes secrets, user data, live SQLite databases, Caddy/Cloudflare credentials and Docker image layers. Those are provisioned by the owner runbook/Compose on the target host. ASR/TTS/OCR and knowledge archives remain separate optional support assets and are not activated by Stage 1 defaults.
## Storage and runtime policy

- Main model stays resident only if target RAM headroom is measured.
- Embedding, reranker, ASR, OCR and TTS workers are conditional; do not load them on every chat request.
- On an 8-GB profile, schedule heavy workers sequentially and unload/evict between jobs unless real measurements prove safe concurrency.
- Never use an unreviewed model template or a model whose license/provenance is unresolved.


**Latest acquisition evidence (2026-11-21):** external cache run #44900155001 (artifact 14705393467, 6,054,444,756 bytes), Ollama package run #44900155025 (four packages + lock, 7,728,830,478 bytes), Bonsai ternary helper run #44900155036 (429,196,247 bytes), OpenShell v0.1.8 run #44900155047 (207,414,886 bytes), and Python 3.12/3.13/3.14 runtime caches run #44900155000 (80,159,558 bytes). Combined staged artifact payload: 14,500,045,925 bytes. OpenShell expires 2026-12-05; other new artifacts expire 2026-12-21. All are downloaded/verified staging artifacts, not installed target-host runtimes. Exact archive digests and IDs are in `models/runtime-stack.lock.json`.
