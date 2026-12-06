from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))

from verify_ffmpeg_license import has_lgpl_21_or_later_banner


def test_accepts_ffmpeg_lgpl_21_or_later_banner_across_line_wraps() -> None:
    output = """ffmpeg is free software, you can redistribute it and/or
modify it under the terms of the GNU Lesser General Public
License as published by the Free Software Foundation; either
version 2.1 of the License, or (at your option) any later version.
"""
    assert has_lgpl_21_or_later_banner(output)


def test_rejects_gpl_and_lgpl_v3_banners() -> None:
    assert not has_lgpl_21_or_later_banner(
        "GNU General Public License version 2 or later"
    )
    assert not has_lgpl_21_or_later_banner(
        "GNU Lesser General Public License version 3 or later"
    )


def test_rejects_missing_or_unrecognized_license_banner() -> None:
    assert not has_lgpl_21_or_later_banner("")
    assert not has_lgpl_21_or_later_banner("ffmpeg is free software")
