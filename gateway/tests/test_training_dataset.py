from __future__ import annotations

import hashlib
import json
from pathlib import Path

import pytest

import gateway.training_dataset as training_dataset
from gateway.training_dataset import (
    TrainingDatasetError,
    main,
    prepare_training_dataset,
    verify_prepared_training_dataset,
)


def write_dataset(path: Path, count: int = 40) -> list[dict[str, str]]:
    rows = [
        {"id": f"example-{index}", "prompt": f"Question {index}", "completion": f"Answer {index}"}
        for index in range(count)
    ]
    path.write_text("".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows), encoding="utf-8")
    return rows


def write_preference_dataset(path: Path, count: int = 40) -> list[dict[str, str]]:
    rows = [
        {"id": f"preference-{index}", "prompt": f"Question {index}", "chosen": f"Preferred answer {index}", "rejected": f"Rejected answer {index}"}
        for index in range(count)
    ]
    path.write_text("".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows), encoding="utf-8")
    return rows


def prepare(source: Path, output: Path, **overrides):
    values = {
        "license_id": "CC-BY-4.0",
        "license_evidence": "Owner-supplied dataset license record",
        "consent_attested": True,
        "split_seed": "alandi-test-v1",
        "tokenizer_id": "gpt2",
        "tokenizer_revision": "a" * 64,
    }
    values.update(overrides)
    return prepare_training_dataset(source, output, **values)


def test_dataset_preparation_is_deterministic_content_addressed_and_atomic(tmp_path):
    source = tmp_path / "source.jsonl"
    rows = write_dataset(source)
    output = tmp_path / "prepared"
    manifest = prepare(source, output)

    assert manifest["records"] == len(rows)
    assert sum(item["records"] for item in manifest["splits"].values()) == len(rows)
    assert all(item["records"] > 0 for item in manifest["splits"].values())
    assert manifest["license"]["status"] == "OWNER_ATTESTED_NOT_LEGALLY_VERIFIED"
    assert manifest["preparation"]["network_accessed"] is False
    assert manifest["preparation"]["training_started"] is False
    assert sorted(item.name for item in output.iterdir()) == [
        "dataset.manifest.json", "test.jsonl", "train.jsonl", "validation.jsonl"
    ]
    for name, entry in manifest["splits"].items():
        payload = (output / entry["filename"]).read_bytes()
        assert hashlib.sha256(payload).hexdigest() == entry["sha256"]
        assert len(payload.splitlines()) == entry["records"]
        assert (output / entry["filename"]).stat().st_mode & 0o777 == 0o600

    second = tmp_path / "prepared-again"
    second_manifest = prepare(source, second)
    assert {
        name: entry["sha256"] for name, entry in manifest["splits"].items()
    } == {
        name: entry["sha256"] for name, entry in second_manifest["splits"].items()
    }
    assert manifest["dataset_id"] == second_manifest["dataset_id"]
    third_manifest = prepare(source, tmp_path / "prepared-third", validation_percent=10)
    assert manifest["dataset_id"] != third_manifest["dataset_id"]


def test_no_duplicate_ids_or_examples_can_cross_splits(tmp_path):
    source = tmp_path / "source.jsonl"
    rows = write_dataset(source, 12)
    rows[-1]["id"] = rows[0]["id"]
    source.write_text("".join(json.dumps(row) + "\n" for row in rows), encoding="utf-8")
    with pytest.raises(TrainingDatasetError, match="duplicates an id, prompt or training example"):
        prepare(source, tmp_path / "out")
    assert not (tmp_path / "out").exists()


def test_duplicate_prompt_completion_pair_is_rejected_even_with_new_id(tmp_path):
    source = tmp_path / "source.jsonl"
    rows = write_dataset(source, 12)
    rows[-1]["prompt"] = rows[0]["prompt"]
    rows[-1]["completion"] = rows[0]["completion"]
    source.write_text("".join(json.dumps(row) + "\n" for row in rows), encoding="utf-8")
    with pytest.raises(TrainingDatasetError, match="duplicates an id, prompt or training example"):
        prepare(source, tmp_path / "out")


def test_same_prompt_with_different_answer_cannot_leak_into_held_out_splits(tmp_path):
    source = tmp_path / "source.jsonl"
    rows = write_dataset(source, 12)
    rows[-1]["prompt"] = rows[0]["prompt"]
    rows[-1]["completion"] = "A different answer to the same prompt"
    source.write_text("".join(json.dumps(row) + "\n" for row in rows), encoding="utf-8")
    with pytest.raises(TrainingDatasetError, match="duplicates an id, prompt or training example"):
        prepare(source, tmp_path / "out")


@pytest.mark.parametrize("attestation", [False, None, "true", 1])
def test_consent_attestation_must_be_explicit_boolean_true(tmp_path, attestation):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 3)
    with pytest.raises(TrainingDatasetError, match="attestation is required"):
        prepare(source, tmp_path / "out", consent_attested=attestation)


def test_license_and_provenance_are_required_and_bounded(tmp_path):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 3)
    with pytest.raises(TrainingDatasetError, match="license identifier"):
        prepare(source, tmp_path / "out", license_id="")
    with pytest.raises(TrainingDatasetError, match="license provenance"):
        prepare(source, tmp_path / "out", license_evidence=" ")


@pytest.mark.parametrize("line", [
    b'{"id":"x","prompt":"p","completion":"c","private":"extra"}\n',
    b'{"id":"x","prompt":"p","completion":3}\n',
    b'not-json\n',
    b'\xff\n',
])
def test_invalid_jsonl_records_fail_closed_without_publishing(tmp_path, line):
    source = tmp_path / "source.jsonl"
    source.write_bytes(line)
    with pytest.raises(TrainingDatasetError):
        prepare(source, tmp_path / "out")
    assert not (tmp_path / "out").exists()
    assert not list(tmp_path.glob(".alandi-training-dataset-*"))


def test_duplicate_json_object_keys_are_rejected(tmp_path):
    source = tmp_path / "source.jsonl"
    source.write_text('{"id":"first","id":"second","prompt":"p","completion":"c"}\n', encoding="utf-8")
    with pytest.raises(TrainingDatasetError, match="unique keys"):
        prepare(source, tmp_path / "out")


def test_too_small_or_blank_dataset_is_rejected(tmp_path):
    source = tmp_path / "source.jsonl"
    source.write_text("\n" + json.dumps({"id": "one", "prompt": "p", "completion": "c"}) + "\n", encoding="utf-8")
    with pytest.raises(TrainingDatasetError, match="at least three"):
        prepare(source, tmp_path / "out")


def test_existing_output_is_never_overwritten(tmp_path):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 3)
    output = tmp_path / "out"
    output.mkdir()
    marker = output / "keep.txt"
    marker.write_text("preserve", encoding="utf-8")
    with pytest.raises(TrainingDatasetError, match="refusing to overwrite"):
        prepare(source, output)
    assert marker.read_text(encoding="utf-8") == "preserve"


def test_symlinked_source_and_output_components_are_rejected(tmp_path):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 3)
    source_link = tmp_path / "source-link.jsonl"
    source_link.symlink_to(source)
    with pytest.raises(TrainingDatasetError, match="symlinks"):
        prepare(source_link, tmp_path / "out")

    real_parent = tmp_path / "real"
    real_parent.mkdir()
    parent_link = tmp_path / "linked"
    parent_link.symlink_to(real_parent, target_is_directory=True)
    with pytest.raises(TrainingDatasetError, match="symlinks"):
        prepare(source, parent_link / "out")


def test_source_and_nested_output_must_not_overlap(tmp_path):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 3)
    with pytest.raises(TrainingDatasetError, match="must not overlap"):
        prepare(source, source / "nested")


def test_split_percentages_and_seed_are_bounded(tmp_path):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 20)
    with pytest.raises(TrainingDatasetError, match="total less than 50"):
        prepare(source, tmp_path / "out", validation_percent=25, test_percent=25)
    with pytest.raises(TrainingDatasetError, match="stable identifier"):
        prepare(source, tmp_path / "out", split_seed="../bad")


def test_manifest_never_contains_prompt_or_completion_text(tmp_path):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 8)
    output = tmp_path / "out"
    prepare(source, output)
    manifest_text = (output / "dataset.manifest.json").read_text(encoding="utf-8")
    assert "Question 0" not in manifest_text
    assert "Answer 0" not in manifest_text
    assert str(source) not in manifest_text
    assert json.loads(manifest_text)["source"]["filename"] == source.name



def test_prepared_dataset_verifier_checks_all_split_hashes_and_counts(tmp_path):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 40)
    output = tmp_path / "prepared"
    prepare(source, output)
    result = verify_prepared_training_dataset(output)
    assert result["status"] == "integrity_verified"
    assert result["records"] == 40
    assert result["training_started"] is False
    assert result["network_accessed"] is False
    assert sum(item["records"] for item in result["splits"].values()) == 40


def test_prepared_dataset_verifier_enforces_global_record_limit(tmp_path, monkeypatch):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 12)
    output = tmp_path / "prepared"
    prepare(source, output)
    monkeypatch.setattr(training_dataset, "MAX_RECORDS", 10)
    with pytest.raises(TrainingDatasetError, match="record count is invalid or exceeds"):
        verify_prepared_training_dataset(output)


def test_prepared_dataset_verifier_rejects_tampered_split(tmp_path):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 12)
    output = tmp_path / "prepared"
    prepare(source, output)
    with (output / "train.jsonl").open("ab") as handle:
        handle.write(b'{"id":"tampered","prompt":"p","completion":"c"}\n')
    with pytest.raises(TrainingDatasetError, match="checksum or record count"):
        verify_prepared_training_dataset(output)


def test_prepared_dataset_verifier_rejects_unexpected_files(tmp_path):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 12)
    output = tmp_path / "prepared"
    prepare(source, output)
    (output / "unexpected.txt").write_text("not part of manifest", encoding="utf-8")
    with pytest.raises(TrainingDatasetError, match="unexpected files"):
        verify_prepared_training_dataset(output)


def test_local_cli_prepares_and_verifies_without_exposing_training_controls(tmp_path, capsys):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 12)
    output = tmp_path / "prepared"
    assert main([
        "prepare", str(source), str(output),
        "--license-id", "CC-BY-4.0",
        "--license-evidence", "Owner-supplied license record",
        "--consent-attested",
        "--split-seed", "cli-v1",
        "--tokenizer-id", "gpt2",
        "--tokenizer-revision", "a" * 64,
    ]) == 0
    prepared = json.loads(capsys.readouterr().out)
    assert prepared["status"] == "prepared"
    assert prepared["training_started"] is False
    assert "prompt" not in prepared

    assert main(["verify", str(output)]) == 0
    verified = json.loads(capsys.readouterr().out)
    assert verified["status"] == "integrity_verified"
    assert verified["dataset_id"] == prepared["dataset_id"]


def test_local_cli_refuses_to_prepare_without_explicit_consent(tmp_path, capsys):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 3)
    output = tmp_path / "prepared"
    result = main([
        "prepare", str(source), str(output),
        "--license-id", "CC-BY-4.0",
        "--license-evidence", "Owner-supplied license record",
        "--split-seed", "cli-v1",
        "--tokenizer-id", "gpt2",
        "--tokenizer-revision", "a" * 64,
    ])
    assert result == 2
    assert "attestation is required" in capsys.readouterr().err
    assert not output.exists()



def test_preference_dataset_preparation_and_verification_require_distinct_pairs(tmp_path):
    source = tmp_path / "preferences.jsonl"
    rows = write_preference_dataset(source, 40)
    output = tmp_path / "preference-prepared"
    manifest = prepare(source, output, dataset_format="preference")
    assert manifest["format"] == "jsonl-preference-pairs-v1"
    assert manifest["records"] == len(rows)
    assert verify_prepared_training_dataset(output)["status"] == "integrity_verified"
    for split in manifest["splits"].values():
        records = [json.loads(line) for line in (output / split["filename"]).read_text(encoding="utf-8").splitlines()]
        assert all(set(record) == {"id", "prompt", "chosen", "rejected"} for record in records)
        assert all(record["chosen"] != record["rejected"] for record in records)


def test_preference_dataset_rejects_identical_chosen_and_rejected_responses(tmp_path):
    source = tmp_path / "preferences.jsonl"
    rows = write_preference_dataset(source, 3)
    rows[1]["rejected"] = rows[1]["chosen"]
    source.write_text("".join(json.dumps(row) + "\n" for row in rows), encoding="utf-8")
    with pytest.raises(TrainingDatasetError, match="identical chosen/rejected"):
        prepare(source, tmp_path / "out", dataset_format="preference")
    assert not (tmp_path / "out").exists()


def test_preference_dataset_format_is_bound_into_dataset_identity(tmp_path):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 12)
    sft = prepare(source, tmp_path / "sft")
    preference_source = tmp_path / "preferences.jsonl"
    write_preference_dataset(preference_source, 12)
    preference = prepare(preference_source, tmp_path / "preference", dataset_format="preference")
    assert sft["dataset_id"] != preference["dataset_id"]


def test_cli_can_prepare_pairwise_preference_dataset(tmp_path, capsys):
    source = tmp_path / "preferences.jsonl"
    write_preference_dataset(source, 12)
    output = tmp_path / "prepared"
    assert main([
        "prepare", str(source), str(output),
        "--license-id", "CC-BY-4.0",
        "--license-evidence", "Owner-supplied preference dataset license record",
        "--consent-attested",
        "--split-seed", "preference-cli-v1",
        "--tokenizer-id", "gpt2",
        "--tokenizer-revision", "a" * 64,
        "--format", "preference",
    ]) == 0
    result = json.loads(capsys.readouterr().out)
    assert result["status"] == "prepared"
    assert verify_prepared_training_dataset(output)["status"] == "integrity_verified"



def test_dataset_format_must_be_a_supported_string(tmp_path):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 3)
    with pytest.raises(TrainingDatasetError, match="dataset_format must be sft or preference"):
        prepare(source, tmp_path / "out", dataset_format=[])



def test_tokenizer_revision_is_required_pinned_and_bound_to_dataset_identity(tmp_path):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 12)
    first = prepare(source, tmp_path / "first")
    second = prepare(source, tmp_path / "second", tokenizer_revision="b" * 64)
    assert first["dataset_id"] != second["dataset_id"]
    assert first["tokenizer"]["status"] == "OWNER_PINNED_NOT_FETCHED_OR_VERIFIED"

    changed = tmp_path / "second" / "dataset.manifest.json"
    manifest = json.loads(changed.read_text(encoding="utf-8"))
    manifest["tokenizer"]["revision"] = "c" * 64
    changed.write_text(json.dumps(manifest), encoding="utf-8")
    with pytest.raises(TrainingDatasetError, match="dataset_id does not match"):
        verify_prepared_training_dataset(tmp_path / "second")


@pytest.mark.parametrize("revision", ["", "latest", "g" * 40, "a" * 39, "a" * 65])
def test_tokenizer_revision_rejects_mutable_or_invalid_references(tmp_path, revision):
    source = tmp_path / "source.jsonl"
    write_dataset(source, 3)
    with pytest.raises(TrainingDatasetError, match="tokenizer_revision"):
        prepare(source, tmp_path / "out", tokenizer_revision=revision)
