#!/usr/bin/env bash
set -eo pipefail
if [[ "$#" -ne 1 ]]; then echo "Usage: $0 ARTIFACT_DIRECTORY" >&2; exit 2; fi
root="$1"
[[ -d "$root" ]] || { echo "Artifact directory not found: $root" >&2; exit 2; }
SCRIPT_DIR="$(cd -- "$(dirname -- "$0")" && pwd)"
python3 "$SCRIPT_DIR/normalize_artifact_symlinks.py" "$root"
if find "$root" -type l -print -quit | grep -q .; then echo "Refusing to package unnormalized symlinks" >&2; exit 1; fi
(
  cd "$root"
  find . -type f ! -name SHA256SUMS -print0 | sort -z | xargs -0 sha256sum > SHA256SUMS
  [[ -s SHA256SUMS ]] || { echo "Refusing to seal empty artifact" >&2; exit 1; }
  sha256sum -c SHA256SUMS
)
echo "SEALED: $root"
