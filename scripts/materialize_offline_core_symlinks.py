#!/usr/bin/env python3
"""Safely materialize package-local file symlinks before sealing an artifact."""

from __future__ import annotations

import argparse
import os
import shutil
import stat
import tempfile
from pathlib import Path


def _inside(root: Path, target: Path) -> bool:
    try:
        target.relative_to(root)
        return True
    except ValueError:
        return False


def materialize_internal_file_symlinks(package_root: Path) -> int:
    root = package_root.resolve(strict=True)
    if not root.is_dir():
        raise ValueError(f"Package root is not a directory: {package_root}")

    candidates: list[Path] = []
    for current, dirnames, filenames in os.walk(root, topdown=True, followlinks=False):
        current_path = Path(current)
        for dirname in list(dirnames):
            entry = current_path / dirname
            if entry.is_symlink():
                raise ValueError(f"Directory symlink is not allowed in package: {entry.relative_to(root)}")
        for filename in filenames:
            entry = current_path / filename
            if entry.is_symlink():
                candidates.append(entry)

    materialized = 0
    for link in candidates:
        relative = link.relative_to(root)
        try:
            resolved = link.resolve(strict=True)
        except (OSError, RuntimeError) as exc:
            raise ValueError(f"Broken or cyclic symlink in package: {relative}") from exc

        if not _inside(root, resolved):
            raise ValueError(f"Symlink escapes package root: {relative} -> {resolved}")
        try:
            mode = resolved.stat().st_mode
        except OSError as exc:
            raise ValueError(f"Cannot stat symlink target: {relative}") from exc
        if not stat.S_ISREG(mode):
            raise ValueError(f"Symlink target is not a regular file: {relative}")

        fd, temporary_name = tempfile.mkstemp(prefix=f".{link.name}.materialize-", dir=link.parent)
        os.close(fd)
        temporary = Path(temporary_name)
        try:
            shutil.copy2(resolved, temporary)
            os.replace(temporary, link)
        finally:
            temporary.unlink(missing_ok=True)
        materialized += 1

    remaining = next((path for path in root.rglob("*") if path.is_symlink()), None)
    if remaining is not None:
        raise ValueError(f"Symlink remains after materialization: {remaining.relative_to(root)}")
    return materialized


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("package_root", type=Path)
    args = parser.parse_args()
    count = materialize_internal_file_symlinks(args.package_root)
    print(f"Materialized {count} package-local file symlink(s); no symlinks remain.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
