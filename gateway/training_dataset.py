"""Offline, consent-gated JSONL preparation for model-training datasets.

This module never performs network access or launches training. It creates
content-addressed split files and a provenance manifest in one atomic publish.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import sqlite3
import stat
import tempfile
from pathlib import Path
from typing import Any

MAX_DATASET_BYTES = 512 * 1024 * 1024
MAX_RECORDS = 1_000_000
MAX_LINE_BYTES = 1_048_576
MAX_TEXT_CHARS = 32_000
LICENSE_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9.+() -]{0,127}$")
SEED_RE = re.compile(r"^[A-Za-z0-9._:-]{1,128}$")
RECORD_KEYS = frozenset({"id", "prompt", "completion"})


class TrainingDatasetError(ValueError):
    """A dataset is unsafe, malformed, or lacks required owner attestations."""


def _reject_symlink_components(path: Path) -> None:
    current = Path(path.anchor)
    for part in path.parts[1:]:
        current = current / part
        try:
            if current.is_symlink():
                raise TrainingDatasetError("dataset paths must not contain symlinks")
        except OSError as exc:
            raise TrainingDatasetError("dataset path cannot be inspected safely") from exc


def _unique_json_object(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
    result: dict[str, Any] = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("duplicate JSON object key")
        result[key] = value
    return result


def _canonical_json(value: Any) -> bytes:
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")


def _write_exclusive(path: Path, payload: bytes) -> None:
    flags = os.O_WRONLY | os.O_CREAT | os.O_EXCL
    if hasattr(os, "O_NOFOLLOW"):
        flags |= os.O_NOFOLLOW
    fd = os.open(path, flags, 0o600)
    try:
        with os.fdopen(fd, "wb", closefd=False) as handle:
            handle.write(payload)
            handle.flush()
            os.fsync(handle.fileno())
    finally:
        os.close(fd)


def prepare_training_dataset(
    source_path: str | Path,
    output_path: str | Path,
    *,
    license_id: str,
    license_evidence: str,
    consent_attested: bool,
    split_seed: str,
    validation_percent: int = 5,
    test_percent: int = 5,
) -> dict[str, Any]:
    """Validate and atomically split JSONL {id,prompt,completion} records offline.

    License/consent fields are owner attestations, not legal verification.
    Raw records are written only into a private temporary SQLite spool and
    the three output split files; no source path or prompt text enters the
    manifest. Existing output paths are never overwritten.
    """
    if consent_attested is not True:
        raise TrainingDatasetError("explicit dataset rights/consent attestation is required")
    if not isinstance(license_id, str) or not LICENSE_ID_RE.fullmatch(license_id.strip()):
        raise TrainingDatasetError("a bounded SPDX-style license identifier is required")
    if not isinstance(license_evidence, str) or not license_evidence.strip() or len(license_evidence) > 500:
        raise TrainingDatasetError("bounded license provenance evidence is required")
    if not isinstance(split_seed, str) or not SEED_RE.fullmatch(split_seed):
        raise TrainingDatasetError("split_seed must be a bounded stable identifier")
    for name, value in (("validation_percent", validation_percent), ("test_percent", test_percent)):
        if isinstance(value, bool) or not isinstance(value, int) or not 1 <= value <= 49:
            raise TrainingDatasetError(f"{name} must be an integer from 1 to 49")
    if validation_percent + test_percent >= 50:
        raise TrainingDatasetError("validation and test percentages must total less than 50")

    source = Path(os.path.abspath(os.fspath(source_path)))
    output = Path(os.path.abspath(os.fspath(output_path)))
    _reject_symlink_components(source)
    _reject_symlink_components(output)
    source_real = source.resolve(strict=True)
    output_real = output.resolve(strict=False)
    if source_real == output_real or source_real in output_real.parents or output_real in source_real.parents:
        raise TrainingDatasetError("source and output paths must not overlap")
    if output.exists():
        raise TrainingDatasetError("output path already exists; refusing to overwrite it")
    parent = output.parent
    if not parent.is_dir():
        raise TrainingDatasetError("output parent directory must already exist")
    source_flags = os.O_RDONLY
    if hasattr(os, "O_NOFOLLOW"):
        source_flags |= os.O_NOFOLLOW
    try:
        source_fd = os.open(source, source_flags)
    except OSError as exc:
        raise TrainingDatasetError("source dataset cannot be opened without following symlinks") from exc
    source_stat = os.fstat(source_fd)
    if not stat.S_ISREG(source_stat.st_mode) or source_stat.st_size <= 0 or source_stat.st_size > MAX_DATASET_BYTES:
        os.close(source_fd)
        raise TrainingDatasetError("source dataset must be a non-empty regular file within the 512 MiB limit")

    try:
        stage = Path(tempfile.mkdtemp(prefix=".alandi-training-dataset-", dir=parent))
    except Exception:
        os.close(source_fd)
        raise
    database = stage / "records.sqlite3"
    source_digest = hashlib.sha256()
    try:
        os.chmod(stage, 0o700)
        db = sqlite3.connect(database)
        try:
            db.execute("PRAGMA journal_mode=DELETE")
            db.execute("PRAGMA secure_delete=ON")
            db.execute("CREATE TABLE records (id TEXT PRIMARY KEY, example_hash TEXT UNIQUE NOT NULL, sort_key TEXT NOT NULL, payload BLOB NOT NULL)")
            count = 0
            bytes_read = 0
            with os.fdopen(source_fd, "rb") as handle:
                line_number = 0
                while True:
                    raw = handle.readline(MAX_LINE_BYTES + 1)
                    if not raw:
                        break
                    line_number += 1
                    bytes_read += len(raw)
                    if bytes_read > MAX_DATASET_BYTES:
                        raise TrainingDatasetError("source dataset grew beyond the 512 MiB limit while reading")
                    if len(raw) > MAX_LINE_BYTES:
                        raise TrainingDatasetError(f"line {line_number} exceeds the 1 MiB record limit")
                    source_digest.update(raw)
                    if not raw.strip():
                        continue
                    try:
                        record = json.loads(raw.decode("utf-8"), object_pairs_hook=_unique_json_object)
                    except (UnicodeDecodeError, json.JSONDecodeError, ValueError):
                        raise TrainingDatasetError(f"line {line_number} is not valid UTF-8 JSON with unique keys") from None
                    if not isinstance(record, dict) or set(record) != RECORD_KEYS:
                        raise TrainingDatasetError(f"line {line_number} must contain exactly id, prompt and completion")
                    identity = record["id"]
                    prompt = record["prompt"]
                    completion = record["completion"]
                    if not isinstance(identity, str) or not identity.strip() or len(identity) > 128:
                        raise TrainingDatasetError(f"line {line_number} has an invalid id")
                    if not isinstance(prompt, str) or not prompt.strip() or len(prompt) > MAX_TEXT_CHARS:
                        raise TrainingDatasetError(f"line {line_number} has an invalid prompt")
                    if not isinstance(completion, str) or not completion.strip() or len(completion) > MAX_TEXT_CHARS:
                        raise TrainingDatasetError(f"line {line_number} has an invalid completion")
                    normalized = {"id": identity, "prompt": prompt, "completion": completion}
                    payload = _canonical_json(normalized)
                    example_hash = hashlib.sha256(_canonical_json({"prompt": prompt, "completion": completion})).hexdigest()
                    sort_key = hashlib.sha256((split_seed + "\0" + identity).encode("utf-8")).hexdigest()
                    try:
                        db.execute(
                            "INSERT INTO records(id,example_hash,sort_key,payload) VALUES(?,?,?,?)",
                            (identity, example_hash, sort_key, payload),
                        )
                    except sqlite3.IntegrityError:
                        raise TrainingDatasetError(f"line {line_number} duplicates an id or training example") from None
                    count += 1
                    if count > MAX_RECORDS:
                        raise TrainingDatasetError("dataset exceeds the 1,000,000 record limit")
                final_stat = os.fstat(handle.fileno())
                if (
                    bytes_read != source_stat.st_size
                    or final_stat.st_size != source_stat.st_size
                    or final_stat.st_mtime_ns != source_stat.st_mtime_ns
                    or final_stat.st_ctime_ns != source_stat.st_ctime_ns
                ):
                    raise TrainingDatasetError("source dataset changed while it was being prepared")
            if count < 3:
                raise TrainingDatasetError("at least three unique examples are required for train/validation/test")
            db.commit()
            validation_count = max(1, round(count * validation_percent / 100))
            test_count = max(1, round(count * test_percent / 100))
            train_count = count - validation_count - test_count
            if train_count < 1:
                raise TrainingDatasetError("dataset is too small for the requested split percentages")
            split_counts = {"train": train_count, "validation": validation_count, "test": test_count}
            split_names = ("train", "validation", "test")
            handles: dict[str, Any] = {}
            hashes = {name: hashlib.sha256() for name in split_names}
            try:
                for name in split_names:
                    fd = os.open(stage / f"{name}.jsonl", os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
                    handles[name] = os.fdopen(fd, "wb")
                split_index = 0
                split_written = 0
                for row in db.execute("SELECT payload FROM records ORDER BY sort_key,id"):
                    while split_written >= split_counts[split_names[split_index]]:
                        split_index += 1
                        split_written = 0
                    name = split_names[split_index]
                    output_line = bytes(row[0]) + b"\n"
                    handles[name].write(output_line)
                    hashes[name].update(output_line)
                    split_written += 1
                for handle in handles.values():
                    handle.flush()
                    os.fsync(handle.fileno())
            finally:
                for handle in handles.values():
                    handle.close()
        finally:
            db.close()

        database.unlink(missing_ok=True)
        manifest = {
            "schema_version": "1.0",
            "dataset_id": hashlib.sha256(
                (source_digest.hexdigest() + "\0" + license_id.strip() + "\0" + split_seed).encode("utf-8")
            ).hexdigest(),
            "format": "jsonl-instruction-pairs-v1",
            "source": {"filename": source.name, "size_bytes": source_stat.st_size, "sha256": source_digest.hexdigest()},
            "records": count,
            "split_seed": split_seed,
            "split_percentages": {"validation": validation_percent, "test": test_percent},
            "splits": {
                name: {"records": split_counts[name], "filename": f"{name}.jsonl", "sha256": hashes[name].hexdigest()}
                for name in split_names
            },
            "license": {
                "identifier": license_id.strip(),
                "evidence": license_evidence.strip(),
                "status": "OWNER_ATTESTED_NOT_LEGALLY_VERIFIED",
                "consent_attested": True,
            },
            "preparation": {
                "duplicate_ids": "rejected",
                "duplicate_prompt_completion_pairs": "rejected",
                "split_assignment": "sha256_seeded_stable_order",
                "network_accessed": False,
                "training_started": False,
            },
        }
        _write_exclusive(stage / "dataset.manifest.json", _canonical_json(manifest) + b"\n")
        directory_fd = os.open(stage, os.O_RDONLY)
        try:
            os.fsync(directory_fd)
        finally:
            os.close(directory_fd)
        os.rename(stage, output)
        parent_fd = os.open(parent, os.O_RDONLY)
        try:
            os.fsync(parent_fd)
        finally:
            os.close(parent_fd)
        return manifest
    except Exception:
        if stage.exists():
            shutil.rmtree(stage, ignore_errors=True)
        raise
    finally:
        try:
            os.close(source_fd)
        except OSError:
            pass
