#!/usr/bin/env python3
"""Verify the FFmpeg binary's declared LGPL 2.1-or-later license banner."""

from __future__ import annotations

import argparse
from pathlib import Path


LGPL_21_OR_LATER_BANNER = (
    "gnu lesser general public license as published by the free software foundation; "
    "either version 2.1 of the license, or (at your option) any later version."
)


def has_lgpl_21_or_later_banner(output: str) -> bool:
    normalized = " ".join(output.split()).casefold()
    return LGPL_21_OR_LATER_BANNER in normalized


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("license_file", type=Path)
    args = parser.parse_args()
    output = args.license_file.read_text(encoding="utf-8", errors="replace")
    if not has_lgpl_21_or_later_banner(output):
        raise SystemExit("FFmpeg license banner is not LGPL-2.1-or-later")
    print("Verified FFmpeg license banner: LGPL-2.1-or-later")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
