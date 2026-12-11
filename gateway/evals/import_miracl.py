"""Convert local MIRACL testA JSONL exports into aLandi's bounded RAG eval schema.

No network access, model calls, or dataset downloads are performed. The caller must
obtain the official split under its published terms and pass local JSONL exports.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path
from typing import Any

LANGUAGES = ("en", "ru", "th")
MAX_INPUT_BYTES = 50 * 1024 * 1024
MAX_LINE_BYTES = 2 * 1024 * 1024
MAX_QUERIES_PER_LANGUAGE = 100
MAX_INPUT_ROWS = 10_000
MAX_PASSAGES_PER_QUERY = 50
MAX_PASSAGE_CHARS = 20_000
MAX_TOTAL_DOCUMENTS = 5_000
MAX_OUTPUT_BYTES = 50 * 1024 * 1024
DOCID_PATTERN = re.compile(r"^([0-9]+)#([0-9]+)$")
SELECTION_PREFIX = "alandi-miracl-testA-v1"


class MiraclImportError(ValueError):
    """Raised when a local MIRACL export is malformed or exceeds safe limits."""


def _text(value: object, where: str, limit: int) -> str:
    if not isinstance(value, str) or not value.strip() or len(value) > limit:
        raise MiraclImportError(f"{where} must be a non-empty string of at most {limit} characters")
    return value.strip()


def _identifier(value: object, where: str) -> str:
    if isinstance(value, bool):
        raise MiraclImportError(f"{where} must be a string or integer identifier")
    if isinstance(value, int):
        value = str(value)
    return _text(value, where, 160)


def _read_rows(path: Path, language: str) -> list[dict[str, Any]]:
    try:
        if path.stat().st_size > MAX_INPUT_BYTES:
            raise MiraclImportError(f"{language} input exceeds {MAX_INPUT_BYTES} bytes")
        rows: list[dict[str, Any]] = []
        seen_ids: set[str] = set()
        with path.open("r", encoding="utf-8") as source:
            for line_number, line in enumerate(source, start=1):
                if len(line.encode("utf-8")) > MAX_LINE_BYTES:
                    raise MiraclImportError(f"{language} line {line_number} exceeds {MAX_LINE_BYTES} bytes")
                if not line.strip():
                    continue
                try:
                    row = json.loads(line)
                except json.JSONDecodeError as exc:
                    raise MiraclImportError(f"{language} line {line_number} is not valid JSON: {exc}") from exc
                if not isinstance(row, dict):
                    raise MiraclImportError(f"{language} line {line_number} must be a JSON object")
                query_id = _identifier(row.get("query_id"), f"{language} query_id")
                if query_id in seen_ids:
                    raise MiraclImportError(f"{language} repeats query_id {query_id!r}")
                seen_ids.add(query_id)
                if len(seen_ids) > MAX_INPUT_ROWS:
                    raise MiraclImportError(f"{language} input exceeds {MAX_INPUT_ROWS} rows")
                query = _text(row.get("query"), f"{language} query {query_id}", 2_000)
                positive = row.get("positive_passages")
                negative = row.get("negative_passages")
                if not isinstance(positive, list) or not isinstance(negative, list):
                    raise MiraclImportError(f"{language} query {query_id} must contain positive_passages and negative_passages lists")
                if not positive or not negative:
                    continue
                if len(positive) + len(negative) > MAX_PASSAGES_PER_QUERY:
                    raise MiraclImportError(f"{language} query {query_id} exceeds {MAX_PASSAGES_PER_QUERY} judged passages")
                rows.append({
                    "query_id": query_id,
                    "query": query,
                    "positive_passages": positive,
                    "negative_passages": negative,
                })
    except MiraclImportError:
        raise
    except (OSError, UnicodeError) as exc:
        raise MiraclImportError(f"Cannot read {language} JSONL export: {exc}") from exc
    return rows


def _passage(raw: object, language: str, query_id: str, label: str) -> dict[str, str]:
    if not isinstance(raw, dict):
        raise MiraclImportError(f"{language} query {query_id} {label} passage must be an object")
    docid = _text(raw.get("docid"), f"{language} passage docid", 64)
    match = DOCID_PATTERN.fullmatch(docid)
    if not match:
        raise MiraclImportError(f"{language} passage {docid!r} must use MIRACL X#Y numeric docid format")
    title = _text(raw.get("title"), f"{language} passage title", 512)
    body = _text(raw.get("text"), f"{language} passage text", MAX_PASSAGE_CHARS)
    page_id = match.group(1)
    return {
        "document_id": f"miracl-{language}-{docid}",
        "source_uri": f"https://{language}.wikipedia.org/?curid={page_id}",
        "chunk_id": "passage",
        "content": f"{title}\n{body}",
    }


def build_miracl_dataset(
    inputs: dict[str, str | Path],
    *,
    queries_per_language: int = 50,
) -> dict[str, Any]:
    if isinstance(queries_per_language, bool) or not isinstance(queries_per_language, int):
        raise MiraclImportError("queries_per_language must be an integer")
    if not 1 <= queries_per_language <= MAX_QUERIES_PER_LANGUAGE:
        raise MiraclImportError(f"queries_per_language must be between 1 and {MAX_QUERIES_PER_LANGUAGE}")
    if set(inputs) != set(LANGUAGES):
        raise MiraclImportError("provide exactly one local JSONL input for each of en, ru and th")

    documents: dict[str, dict[str, Any]] = {}
    queries: list[dict[str, Any]] = []
    selected_ids: dict[str, list[str]] = {}

    for language in LANGUAGES:
        rows = _read_rows(Path(inputs[language]), language)
        if len(rows) < queries_per_language:
            raise MiraclImportError(
                f"{language} has only {len(rows)} queries with both positive and negative labels; "
                f"{queries_per_language} required"
            )
        rows.sort(key=lambda row: hashlib.sha256(
            f"{SELECTION_PREFIX}:{language}:{row['query_id']}".encode("utf-8")
        ).digest())
        selected = rows[:queries_per_language]
        selected_ids[language] = [row["query_id"] for row in selected]

        for row in selected:
            query_id = row["query_id"]
            positive_ids: set[str] = set()
            current_labels: dict[str, str] = {}
            for label, field in (("positive", "positive_passages"), ("negative", "negative_passages")):
                for raw_passage in row[field]:
                    passage = _passage(raw_passage, language, query_id, label)
                    document_id = passage["document_id"]
                    previous_label = current_labels.get(document_id)
                    if previous_label and previous_label != label:
                        raise MiraclImportError(
                            f"{language} query {query_id} labels {document_id} as both positive and negative"
                        )
                    current_labels[document_id] = label
                    record = {
                        "document_id": document_id,
                        "source_uri": passage["source_uri"],
                        "scope": "benchmark",
                        "scope_id": f"miracl-testA-{language}",
                        "chunks": [{"chunk_id": "passage", "content": passage["content"]}],
                    }
                    previous = documents.get(document_id)
                    if previous is not None and previous != record:
                        raise MiraclImportError(f"conflicting MIRACL passage content for {document_id}")
                    documents[document_id] = record
                    if label == "positive":
                        positive_ids.add(document_id)

            queries.append({
                "id": f"miracl-{language}-{query_id}",
                "query": row["query"],
                "scope": "benchmark",
                "scope_id": f"miracl-testA-{language}",
                "relevant_chunks": [
                    {"document_id": document_id, "chunk_id": "passage"}
                    for document_id in sorted(positive_ids)
                ],
            })

    if len(documents) > MAX_TOTAL_DOCUMENTS:
        raise MiraclImportError(
            f"selected qrels contain {len(documents)} unique passages; limit is {MAX_TOTAL_DOCUMENTS}"
        )

    return {
        "schema_version": 1,
        "description": (
            f"MIRACL testA deterministic local sample: {queries_per_language} queries each "
            "for English, Russian and Thai. External benchmark, not aLandi domain evaluation."
        ),
        "dataset_provenance": {
            "name": "MIRACL",
            "split": "testA",
            "languages": list(LANGUAGES),
            "queries_per_language": queries_per_language,
            "selection": "lowest SHA-256 order of alandi-miracl-testA-v1:{language}:{query_id}",
            "selected_query_ids": selected_ids,
            "topics_and_qrels": "https://huggingface.co/datasets/miracl/miracl",
            "passage_dataset": "https://huggingface.co/datasets/miracl/miracl-corpus",
            "dataset_card_license": "Apache-2.0",
            "passage_text_origin": "Wikipedia; verify page-level notices and retain CC BY-SA/GFDL attribution obligations",
            "passage_text_license_notice": "Wikipedia text is generally CC BY-SA 4.0 and GFDL; article-level imported content may differ.",
            "local_evaluation_only": True,
            "do_not_commit_or_redistribute_passage_export": True,
        },
        "documents": [documents[key] for key in sorted(documents)],
        "queries": queries,
    }


def _parse_inputs(values: list[str], parser: argparse.ArgumentParser) -> dict[str, Path]:
    result: dict[str, Path] = {}
    for value in values:
        language, separator, raw_path = value.partition("=")
        if not separator or language not in LANGUAGES or not raw_path:
            parser.error("--input must use LANG=PATH for en, ru or th")
        if language in result:
            parser.error(f"--input supplied more than once for {language}")
        result[language] = Path(raw_path)
    if set(result) != set(LANGUAGES):
        parser.error("supply --input exactly once for en, ru and th")
    return result


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--input", action="append", default=[], metavar="LANG=PATH",
        help="local JSONL export of MIRACL testA for en, ru or th; repeat three times",
    )
    parser.add_argument(
        "--queries-per-language", type=int, default=50,
        help=f"deterministic sample size per language (1..{MAX_QUERIES_PER_LANGUAGE}; default: 50)",
    )
    parser.add_argument("--output", required=True, help="local output JSON path; never committed by this tool")
    parser.add_argument("--force", action="store_true", help="allow replacing an existing output file")
    args = parser.parse_args(argv)
    inputs = _parse_inputs(args.input, parser)
    output = Path(args.output)
    if output.exists() and not args.force:
        parser.error(f"output already exists (use --force to replace): {output}")
    try:
        dataset = build_miracl_dataset(inputs, queries_per_language=args.queries_per_language)
    except MiraclImportError as exc:
        parser.error(str(exc))
    serialized = json.dumps(dataset, ensure_ascii=False, indent=2) + "\n"
    if len(serialized.encode("utf-8")) > MAX_OUTPUT_BYTES:
        parser.error(f"output exceeds {MAX_OUTPUT_BYTES} bytes")
    try:
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(serialized, encoding="utf-8")
    except OSError as exc:
        parser.error(f"cannot write output: {exc}")
    print(json.dumps({
        "output": str(output),
        "query_count": len(dataset["queries"]),
        "document_count": len(dataset["documents"]),
        "selected_query_ids": dataset["dataset_provenance"]["selected_query_ids"],
        "local_evaluation_only": True,
    }, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
