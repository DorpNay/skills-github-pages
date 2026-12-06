#!/usr/bin/env python3
"""Backward-compatible entry point for the canonical artifact symlink normalizer."""

from __future__ import annotations

import argparse
from pathlib import Path

try:
    from .normalize_artifact_symlinks import normalize_artifact_symlinks
except ImportError:  # Executed directly from the scripts directory.
    from normalize_artifact_symlinks import normalize_artifact_symlinks


def materialize_internal_file_symlinks(package_root: Path) -> int:
    """Materialize safe in-root file symlinks using the canonical hardlink policy."""
    return len(normalize_artifact_symlinks(package_root))


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("package_root", type=Path)
    args = parser.parse_args()
    count = materialize_internal_file_symlinks(args.package_root)
    print(f"Materialized {count} package-local file symlink(s); no symlinks remain.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
