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
    PIPER_SOURCE_DIR="$OUT/payload/third-party-source/piper-1.8.0"
    mkdir -p "$PIPER_SOURCE_DIR"
    curl --fail --location --retry 3 --retry-all-errors --connect-timeout 20 --max-time 300 "https://github.com/OHF-Voice/piper1-gpl/releases/download/v1.8.0/piper_tts-1.8.0.tar.gz" --output "$PIPER_SOURCE_DIR/piper_tts-1.8.0.tar.gz"
    ( cd "$PIPER_SOURCE_DIR" && printf '%s  %s\\n' "830588aded347df579c91a32703e0fc2a3685d84f1e3533b14f2de69135d4904" "piper_tts-1.8.0.tar.gz" | sha256sum --check - )
    cat > "$PIPER_SOURCE_DIR/SOURCE.json" <<'EOF'
{"name":"piper_tts-1.8.0.tar.gz","version":"1.8.0","source_commit":"639388b6317fc4731e91d53da42aea68fd4166ff","license":"GPL-3.0-or-later","sha256":"830588aded347df579c91a32703e0fc2a3685d84f1e3533b14f2de69135d4904"}
EOF
    find "$OUT/payload" -type d -name qwen3_tts_voice_clone_06b -print -quit | grep -q . || {
      echo "Pinned Qwen3-TTS snapshot missing; refusing incomplete voice pack" >&2; exit 1;
    }
    if find "$OUT/payload" -type d \( -name qwen35_uncensored_main -o -name qwen35_4b_base_reference \) -print -quit | grep -q .; then
      echo "Primary or 4B reference model unexpectedly present" >&2; exit 1
    fi
    cat > "$OUT/PACK_README_RU.md" <<'EOF'
# aLandi Offline Core — optional runtime/speech support assets
Это вспомогательные assets для будущей mini-edition, не сама mini-edition и не installer полного aLandi.
Включает ASR/TTS и Qwen3-TTS Base только как кандидата оценки клонирования голоса.
Piper 1.8.0 поставляется с соответствующим GPL source tarball; RU/EN MODEL_CARD и attribution обязательны.
SHA-256 подтверждает целостность, но не установку или готовность на целевом сервере.
Основной checkpoint и Qwen3.5-4B comparator исключены.
EOF
    printf '{"schema_version":1,"source_workflow":"acquire-external-model-cache.yml","source_run_id":%s,"branch":"main","install_state":"downloaded_verified_not_installed"}\n' "$EXTERNAL_RUN_ID" > "$OUT/SOURCE.json"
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
