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
TOKENIZER_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:/-]{0,179}$")
TOKENIZER_REVISION_RE = re.compile(r"^(?:[0-9a-f]{40}|[0-9a-f]{64})$")
SFT_RECORD_KEYS = frozenset({"id", "prompt", "completion"})
PREFERENCE_RECORD_KEYS = frozenset({"id", "prompt", "chosen", "rejected"})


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
    tokenizer_id: str,
    tokenizer_revision: str,
    dataset_format: str = "sft",
    validation_percent: int = 5,
    test_percent: int = 5,
) -> dict[str, Any]:
    """Validate and atomically split SFT or pairwise-preference JSONL offline.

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
    if not isinstance(dataset_format, str) or dataset_format not in {"sft", "preference"}:
        raise TrainingDatasetError("dataset_format must be sft or preference")
    record_keys = SFT_RECORD_KEYS if dataset_format == "sft" else PREFERENCE_RECORD_KEYS
    if not isinstance(tokenizer_id, str) or not TOKENIZER_ID_RE.fullmatch(tokenizer_id):
        raise TrainingDatasetError("tokenizer_id must be a bounded immutable artifact identifier")
    if not isinstance(tokenizer_revision, str) or not TOKENIZER_REVISION_RE.fullmatch(tokenizer_revision):
        raise TrainingDatasetError("tokenizer_revision must be a 40-character commit or 64-character SHA-256")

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
            db.execute("CREATE TABLE records (id TEXT PRIMARY KEY, prompt_hash TEXT UNIQUE NOT NULL, example_hash TEXT UNIQUE NOT NULL, sort_key TEXT NOT NULL, payload BLOB NOT NULL)")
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
                    if not isinstance(record, dict) or set(record) != record_keys:
                        expected_fields = "id, prompt, completion" if dataset_format == "sft" else "id, prompt, chosen, rejected"
                        raise TrainingDatasetError(f"line {line_number} must contain exactly {expected_fields}")
                    identity = record["id"]
                    prompt = record["prompt"]
                    if not isinstance(identity, str) or not identity.strip() or len(identity) > 128:
                        raise TrainingDatasetError(f"line {line_number} has an invalid id")
                    if not isinstance(prompt, str) or not prompt.strip() or len(prompt) > MAX_TEXT_CHARS:
                        raise TrainingDatasetError(f"line {line_number} has an invalid prompt")
                    if dataset_format == "sft":
                        completion = record["completion"]
                        if not isinstance(completion, str) or not completion.strip() or len(completion) > MAX_TEXT_CHARS:
                            raise TrainingDatasetError(f"line {line_number} has an invalid completion")
                        normalized = {"id": identity, "prompt": prompt, "completion": completion}
                        example_payload = {"prompt": prompt, "completion": completion}
                    else:
                        chosen, rejected = record["chosen"], record["rejected"]
                        if (
                            not isinstance(chosen, str) or not chosen.strip() or len(chosen) > MAX_TEXT_CHARS
                            or not isinstance(rejected, str) or not rejected.strip() or len(rejected) > MAX_TEXT_CHARS
                            or chosen == rejected
                        ):
                            raise TrainingDatasetError(f"line {line_number} has invalid or identical chosen/rejected responses")
                        normalized = {"id": identity, "prompt": prompt, "chosen": chosen, "rejected": rejected}
                        example_payload = {"prompt": prompt, "chosen": chosen, "rejected": rejected}
                    payload = _canonical_json(normalized)
                    prompt_hash = hashlib.sha256(prompt.encode("utf-8")).hexdigest()
                    example_hash = hashlib.sha256(_canonical_json(example_payload)).hexdigest()
                    sort_key = hashlib.sha256((split_seed + "\0" + identity).encode("utf-8")).hexdigest()
                    try:
                        db.execute(
                            "INSERT INTO records(id,prompt_hash,example_hash,sort_key,payload) VALUES(?,?,?,?,?)",
                            (identity, prompt_hash, example_hash, sort_key, payload),
                        )
                    except sqlite3.IntegrityError:
                        raise TrainingDatasetError(f"line {line_number} duplicates an id, prompt or training example") from None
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
            "dataset_id": hashlib.sha256(_canonical_json({
                "source_sha256": source_digest.hexdigest(),
                "license_id": license_id.strip(),
                "license_evidence": license_evidence.strip(),
                "split_seed": split_seed,
                "validation_percent": validation_percent,
                "test_percent": test_percent,
                "dataset_format": dataset_format,
                "tokenizer_id": tokenizer_id,
                "tokenizer_revision": tokenizer_revision,
            })).hexdigest(),
            "format": "jsonl-instruction-pairs-v1" if dataset_format == "sft" else "jsonl-preference-pairs-v1",
            "tokenizer": {
                "id": tokenizer_id,
                "revision": tokenizer_revision,
                "status": "OWNER_PINNED_NOT_FETCHED_OR_VERIFIED",
            },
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
                "duplicate_examples": "rejected",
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


def verify_prepared_training_dataset(dataset_path: str | Path) -> dict[str, Any]:
    """Verify a prepared dataset's manifest, file hashes, schema and split isolation.

    This is an integrity check against the committed manifest, not a signature
    or legal review. It never starts training or contacts a remote service.
    """
    directory = Path(os.path.abspath(os.fspath(dataset_path)))
    _reject_symlink_components(directory)
    if not directory.is_dir() or directory.is_symlink():
        raise TrainingDatasetError("prepared dataset must be a regular directory")
    if os.name == "posix" and stat.S_IMODE(directory.stat().st_mode) & 0o077:
        raise TrainingDatasetError("prepared dataset directory permissions must be private (0700)")
    expected_names = {"dataset.manifest.json", "train.jsonl", "validation.jsonl", "test.jsonl"}
    try:
        if {item.name for item in directory.iterdir()} != expected_names:
            raise TrainingDatasetError("prepared dataset contains missing or unexpected files")
    except OSError as exc:
        raise TrainingDatasetError("prepared dataset directory cannot be inspected") from exc

    manifest_path = directory / "dataset.manifest.json"
    flags = os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0) | getattr(os, "O_NONBLOCK", 0)
    try:
        manifest_fd = os.open(manifest_path, flags)
    except OSError as exc:
        raise TrainingDatasetError("dataset manifest cannot be opened safely") from exc
    with os.fdopen(manifest_fd, "rb") as handle:
        manifest_stat = os.fstat(handle.fileno())
        if not stat.S_ISREG(manifest_stat.st_mode) or manifest_stat.st_size > 1_048_576:
            raise TrainingDatasetError("dataset manifest must be a regular file within the 1 MiB limit")
        if os.name == "posix" and stat.S_IMODE(manifest_stat.st_mode) & 0o077:
            raise TrainingDatasetError("dataset manifest permissions must be private (0600)")
        raw_manifest = handle.read(1_048_577)
    if len(raw_manifest) > 1_048_576:
        raise TrainingDatasetError("dataset manifest exceeds the 1 MiB limit")
    try:
        manifest = json.loads(raw_manifest.decode("utf-8"), object_pairs_hook=_unique_json_object)
    except (UnicodeDecodeError, json.JSONDecodeError, ValueError):
        raise TrainingDatasetError("dataset manifest is not valid UTF-8 JSON with unique keys") from None
    if not isinstance(manifest, dict) or manifest.get("schema_version") != "1.0":
        raise TrainingDatasetError("unsupported prepared dataset manifest contract")
    format_id = manifest.get("format")
    if format_id == "jsonl-instruction-pairs-v1":
        dataset_format, record_keys = "sft", SFT_RECORD_KEYS
    elif format_id == "jsonl-preference-pairs-v1":
        dataset_format, record_keys = "preference", PREFERENCE_RECORD_KEYS
    else:
        raise TrainingDatasetError("unsupported prepared dataset format")
    license_info = manifest.get("license")
    if (
        not isinstance(license_info, dict)
        or license_info.get("status") != "OWNER_ATTESTED_NOT_LEGALLY_VERIFIED"
        or license_info.get("consent_attested") is not True
        or not isinstance(license_info.get("identifier"), str)
        or not LICENSE_ID_RE.fullmatch(license_info["identifier"])
        or not isinstance(license_info.get("evidence"), str)
        or not license_info["evidence"].strip()
    ):
        raise TrainingDatasetError("dataset license/consent provenance is incomplete")
    source_info = manifest.get("source")
    split_seed = manifest.get("split_seed")
    dataset_id = manifest.get("dataset_id")
    if (
        not isinstance(source_info, dict)
        or not isinstance(source_info.get("filename"), str)
        or Path(source_info["filename"]).name != source_info["filename"]
        or isinstance(source_info.get("size_bytes"), bool)
        or not isinstance(source_info.get("size_bytes"), int)
        or source_info["size_bytes"] <= 0
        or source_info["size_bytes"] > MAX_DATASET_BYTES
        or not isinstance(source_info.get("sha256"), str)
        or not re.fullmatch(r"[0-9a-f]{64}", source_info["sha256"])
        or not isinstance(split_seed, str)
        or not SEED_RE.fullmatch(split_seed)
        or not isinstance(dataset_id, str)
        or not re.fullmatch(r"[0-9a-f]{64}", dataset_id)
    ):
        raise TrainingDatasetError("dataset source provenance or identity is invalid")
    split_percentages = manifest.get("split_percentages")
    if (
        not isinstance(split_percentages, dict)
        or set(split_percentages) != {"validation", "test"}
        or any(isinstance(value, bool) or not isinstance(value, int) or not 1 <= value <= 49 for value in split_percentages.values())
        or split_percentages["validation"] + split_percentages["test"] >= 50
        or len(license_info["evidence"]) > 500
    ):
        raise TrainingDatasetError("dataset split or license provenance metadata is invalid")
    tokenizer = manifest.get("tokenizer")
    if (
        not isinstance(tokenizer, dict)
        or not isinstance(tokenizer.get("id"), str)
        or not TOKENIZER_ID_RE.fullmatch(tokenizer["id"])
        or not isinstance(tokenizer.get("revision"), str)
        or not TOKENIZER_REVISION_RE.fullmatch(tokenizer["revision"])
        or tokenizer.get("status") != "OWNER_PINNED_NOT_FETCHED_OR_VERIFIED"
    ):
        raise TrainingDatasetError("tokenizer provenance must contain a pinned id/revision")
    expected_id = hashlib.sha256(_canonical_json({
        "source_sha256": source_info["sha256"],
        "license_id": license_info["identifier"],
        "license_evidence": license_info["evidence"],
        "split_seed": split_seed,
        "validation_percent": split_percentages["validation"],
        "test_percent": split_percentages["test"],
        "dataset_format": dataset_format,
        "tokenizer_id": tokenizer["id"],
        "tokenizer_revision": tokenizer["revision"],
    })).hexdigest()
    if dataset_id != expected_id:
        raise TrainingDatasetError("dataset_id does not match source/license/split provenance")
    preparation = manifest.get("preparation")
    if not isinstance(preparation, dict) or preparation.get("network_accessed") is not False:
        raise TrainingDatasetError("dataset manifest cannot claim network access")
    if preparation.get("training_started") is not False:
        raise TrainingDatasetError("dataset preparation must not claim training was started")
    splits = manifest.get("splits")
    if not isinstance(splits, dict) or set(splits) != {"train", "validation", "test"}:
        raise TrainingDatasetError("dataset manifest must declare train/validation/test splits")
    declared_records = manifest.get("records")
    if (
        isinstance(declared_records, bool)
        or not isinstance(declared_records, int)
        or not 3 <= declared_records <= MAX_RECORDS
    ):
        raise TrainingDatasetError("dataset manifest record count is invalid or exceeds the 1,000,000 record limit")

    split_results: dict[str, dict[str, Any]] = {}
    total_records = 0
    total_bytes = 0
    total_bytes_read = 0
    with tempfile.TemporaryDirectory(prefix="alandi-training-verify-") as temp_dir:
        db = sqlite3.connect(Path(temp_dir) / "seen.sqlite3")
        try:
            db.execute("CREATE TABLE seen (id TEXT PRIMARY KEY, prompt_hash TEXT UNIQUE NOT NULL, example_hash TEXT UNIQUE NOT NULL)")
            for name in ("train", "validation", "test"):
                entry = splits[name]
                if not isinstance(entry, dict) or entry.get("filename") != f"{name}.jsonl":
                    raise TrainingDatasetError(f"{name} split filename is invalid")
                expected_hash = entry.get("sha256")
                expected_count = entry.get("records")
                if not isinstance(expected_hash, str) or not re.fullmatch(r"[0-9a-f]{64}", expected_hash):
                    raise TrainingDatasetError(f"{name} split SHA-256 is invalid")
                if isinstance(expected_count, bool) or not isinstance(expected_count, int) or expected_count < 1:
                    raise TrainingDatasetError(f"{name} split record count is invalid")
                path = directory / entry["filename"]
                try:
                    fd = os.open(path, flags)
                except OSError as exc:
                    raise TrainingDatasetError(f"{name} split cannot be opened safely") from exc
                digest = hashlib.sha256()
                count = 0
                split_bytes = 0
                with os.fdopen(fd, "rb") as handle:
                    file_stat = os.fstat(handle.fileno())
                    if not stat.S_ISREG(file_stat.st_mode) or file_stat.st_size <= 0 or file_stat.st_size > MAX_DATASET_BYTES:
                        raise TrainingDatasetError(f"{name} split must be a bounded regular file")
                    total_bytes += file_stat.st_size
                    if total_bytes > MAX_DATASET_BYTES:
                        raise TrainingDatasetError("combined train/validation/test data exceeds the 512 MiB limit")
                    if os.name == "posix" and stat.S_IMODE(file_stat.st_mode) & 0o077:
                        raise TrainingDatasetError(f"{name} split permissions must be private (0600)")
                    while True:
                        raw = handle.readline(MAX_LINE_BYTES + 1)
                        if not raw:
                            break
                        if len(raw) > MAX_LINE_BYTES:
                            raise TrainingDatasetError(f"{name} split contains an oversized record")
                        split_bytes += len(raw)
                        total_bytes_read += len(raw)
                        if split_bytes > MAX_DATASET_BYTES:
                            raise TrainingDatasetError(f"{name} split grew beyond the 512 MiB limit while being verified")
                        if total_bytes_read > MAX_DATASET_BYTES:
                            raise TrainingDatasetError("combined train/validation/test data grew beyond the 512 MiB limit while being verified")
                        digest.update(raw)
                        try:
                            record = json.loads(raw.decode("utf-8"), object_pairs_hook=_unique_json_object)
                        except (UnicodeDecodeError, json.JSONDecodeError, ValueError):
                            raise TrainingDatasetError(f"{name} split contains invalid JSON") from None
                        if not isinstance(record, dict) or set(record) != record_keys:
                            raise TrainingDatasetError(f"{name} split record schema is invalid")
                        identity, prompt = record["id"], record["prompt"]
                        if (
                            not isinstance(identity, str) or not identity.strip() or len(identity) > 128
                            or not isinstance(prompt, str) or not prompt.strip() or len(prompt) > MAX_TEXT_CHARS
                        ):
                            raise TrainingDatasetError(f"{name} split record fields are invalid")
                        example_payload = {key: value for key, value in record.items() if key != "id"}
                        targets = (
                            [record["completion"]] if dataset_format == "sft"
                            else [record["chosen"], record["rejected"]]
                        )
                        if any(not isinstance(value, str) or not value.strip() or len(value) > MAX_TEXT_CHARS for value in targets):
                            raise TrainingDatasetError(f"{name} split target fields are invalid")
                        if dataset_format == "preference" and record["chosen"] == record["rejected"]:
                            raise TrainingDatasetError(f"{name} split chosen/rejected responses must differ")
                        prompt_hash = hashlib.sha256(prompt.encode("utf-8")).hexdigest()
                        example_hash = hashlib.sha256(_canonical_json(example_payload)).hexdigest()
                        try:
                            db.execute("INSERT INTO seen(id,prompt_hash,example_hash) VALUES(?,?,?)", (identity, prompt_hash, example_hash))
                        except sqlite3.IntegrityError:
                            raise TrainingDatasetError("dataset splits contain duplicate ids, prompts or examples") from None
                        count += 1
                        total_records += 1
                        if total_records > MAX_RECORDS:
                            raise TrainingDatasetError("combined train/validation/test data exceeds the 1,000,000 record limit")
                    final_stat = os.fstat(handle.fileno())
                    if (
                        split_bytes != file_stat.st_size
                        or final_stat.st_size != file_stat.st_size
                        or final_stat.st_mtime_ns != file_stat.st_mtime_ns
                        or final_stat.st_ctime_ns != file_stat.st_ctime_ns
                    ):
                        raise TrainingDatasetError(f"{name} split changed while it was being verified")
                if digest.hexdigest() != expected_hash or count != expected_count:
                    raise TrainingDatasetError(f"{name} split checksum or record count does not match manifest")
                split_results[name] = {"records": count, "sha256": digest.hexdigest()}
            db.commit()
        finally:
            db.close()
    if sum(item["records"] for item in split_results.values()) != declared_records:
        raise TrainingDatasetError("split record totals do not match the dataset manifest")
    return {
        "status": "integrity_verified",
        "dataset_id": dataset_id,
        "records": declared_records,
        "splits": split_results,
        "license_status": license_info["status"],
        "training_started": False,
        "network_accessed": False,
    }


def main(argv: list[str] | None = None) -> int:
    """CLI entry point: python -m gateway.training_dataset {prepare|verify}."""
    import argparse
    import sys

    parser = argparse.ArgumentParser(description="Prepare and verify local aLandi training datasets (no network/training).")
    commands = parser.add_subparsers(dest="command", required=True)
    prepare = commands.add_parser("prepare", help="validate JSONL and atomically create train/validation/test splits")
    prepare.add_argument("source", type=Path)
    prepare.add_argument("output", type=Path)
    prepare.add_argument("--license-id", required=True)
    prepare.add_argument("--license-evidence", required=True)
    prepare.add_argument("--consent-attested", action="store_true")
    prepare.add_argument("--split-seed", required=True)
    prepare.add_argument("--tokenizer-id", required=True)
    prepare.add_argument("--tokenizer-revision", required=True)
    prepare.add_argument("--format", dest="dataset_format", choices=("sft", "preference"), default="sft")
    prepare.add_argument("--validation-percent", type=int, default=5)
    prepare.add_argument("--test-percent", type=int, default=5)
    verify = commands.add_parser("verify", help="verify split hashes, schema, provenance and cross-split uniqueness")
    verify.add_argument("dataset", type=Path)
    args = parser.parse_args(argv)
    try:
        if args.command == "prepare":
            manifest = prepare_training_dataset(
                args.source, args.output,
                license_id=args.license_id,
                license_evidence=args.license_evidence,
                consent_attested=args.consent_attested,
                split_seed=args.split_seed,
                tokenizer_id=args.tokenizer_id,
                tokenizer_revision=args.tokenizer_revision,
                dataset_format=args.dataset_format,
                validation_percent=args.validation_percent,
                test_percent=args.test_percent,
            )
            result = {
                "status": "prepared",
                "dataset_id": manifest["dataset_id"],
                "records": manifest["records"],
                "splits": {name: item["records"] for name, item in manifest["splits"].items()},
                "license_status": manifest["license"]["status"],
                "training_started": False,
                "network_accessed": False,
            }
        else:
            result = verify_prepared_training_dataset(args.dataset)
    except (TrainingDatasetError, OSError, sqlite3.Error) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2
    print(json.dumps(result, ensure_ascii=False, sort_keys=True))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
