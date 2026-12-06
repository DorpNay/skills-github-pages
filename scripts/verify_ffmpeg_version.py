#!/usr/bin/env python3
"""Validate FFmpeg's version banner against its pinned tag and source identity."""

from __future__ import annotations

import argparse
import re
from pathlib import Path


def matches_pinned_ffmpeg_version(
    output: str, expected_version: str, expected_tag: str, expected_commit: str
) -> bool:
    """Accept release, Git tag, or shallow-clone SHA version banners."""
    first_line = next((line.strip() for line in output.splitlines() if line.strip()), "")
    match = re.match(r"^ffmpeg version ([^\\s]+)", first_line)
    if match is None:
        return False
    actual = match.group(1)
    return actual in {expected_version, expected_tag, expected_commit[:7]}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("version_file", type=Path)
    parser.add_argument("expected_version")
    parser.add_argument("expected_tag")
    parser.add_argument("expected_commit")
    args = parser.parse_args()
    output = args.version_file.read_text(encoding="utf-8", errors="replace")
    if not matches_pinned_ffmpeg_version(
        output, args.expected_version, args.expected_tag, args.expected_commit
    ):
        first_line = next((line.strip() for line in output.splitlines() if line.strip()), "<empty>")
        raise SystemExit(
            f"Unexpected FFmpeg version banner: {first_line!r}; expected "
            f"{args.expected_version!r}, tag {args.expected_tag!r}, or pinned commit "
            f"{args.expected_commit[:7]!r}"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
