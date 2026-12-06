#!/usr/bin/env bash
set -eo pipefail
REPO="DorpNay/skills-github-pages"
if [[ -n "$ALANDI_GITHUB_REPOSITORY" ]]; then REPO="$ALANDI_GITHUB_REPOSITORY"; fi
DEST="./alandi-offline-core-support-assets"
if [[ "$#" -ge 1 ]]; then DEST="$1"; fi
WORKFLOW="offline-core-pack.yml"
command -v gh >/dev/null || { echo "GitHub CLI (gh) is required" >&2; exit 2; }
gh auth status >/dev/null 2>&1 || { echo "Authenticate first: gh auth login" >&2; exit 2; }
[[ ! -e "$DEST" && ! -L "$DEST" ]] || { echo "Destination exists; choose a new path: $DEST" >&2; exit 2; }

RUNS_API="repos/$REPO/actions/workflows/$WORKFLOW/runs?branch=main&status=completed&per_page=1"
MAIN_SHA="$(gh api "repos/$REPO/commits/main" --jq '.sha')"
run_id="$(gh api "$RUNS_API" --jq '.workflow_runs[0].id // empty')"
run_sha="$(gh api "$RUNS_API" --jq '.workflow_runs[0].head_sha // empty')"
run_conclusion="$(gh api "$RUNS_API" --jq '.workflow_runs[0].conclusion // empty')"
[[ -n "$run_id" && -n "$run_sha" ]] || { echo "No completed main-branch Offline Core support-assets run found" >&2; exit 1; }
[[ "$run_sha" == "$MAIN_SHA" ]] || {
  echo "Refusing stale support assets: latest completed run SHA $run_sha does not match current main SHA $MAIN_SHA. Wait for the exact-main run to finish." >&2
  exit 1
}
[[ "$run_conclusion" == "success" ]] || {
  echo "Refusing failed support assets: latest completed run for main SHA $MAIN_SHA concluded $run_conclusion." >&2
  exit 1
}

created_dest=0
completed=0
cleanup() {
  if [[ "$created_dest" == "1" && "$completed" != "1" ]]; then
    rm -rf -- "$DEST"
  fi
}
trap cleanup EXIT

mkdir -p "$DEST"
created_dest=1
for artifact in alandi-offline-core-00-bootstrap-v1 alandi-offline-core-01-runtime-and-speech-v1 alandi-offline-core-02-helpers-and-server-runtime-v1; do
  mkdir -p "$DEST/$artifact"
  gh run download "$run_id" --repo "$REPO" --name "$artifact" --dir "$DEST/$artifact"
  [[ -f "$DEST/$artifact/SHA256SUMS" ]] || { echo "Missing SHA256SUMS in $artifact" >&2; exit 1; }
  (cd "$DEST/$artifact" && sha256sum -c SHA256SUMS)
done

FINAL_MAIN_SHA="$(gh api "repos/$REPO/commits/main" --jq '.sha')"
[[ "$FINAL_MAIN_SHA" == "$MAIN_SHA" ]] || {
  echo "main changed during download ($MAIN_SHA -> $FINAL_MAIN_SHA); downloaded staging directory was discarded." >&2
  exit 1
}
completed=1
echo "Offline Core support-assets downloaded and verified."
echo "Run: $run_id"
echo "Source SHA: $run_sha"
echo "Directory: $DEST"
echo "This is not the Offline Core mini-edition; nothing was installed or activated."
