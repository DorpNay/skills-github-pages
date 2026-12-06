from __future__ import annotations

import os
import subprocess
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "scripts" / "download_offline_core_pack.sh"
CURRENT_SHA = "a" * 40


def fake_gh(tmp_path: Path, *, run_sha: str, conclusion: str) -> Path:
    bin_dir = tmp_path / "bin"
    bin_dir.mkdir()
    gh = bin_dir / "gh"
    gh.write_text(
        """#!/usr/bin/env bash
set -euo pipefail
if [[ "$1" == "auth" && "$2" == "status" ]]; then exit 0; fi
if [[ "$1" == "api" ]]; then
  endpoint="$2"
  filter="$4"
  if [[ "$endpoint" == repos/DorpNay/skills-github-pages/commits/main ]]; then
    printf '%s\\n' "$CURRENT_SHA"
  elif [[ "$endpoint" == *offline-core-pack.yml/runs* ]]; then
    case "$filter" in
      '.workflow_runs[0].id // empty') printf '123\\n' ;;
      '.workflow_runs[0].head_sha // empty') printf '%s\\n' "$RUN_SHA" ;;
      '.workflow_runs[0].conclusion // empty') printf '%s\\n' "$RUN_CONCLUSION" ;;
      *) exit 9 ;;
    esac
  else
    exit 8
  fi
  exit 0
fi
if [[ "$1" == "run" && "$2" == "download" ]]; then
  shift 2
  artifact=''
  destination=''
  while [[ "$#" -gt 0 ]]; do
    case "$1" in
      --name) artifact="$2"; shift 2 ;;
      --dir) destination="$2"; shift 2 ;;
      *) shift ;;
    esac
  done
  mkdir -p "$destination"
  printf '%s\\n' "$artifact" > "$destination/artifact.txt"
  (cd "$destination" && sha256sum artifact.txt > SHA256SUMS)
  exit 0
fi
exit 7
""",
        encoding="utf-8",
    )
    gh.chmod(0o755)
    return bin_dir


def run_download(tmp_path: Path, *, run_sha: str, conclusion: str, destination: Path):
    bin_dir = fake_gh(tmp_path, run_sha=run_sha, conclusion=conclusion)
    env = os.environ.copy()
    env.update({
        "PATH": f"{bin_dir}:{env['PATH']}",
        "CURRENT_SHA": CURRENT_SHA,
        "RUN_SHA": run_sha,
        "RUN_CONCLUSION": conclusion,
        "ALANDI_GITHUB_REPOSITORY": "DorpNay/skills-github-pages",
    })
    return subprocess.run(
        ["bash", str(SCRIPT), str(destination)],
        cwd=ROOT,
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )


def test_download_refuses_previous_success_for_stale_main(tmp_path: Path) -> None:
    destination = tmp_path / "stale-assets"
    result = run_download(tmp_path, run_sha="b" * 40, conclusion="success", destination=destination)
    assert result.returncode != 0
    assert "Refusing stale support assets" in result.stderr
    assert not destination.exists()


def test_download_refuses_failed_run_for_current_main(tmp_path: Path) -> None:
    destination = tmp_path / "failed-assets"
    result = run_download(tmp_path, run_sha=CURRENT_SHA, conclusion="failure", destination=destination)
    assert result.returncode != 0
    assert "Refusing failed support assets" in result.stderr
    assert not destination.exists()


def test_download_verifies_all_artifacts_for_exact_current_main(tmp_path: Path) -> None:
    destination = tmp_path / "verified-assets"
    result = run_download(tmp_path, run_sha=CURRENT_SHA, conclusion="success", destination=destination)
    assert result.returncode == 0, result.stderr
    assert "Offline Core support-assets downloaded and verified." in result.stdout
    assert "Source SHA: " + CURRENT_SHA in result.stdout
    assert len(list(destination.glob("*/SHA256SUMS"))) == 3
