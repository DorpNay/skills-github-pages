#!/usr/bin/env bash
set -eo pipefail
REPO="DorpNay/skills-github-pages"
if [[ -n "$ALANDI_GITHUB_REPOSITORY" ]]; then REPO="$ALANDI_GITHUB_REPOSITORY"; fi
DEST="./alandi-offline-core-support-assets"
if [[ "$#" -ge 1 ]]; then DEST="$1"; fi
WORKFLOW="offline-core-pack.yml"
command -v gh >/dev/null || { echo "GitHub CLI (gh) is required" >&2; exit 2; }
gh auth status >/dev/null 2>&1 || { echo "Authenticate first: gh auth login" >&2; exit 2; }
[[ ! -e "$DEST" ]] || { echo "Destination exists; choose a new path: $DEST" >&2; exit 2; }
run_id="$(gh api "repos/$REPO/actions/workflows/$WORKFLOW/runs?branch=main&status=completed&per_page=50" --jq '[.workflow_runs[] | select(.conclusion == "success" and .head_branch == "main")][0].id // empty')"
[[ -n "$run_id" ]] || { echo "No successful main-branch Offline Core support-assets run found" >&2; exit 1; }
mkdir -p "$DEST"
for artifact in alandi-offline-core-00-bootstrap-v1 alandi-offline-core-01-runtime-and-speech-v1 alandi-offline-core-02-helpers-and-server-runtime-v1; do
  mkdir -p "$DEST/$artifact"
  gh run download "$run_id" --repo "$REPO" --name "$artifact" --dir "$DEST/$artifact"
  [[ -f "$DEST/$artifact/SHA256SUMS" ]] || { echo "Missing SHA256SUMS in $artifact" >&2; exit 1; }
  (cd "$DEST/$artifact" && sha256sum -c SHA256SUMS)
done
echo "Offline Core support-assets downloaded and verified."
echo "Run: $run_id"
echo "Directory: $DEST"
echo "This is not the Offline Core mini-edition; nothing was installed or activated."
