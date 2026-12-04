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
if [[ -e "$output" || -e "$output.sha256" ]]; then
  echo "ERROR: output or checksum already exists; refusing to overwrite." >&2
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

echo "Bundle created: $output"
echo "SHA-256: $digest"
echo "Included refs:"
git bundle list-heads "$output"
echo "Verify after transfer with: sha256sum -c $(basename "$output").sha256"
