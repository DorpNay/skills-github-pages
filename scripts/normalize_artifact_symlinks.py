#!/usr/bin/env python3
"""Safely normalize file symlinks in a staged artifact before checksumming it."""
from __future__ import annotations
import argparse
import os
import shutil
import stat
import tempfile
from pathlib import Path

class SymlinkNormalizationError(ValueError):
    """A staged artifact contains a symlink that cannot be safely materialized."""

def normalize_artifact_symlinks(root: Path) -> list[str]:
    root = root.resolve(strict=True)
    if not root.is_dir():
        raise SymlinkNormalizationError(f"Artifact root is not a directory: {root}")
    normalized: list[str] = []
    for current, directories, files in os.walk(root, topdown=True, followlinks=False):
        current_path = Path(current)
        for name in list(directories):
            candidate = current_path / name
            if candidate.is_symlink():
                raise SymlinkNormalizationError(
                    f"Directory symlinks are not allowed in artifacts: {candidate.relative_to(root)}"
                )
        for name in files:
            link = current_path / name
            if not link.is_symlink():
                continue
            relative = link.relative_to(root).as_posix()
            try:
                target = link.resolve(strict=True)
            except (OSError, RuntimeError) as exc:
                raise SymlinkNormalizationError(f"Dangling or cyclic artifact symlink: {relative}") from exc
            try:
                target.relative_to(root)
            except ValueError as exc:
                raise SymlinkNormalizationError(f"Artifact symlink escapes the package root: {relative}") from exc
            try:
                target_mode = target.stat().st_mode
            except OSError as exc:
                raise SymlinkNormalizationError(f"Cannot inspect artifact symlink target: {relative}") from exc
            if not stat.S_ISREG(target_mode):
                raise SymlinkNormalizationError(f"Artifact symlink must resolve to a regular file: {relative}")
            temporary_path: Path | None = None
            try:
                with tempfile.NamedTemporaryFile(mode="wb", dir=link.parent, prefix=".alandi-deref-", delete=False) as output:
                    temporary_path = Path(output.name)
                    with target.open("rb") as source:
                        shutil.copyfileobj(source, output, length=1024 * 1024)
                    output.flush()
                    os.fsync(output.fileno())
                os.chmod(temporary_path, stat.S_IMODE(target_mode))
                os.replace(temporary_path, link)
                normalized.append(relative)
            finally:
                if temporary_path is not None:
                    temporary_path.unlink(missing_ok=True)
    return normalized

def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("artifact_root", type=Path)
    args = parser.parse_args()
    try:
        normalized = normalize_artifact_symlinks(args.artifact_root)
    except (OSError, SymlinkNormalizationError) as exc:
        parser.exit(1, f"Refusing unsafe artifact symlink: {exc}\n")
    print(f"Normalized {len(normalized)} internal file symlink(s).")
    for path in normalized:
        print(f"  {path}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
