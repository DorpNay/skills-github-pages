# aLandi model artifact cache

No model weights are committed to Git or Git LFS. The current Stage 1 primary is **huihui_ai/qwen3.5-abliterated:4B** (Q4_K_M, Apache-2.0, approximately 3.3 GB), pinned in models/manifest-ollama-registry.json and pulled from the official Ollama registry on the owner Gateway. The optional abliterated 2B variant is a sequential fallback only. The base qwen3.5:4b package is an evaluation comparator, not the selected primary. The historical 2026-11 acquisition artifacts do not contain the selected abliterated primary. The `qwen35_uncensored_main` entry in `artifacts.manifest.json` is a separate owner-supplied GGUF alternative (HauhauCS revision), not the selected Stage 1 primary; `scripts/download_primary_model.sh` downloads only that alternate checkpoint. The Stage 1 primary is acquired from the exact pinned Ollama registry tag in `manifest-ollama-registry.json`. The canonical inventory is models/artifacts.manifest.json; runtime versions are in models/runtime-stack.lock.json; the step-by-step install guide is models/runtime-install.md.

## Acquire and verify

    python -m pip install "huggingface_hub>=0.34,<2"
    python scripts/download_model_artifacts.py --dry-run
    python scripts/download_model_artifacts.py --skip-ollama
    python scripts/download_model_artifacts.py --verify-only --skip-ollama

The 2026-11-21 acquisition runs staged auxiliary Hugging Face/raw-GitHub assets plus four historical Ollama packages (base Qwen3.5-4B comparator, base Qwen3.5-2B helper, Qwen3 embedding and GLM-OCR). These are checksum-verified staging artifacts, not the selected Stage 1 primary. The current manifest is the source of truth for newer registry tags. The Ollama runtime archive and Piper wheel are downloaded, not installed.

For the Stage 1 owner Gateway, pull only the selected model with `ollama pull huihui_ai/qwen3.5-abliterated:4B` and verify with `ollama show`. Do not run the all-model acquisition script on the small Gateway unless the owner explicitly wants the auxiliary packages; it follows the complete current manifest and can download a much larger set. The optional abliterated 2B fallback is pulled separately and loaded sequentially only. The full HF embedding weights remain provenance-only; the smaller official Ollama Q8_0 embedding model is the runtime choice.

The downloader pins immutable upstream revisions, resumes interrupted raw GitHub transfers with validated HTTP Range/Content-Range, verifies exact size plus SHA-256/Git blob SHA-1 before atomic promotion, and uses `snapshot_download` for pinned Hugging Face snapshots. It does not execute downloaded files. Keep the accompanying model cards and voice provenance metadata.

## Artifact acquisition state

- Manifest is source-pinned; the complete auxiliary acquisition set is **VERIFIED downloaded and SHA-checked in GitHub Actions** (not installed on the target host).
- External cache run [#43420046411](https://github.com/DorpNay/skills-github-pages/actions/runs/43420046411): artifact `alandi-external-model-cache-43420046411`, 6,054,440,341 bytes; 10 packages acquired and verified, including Qwen vision projector/reranker/ASR, Whisper, Silero VAD, Piper RU/EN, Tesseract RU/EN/TH, Ollama Linux AMD64 archive and Piper wheel.
- Ollama registry run [#43418126506](https://github.com/DorpNay/skills-github-pages/actions/runs/43418126506): Qwen3.5-4B base, Qwen3.5-2B helper, Qwen3 embedding Q8_0 and GLM-OCR packages verified; total 7,728,830,475 bytes plus the 2,045-byte registry lock artifact.
- Combined Actions artifact payload: 13,783,272,852 bytes (~13.78 GB decimal). All artifacts expire **2026-12-13** (30-day retention); download them to governed storage before expiry.
- The selected abliterated 4B primary is pinned in the current Ollama manifest but was not part of the historical 2026-11-21 artifact. Pull its exact registry tag on the owner Gateway; no model weights are committed to Git.
- A successful acquisition is not an installed runtime. Target OS/architecture, free disk, RAM/VRAM, Ollama service, model template, API wiring and RU/EN/TH evals remain unverified.

## Storage and runtime policy

- Main model stays resident only if target RAM headroom is measured.
- Embedding, reranker, ASR, OCR and TTS workers are conditional; do not load them on every chat request.
- On an 8-GB profile, schedule heavy workers sequentially and unload/evict between jobs unless real measurements prove safe concurrency.
- Never use an unreviewed model template or a model whose license/provenance is unresolved.


**Latest acquisition evidence (2026-11-21):** external cache run #44900155001 (artifact 14705393467, 6,054,444,756 bytes), Ollama package run #44900155025 (four packages + lock, 7,728,830,478 bytes), Bonsai ternary helper run #44900155036 (429,196,247 bytes), OpenShell v0.1.8 run #44900155047 (207,414,886 bytes), and Python 3.12/3.13/3.14 runtime caches run #44900155000 (80,159,558 bytes). Combined staged artifact payload: 14,500,045,925 bytes. OpenShell expires 2026-12-05; other new artifacts expire 2026-12-21. All are downloaded/verified staging artifacts, not installed target-host runtimes. Exact archive digests and IDs are in `models/runtime-stack.lock.json`.
