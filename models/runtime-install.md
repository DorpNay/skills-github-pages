## Работа с локально переданными support-assets

Если ты скачал три архива через `scripts/download_offline_core_pack.sh` и передал их на сервер, используй локальную структуру вместо старых acquisition artifact IDs:

- `alandi-offline-core-00-bootstrap-v1/models/` — актуальные manifests, runtime lock и эта инструкция.
- `alandi-offline-core-01-runtime-and-speech-v1/payload/` — pinned auxiliary model/runtime payload (ASR, Whisper model, Piper wheel + RU/EN voices, VAD, OCR language data, Ollama Linux AMD64 runtime и Qwen3-TTS evaluation candidate).
- `alandi-offline-core-02-helpers-and-server-runtime-v1/ollama/` — helper/embedding/OCR registry packages и lock.
- `alandi-offline-core-02-helpers-and-server-runtime-v1/python-runtime/` — offline uv caches для CPython 3.12/3.13/3.14 (Ubuntu 24.04 x86_64).
- `alandi-offline-core-02-helpers-and-server-runtime-v1/openshell-candidate/` и `bonsai-candidate/` — staged candidates, не активные runtime.

Пути выше относительны к корню каталога `alandi-offline-core-support-assets`. После SCP заново выполни `sha256sum -c SHA256SUMS` в корне каждого из трёх package directories. Для выбора файла сверяй `models/artifacts.manifest.json` из bootstrap; не используй исторические artifact IDs ниже, если они уже истекли. В runtime/speech pack лежат модели/данные и отдельные wheels/archives, но не все build dependencies: `whisper-cli`, FFmpeg/ffprobe и Tesseract executable нужно отдельно установить/собрать под целевую ОС. Qwen3-TTS — только evaluation candidate, а голосовые образцы владельца не входят в архив.

Support-assets не имеют универсального install/activate скрипта. Они не устанавливают systemd, не открывают порты, не меняют firewall/DNS и не запускают модели. Установка остаётся выборочной и owner-controlled после host preflight; не выполняй все команды подряд без проверки OS/ABI/лицензий/ресурсов.

# Current sandbox candidate — v0.1.11 (2026-12-03, staged and verified)

The exact upstream tag commit `2b03ec2d43c574ebe8df85426ddb7ceb98fc50c2` has GitHub signature verification `verified=true`. Acquisition run `47120279695` successfully verified all eight pinned asset byte counts and SHA-256 values, Debian package identity/version/architecture, and tar archive readability.

- Artifact: `openshell-v0.1.11-ubuntu24.04-x86_64`
- Artifact ID: `15730610292`
- Bytes: `242778222`
- GitHub artifact SHA-256: `21a9121a91059cc846c541e3c6973a12b2796ca33b1a20a1c49238f25983f9b0`
- Expires: `2026-12-17T13:52:33Z`
- Install state: `CANDIDATE_NOT_INSTALLED`

The v0.1.11 set includes the package, gateway, sandbox, supervisor, Docker, Podman and VM drivers, and policy prover. This proves temporary artifact integrity and packaging only. It does not prove the owner host supports Docker 28+, rootless Podman 5/cgroups v2 or KVM, and it does not enable shell or start a service. Review NVIDIA Product Security Bulletin 5929 and v0.1.11 release notes; do not infer that every CVE listed for 0.0.x builds is universally fixed by this 0.1.x release. Host preflight and P3.10 acceptance remain open.

## 0. Latest verified Offline Core support-assets bundle (2026-12-03)

Workflow run **47122738641** completed successfully on source commit
`9669f931840df0095c9e996c97289a599c78fe8c`. The three artifacts below were
published with SHA-256 digests and 90-day retention. The source blobs for
`models/runtime-stack.lock.json`, `models/offline-core-pack.manifest.json` and
`models/artifacts.manifest.json` were compared with current main and are identical
(blob SHAs: `b2e71fe3b363341a2ac7bf9338ce71f9ee2b9feb`,
`a833f8af22968a86dc94b3602fbe329fc2d4f5b9`,
`2ca838c35e6ce5b7523148020cefcf561666336c`).

| Artifact | Artifact ID | Bytes | SHA-256 |
|---|---:|---:|---|
| `alandi-offline-core-00-bootstrap-v1` | `15732185388` | 101,596 | `3530976d93967a361b1f2630b40a8711c9e978c39fe7dd1abaafda76616d5d2a` |
| `alandi-offline-core-01-runtime-and-speech-v1` | `15734017315` | 8,568,894,392 | `1b762b90ce6a3e74b484cac20bfd64831a99ec8e1b3ffbd3bf4f2216dc5ce5cd` |
| `alandi-offline-core-02-helpers-and-server-runtime-v1` | `15730403545` | 5,157,350,601 | `372fcbe1db9d2fc78c4f2b272ba6c5ac07145a2a09e9c8a148084b2bc26ee4a9` |

All three artifacts expire at **2027-03-03T14:05:31Z**. From an authenticated
owner workstation:

    bash scripts/download_offline_core_pack.sh ./alandi-offline-core-support-assets

The downloader retrieves the three artifacts from the latest successful main
acquisition run and verifies each SHA256SUMS before promotion.

This is still a **support-assets bundle**, not Offline Core mini-edition and not a
full aLandi installer:

- Bootstrap contains manifests, runtime lock, provenance and install references.
- Runtime/speech contains the pinned auxiliary speech and voice assets, including
  the Qwen3-TTS 0.6B Base evaluation snapshot. It is not installed or active.
- Helpers/server runtime contains auxiliary helper, embedding/OCR and runtime
  packages, Python caches, and separately staged OpenShell/Bonsai candidates.
- The current selected primary `huihui_ai/qwen3.5-abliterated:4B` is registry-pinned but not part of this historical 2026-11-21 artifact set. The base `qwen35_4b_base_reference` package is evaluation-only; the selected 2B abliterated variant is an optional sequential fallback.

Nothing in these artifacts installs or enables a service, modifies systemd,
changes the host, exposes a port, configures a domain or starts a model. They are
not proof that the target server supports their OS/architecture, disk, RAM/VRAM,
kernel, cgroups or GPU requirements. Verify those constraints and the individual
licenses before selecting optional assets. Keep the downloaded ZIPs and extracted
folders in durable storage; GitHub artifact retention is temporary.

## 0.1 Historical source-artifact acquisition snapshot (2026-11-21)

The refreshed acquisition and provenance workflows passed on source HEAD `014b5340`. These commands download verified staging artifacts; they do not install or enable services. Use an authenticated owner workstation or the verified target host:

    gh run download 44900155001 -R DorpNay/skills-github-pages -n alandi-external-model-cache-44900155001
    gh run download 44900155025 -R DorpNay/skills-github-pages -n alandi-qwen35-base-4b-44900155025
    gh run download 44900155025 -R DorpNay/skills-github-pages -n alandi-qwen35-helper-2b-44900155025
    gh run download 44900155025 -R DorpNay/skills-github-pages -n alandi-qwen3-embedding-06b-q8-0-44900155025
    gh run download 44900155025 -R DorpNay/skills-github-pages -n alandi-glm-ocr-q8-0-44900155025
    gh run download 44900155025 -R DorpNay/skills-github-pages -n alandi-ollama-helper-lock-44900155025
    gh run download 44900155036 -R DorpNay/skills-github-pages -n alandi-bonsai2-ptq1-0-44900155036
    gh run download 44900155047 -R DorpNay/skills-github-pages -n openshell-v0.1.8-ubuntu24.04-x86_64
    gh run download 44900155000 -R DorpNay/skills-github-pages -n alandi-python-runtime-cache-Linux-X64-py3.12-014b5340b26e06c30a0df8fbcef5301c5dab4d23
    gh run download 44900155000 -R DorpNay/skills-github-pages -n alandi-python-runtime-cache-Linux-X64-py3.13-014b5340b26e06c30a0df8fbcef5301c5dab4d23
    gh run download 44900155000 -R DorpNay/skills-github-pages -n alandi-python-runtime-cache-Linux-X64-py3.14-014b5340b26e06c30a0df8fbcef5301c5dab4d23

**Expiry:** OpenShell artifact expires **2026-12-05 11:39:58 UTC**. External model cache, Ollama packages, Bonsai helper and Python caches expire **2026-12-21** (see exact timestamps/digests in `models/runtime-stack.lock.json`). Preserve OpenShell first. GitHub's artifact `digest` is the archive SHA-256; each package also carries its own file checksum manifest. Keep the downloaded ZIPs and extracted folders until the owner has copied and re-verified them in durable storage.

The external cache contains 10 auxiliary packages; Ollama run contains four model packages plus its lock; Bonsai is a separate Apache-2.0 1.88B PTQ1_0 candidate requiring a PrismML llama.cpp fork (not Ollama compatible); OpenShell is a candidate sandbox runtime, not installed. Python cache artifacts are Ubuntu 24.04 x86_64 only. None of these artifacts is a target-host installation.

## 1. Acquire pinned artifacts

From a network-enabled workstation/server:

    python -m pip install "huggingface_hub>=0.34,<2"
    python scripts/download_model_artifacts.py --dry-run
    python scripts/download_model_artifacts.py --skip-ollama
    python scripts/download_model_artifacts.py --verify-only --skip-ollama

The GitHub Actions artifact above is already downloaded and verified; use the `gh run download` commands in §0.1 instead of re-running network acquisition when staging it on the target host.

For raw GitHub artifacts, the downloader resumes an existing `.partial` file with HTTP Range only when the server returns a matching `Content-Range`; endpoints that ignore Range restart safely. A transient transport interruption retains bounded partial bytes for the next run. The completed file is checked against its pinned size and SHA-256/Git blob SHA-1 before atomic promotion to the final package path. Hugging Face snapshots continue to use `snapshot_download` at the pinned revision. These are checksum pins, not upstream digital signatures; target-host installation/activation remains a separate owner-reviewed step.

This downloads the Ollama runtime archive, Piper wheel, Qwen vision projector, Qwen reranker and ASR weights, Whisper model, VAD, Piper RU/EN voices and Tesseract RU/EN/TH data. The full HF Qwen3 embedding weights are not downloaded; the official Ollama Q8_0 model is the runtime selection. The selected abliterated Qwen3.5-4B primary was added after this historical artifact snapshot; pull `huihui_ai/qwen3.5-abliterated:4B` directly from the official Ollama registry. Do not substitute the base Qwen3.5-4B comparator as the primary. The full HF Qwen3 embedding checkpoint is provenance-only; the smaller official Ollama Q8_0 model is selected instead.

All cache files remain outside Git. SHA256SUMS.local is generated for every downloaded package; the pinned primary files are checked against SHA-256 or upstream Git blob SHA-1 plus exact size. Main-branch Actions also stage the same acquisition set as temporary downloadable artifacts (30-day retention); verify run completion and artifact SHA manifests before copying to the target host.

## 2. Install Ollama only after host verification

Pinned runtime: Ollama v0.40.16, commit d63b702609c4300a2ca07be2bdb0adb9834725e5. Linux AMD64 archive SHA-256 is recorded in models/artifacts.manifest.json. Verify architecture and the archive checksum before extracting it according to the official Ollama installation instructions. The acquisition script does not extract, install, enable a service or change systemd.

After Ollama is installed and the local service is reachable, extract the four verified Ollama registry packages from the Actions artifact (or acquire them with `scripts/download_ollama_registry_models.py`). Install the exact package directories into the configured Ollama model store using the offline installer:

    export OLLAMA_MODELS="${OLLAMA_MODELS:-$HOME/.ollama/models}"
    python scripts/install_ollama_registry_model.py --package-dir ~/.cache/alandi/ollama-packages/qwen35_base_4b --models-dir "$OLLAMA_MODELS"
    python scripts/install_ollama_registry_model.py --package-dir ~/.cache/alandi/ollama-packages/qwen35_helper_2b_q4km --models-dir "$OLLAMA_MODELS"
    python scripts/install_ollama_registry_model.py --package-dir ~/.cache/alandi/ollama-packages/qwen3_embedding_06b_q8_0 --models-dir "$OLLAMA_MODELS"
    python scripts/install_ollama_registry_model.py --package-dir ~/.cache/alandi/ollama-packages/glm_ocr_q8_0 --models-dir "$OLLAMA_MODELS"
    ollama show qwen3.5:4b
    ollama show qwen3.5:2b-q4_K_M
    ollama show qwen3-embedding:0.6b-q8_0
    ollama show glm-ocr:q8_0

The installer verifies the raw registry manifest, each blob SHA-256 and exact size, refuses symlinks and conflicting existing tags, and does not restart the service. The official Qwen3.5-4B base reference, 2B helper, embedding and GLM-OCR are auxiliary evaluation packages. Keep model loading sequentially on the 8-GB reference profile.

The selected abliterated Qwen3.5-4B is available by its exact official Ollama tag; no owner-supplied checkpoint or custom model tag is required for Stage 1. The optional abliterated 2B variant is not installed by default and must be used sequentially, never loaded concurrently with 4B.

## 3. Whisper.cpp ASR baseline

Pinned source: ggml-org/whisper.cpp v1.9.5, commit d1be6fde11ac6e0407606b4e42fe72d34add8037. Build the CPU release from source using CMake and a C/C++ toolchain. Install FFmpeg and ffprobe. Use the downloaded ggml-large-v3-turbo-q5_0.bin model with whisper-cli. Keep the existing gateway route disabled until the binary/model path and input limits are verified.

## 4. Piper TTS

Pinned package: piper-tts 1.8.0, GPL-3.0-or-later. Linux x86_64 wheel SHA-256 is recorded in the manifest. Install only after architecture and ABI confirmation, preferably in an isolated venv. Preserve both voice MODEL_CARD files and license chain.

Voice IDs:
- ru_RU-dmitri-medium — current retrained voice; CC0 direct dataset, hifi_tts_92 CC-BY-4.0 base.
- en_US-joe-medium — CC0 direct dataset and rdh base.
- Thai — no approved official voice pinned. Piper 1.8.0 provides TLTK phonemization support, not a trained Thai voice.

Do not substitute the old Lessac-derived dmitri checkpoint. Do not use F5-TTS-THAI in a commercial deployment until derivative rights are clarified.

## 5. Qwen3-ASR challenger

Use a separate Python 3.12 venv and models/requirements-qwen-asr.txt. Official package qwen-asr==0.0.6 pins Transformers 4.57.6, Accelerate 1.12.0, Nagisa 0.2.11 and SoyNLP 0.0.493. The optional vLLM backend is GPU-only for this profile and is not part of the CPU-first install. Point the package at the already downloaded local Qwen3-ASR-0.6B directory; do not let it silently download a different revision.

Keep this as a challenger until it beats Whisper on the same RU/EN/TH labelled audio set for WER/CER, RTF, p50/p95, memory and cancellation.

## 6. Reranker and OCR

- Qwen3-Reranker-0.6B is downloaded as a pinned HF snapshot. Run it in a separate, on-demand Python worker using Transformers 4.57.6 and a target-platform-compatible CPU PyTorch build. Pin the PyTorch wheel after OS/architecture confirmation. Do not load it on ordinary chat.
- Tesseract runtime minimum is 5.5.4 (release fixes 17 security advisories). Install from a trusted OS package source or build the pinned commit 7e548e6eff172f38f97664afe7f7ce40db36c8d6. Use the pinned tessdata_fast eng/rus/tha files and LSTM OEM 1.
- Scanned-PDF OCR is not implemented merely by installing Tesseract. The gateway document pipeline needs a bounded page-render/OCR adapter and E2E tests first.

## 7. API wiring contract

| Function | Existing API | Runtime target | State |
|---|---|---|---|
| Main chat | POST /v1/chat/completions | Gateway -> Ollama /v1/chat/completions | Existing route; target host unverified |
| Embeddings | Existing /v1/rag/ingest and /v1/rag/retrieve | Ollama POST /api/embed | Adapter not implemented; only RAG path |
| Reranking | Existing /v1/rag/retrieve | Internal Qwen3-Reranker worker | Not implemented |
| ASR | POST /v1/audio/transcriptions | whisper-cli | Route exists; binary/model not installed |
| TTS | POST /v1/audio/speech | Piper | Route exists; wheel/voices not installed |
| VAD | Voice session internal | Silero ONNX Runtime | Not integrated |
| OCR | POST /v1/documents/extract | Tesseract worker | Basic text extraction only; OCR not integrated |

Ordinary chat must remain one direct main-model call. No embedding, reranker, ASR, OCR or helper-model calls are allowed unless the user invokes the corresponding feature or a document/voice workflow requires it. Model tool access is never a permission grant; use existing approval gates.

## 8. Storage and rollback

Keep SQLite FTS5 as the current retrieval baseline and browser IndexedDB/localStorage for client state. Do not add PostgreSQL, Redis or Qdrant until scale/concurrency measurements justify them. Keep the original FTS5 retrieval path as a feature-flagged fallback when vector embedding or reranking is disabled. Store model revisions, local checksums, runtime versions, peak memory and eval reports with the release record.

No server installation, systemd change, tunnel, API key, model flag or public deployment is performed by this PR.


## Pinned gateway API dependencies

The gateway dependency source of truth is the root `pyproject.toml` + `uv.lock` (resolved transitive versions and hashes). On the target host, after confirming CPython 3.12+ and Linux architecture, install pinned runtime dependencies with the repository's pinned uv version:

    python3.12 -m pip install uv==0.13.6
    uv sync --locked --no-dev --no-install-project

This installs from the lock; it is not an offline wheelhouse. If the target host has no outbound package access, stage a platform-matched uv cache/wheelhouse separately before installation. Optional Qwen-ASR/PyTorch and OS packages are not part of the gateway lock.


## Offline Python gateway dependency cache

The repository now builds a platform- and Python-minor-specific cache from the committed `uv.lock`. Workflow: `.github/workflows/python-runtime-cache.yml`. It builds on Ubuntu 24.04 x86_64 for CPython 3.12, 3.13 and 3.14; performs an online locked sync, then proves a clean second environment can sync with `--offline`; and uploads the uv cache plus the pinned uv bootstrap wheel, lockfile, manifest and SHA256SUMS. It intentionally contains **runtime dependencies only** (no dev group, model weights or OS packages).

On an internet-connected admin workstation with GitHub CLI authenticated:

    gh run list --workflow python-runtime-cache.yml --branch main --limit 10
    gh run download <RUN_ID> --name alandi-python-runtime-cache-Linux-X64-py3.12-<COMMIT_SHA>
    sha256sum -c SHA256SUMS

Choose the artifact matching the target's CPython minor version. The current artifact target is Ubuntu 24.04 x86_64; do not install it on another OS/architecture without a compatibility check. From the repository root on the target host (replace `3.12` with the selected minor version):

    python3.12 -m ensurepip --upgrade
    python3.12 -m pip install --no-index --find-links uv-bootstrap uv==0.13.6
    sudo mkdir -p /opt/alandi
    sudo tar -xzf uv-cache.tar.gz -C /opt/alandi
    UV_CACHE_DIR=/opt/alandi/alandi-uv-cache UV_PROJECT_ENVIRONMENT=/opt/alandi/venv uv sync --locked --no-dev --no-install-project --offline
    /opt/alandi/venv/bin/python -m pip check

The offline sync is deliberately network-disabled and fails closed if the artifact does not match the lock/platform or lacks a required distribution. Keep the extracted cache until the service is installed and smoke-tested. This cache does not install Ollama, Piper, Whisper, Tesseract binaries, GPU drivers, system packages or optional Qwen-ASR/PyTorch dependencies; those remain separate, host-specific installation steps. Artifacts expire after 30 days; rerun the workflow if needed.


## Historical verified acquisition artifacts — 2026-11-14 (superseded by §0.1)

These are SHA-verified GitHub Actions staging artifacts, not installed runtimes and not Git-tracked model weights. Model binaries must not be committed to the GitHub Pages source tree or Git LFS.

- External model/runtime cache: workflow 43420046411, artifact 14033946209, 6,054,442,377 bytes, archive SHA-256 a43f068a9e54df4e022c95e29eb1c1618b40a8fc5391166f7e6f1a6a0d6a8682; expires 2026-12-13 11:50:13 UTC.
- Ollama package run: workflow 43418126506, four model artifacts plus helper lock, 7,728,830,482 bytes; earliest model artifact expiry 2026-12-13 11:36:20 UTC. Per-artifact SHA-256 values are in models/runtime-stack.lock.json.
- Python gateway cache: workflow 43423610986, CPython 3.12/3.13/3.14, 80,097,141 compressed bytes; Ubuntu 24.04 x86_64 only; offline sync and pip-check passed; expires 2026-12-13 12:15:31 UTC.

On an authenticated owner workstation or the verified target host:

    gh run download 43420046411 --name alandi-external-model-cache-43420046411
    gh run download 43418126506
    gh run download 43423610986

Verify extracted package inventories before use:

    find . -name SHA256SUMS.local -print0 | while IFS= read -r -d '' f; do (cd "$(dirname "$f")" && sha256sum -c "$(basename "$f")"); done

Choose the Python cache artifact matching the target CPython minor and use it only on Ubuntu 24.04 x86_64. The owner-supplied uncensored Qwen3.5-4B primary checkpoint is excluded from the external cache and must be supplied separately with its pinned SHA. The official Qwen3.5-4B base comparator is present in the Ollama artifact but is not an approved production selection. Do not install any model until the owner confirms the model lane and the actual host's disk/RAM/VRAM fit.

**Retention:** Actions artifacts expire on 2026-12-13. Before expiry, move only required, licensed artifacts to an owner-controlled durable store or the verified target host. Do not place binaries in the Pages source tree.


## Previous verified acquisition snapshot — 2026-11-21

- External cache: run 44900155001, artifact 14705393467, 6,054,444,756 bytes, archive SHA-256 `3afd6a15e74e464dace632ad5e95017ecb9733764ceb77acbd07444889c1174d`.
- Ollama packages + lock: run 44900155025, artifact IDs 14705752335 / 14705687482 / 14706026419 / 14705427202 / 14706070685, 7,728,830,478 bytes total; archive SHA-256 values in `models/runtime-stack.lock.json`.
- Bonsai helper: run 44900155036, artifact 14705039504, 429,196,247 bytes; model-file SHA-256 `36061ad406df8a4903a6db005be350c50fabfaf717f9ef0acf4b76adcd9929fa`.
- OpenShell: run 44900155047, artifact 14705468031, 207,414,886 bytes; archive SHA-256 `203adb51a68048a6b5300177465a6ac2963fb60def0703475925708ea4bf82d0`; expires Dec 5.
- Python runtime caches: run 44900155000, artifact IDs 14705647626 / 14706030523 / 14706095765, 80,159,558 bytes total; offline sync and `pip check` passed for CPython 3.12/3.13/3.14 on Ubuntu 24.04 x86_64.

All artifact acquisitions and the License/Artifact Provenance Gate passed. These are staged, downloadable artifacts only. Target OS/hardware preflight, installation, model loading, sandbox execution and aServi integration remain unverified.

## Latest verified support-assets acquisition — 2026-11-30

The current source acquisition and support-pack build are verified on main; use the downloader below to resolve the latest successful support-pack run rather than hard-coding an artifact ID.

- **Non-Ollama model/runtime acquisition:** workflow run 46433479664, source SHA 6333d58fcb8db6a447081797774548e6e8b63395; artifact 15386676777, alandi-external-model-cache-46433479664, 8,568,884,418 bytes, SHA-256 ef18811d5f682cfcd3faa4f655d03033adb12aabf073be38ad27a87fd52145fb, expires 2026-12-30T13:57:35Z.
- **OpenShell candidate:** acquisition run 46426743892, artifact 15380778128, openshell-v0.1.10-ubuntu24.04-x86_64, 220,880,333 bytes, SHA-256 4634cf177bb8befe586e7d4bf819a1aea96eafcc89d23244bf47cb3590a50dee, expires 2026-12-14T13:16:44Z. It is staged only; it is not installed or enabled.
- **Verified support-pack build:** workflow run 46433918995, source SHA 6333d58fcb8db6a447081797774548e6e8b63395. It produced three sealed Actions artifacts:
  - bootstrap 15386711789, 95,345 bytes, SHA-256 3240c0dd246afa9a26a33a523ab96abb8409772338bcc08fd2766b9e13f46fd8;
  - helpers/server runtime 15386562912, 5,135,451,228 bytes, SHA-256 678995bc7839e931fa4f8e08c5b84d5c1f2be59e86ab29590c2649e36804e799;
  - runtime/speech 15385897778, 8,568,894,331 bytes, SHA-256 5fcded943dc1c3b984e1b2f578c5ad3f741b50bf1e481c70676e5ed4833d1d47.
- These package artifacts expire 2027-02-28T13:58:46Z; each contains SOURCE.json and SHA256SUMS.
- The acquisition excludes the owner-supplied primary model. These archives are auxiliary model/runtime support assets, not the compact Offline Core mini-edition, a complete installer or proof of network-denied operation. No host install or model activation is implied.


## Latest verified support-assets acquisition — 2026-12-03

The current verified support-assets acquisition supersedes the 2026-11-30 snapshot above. Source commit: `9669f931840df0095c9e996c97289a599c78fe8c`; workflow run: `47122738641`; all three sealed artifacts include `SOURCE.json` and `SHA256SUMS`.

- **Bootstrap:** artifact `15732185388`, 101,596 bytes, SHA-256 `3530976d93967a361b1f2630b40a8711c9e978c39fe7dd1abaafda76616d5d2a`.
- **Runtime and speech:** artifact `15734017315`, 8,568,894,392 bytes, SHA-256 `1b762b90ce6a3e74b484cac20bfd64831a99ec8e1b3ffbd3bf4f2216dc5ce5cd`.
- **Helpers and server runtime:** artifact `15730403545`, 5,157,350,601 bytes, SHA-256 `372fcbe1db9d2fc78c4f2b272ba6c5ac07145a2a09e9c8a148084b2bc26ee4a9`.
- **OpenShell v0.1.11 candidate:** acquisition run `47120279695`, artifact `15730610292`, 242,778,222 bytes, SHA-256 `21a9121a91059cc846c541e3c6973a12b2796ca33b1a20a1c49238f25983f9b0`, Apache-2.0; expires 2026-12-17. Staged only; not installed or enabled.
- Support-pack artifacts expire 2027-03-03. Download once to owner-controlled storage; do not place large binaries in the public repository or Pages output.

On an authenticated admin workstation, from the repository root:

```bash
gh auth status
bash scripts/download_offline_core_pack.sh ./alandi-offline-core-support-assets
```

The script resolves the latest successful main-branch support-pack run, downloads all three artifacts, and verifies each `SHA256SUMS`. It refuses to overwrite an existing destination. Preserve the verified source run and artifact hashes with the downloaded files.

These are optional auxiliary runtime/model assets, not the Offline Core mini-edition, not a complete installer and not proof of network-denied operation. The owner-supplied primary model remains excluded. Use Python caches only on Ubuntu 24.04 x86_64 with the matching CPython minor/ABI. Keep TTS, OpenShell and helper models inactive until their respective P3/P6 acceptance gates pass. No host installation, model activation or public deployment is implied.
