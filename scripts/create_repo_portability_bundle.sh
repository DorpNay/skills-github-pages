#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'USAGE'
Usage: scripts/create_repo_portability_bundle.sh [output.bundle]

Creates a verified Git bundle containing all local refs. It does not include
uncommitted files, Git LFS payloads, CI secrets/settings, or application data.
The output bundle and its .sha256 sidecar must be stored outside the repository.
USAGE
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  usage
  exit 0
fi
if [[ $# -gt 1 ]]; then usage >&2; exit 2; fi

repo_root="$(git rev-parse --show-toplevel 2>/dev/null)" || {
  echo "ERROR: run this command from inside a Git working tree." >&2
  exit 2
}
cd "$repo_root"

if [[ "$(git rev-parse --is-shallow-repository)" == "true" ]]; then
  echo "ERROR: this is a shallow clone. Run 'git fetch --unshallow --tags' first." >&2
  exit 3
fi
if ! git show-ref --verify --quiet refs/heads/main; then
  echo "ERROR: local main branch is missing. Fetch or create the intended main branch first." >&2
  exit 3
fi
if [[ -n "$(git status --porcelain --untracked-files=all)" ]]; then
  echo "ERROR: working tree is not clean. Commit or separately preserve all intended changes before bundling." >&2
  git status --short >&2
  exit 3
fi

if command -v git-lfs >/dev/null 2>&1; then
  lfs_files="$(git lfs ls-files --all 2>/dev/null || true)"
  if [[ -n "$lfs_files" ]]; then
    echo "ERROR: Git LFS payloads are not carried by Git bundle. Fetch and transfer LFS objects separately." >&2
    printf '%s\n' "$lfs_files" >&2
    exit 4
  fi
elif grep -R -n 'filter=lfs' --include='.gitattributes' . 2>/dev/null; then
  echo "ERROR: LFS attributes exist but git-lfs is unavailable. Install Git LFS and transfer its objects separately." >&2
  exit 4
fi

submodule_gitlinks="$(git ls-files --stage | awk '$1 == "160000" { print $4 }')"
if [[ -f .gitmodules || -n "$submodule_gitlinks" ]]; then
  echo "ERROR: this repository uses Git submodules. A Git bundle preserves gitlinks, not the submodule object databases; create and verify a separate bundle for each submodule before migration." >&2
  if [[ -n "$submodule_gitlinks" ]]; then printf '%s\\n' "$submodule_gitlinks" >&2; fi
  exit 4
fi

if [[ $# -eq 1 ]]; then
  output="$1"
else
  short_sha="$(git rev-parse --short=12 HEAD)"
  output="../alandi-repository-${short_sha}.bundle"
fi
mkdir -p "$(dirname "$output")"
output="$(cd "$(dirname "$output")" && pwd)/$(basename "$output")"
case "$output" in
  "$repo_root"|"$repo_root"/*)
    echo "ERROR: bundle output must be outside the repository working tree." >&2
    exit 2
    ;;
esac
manifest="$output.manifest.json"
if [[ -e "$output" || -L "$output" || -e "$output.sha256" || -L "$output.sha256" || -e "$manifest" || -L "$manifest" ]]; then
  echo "ERROR: output, checksum or manifest already exists; refusing to overwrite." >&2
  exit 2
fi

git fsck --full
git bundle create "$output" --all
git bundle verify "$output"

if command -v sha256sum >/dev/null 2>&1; then
  digest="$(sha256sum "$output" | awk '{print $1}')"
elif command -v shasum >/dev/null 2>&1; then
  digest="$(shasum -a 256 "$output" | awk '{print $1}')"
else
  rm -f "$output"
  echo "ERROR: sha256sum or shasum is required to seal the bundle." >&2
  exit 5
fi
printf '%s  %s\n' "$digest" "$(basename "$output")" > "$output.sha256"
refs_json="$(git bundle list-heads "$output" | python3 -c 'import json,sys; print(json.dumps([line.strip().split(maxsplit=1)[1] for line in sys.stdin if line.strip()]))')"
ALANDI_BUNDLE_PATH="$output" \
ALANDI_BUNDLE_SHA256="$digest" \
ALANDI_BUNDLE_REFS_JSON="$refs_json" \
ALANDI_BUNDLE_HEAD="$(git rev-parse HEAD)" \
ALANDI_BUNDLE_MAIN="$(git rev-parse refs/heads/main)" \
ALANDI_BUNDLE_BYTES="$(wc -c < "$output" | tr -d ' ')" \
python3 - "$manifest" <<'PY'
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

manifest = {
    "schema_version": 1,
    "created_at": datetime.now(timezone.utc).isoformat(),
    "head_commit": os.environ["ALANDI_BUNDLE_HEAD"],
    "main_commit": os.environ["ALANDI_BUNDLE_MAIN"],
    "bundle_file": Path(os.environ["ALANDI_BUNDLE_PATH"]).name,
    "bundle_size_bytes": int(os.environ["ALANDI_BUNDLE_BYTES"]),
    "bundle_sha256": os.environ["ALANDI_BUNDLE_SHA256"],
    "refs": json.loads(os.environ["ALANDI_BUNDLE_REFS_JSON"]),
    "git_lfs_objects_included": False,
    "submodule_objects_included": False,
    "working_tree_included": False,
    "github_settings_and_secrets_included": False,
    "application_data_and_runtime_state_included": False,
}
Path(sys.argv[1]).write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
PY

echo "Bundle created: $output"
echo "SHA-256: $digest"
echo "Manifest: $manifest"
echo "Included refs:"
git bundle list-heads "$output"
echo "Verify after transfer with: sha256sum -c $(basename "$output").sha256"
