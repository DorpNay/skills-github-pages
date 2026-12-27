#!/usr/bin/env bash
set -euo pipefail

usage() {
  echo "Usage: sudo bash scripts/install_server_runtime_bundle.sh --runtime-dir PATH --expected-sha FULL_GIT_SHA" >&2
}

RUNTIME_DIR=""
EXPECTED_SHA=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --runtime-dir) RUNTIME_DIR="${2:-}"; shift 2 ;;
    --expected-sha) EXPECTED_SHA="${2:-}"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) usage; exit 2 ;;
  esac
done

if [[ "${EUID:-$(id -u)}" -ne 0 ]]; then
  echo "Run with sudo; this installs the local Ollama service and model files." >&2
  exit 2
fi
if [[ ! "$EXPECTED_SHA" =~ ^[0-9a-f]{40}$ || ! -d "$RUNTIME_DIR" ]]; then
  usage
  exit 2
fi

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
SOURCE_RELEASE="$SCRIPT_DIR/../SOURCE.json"
RUNTIME_DIR="$(cd -- "$RUNTIME_DIR" && pwd)"
for command_name in sha256sum python3 tar zstd systemctl runuser curl; do
  command -v "$command_name" >/dev/null 2>&1 || {
    echo "Required command missing: $command_name (install host prerequisites from OWNER_DEPLOYMENT_RUNBOOK_RU.md)" >&2
    exit 2
  }
done
[[ -f "$SOURCE_RELEASE" ]] || { echo "Source release SOURCE.json is missing beside this script" >&2; exit 2; }
[[ -f "$RUNTIME_DIR/SOURCE.json" && -f "$RUNTIME_DIR/SHA256SUMS" ]] || {
  echo "Runtime artifact SOURCE.json or SHA256SUMS is missing" >&2
  exit 2
}

(
  cd "$RUNTIME_DIR"
  sha256sum --check SHA256SUMS
)

python3 - "$SOURCE_RELEASE" "$RUNTIME_DIR/SOURCE.json" "$EXPECTED_SHA" <<'PY'
import hashlib
import json
import sys
from pathlib import Path

source_release = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
source_runtime = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
expected_sha = sys.argv[3]
runtime_dir = Path(sys.argv[2]).parent
for label, source in (("source release", source_release), ("runtime bundle", source_runtime)):
    if source.get("source_commit") != expected_sha:
        raise SystemExit(f"{label} SHA does not match --expected-sha")
if source_runtime.get("package_kind") != "alandi-stage1-server-runtime-assets":
    raise SystemExit("Runtime artifact package kind is not the Stage 1 server runtime bundle")
if source_runtime.get("target") != {"os": "Ubuntu 24.04", "architecture": "x86_64", "gpu": "not required"}:
    raise SystemExit("Runtime artifact target is not Ubuntu 24.04 x86_64")
if source_runtime.get("ollama_runtime", {}).get("version") != "0.40.16":
    raise SystemExit("Runtime artifact Ollama version is not the pinned 0.40.16")
if source_runtime.get("primary_model_included") is not True or source_runtime.get("optional_2b_fallback_included") is not True:
    raise SystemExit("Runtime artifact does not include the pinned 4B primary and 2B fallback")
if source_runtime.get("python_wheelhouse_included") is not True or int(source_runtime.get("python_wheel_count", 0)) < 5:
    raise SystemExit("Runtime artifact does not include the locked Python wheelhouse")
if source_runtime.get("search_container_images_included") is not True or not source_runtime.get("search_images"):
    raise SystemExit("Runtime artifact does not include the pinned SearXNG/Valkey images")
requirements = runtime_dir / "python-wheelhouse" / "requirements.txt"
if hashlib.sha256(requirements.read_bytes()).hexdigest() != source_runtime.get("python_requirements_sha256"):
    raise SystemExit("Python requirements SHA does not match SOURCE.json")
wheel_count = len(list((runtime_dir / "python-wheelhouse").glob("*.whl")))
if wheel_count != int(source_runtime.get("python_wheel_count", -1)):
    raise SystemExit("Python wheel count does not match SOURCE.json")
image_lock = json.loads((runtime_dir / "container-images" / "images.lock.json").read_text(encoding="utf-8"))
if image_lock != source_runtime.get("search_images"):
    raise SystemExit("Search image lock does not match SOURCE.json")
if source_runtime.get("secrets_included") is not False or source_runtime.get("user_data_included") is not False:
    raise SystemExit("Runtime artifact must not contain secrets or user data")
PY

if [[ "$(uname -m)" != "x86_64" ]]; then
  echo "This runtime artifact is pinned for x86_64; host architecture is $(uname -m)." >&2
  exit 2
fi
if [[ -r /etc/os-release ]] && ! grep -q '^VERSION_ID="24.04"$' /etc/os-release; then
  echo "This runtime artifact is pinned for Ubuntu 24.04; inspect /etc/os-release before proceeding." >&2
  exit 2
fi

OLLAMA_ARCHIVE="$RUNTIME_DIR/ollama-runtime/ollama-linux-amd64.tar.zst"
[[ -f "$OLLAMA_ARCHIVE" ]] || { echo "Pinned Ollama archive is missing" >&2; exit 2; }
if command -v ollama >/dev/null 2>&1; then
  current_version="$(ollama --version 2>&1 || true)"
  if [[ "$current_version" != *"0.40.16"* ]]; then
    echo "Existing Ollama version differs from pinned 0.40.16; refusing to overwrite it: $current_version" >&2
    exit 2
  fi
else
  tar --zstd -xf "$OLLAMA_ARCHIVE" -C /usr
fi

id ollama >/dev/null 2>&1 || useradd -r -s /bin/false -U -m -d /usr/share/ollama ollama
install -d -o ollama -g ollama -m 0750 /usr/share/ollama/.ollama/models
OLLAMA_BIN="$(command -v ollama)"
if ! systemctl cat ollama.service >/dev/null 2>&1; then
  cat > /etc/systemd/system/ollama.service <<EOF
[Unit]
Description=Ollama Service
After=network-online.target

[Service]
ExecStart=$OLLAMA_BIN serve
User=ollama
Group=ollama
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF
fi

INSTALLER="$RUNTIME_DIR/scripts/install_ollama_registry_model.py"
REGISTRY="$RUNTIME_DIR/models/manifest-ollama-registry.json"
MODELS_DIR="/usr/share/ollama/.ollama/models"
[[ -f "$INSTALLER" && -f "$REGISTRY" ]] || { echo "Pinned model installer or registry manifest is missing" >&2; exit 2; }
[[ -s "$RUNTIME_DIR/python-wheelhouse/requirements.txt" ]] || { echo "Locked Python wheelhouse is missing" >&2; exit 2; }
[[ -s "$RUNTIME_DIR/container-images/search-stack.tar" && -s "$RUNTIME_DIR/container-images/images.lock.json" ]] || { echo "Pinned SearXNG/Valkey OCI images are missing" >&2; exit 2; }

for model_id in qwen35_abliterated_huihui_4b qwen35_abliterated_huihui_2b; do
  package_dir="$RUNTIME_DIR/ollama-models/$model_id"
  [[ -d "$package_dir" ]] || { echo "Pinned model package missing: $model_id" >&2; exit 2; }
  runuser -u ollama -- python3 "$INSTALLER" \
    --package-dir "$package_dir" \
    --models-dir "$MODELS_DIR" \
    --registry-manifest "$REGISTRY"
done

for model_id in qwen35_abliterated_huihui_4b qwen35_abliterated_huihui_2b; do
  runuser -u ollama -- python3 "$INSTALLER" \
    --verify-installed-model-id "$model_id" \
    --models-dir "$MODELS_DIR" \
    --registry-manifest "$REGISTRY"
done

install -d -m 0755 /etc/systemd/system/ollama.service.d
OVERRIDE="/etc/systemd/system/ollama.service.d/alandi-runtime.conf"
if [[ -f "$OVERRIDE" ]]; then
  cmp -s "$OVERRIDE" <(printf '%s\\n' "[Service]" 'Environment="OLLAMA_HOST=127.0.0.1:11434"' 'Environment="OLLAMA_MODELS=/usr/share/ollama/.ollama/models"' 'Environment="OLLAMA_CONTEXT_LENGTH=4096"' 'Environment="OLLAMA_NUM_PARALLEL=1"' 'Environment="OLLAMA_MAX_LOADED_MODELS=1"') || {
    echo "Existing aLandi Ollama override differs; refusing to overwrite: $OVERRIDE" >&2
    exit 2
  }
else
  cat > "$OVERRIDE" <<'EOF'
[Service]
Environment="OLLAMA_HOST=127.0.0.1:11434"
Environment="OLLAMA_MODELS=/usr/share/ollama/.ollama/models"
Environment="OLLAMA_CONTEXT_LENGTH=4096"
Environment="OLLAMA_NUM_PARALLEL=1"
Environment="OLLAMA_MAX_LOADED_MODELS=1"
EOF
fi
systemctl daemon-reload

systemctl enable --now ollama.service
systemctl restart ollama.service
for attempt in $(seq 1 45); do
  if curl --fail --silent http://127.0.0.1:11434/api/version >/dev/null; then
    break
  fi
  sleep 2
done
curl --fail --silent http://127.0.0.1:11434/api/version
runuser -u ollama -- ollama show huihui_ai/qwen3.5-abliterated:4B
runuser -u ollama -- ollama show huihui_ai/qwen3.5-abliterated:2B
runuser -u ollama -- ollama ps

echo "PASS: pinned Ollama 0.40.16 and Stage 1 4B/2B model packages installed and SHA-verified."
echo "No inference was run. ALANDI_HELPER_MODEL remains opt-in; Ollama loads one model at a time."
