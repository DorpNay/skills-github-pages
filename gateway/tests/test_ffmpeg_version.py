from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

from verify_ffmpeg_version import matches_pinned_ffmpeg_version


PINNED_VERSION = "9.1"
PINNED_TAG = "n9.1"
PINNED_COMMIT = "74e4393595cf2b5857f0da925c4e0dd74ea306e"


def test_accepts_release_version_banner() -> None:
    assert matches_pinned_ffmpeg_version(
        "ffmpeg version 9.1 Copyright (c) FFmpeg developers\n",
        PINNED_VERSION,
        PINNED_TAG,
        PINNED_COMMIT,
    )


def test_accepts_git_tag_banner() -> None:
    assert matches_pinned_ffmpeg_version(
        "ffmpeg version n9.1 Copyright (c) FFmpeg developers\n",
        PINNED_VERSION,
        PINNED_TAG,
        PINNED_COMMIT,
    )


def test_accepts_shallow_clone_commit_banner() -> None:
    assert matches_pinned_ffmpeg_version(
        f"ffmpeg version {PINNED_COMMIT[:7]}\n",
        PINNED_VERSION,
        PINNED_TAG,
        PINNED_COMMIT,
    )


def test_rejects_different_ffmpeg_commit_or_version() -> None:
    assert not matches_pinned_ffmpeg_version(
        "ffmpeg version deadbee\n",
        PINNED_VERSION,
        PINNED_TAG,
        PINNED_COMMIT,
    )
    assert not matches_pinned_ffmpeg_version(
        "ffmpeg version 9.10\n",
        PINNED_VERSION,
        PINNED_TAG,
        PINNED_COMMIT,
    )


def test_rejects_malformed_or_missing_banner() -> None:
    assert not matches_pinned_ffmpeg_version(
        "not ffmpeg\n", PINNED_VERSION, PINNED_TAG, PINNED_COMMIT
    )
    assert not matches_pinned_ffmpeg_version(
        "", PINNED_VERSION, PINNED_TAG, PINNED_COMMIT
    )
