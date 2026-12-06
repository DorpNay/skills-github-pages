#!/usr/bin/env bash
set -eo pipefail
MODE="$1"
OUT="$2"
REPO="DorpNay/skills-github-pages"
if [[ -n "$GITHUB_REPOSITORY" ]]; then REPO="$GITHUB_REPOSITORY"; fi
SCRIPT_DIR="$(cd -- "$(dirname -- "$0")" && pwd)"
SEAL="$SCRIPT_DIR/seal_offline_core_artifact.sh"
OPENSHELL_VERSION="$(python3 - "$SCRIPT_DIR/../models/runtime-stack.lock.json" <<'PY'
import json
import sys
from pathlib import Path

lock = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
version = lock["acquisition"]["openshell_runtime"]["version"]
parts = version.split(".") if isinstance(version, str) else []
if len(parts) != 3 or not all(part.isdigit() for part in parts):
    raise SystemExit("OpenShell version in runtime-stack.lock.json is invalid")
print(version)
PY
)"
OPENSHELL_MANIFEST="$SCRIPT_DIR/../infra/sandbox/openshell-v${OPENSHELL_VERSION}-manifest.yaml"
[[ -f "$OPENSHELL_MANIFEST" ]] || {
  echo "Manifest for lock-selected OpenShell version is missing" >&2; exit 1;
}
MANIFEST_VERSION="$(awk -F '"' '/^version: / {print $2; exit}' "$OPENSHELL_MANIFEST")"
[[ "$MANIFEST_VERSION" == "$OPENSHELL_VERSION" ]] || {
  echo "Selected OpenShell manifest version does not match runtime lock" >&2; exit 1;
}
OPENSHELL_ARTIFACT="openshell-v${OPENSHELL_VERSION}-ubuntu24.04-x86_64"
if [[ -z "$MODE" || -z "$OUT" ]]; then echo "Usage: $0 runtime|support OUT_DIR" >&2; exit 2; fi
command -v gh >/dev/null || { echo "GitHub CLI is required" >&2; exit 2; }
mkdir -p "$OUT"

case "$MODE" in
  runtime)
    [[ -n "$EXTERNAL_RUN_ID" ]] || { echo "EXTERNAL_RUN_ID is required" >&2; exit 2; }
    mkdir -p "$OUT/payload"
    gh run download "$EXTERNAL_RUN_ID" --repo "$REPO" --name "alandi-external-model-cache-$EXTERNAL_RUN_ID" --dir "$OUT/payload"
    SOURCE_RUN_METADATA="$RUNNER_TEMP/alandi-external-cache-source-run.json"
    gh api "repos/$REPO/actions/runs/$EXTERNAL_RUN_ID" > "$SOURCE_RUN_METADATA"
    python3 "$SCRIPT_DIR/verify_external_model_cache.py" \
      --cache-root "$OUT/payload" \
      --run-metadata "$SOURCE_RUN_METADATA" \
      --expected-run-id "$EXTERNAL_RUN_ID" \
      --repository-root "$SCRIPT_DIR/.." \
      --report-output "$OUT/external-cache-provenance.json"
    EXTERNAL_RUN_HEAD_SHA="$(python3 - "$OUT/external-cache-provenance.json" <<'PY'
import json
import sys
from pathlib import Path
print(json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))["source_head_sha"])
PY
)"
    PIPER_SOURCE_DIR="$OUT/payload/third-party-source/piper-1.8.0"
    mkdir -p "$PIPER_SOURCE_DIR"
    curl --fail --location --retry 3 --retry-all-errors --connect-timeout 20 --max-time 300 "https://github.com/OHF-Voice/piper1-gpl/releases/download/v1.8.0/piper_tts-1.8.0.tar.gz" --output "$PIPER_SOURCE_DIR/piper_tts-1.8.0.tar.gz"
    ( cd "$PIPER_SOURCE_DIR" && printf '%s  %s\n' "830588aded347df579c91a32703e0fc2a3685d84f1e3533b14f2de69135d4904" "piper_tts-1.8.0.tar.gz" | sha256sum --check - )
    cat > "$PIPER_SOURCE_DIR/SOURCE.json" <<'EOF'
{"name":"piper_tts-1.8.0.tar.gz","version":"1.8.0","source_commit":"639388b6317fc4731e91d53da42aea68fd4166ff","license":"GPL-3.0-or-later","sha256":"830588aded347df579c91a32703e0fc2a3685d84f1e3533b14f2de69135d4904"}
EOF
    cat > "$OUT/PIPER-VOICE-LICENSES.md" <<'EOF'
# Piper engine and voice provenance

- Engine: Piper 1.8.0, GPL-3.0-or-later. The matching upstream source tarball and its SHA-256 are included under payload/third-party-source/piper-1.8.0/.
- Russian ru_RU-dmitri-medium: the pinned model card records its own dataset as CC0 and its training base as hifi_tts_92 (Cori Samuel / Hi-Fi TTS Reader 92), whose dataset is CC BY 4.0. Preserve attribution to Hi-Fi TTS Reader 92 and the model card.
- English en_US-joe-medium: the pinned model card records its own dataset and rdh training base as CC0.
- Exact voice snapshot: rhasspy/piper-voices@2f358b6a560e3a913ebf509b2f3344f20b367f94. The corresponding MODEL_CARD files are retained beside each voice under payload/.
- Upstream licensing guidance: https://github.com/OHF-Voice/piper1-gpl/blob/639388b6317fc4731e91d53da42aea68fd4166ff/docs/LICENSING.md and https://github.com/OHF-Voice/piper1-gpl/blob/639388b6317fc4731e91d53da42aea68fd4166ff/docs/COMMERCIAL_USE.md

The Piper project makes no blanket license grant over voice weights and treats derivative-work questions as unresolved. This provenance note is not legal advice or a substitute for the upstream licenses and model cards. Keep TTS disabled until the separate P6 acceptance and owner legal review.
EOF
    find "$OUT/payload" -type d -name qwen3_tts_voice_clone_06b -print -quit | grep -q . || {
      echo "Pinned Qwen3-TTS snapshot missing; refusing incomplete voice pack" >&2; exit 1;
    }
    if find "$OUT/payload" -type d \( -name qwen35_uncensored_main -o -name qwen35_4b_base_reference \) -print -quit | grep -q .; then
      echo "Primary or 4B reference model unexpectedly present" >&2; exit 1
    fi

    # Package a complete CPU-only ONNX Runtime wheelhouse for the pinned Silero VAD model.
    VAD_RUNTIME_DIR="$OUT/onnxruntime-vad-cpu"
    VAD_WHEELHOUSE="$VAD_RUNTIME_DIR/wheelhouse"
    mkdir -p "$VAD_WHEELHOUSE"
    python3 - <<'PY'
import sys
if sys.version_info[:2] != (3, 12):
    raise SystemExit(f"ONNX Runtime wheelhouse requires CPython 3.12, got {sys.version.split()[0]}")
PY
    python3 -m pip download --disable-pip-version-check --only-binary=:all: \
      --dest "$VAD_WHEELHOUSE" -r "$SCRIPT_DIR/../models/requirements-vad-runtime.txt"
    printf '%s  %s\n' \
      "99e1074c4b2197accd5073052a465361be17b89c093b8ffb6e6bd8f986c52df8" \
      "onnxruntime-1.32.0-cp312-cp312-manylinux_2_28_x86_64.whl" \
      | ( cd "$VAD_WHEELHOUSE" && sha256sum --check - )
    VAD_MODEL="$(find "$OUT/payload/silero_vad_16k_op15" -type f -name 'silero_vad_16k_op15.onnx' -print -quit)"
    [[ -n "$VAD_MODEL" && -f "$VAD_MODEL" ]] || {
      echo "Pinned Silero VAD model missing from verified external cache" >&2; exit 1;
    }
    VAD_SMOKE_ENV="$RUNNER_TEMP/alandi-vad-smoke-env"
    python3 -m venv "$VAD_SMOKE_ENV"
    "$VAD_SMOKE_ENV/bin/python" -m pip install --disable-pip-version-check --no-index \
      --find-links "$VAD_WHEELHOUSE" -r "$SCRIPT_DIR/../models/requirements-vad-runtime.txt"
    "$VAD_SMOKE_ENV/bin/python" - "$VAD_MODEL" "$VAD_RUNTIME_DIR" <<'PY'
import hashlib
import json
import platform
import sys
import zipfile
from email.parser import Parser
from pathlib import Path

import onnxruntime as ort

model = Path(sys.argv[1])
out = Path(sys.argv[2])
providers = ort.get_available_providers()
if "CPUExecutionProvider" not in providers:
    raise SystemExit(f"CPUExecutionProvider unavailable: {providers}")
session = ort.InferenceSession(str(model), providers=["CPUExecutionProvider"])
if not session.get_inputs() or not session.get_outputs():
    raise SystemExit("Silero VAD ONNX graph has no usable inputs/outputs")
wheels = []
for wheel in sorted((out / "wheelhouse").glob("*.whl")):
    digest = hashlib.sha256(wheel.read_bytes()).hexdigest()
    with zipfile.ZipFile(wheel) as archive:
        metadata_name = next((name for name in archive.namelist() if name.endswith(".dist-info/METADATA")), None)
        if metadata_name is None:
            raise SystemExit(f"Wheel lacks METADATA: {wheel.name}")
        metadata = Parser().parsestr(archive.read(metadata_name).decode("utf-8", "replace"))
    wheels.append({
        "file": wheel.name,
        "size_bytes": wheel.stat().st_size,
        "sha256": digest,
        "name": metadata.get("Name"),
        "version": metadata.get("Version"),
        "license": metadata.get("License") or metadata.get("License-Expression") or "SEE_WHEEL_METADATA",
    })
if not any(item["name"].lower().replace("_", "-") == "onnxruntime" and item["version"] == "1.32.0" for item in wheels):
    raise SystemExit("Pinned onnxruntime 1.32.0 wheel missing")
(out / "requirements.lock").write_text(
    "\n".join(sorted(f"{item['name']}=={item['version']}" for item in wheels)) + "\n",
    encoding="utf-8",
)
(out / "wheelhouse-manifest.json").write_text(json.dumps({
    "schema_version": 1,
    "runtime": "onnxruntime",
    "runtime_version": ort.__version__,
    "python": sys.version.split()[0],
    "platform": platform.platform(),
    "machine": platform.machine(),
    "providers": providers,
    "offline_install_verified": True,
    "silero_model": {
        "path": model.name,
        "size_bytes": model.stat().st_size,
        "sha256": hashlib.sha256(model.read_bytes()).hexdigest(),
        "input_names": [item.name for item in session.get_inputs()],
        "output_names": [item.name for item in session.get_outputs()],
    },
    "wheels": wheels,
}, indent=2) + "\n", encoding="utf-8")
PY
    python3 - "$VAD_RUNTIME_DIR/wheelhouse-manifest.json" <<'PY'
import hashlib
import json
import sys
from pathlib import Path

manifest_path = Path(sys.argv[1])
manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
lock_path = manifest_path.parent / "requirements.lock"
summary = {
    "runtime_version": manifest["runtime_version"],
    "python": manifest["python"],
    "machine": manifest["machine"],
    "providers": manifest["providers"],
    "wheel_count": len(manifest["wheels"]),
    "wheel_bytes": sum(item["size_bytes"] for item in manifest["wheels"]),
    "wheelhouse_manifest_sha256": hashlib.sha256(manifest_path.read_bytes()).hexdigest(),
    "requirements_lock_sha256": hashlib.sha256(lock_path.read_bytes()).hexdigest(),
    "wheels": manifest["wheels"],
}
print("VAD_WHEELHOUSE_SUMMARY=" + json.dumps(summary, separators=(",", ":")))
PY
    rm -rf "$VAD_SMOKE_ENV"

    WHISPER_MODEL="$(find "$OUT/payload" -type f -name 'ggml-large-v3-turbo-q5_0.bin' -print -quit)"
    [[ -n "$WHISPER_MODEL" && -f "$WHISPER_MODEL" ]] || {
      echo "Pinned Whisper large-v3-turbo Q5_0 model is missing from the external cache" >&2; exit 1;
    }
    bash "$SCRIPT_DIR/build_whisper_cpp_runtime.sh" "$OUT/whisper-cpp-runtime" "$WHISPER_MODEL"
    bash "$SCRIPT_DIR/build_ffmpeg_audio_runtime.sh" "$OUT/ffmpeg-audio-runtime" "$OUT/payload" "$OUT/whisper-cpp-runtime"

    TESSERACT_ENG="$(find "$OUT/payload" -type f -name 'eng.traineddata' -print -quit)"
    TESSERACT_RUS="$(find "$OUT/payload" -type f -name 'rus.traineddata' -print -quit)"
    TESSERACT_THA="$(find "$OUT/payload" -type f -name 'tha.traineddata' -print -quit)"
    [[ -n "$TESSERACT_ENG" && -n "$TESSERACT_RUS" && -n "$TESSERACT_THA" ]] || {
      echo "Pinned Tesseract ENG/RUS/THA language data is incomplete in the external cache" >&2; exit 1;
    }
    bash "$SCRIPT_DIR/build_tesseract_runtime.sh" "$OUT/tesseract-runtime" "$TESSERACT_ENG" "$TESSERACT_RUS" "$TESSERACT_THA"

    cat > "$OUT/PACK_README_RU.md" <<'EOF'
# aLandi Offline Core — optional runtime/speech support assets
Это вспомогательные assets для будущей mini-edition, не сама mini-edition и не installer полного aLandi.
Включает Whisper.cpp 1.9.5 CPU CLI, FFmpeg 9.1/ffprobe с LGPL-only file-protocol профилем и static libopus 1.6.1, Tesseract 5.5.5 + Leptonica 1.87.0 CPU OCR runtime и source/license manifests, ASR/TTS model assets, CPU-only ONNX Runtime 1.32.0 + resolved wheelhouse для Silero VAD и Qwen3-TTS Base только как кандидата оценки клонирования голоса.
Whisper CLI прошёл CPU transcription smoke на pinned model; whisper-cpp-runtime/build-manifest.json фиксирует source commit, флаги, binary/source SHA-256 и зависимости. Он принимает 16-bit PCM WAV. FFmpeg/ffprobe прошли WebM/Opus → 16 kHz mono WAV и end-to-end Whisper JFK speech smoke; ffmpeg-audio-runtime/build-manifest.json фиксирует LGPL configuration, static libopus source, dynamic FFmpeg library closure и SHA-256. Tesseract CLI прошёл OCR smoke и malformed-input rejection; tesseract-runtime/build-manifest.json фиксирует pinned Tesseract/Leptonica sources, RU/EN/TH data, dynamic-library closure и SHA-256. VAD wheelhouse устанавливается офлайн из включённых wheel-файлов; wheelhouse-manifest.json фиксирует версии, лицензии, SHA-256 и успешный CPU ONNX smoke.
Piper 1.8.0 поставляется с соответствующим GPL source tarball; RU/EN MODEL_CARD и attribution обязательны; сводка точной цепочки прав находится в PIPER-VOICE-LICENSES.md.
Пакет включает external-cache-provenance.json: source run ID/SHA, совпадение четырёх embedded manifest/lock snapshots с текущим checkout и повторную проверку всех non-Ollama файлов + required_paths по текущему artifacts.manifest.json.
SHA-256 подтверждает целостность, но не установку или готовность на целевом сервере.
Основной checkpoint и Qwen3.5-4B comparator исключены.
EOF
    printf '{"schema_version":1,"source_workflow":"acquire-external-model-cache.yml","source_run_id":%s,"source_head_sha":"%s","branch":"main","install_state":"downloaded_verified_not_installed"}\n' "$EXTERNAL_RUN_ID" "$EXTERNAL_RUN_HEAD_SHA" > "$OUT/SOURCE.json"
    "$SEAL" "$OUT"
    bytes="$(du -sb "$OUT" | cut -f1)"
    if (( bytes > 9500000000 )); then echo "Runtime pack exceeds 9.5 GB: $bytes" >&2; exit 1; fi
    ;;
  support)
    [[ -n "$OLLAMA_RUN_ID" ]] || { echo "OLLAMA_RUN_ID missing" >&2; exit 2; }
    [[ -n "$PYTHON_RUN_ID" ]] || { echo "PYTHON_RUN_ID missing" >&2; exit 2; }
    [[ -n "$OPENSHELL_RUN_ID" ]] || { echo "OPENSHELL_RUN_ID missing" >&2; exit 2; }
    [[ -n "$BONSAI_RUN_ID" ]] || { echo "BONSAI_RUN_ID missing" >&2; exit 2; }
    mkdir -p "$OUT/ollama/qwen35-helper-2b" "$OUT/ollama/qwen3-embedding-06b-q8-0" \
      "$OUT/ollama/glm-ocr-q8-0" "$OUT/ollama/registry-lock" \
      "$OUT/python-runtime" "$OUT/openshell-candidate" "$OUT/bonsai-candidate"
    gh run download "$OLLAMA_RUN_ID" --repo "$REPO" --name "alandi-qwen35-helper-2b-$OLLAMA_RUN_ID" --dir "$OUT/ollama/qwen35-helper-2b"
    gh run download "$OLLAMA_RUN_ID" --repo "$REPO" --name "alandi-qwen3-embedding-06b-q8-0-$OLLAMA_RUN_ID" --dir "$OUT/ollama/qwen3-embedding-06b-q8-0"
    gh run download "$OLLAMA_RUN_ID" --repo "$REPO" --name "alandi-glm-ocr-q8-0-$OLLAMA_RUN_ID" --dir "$OUT/ollama/glm-ocr-q8-0"
    gh run download "$OLLAMA_RUN_ID" --repo "$REPO" --name "alandi-ollama-helper-lock-$OLLAMA_RUN_ID" --dir "$OUT/ollama/registry-lock"
    gh run download "$PYTHON_RUN_ID" --repo "$REPO" --dir "$OUT/python-runtime"
    gh run download "$OPENSHELL_RUN_ID" --repo "$REPO" --name "$OPENSHELL_ARTIFACT" --dir "$OUT/openshell-candidate"
    ( cd "$OUT/openshell-candidate" && sha256sum --check SHA256SUMS )
    [[ -f "$OUT/openshell-candidate/openshell-v${OPENSHELL_VERSION}-manifest.yaml" ]] || {
      echo "Pinned OpenShell manifest missing from acquisition artifact" >&2; exit 1;
    }
    gh run download "$BONSAI_RUN_ID" --repo "$REPO" --name "alandi-bonsai2-ptq1-0-$BONSAI_RUN_ID" --dir "$OUT/bonsai-candidate"
    cat > "$OUT/PACK_README_RU.md" <<EOF
# aLandi Offline Core — optional helper/server support assets
Это вспомогательный asset bundle, не Offline Core mini-edition и не полный server installer.
- ollama/: Qwen3.5-2B helper, Qwen3 embedding Q8_0, GLM-OCR Q8_0 и registry lock.
- python-runtime/: offline uv caches CPython 3.12/3.13/3.14 для Ubuntu 24.04 x86_64.
- openshell-candidate/: OpenShell v${OPENSHELL_VERSION} — sandbox-кандидат, не установлен.
- bonsai-candidate/: Bonsai PTQ1_0 — экспериментальный кандидат, не Ollama-compatible.
Qwen3.5-4B comparator намеренно исключён. Проверяйте ОС, архитектуру, лицензию,
permissions, network, hardware и rollback перед установкой.
EOF
    printf '{"schema_version":1,"source_runs":{"ollama_helpers":%s,"python_runtime":%s,"openshell":%s,"bonsai":%s},"branch":"main","install_state":"downloaded_verified_not_installed"}\n' "$OLLAMA_RUN_ID" "$PYTHON_RUN_ID" "$OPENSHELL_RUN_ID" "$BONSAI_RUN_ID" > "$OUT/SOURCE.json"
    "$SEAL" "$OUT"
    bytes="$(du -sb "$OUT" | cut -f1)"
    if (( bytes > 8000000000 )); then echo "Support pack exceeds 8 GB: $bytes" >&2; exit 1; fi
    ;;
  *)
    echo "Unknown package mode: $MODE" >&2
    exit 2
    ;;
esac
echo "PACKAGE_READY mode=$MODE bytes=$(du -sb "$OUT" | cut -f1)"
