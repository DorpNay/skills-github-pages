#!/usr/bin/env bash
set -euo pipefail

REPO_ID="HauhauCS/Qwen3.5-4B-Uncensored-HauhauCS-Aggressive"
REVISION="c09cdbcdb1fefad6d335809d445621b5f5ba0c6e"
FILENAME="Qwen3.5-4B-Uncensored-HauhauCS-Aggressive-Q4_K_M.gguf"
EXPECTED_BYTES="2707513696"
EXPECTED_SHA256="79e28ecacf84e75b6056cf4059636d435aa9eb67795780f7b7dbc7d32a962741"

if [[ $# -ne 1 ]]; then
  echo "Usage: $0 /absolute/path/outside/the/git/checkout" >&2
  exit 2
fi
command -v hf >/dev/null 2>&1 || {
  echo "Hugging Face CLI is required. Install huggingface_hub in a dedicated download venv first." >&2
  exit 2
}
command -v sha256sum >/dev/null 2>&1 || { echo "sha256sum is required" >&2; exit 2; }

mkdir -p "$1"
DEST="$(cd -- "$1" && pwd -P)"
ROOT="$(git rev-parse --show-toplevel 2>/dev/null || true)"
if [[ -n "$ROOT" ]]; then
  ROOT="$(cd -- "$ROOT" && pwd -P)"
  case "$DEST/" in
    "$ROOT/"|"$ROOT/"*) echo "Model weights must stay outside the Git checkout: $DEST" >&2; exit 2 ;;
  esac
fi
TARGET="$DEST/$FILENAME"
if [[ -e "$TARGET" || -L "$TARGET" ]]; then
  [[ -f "$TARGET" && ! -L "$TARGET" ]] || { echo "Existing model path is not a regular file: $TARGET" >&2; exit 1; }
  ACTUAL_BYTES="$(stat -c '%s' "$TARGET")"
  ACTUAL_SHA256="$(sha256sum "$TARGET" | awk '{print $1}')"
  if [[ "$ACTUAL_BYTES" == "$EXPECTED_BYTES" && "$ACTUAL_SHA256" == "$EXPECTED_SHA256" ]]; then
    printf '%s  %s\n' "$EXPECTED_SHA256" "$FILENAME" > "$DEST/SHA256SUMS"
    (cd "$DEST" && sha256sum -c SHA256SUMS)
    echo "Primary model already present and verified: $TARGET"
    exit 0
  fi
  echo "Existing model differs from the pinned artifact; refusing to overwrite: $TARGET" >&2
  exit 1
fi

export HF_HUB_DOWNLOAD_TIMEOUT="${HF_HUB_DOWNLOAD_TIMEOUT:-60}"
hf download "$REPO_ID" "$FILENAME" --revision "$REVISION" --local-dir "$DEST"

[[ -f "$TARGET" && ! -L "$TARGET" ]] || { echo "Expected model file was not produced: $TARGET" >&2; exit 1; }
ACTUAL_BYTES="$(stat -c '%s' "$TARGET")"
[[ "$ACTUAL_BYTES" == "$EXPECTED_BYTES" ]] || {
  echo "Model size mismatch: expected $EXPECTED_BYTES bytes, got $ACTUAL_BYTES" >&2
  exit 1
}
printf '%s  %s\n' "$EXPECTED_SHA256" "$FILENAME" > "$DEST/SHA256SUMS"
(cd "$DEST" && sha256sum -c SHA256SUMS)
echo "Pinned primary model downloaded and verified: $TARGET"
echo "Revision: $REVISION"
echo "Size: $ACTUAL_BYTES bytes"
