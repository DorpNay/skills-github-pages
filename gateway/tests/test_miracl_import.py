from __future__ import annotations

import json
from pathlib import Path

import pytest

from gateway.evals.import_miracl import MiraclImportError, build_miracl_dataset
from gateway.evals.run_rag_golden_eval import evaluate_dataset, load_dataset


LANGUAGES = ("en", "ru", "th")


def _write_inputs(tmp_path: Path, *, rows_per_language: int = 2) -> dict[str, Path]:
    inputs: dict[str, Path] = {}
    for language in LANGUAGES:
        path = tmp_path / f"{language}.jsonl"
        rows = []
        for index in range(rows_per_language):
            rows.append({
                "query_id": f"{language}-{index}",
                "query": {
                    "en": f"Which fact is associated with sample {index}?",
                    "ru": f"Какой факт относится к примеру {index}?",
                    "th": f"ข้อเท็จจริงใดเกี่ยวข้องกับตัวอย่าง {index}?",
                }[language],
                "positive_passages": [{
                    "docid": f"{100 + index}#0",
                    "title": f"Positive {index}",
                    "text": f"Relevant passage for {language} sample {index}.",
                }],
                "negative_passages": [{
                    "docid": f"{200 + index}#1",
                    "title": f"Negative {index}",
                    "text": f"Unrelated passage for {language} sample {index}.",
                }],
            })
        path.write_text(
            "".join(json.dumps(row, ensure_ascii=False) + "\n" for row in rows),
            encoding="utf-8",
        )
        inputs[language] = path
    return inputs


def test_imports_bounded_trilingual_miracl_qrels_and_preserves_scope(tmp_path: Path) -> None:
    dataset = build_miracl_dataset(_write_inputs(tmp_path), queries_per_language=2)

    assert len(dataset["queries"]) == 6
    assert len(dataset["documents"]) == 12
    assert dataset["dataset_provenance"]["split"] == "testA"
    assert dataset["dataset_provenance"]["local_evaluation_only"] is True
    assert dataset["dataset_provenance"]["do_not_commit_or_redistribute_passage_export"] is True
    assert {query["scope_id"] for query in dataset["queries"]} == {
        "miracl-testA-en", "miracl-testA-ru", "miracl-testA-th"
    }
    russian = next(query for query in dataset["queries"] if query["id"].startswith("miracl-ru-"))
    selected_index = int(russian["id"].rsplit("-", 1)[1])
    expected_document_id = f"miracl-ru-{100 + selected_index}#0"
    assert russian["relevant_chunks"] == [{
        "document_id": expected_document_id,
        "chunk_id": "passage",
    }]
    russian_document = next(doc for doc in dataset["documents"] if doc["document_id"] == expected_document_id)
    assert russian_document["source_uri"] == f"https://ru.wikipedia.org/?curid={100 + selected_index}"
    dataset_path = tmp_path / "converted-miracl.json"
    dataset_path.write_text(json.dumps(dataset, ensure_ascii=False), encoding="utf-8")
    load_dataset(dataset_path)


def test_miracl_sample_reports_separate_language_scope_metrics(tmp_path: Path) -> None:
    dataset = build_miracl_dataset(_write_inputs(tmp_path), queries_per_language=2)
    report = evaluate_dataset(dataset, top_k=5)

    assert report["dataset_query_count"] == 6
    assert report["macro_scope_metrics"]["scope_count"] == 3
    assert report["macro_scope_metrics"]["aggregation"].startswith("unweighted arithmetic mean")
    assert 0 <= report["macro_scope_metrics"]["metrics"]["recall_at_5"] <= 1
    assert set(report["metrics_by_scope"]) == {
        "project:miracl-testA-en",
        "project:miracl-testA-ru",
        "project:miracl-testA-th",
    }
    for metrics in report["metrics_by_scope"].values():
        assert metrics["query_count"] == 2
        assert 0 <= metrics["metrics"]["recall_at_5"] <= 1
        assert 0 <= metrics["metrics"]["ndcg_at_5"] <= 1



def test_selection_is_stable_and_query_count_is_exact(tmp_path: Path) -> None:
    inputs = _write_inputs(tmp_path, rows_per_language=4)
    first = build_miracl_dataset(inputs, queries_per_language=2)
    second = build_miracl_dataset(inputs, queries_per_language=2)

    assert first == second
    assert all(len(ids) == 2 for ids in first["dataset_provenance"]["selected_query_ids"].values())


def test_import_rejects_missing_language_and_insufficient_labelled_rows(tmp_path: Path) -> None:
    inputs = _write_inputs(tmp_path, rows_per_language=1)
    with pytest.raises(MiraclImportError, match="exactly one local JSONL"):
        build_miracl_dataset({"en": inputs["en"], "ru": inputs["ru"]}, queries_per_language=1)
    with pytest.raises(MiraclImportError, match="only 1 queries"):
        build_miracl_dataset(inputs, queries_per_language=2)


def test_import_rejects_invalid_docid_and_conflicting_passage_metadata(tmp_path: Path) -> None:
    inputs = _write_inputs(tmp_path, rows_per_language=1)
    row = json.loads(inputs["en"].read_text(encoding="utf-8"))
    row["positive_passages"][0]["docid"] = "not-a-miracl-docid"
    inputs["en"].write_text(json.dumps(row) + "\n", encoding="utf-8")
    with pytest.raises(MiraclImportError, match="numeric docid format"):
        build_miracl_dataset(inputs, queries_per_language=1)

    inputs = _write_inputs(tmp_path, rows_per_language=2)
    rows = [json.loads(line) for line in inputs["en"].read_text(encoding="utf-8").splitlines()]
    rows[1]["positive_passages"][0]["text"] = "Conflicting content for an existing docid."
    rows[1]["positive_passages"][0]["docid"] = rows[0]["positive_passages"][0]["docid"]
    inputs["en"].write_text("".join(json.dumps(row) + "\n" for row in rows), encoding="utf-8")
    with pytest.raises(MiraclImportError, match="conflicting MIRACL passage content"):
        build_miracl_dataset(inputs, queries_per_language=2)


def test_import_rejects_same_passage_as_positive_and_negative(tmp_path: Path) -> None:
    inputs = _write_inputs(tmp_path, rows_per_language=1)
    row = json.loads(inputs["th"].read_text(encoding="utf-8"))
    row["negative_passages"][0]["docid"] = row["positive_passages"][0]["docid"]
    inputs["th"].write_text(json.dumps(row, ensure_ascii=False) + "\n", encoding="utf-8")
    with pytest.raises(MiraclImportError, match="both positive and negative"):
        build_miracl_dataset(inputs, queries_per_language=1)
