"""Low-footprint SQLite FTS5 + lexical-concept graph retrieval baseline.

FTS5/BM25 and lexical-concept graph candidate lists are fused with reciprocal rank fusion
(RRF), avoiding the addition of unrelated score scales. This is a small staged retrieval
baseline, not a reimplementation of Microsoft's full LazyGraphRAG algorithm. No LLM or
embedding model is loaded; source/page provenance and scope-bound IDs are preserved.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import sqlite3
import tempfile
import time
import uuid
from contextlib import closing
from pathlib import Path
from typing import Any
from urllib.parse import urlsplit

try:
    from ..memory.scope import ScopeError, ScopeRef
except ImportError:  # supports imports when launched with gateway/ as the working directory
    from memory.scope import ScopeError, ScopeRef

GRAPH_QUERY_CONCEPT_LIMIT = 12

_WORD = re.compile(r"[^\w'\-\u0e00-\u0e7f]+", re.UNICODE)
_STOP = frozenset("""
a an the and or but to of in on at for with from by as is are was were be been being it
this that these those i you he she they we my your our their not no do does did can could
what why how when where which who please tell about into over under again then than
и а но в во на к ко от до по за из у о об от для при с со без как что это эта этот эти
тот те я ты вы мы он она они мне меня тебе вам наш ваш их не да нет ли же бы то или
как где когда зачем почему пожалуйста расскажи скажи найти найди исследуй
""".split())


def terms(text: str) -> list[str]:
    """Return deterministic lexical terms, using overlapping bigrams for unspaced Thai text."""
    result: list[str] = []
    for word in _WORD.sub(" ", text.casefold()).split():
        segments = re.findall(r"[\u0e00-\u0e7f]+|[^\u0e00-\u0e7f]+", word)
        for segment in segments:
            if any("\u0e00" <= char <= "\u0e7f" for char in segment):
                # Thai script normally omits inter-word spaces. Character bigrams provide
                # a bounded, dependency-free fallback for partial phrase matching.
                result.extend(segment[index:index + 2] for index in range(len(segment) - 1))
            elif len(segment) >= 3 and segment not in _STOP and not segment.isdigit():
                result.append(segment)
    return result

def concepts(text: str, limit: int = 24) -> list[str]:
    counts: dict[str, int] = {}
    for word in terms(text):
        counts[word] = counts.get(word, 0) + 1
    return [word for word, _ in sorted(counts.items(), key=lambda item: (-item[1], item[0]))[:limit]]


def safe_fts_query(query: str) -> str:
    tokens = terms(query)[:24]
    if not tokens:
        return ""
    return " OR ".join('"' + token.replace('"', '""') + '"' for token in tokens)


def _stable_key(*parts: str) -> str:
    payload = json.dumps(parts, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(payload).hexdigest()


def reciprocal_rank_fusion(rankings: list[list[str]], *, rank_constant: int = 60) -> dict[str, float]:
    """Fuse independent ranked candidate lists without mixing their raw score scales.

    Each candidate contributes 1 / (rank_constant + one_based_rank) once per ranking.
    Duplicate IDs in the same input ranking do not gain extra weight. The returned scores
    are ranking scores, not calibrated probabilities or confidence estimates.
    """
    if isinstance(rank_constant, bool) or not isinstance(rank_constant, int) or rank_constant < 1:
        raise ValueError("rank_constant must be a positive integer")
    if not isinstance(rankings, list) or len(rankings) > 8:
        raise ValueError("rankings must be a bounded list of ranked lists")

    fused: dict[str, float] = {}
    for ranking in rankings:
        if not isinstance(ranking, list) or len(ranking) > 1000:
            raise ValueError("each ranking must be a bounded list")
        seen: set[str] = set()
        rank = 0
        for candidate_id in ranking:
            if not isinstance(candidate_id, str) or not candidate_id:
                raise ValueError("candidate IDs must be non-empty strings")
            if candidate_id in seen:
                continue
            seen.add(candidate_id)
            rank += 1
            fused[candidate_id] = fused.get(candidate_id, 0.0) + 1.0 / (rank_constant + rank)
    return fused


class LazyGraphRAG:
    def __init__(self, path: str | Path, *, max_chunk_chars: int = 20_000,
                 artifact_root: str | Path | None = None):
        self.path = str(path)
        self.max_chunk_chars = max_chunk_chars
        self.artifact_root = (
            Path(artifact_root) if artifact_root is not None
            else (Path(f"{self.path}.artifacts") if self.path != ":memory:" else None)
        )
        self.fts5_secure_delete_enabled = False

    @staticmethod
    def _scope(scope: object, scope_id: object) -> ScopeRef:
        try:
            return ScopeRef.parse(scope, scope_id)
        except ScopeError as exc:
            raise ValueError(f"Invalid RAG scope: {exc}") from exc

    def _connect(self) -> sqlite3.Connection:
        db = sqlite3.connect(self.path, timeout=5.0)
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA busy_timeout=5000")
        # Ordinary SQLite b-tree pages are scrubbed; FTS5 requires its own option too.
        db.execute("PRAGMA secure_delete=ON")
        db.execute("PRAGMA foreign_keys=ON")
        return db

    @staticmethod
    def _configure_fts5_secure_delete(db: sqlite3.Connection) -> bool:
        """Enable FTS5 forensic deletion only where SQLite >= 3.42.0 supports it.

        When enabled, FTS5 file format changes after writes/deletes. Do not downgrade
        this database to SQLite older than 3.42.0 without rebuilding the FTS index on
        a supported runtime. This does not scrub WALs, backups, or other storage layers.
        """
        if sqlite3.sqlite_version_info < (3, 42, 0):
            return False
        try:
            db.execute("INSERT INTO rag_fts(rag_fts, rank) VALUES ('secure-delete', 1)")
            row = db.execute("SELECT v FROM rag_fts_config WHERE k='secure-delete'").fetchone()
        except sqlite3.Error:
            return False
        return row is not None and str(row["v"]) == "1"

    @staticmethod
    def _document_key(document_id: str, scope: str, scope_id: str) -> str:
        return _stable_key("document", scope, scope_id, document_id)

    @staticmethod
    def _chunk_key(document_key: str, chunk_id: str) -> str:
        return _stable_key("chunk", document_key, chunk_id)

    @staticmethod
    def _source_record_payload(*, document_id: str, document_key: str, scope: str,
                                scope_id: str, source_uri: str, created_at: int,
                                metadata: dict[str, Any]) -> dict[str, Any]:
        descriptor = metadata.get("source_record")
        if not isinstance(descriptor, dict):
            descriptor = {}
        origins = {"file", "url", "project_source", "repository", "note", "media", "generated", "unknown"}
        storage_modes = {"reference", "attachment", "local_copy", "index_only", "unknown"}
        origin = descriptor.get("origin", metadata.get("source_type", "unknown"))
        if origin not in origins:
            origin = "unknown"
        storage_mode = descriptor.get(
            "storage_mode", "local_copy" if metadata.get("artifact_id") else "index_only"
        )
        if storage_mode not in storage_modes:
            storage_mode = "unknown"
        raw_display_name = metadata.get("original_name") or metadata.get("derived_name")
        display_name = None
        if isinstance(raw_display_name, str):
            candidate_name = "".join(char for char in raw_display_name if char >= " " and char != "\\x7f")
            display_name = candidate_name.replace("\\\\", "/").rsplit("/", 1)[-1].strip()[:255] or None
        return {
            "schema_version": 1,
            "display_name": display_name,
            "source_id": "sha256:" + document_key,
            "document_id": document_id,
            "scope": scope,
            "scope_id": scope_id,
            "source_uri": source_uri,
            "content_sha256": metadata.get("sha256"),
            "mime_type": metadata.get("mime_type", "application/octet-stream"),
            "size_bytes": metadata.get("size_bytes"),
            "origin": origin,
            "storage_mode": storage_mode,
            "parser_id": descriptor.get("parser_id", metadata.get("parser", "unknown")),
            "parser_version": descriptor.get("parser_version", "unknown"),
            "license": descriptor.get("license", "unknown"),
            "license_url": descriptor.get("license_url"),
            "item_license_url": descriptor.get("item_license_url"),
            "freshness": descriptor.get("freshness", "unknown"),
            "attribution": descriptor.get("attribution", []),
            "provenance": descriptor.get("provenance", {}),
            "recorded_at": created_at,
        }

    @staticmethod
    def _block_ref(*, document_key: str, chunk_key: str, chunk_id: str,
                   content: str, page_number: int | None,
                   start_offset: int | None, end_offset: int | None) -> dict[str, Any]:
        has_offsets = start_offset is not None and end_offset is not None
        return {
            "schema_version": 1,
            "source_id": "sha256:" + document_key,
            "block_id": "sha256:" + chunk_key,
            "chunk_id": chunk_id,
            "page_number": page_number,
            "start_offset": start_offset,
            "end_offset": end_offset,
            "offset_unit": "unicode_code_point" if has_offsets else None,
            "offset_status": "reported_shape_validated" if has_offsets else "unknown",
            "content_sha256": hashlib.sha256(content.encode("utf-8")).hexdigest(),
        }

    @staticmethod
    def _create_schema(db: sqlite3.Connection) -> None:
        statements = [
            """CREATE TABLE IF NOT EXISTS rag_documents (
                document_key TEXT PRIMARY KEY,
                document_id TEXT NOT NULL,
                scope TEXT NOT NULL,
                scope_id TEXT NOT NULL,
                source_uri TEXT NOT NULL,
                created_at INTEGER NOT NULL,
                metadata_json TEXT NOT NULL DEFAULT '{}',
                UNIQUE(scope, scope_id, document_id)
            )""",
            """CREATE TABLE IF NOT EXISTS rag_chunks (
                chunk_key TEXT PRIMARY KEY,
                chunk_id TEXT NOT NULL,
                document_key TEXT NOT NULL REFERENCES rag_documents(document_key) ON DELETE CASCADE,
                document_id TEXT NOT NULL,
                scope TEXT NOT NULL,
                scope_id TEXT NOT NULL,
                source_uri TEXT NOT NULL,
                page_number INTEGER,
                start_offset INTEGER,
                end_offset INTEGER,
                content TEXT NOT NULL,
                created_at INTEGER NOT NULL,
                UNIQUE(scope, scope_id, document_id, chunk_id)
            )""",
            """CREATE VIRTUAL TABLE IF NOT EXISTS rag_fts USING fts5(
                chunk_key UNINDEXED, content, tokenize='unicode61'
            )""",
            """CREATE TABLE IF NOT EXISTS rag_chunk_concepts (
                chunk_key TEXT NOT NULL REFERENCES rag_chunks(chunk_key) ON DELETE CASCADE,
                concept TEXT NOT NULL,
                PRIMARY KEY(chunk_key, concept)
            )""",
            """CREATE TABLE IF NOT EXISTS rag_document_artifacts (
                storage_name TEXT PRIMARY KEY,
                document_key TEXT NOT NULL REFERENCES rag_documents(document_key) ON DELETE CASCADE,
                artifact_id TEXT NOT NULL,
                role TEXT NOT NULL CHECK(role IN ('original', 'derived')),
                file_name TEXT NOT NULL,
                mime_type TEXT NOT NULL,
                size_bytes INTEGER NOT NULL CHECK(size_bytes > 0),
                created_at INTEGER NOT NULL,
                UNIQUE(document_key, artifact_id)
            )""",
            """CREATE INDEX IF NOT EXISTS idx_rag_document_artifacts_document
                ON rag_document_artifacts(document_key, role)""",
            """CREATE INDEX IF NOT EXISTS idx_rag_chunk_scope
                ON rag_chunks(scope, scope_id, document_id)""",
            """CREATE INDEX IF NOT EXISTS idx_rag_concepts
                ON rag_chunk_concepts(concept, chunk_key)""",
        ]
        for statement in statements:
            db.execute(statement)

    def _migrate_v1(self, db: sqlite3.Connection) -> None:
        """Migrate the earlier global-ID prototype without discarding indexed content."""
        db.execute("PRAGMA foreign_keys=OFF")
        db.execute("BEGIN IMMEDIATE")
        db.execute("DROP INDEX IF EXISTS idx_rag_chunk_scope")
        db.execute("DROP INDEX IF EXISTS idx_rag_concepts")
        db.execute("ALTER TABLE rag_chunk_concepts RENAME TO rag_chunk_concepts_v1")
        db.execute("ALTER TABLE rag_chunks RENAME TO rag_chunks_v1")
        db.execute("ALTER TABLE rag_documents RENAME TO rag_documents_v1")
        # FTS is derived from chunk content, so rebuild it instead of copying its internals.
        db.execute("DROP TABLE IF EXISTS rag_fts")
        self._create_schema(db)

        document_keys: dict[tuple[str, str, str], str] = {}
        for row in db.execute("SELECT * FROM rag_documents_v1").fetchall():
            key = self._document_key(row["document_id"], row["scope"], row["scope_id"])
            document_keys[(row["scope"], row["scope_id"], row["document_id"])] = key
            db.execute("""INSERT INTO rag_documents(document_key, document_id, scope, scope_id, source_uri, created_at)
                           VALUES (?, ?, ?, ?, ?, ?)""",
                       (key, row["document_id"], row["scope"], row["scope_id"], row["source_uri"], row["created_at"]))

        old_to_new_chunk: dict[str, str] = {}
        for row in db.execute("SELECT * FROM rag_chunks_v1").fetchall():
            document_key = document_keys[(row["scope"], row["scope_id"], row["document_id"])]
            chunk_key = self._chunk_key(document_key, row["chunk_id"])
            old_to_new_chunk[row["chunk_id"]] = chunk_key
            db.execute("""INSERT INTO rag_chunks(chunk_key, chunk_id, document_key, document_id, scope, scope_id,
                           source_uri, page_number, content, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                       (chunk_key, row["chunk_id"], document_key, row["document_id"], row["scope"],
                        row["scope_id"], row["source_uri"], row["page_number"], row["content"], row["created_at"]))
            db.execute("INSERT INTO rag_fts(chunk_key, content) VALUES (?, ?)", (chunk_key, row["content"]))

        for row in db.execute("SELECT * FROM rag_chunk_concepts_v1").fetchall():
            chunk_key = old_to_new_chunk.get(row["chunk_id"])
            if chunk_key:
                db.execute("INSERT OR IGNORE INTO rag_chunk_concepts(chunk_key, concept) VALUES (?, ?)",
                           (chunk_key, row["concept"]))

        db.execute("DROP TABLE rag_chunk_concepts_v1")
        db.execute("DROP TABLE rag_chunks_v1")
        db.execute("DROP TABLE rag_documents_v1")
        db.execute("PRAGMA user_version=2")
        db.commit()
        db.execute("PRAGMA foreign_keys=ON")

    def initialize(self) -> None:
        if self.path != ":memory:":
            Path(self.path).parent.mkdir(parents=True, exist_ok=True)
        with closing(self._connect()) as db:
            db.execute("PRAGMA foreign_keys=ON")
            tables = {row[0] for row in db.execute(
                "SELECT name FROM sqlite_master WHERE type='table'"
            ).fetchall()}
            if "rag_documents" in tables:
                columns = {row["name"] for row in db.execute("PRAGMA table_info(rag_documents)").fetchall()}
                if "document_key" not in columns:
                    self._migrate_v1(db)
                else:
                    self._create_schema(db)
            else:
                self._create_schema(db)
            columns = {row["name"] for row in db.execute("PRAGMA table_info(rag_documents)").fetchall()}
            if "metadata_json" not in columns:
                db.execute("ALTER TABLE rag_documents ADD COLUMN metadata_json TEXT NOT NULL DEFAULT '{}'")
            chunk_columns = {row["name"] for row in db.execute("PRAGMA table_info(rag_chunks)").fetchall()}
            if "start_offset" not in chunk_columns:
                db.execute("ALTER TABLE rag_chunks ADD COLUMN start_offset INTEGER")
            if "end_offset" not in chunk_columns:
                db.execute("ALTER TABLE rag_chunks ADD COLUMN end_offset INTEGER")
            db.execute("PRAGMA user_version=5")
            self.fts5_secure_delete_enabled = self._configure_fts5_secure_delete(db)
            db.commit()
        if self.path != ":memory:":
            os.chmod(self.path, 0o600)
        if self.artifact_root is not None:
            self.artifact_root.mkdir(mode=0o700, parents=True, exist_ok=True)
            if self.artifact_root.is_symlink() or not self.artifact_root.is_dir():
                raise ValueError("RAG artifact root must be a real directory")
            os.chmod(self.artifact_root, 0o700)

    def ingest_document(self, document_id: str, source_uri: str, chunks: list[dict[str, Any]], *,
                        scope: str, scope_id: str, metadata: dict[str, Any] | None = None) -> int:
        if not isinstance(document_id, str) or not document_id or len(document_id) > 160:
            raise ValueError("document_id must be present and bounded")
        if not isinstance(source_uri, str) or not source_uri or len(source_uri) > 2048:
            raise ValueError("source_uri must be present and bounded")
        parsed_source = urlsplit(source_uri)
        if (parsed_source.scheme != "https" or not parsed_source.hostname or
                parsed_source.username or parsed_source.password or
                any(ord(char) < 32 for char in source_uri)):
            raise ValueError("source_uri must be a safe HTTPS URL without embedded credentials or control characters")
        self._scope(scope, scope_id)
        if metadata is None:
            metadata = {}
        if not isinstance(metadata, dict):
            raise ValueError("metadata must be an object")
        allowed_metadata = {
            "original_name", "derived_name", "mime_type", "size_bytes", "sha256",
            "parser", "character_count", "source_type", "imported_at", "preview",
            "artifact_id", "artifact_kind", "artifact_schema_version", "artifact_created_at",
            "parent_artifact_id", "derivation", "conversion_source_name",
            "conversion_source_sha256", "conversion_source_size_bytes", "conversion_engine",
            "conversion_output_sha256", "conversion_target_format", "source_record",
        }
        if set(metadata) - allowed_metadata:
            raise ValueError("metadata contains unsupported fields")
        source_record = metadata.get("source_record")
        if source_record is not None:
            required_source_fields = {
                "schema_version", "origin", "storage_mode", "parser_id",
                "parser_version", "license", "freshness",
            }
            allowed_source_fields = required_source_fields | {
                "license_url", "item_license_url", "provenance", "attribution",
            }
            if (not isinstance(source_record, dict) or
                    not required_source_fields.issubset(source_record) or
                    set(source_record) - allowed_source_fields):
                raise ValueError("metadata.source_record has an invalid schema-v1 shape")
            schema_version = source_record["schema_version"]
            if isinstance(schema_version, bool) or not isinstance(schema_version, int) or schema_version != 1:
                raise ValueError("metadata.source_record.schema_version must be 1")
            source_enums = {
                "origin": {"file", "url", "project_source", "repository", "note", "media", "generated", "unknown"},
                "storage_mode": {"reference", "attachment", "local_copy", "index_only", "unknown"},
                "freshness": {"fresh", "stale", "unknown"},
            }
            for field, allowed_values in source_enums.items():
                if source_record[field] not in allowed_values:
                    raise ValueError(f"metadata.source_record.{field} is unsupported")
            for field in ("parser_id", "parser_version", "license"):
                value = source_record[field]
                if (not isinstance(value, str) or not value or len(value) > 255 or
                        any(ord(char) < 32 for char in value)):
                    raise ValueError(f"metadata.source_record.{field} must be bounded printable text")
            license_url = source_record.get("license_url")
            if license_url is not None:
                parsed_license = urlsplit(license_url) if isinstance(license_url, str) else None
                if (parsed_license is None or parsed_license.scheme != "https" or
                        not parsed_license.hostname or parsed_license.username or parsed_license.password or
                        parsed_license.query or parsed_license.fragment):
                    raise ValueError("metadata.source_record.license_url must be a clean HTTPS URL")
            item_license_url = source_record.get("item_license_url")
            if item_license_url is not None:
                parsed_item_license = urlsplit(item_license_url) if isinstance(item_license_url, str) else None
                if (parsed_item_license is None or parsed_item_license.scheme != "https" or
                        not parsed_item_license.hostname or parsed_item_license.username or parsed_item_license.password or
                        parsed_item_license.query or parsed_item_license.fragment):
                    raise ValueError("metadata.source_record.item_license_url must be a clean HTTPS URL")
            attribution = source_record.get("attribution", [])
            if (
                not isinstance(attribution, list) or len(attribution) > 20
                or any(
                    not isinstance(value, str) or not value.strip() or len(value) > 500
                    or any(ord(char) < 32 for char in value)
                    for value in attribution
                )
            ):
                raise ValueError("metadata.source_record.attribution must be a list of at most 20 bounded text values")
            provenance = source_record.get("provenance", {})
            allowed_provenance_fields = {
                "capture_method", "captured_at", "parent_source_id", "source_revision",
                "source_archive_filename", "source_archive_sha256",
                "source_archive_size_bytes", "source_catalog_url",
            }
            if not isinstance(provenance, dict) or set(provenance) - allowed_provenance_fields:
                raise ValueError("metadata.source_record.provenance has unsupported fields")
            for field, value in provenance.items():
                if (not isinstance(value, str) or len(value) > 255 or
                        any(ord(char) < 32 for char in value)):
                    raise ValueError(f"metadata.source_record.provenance.{field} must be bounded printable text")
            try:
                provenance_size = len(json.dumps(
                    provenance, ensure_ascii=False, separators=(",", ":"), allow_nan=False
                ).encode("utf-8"))
            except (TypeError, ValueError):
                raise ValueError("metadata.source_record.provenance must contain finite text values") from None
            if provenance_size > 4096:
                raise ValueError("metadata.source_record.provenance exceeds 4 KiB")
        for key in ("original_name", "derived_name", "mime_type", "parser", "source_type",
                    "imported_at", "artifact_created_at", "conversion_source_name",
                    "conversion_engine", "conversion_target_format"):
            value = metadata.get(key)
            if value is not None and (not isinstance(value, str) or len(value) > 255 or
                                      any(ord(char) < 32 for char in value)):
                raise ValueError(f"metadata.{key} must be a bounded printable string")
        preview = metadata.get("preview")
        if preview is not None and (not isinstance(preview, str) or len(preview) > 1200 or
                                    any(ord(char) < 32 and char not in "\n\t" for char in preview)):
            raise ValueError("metadata.preview must be a bounded text excerpt of at most 1200 characters")
        for key in ("size_bytes", "character_count"):
            value = metadata.get(key)
            if value is not None and (isinstance(value, bool) or not isinstance(value, int) or value < 0):
                raise ValueError(f"metadata.{key} must be a non-negative integer")
        digest = metadata.get("sha256")
        if digest is not None and (not isinstance(digest, str) or
                                   re.fullmatch(r"[0-9a-fA-F]{64}", digest) is None):
            raise ValueError("metadata.sha256 must be a 64-character hexadecimal digest")
        for key in ("conversion_source_sha256", "conversion_output_sha256"):
            value = metadata.get(key)
            if value is not None and (not isinstance(value, str) or
                                      re.fullmatch(r"[0-9a-fA-F]{64}", value) is None):
                raise ValueError(f"metadata.{key} must be a 64-character hexadecimal digest")
        conversion_size = metadata.get("conversion_source_size_bytes")
        if conversion_size is not None and (
            isinstance(conversion_size, bool) or not isinstance(conversion_size, int) or conversion_size < 0
        ):
            raise ValueError("metadata.conversion_source_size_bytes must be a non-negative integer")
        artifact_id = metadata.get("artifact_id")
        parent_artifact_id = metadata.get("parent_artifact_id")
        derivation = metadata.get("derivation")
        if artifact_id is not None:
            if (not isinstance(artifact_id, str) or
                    re.fullmatch(r"sha256:[0-9a-f]{64}", artifact_id) is None):
                raise ValueError("metadata.artifact_id must be a lowercase sha256 Artifact ID")
            if not isinstance(digest, str) or artifact_id != "sha256:" + digest.lower():
                raise ValueError("metadata.artifact_id must match metadata.sha256")
            if metadata.get("artifact_kind") not in {"source_document", "converted_document"}:
                raise ValueError("metadata.artifact_kind is unsupported")
            if metadata.get("artifact_schema_version") != 1:
                raise ValueError("metadata.artifact_schema_version must be 1")
            created = metadata.get("artifact_created_at")
            if not isinstance(created, str) or not created or len(created) > 64:
                raise ValueError("metadata.artifact_created_at is required and bounded")
            if any(ord(char) < 32 for char in created):
                raise ValueError("metadata.artifact_created_at contains control characters")
            if parent_artifact_id is not None:
                if (not isinstance(parent_artifact_id, str) or
                        re.fullmatch(r"sha256:[0-9a-f]{64}", parent_artifact_id) is None or
                        parent_artifact_id == artifact_id):
                    raise ValueError("metadata.parent_artifact_id must be a distinct sha256 Artifact ID")
                required_derivation = {
                    "operation", "engine", "source_artifact_id", "source_sha256",
                    "output_sha256", "target_mime_type",
                }
                if not isinstance(derivation, dict) or set(derivation) != required_derivation:
                    raise ValueError("metadata.derivation has an invalid shape")
                if (derivation.get("operation") != "office_to_pdf" or
                        not isinstance(derivation.get("engine"), str) or
                        not derivation["engine"] or len(derivation["engine"]) > 255 or
                        derivation.get("source_artifact_id") != parent_artifact_id or
                        derivation.get("source_sha256") != parent_artifact_id[7:] or
                        derivation.get("output_sha256") != digest.lower() or
                        derivation.get("target_mime_type") != metadata.get("mime_type") or
                        derivation.get("target_mime_type") != "application/pdf"):
                    raise ValueError("metadata.derivation does not match its source and output hashes")
            elif metadata.get("artifact_kind") == "converted_document" or derivation is not None:
                raise ValueError("Converted artifacts require a parent Artifact ID and derivation")
        elif parent_artifact_id is not None or derivation is not None:
            raise ValueError("Artifact lineage requires metadata.artifact_id")
        try:
            metadata_json = json.dumps(metadata, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
        except (TypeError, ValueError):
            raise ValueError("metadata must contain only finite JSON values") from None
        if len(metadata_json.encode("utf-8")) > 16 * 1024:
            raise ValueError("metadata exceeds 16 KiB")
        if not isinstance(chunks, list) or len(chunks) > 10_000:
            raise ValueError("chunks must be a bounded list")

        prepared: list[tuple[str, str, int | None, int | None, int | None]] = []
        seen_chunk_ids: set[str] = set()
        for index, item in enumerate(chunks):
            if not isinstance(item, dict) or not isinstance(item.get("content"), str):
                raise ValueError("Each chunk needs textual content")
            text = item["content"]
            if not text.strip() or len(text) > self.max_chunk_chars:
                raise ValueError("Chunk content must be non-empty and below size limit")
            page = item.get("page_number")
            if page is not None and (isinstance(page, bool) or not isinstance(page, int) or page < 1):
                raise ValueError("page_number must be a positive integer")
            supplied_id = item.get("chunk_id")
            chunk_id = supplied_id if isinstance(supplied_id, str) and supplied_id else hashlib.sha256(
                f"{document_id}:{index}:{text}".encode("utf-8")).hexdigest()[:32]
            if len(chunk_id) > 160 or chunk_id in seen_chunk_ids:
                raise ValueError("Chunk IDs must be unique within a document and at most 160 characters")
            seen_chunk_ids.add(chunk_id)
            start_offset, end_offset = item.get("start_offset"), item.get("end_offset")
            if (start_offset is None) != (end_offset is None):
                raise ValueError("start_offset and end_offset must be supplied together")
            if start_offset is not None:
                if (isinstance(start_offset, bool) or not isinstance(start_offset, int) or
                        isinstance(end_offset, bool) or not isinstance(end_offset, int) or
                        start_offset < 0 or end_offset <= start_offset or end_offset - start_offset != len(text)):
                    raise ValueError(
                        "BlockRef offsets must be a non-empty Unicode code-point span matching chunk content length"
                    )
            prepared.append((chunk_id, text, page, start_offset, end_offset))

        now = int(time.time())
        document_key = self._document_key(document_id, scope, scope_id)
        with closing(self._connect()) as db:
            db.execute("PRAGMA foreign_keys=ON")
            db.execute("BEGIN IMMEDIATE")
            previous_document = db.execute(
                "SELECT metadata_json FROM rag_documents WHERE document_key=?", (document_key,)
            ).fetchone()
            obsolete_artifacts = []
            if previous_document is not None and previous_document["metadata_json"] != metadata_json:
                obsolete_artifacts = db.execute(
                    "SELECT storage_name FROM rag_document_artifacts WHERE document_key=?", (document_key,)
                ).fetchall()
                db.execute("DELETE FROM rag_document_artifacts WHERE document_key=?", (document_key,))
            prior = db.execute("SELECT chunk_key FROM rag_chunks WHERE document_key=?", (document_key,)).fetchall()
            for item in prior:
                db.execute("DELETE FROM rag_fts WHERE chunk_key=?", (item["chunk_key"],))
            db.execute("DELETE FROM rag_chunk_concepts WHERE chunk_key IN (SELECT chunk_key FROM rag_chunks WHERE document_key=?)",
                       (document_key,))
            db.execute("DELETE FROM rag_chunks WHERE document_key=?", (document_key,))
            db.execute("""INSERT INTO rag_documents(document_key, document_id, scope, scope_id, source_uri, created_at, metadata_json)
                          VALUES (?, ?, ?, ?, ?, ?, ?)
                          ON CONFLICT(scope, scope_id, document_id) DO UPDATE SET
                          source_uri=excluded.source_uri, created_at=excluded.created_at,
                          metadata_json=excluded.metadata_json""",
                       (document_key, document_id, scope, scope_id, source_uri, now, metadata_json))
            inserted = 0
            for chunk_id, content, page, start_offset, end_offset in prepared:
                chunk_key = self._chunk_key(document_key, chunk_id)
                db.execute("""INSERT INTO rag_chunks(chunk_key, chunk_id, document_key, document_id, scope, scope_id,
                              source_uri, page_number, start_offset, end_offset, content, created_at)
                              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                           (chunk_key, chunk_id, document_key, document_id, scope, scope_id, source_uri,
                            page, start_offset, end_offset, content, now))
                db.execute("INSERT INTO rag_fts(chunk_key, content) VALUES (?, ?)", (chunk_key, content))
                db.executemany("INSERT INTO rag_chunk_concepts(chunk_key, concept) VALUES (?, ?)",
                               [(chunk_key, concept) for concept in concepts(content)])
                inserted += 1
            db.commit()
            for artifact in obsolete_artifacts:
                self._artifact_file_path(scope, scope_id, artifact["storage_name"]).unlink(missing_ok=True)
            return inserted


    @staticmethod
    def _artifact_scope_key(scope: str, scope_id: str) -> str:
        return hashlib.sha256(f"{scope}:{scope_id}".encode("utf-8")).hexdigest()

    def _artifact_file_path(self, scope: str, scope_id: str, storage_name: str) -> Path:
        if self.artifact_root is None:
            raise ValueError("Binary artifact storage requires a persistent RAG database")
        if not re.fullmatch(r"[0-9a-f]{32}", storage_name):
            raise ValueError("Invalid internal artifact storage reference")
        return self.artifact_root / self._artifact_scope_key(scope, scope_id) / f"{storage_name}.blob"

    def put_document_artifact(self, document_id: str, artifact_id: str, data: bytes, *,
                              scope: str, scope_id: str, file_name: str,
                              mime_type: str) -> dict[str, Any]:
        """Persist one immutable source/derived file under a document's validated scope."""
        self._scope(scope, scope_id)
        if not isinstance(document_id, str) or not document_id or len(document_id) > 160:
            raise ValueError("Invalid document_id")
        if not isinstance(artifact_id, str) or re.fullmatch(r"sha256:[0-9a-f]{64}", artifact_id) is None:
            raise ValueError("artifact_id must be a lowercase sha256 Artifact ID")
        if not isinstance(data, bytes) or not data or len(data) > 32 * 1024 * 1024:
            raise ValueError("Artifact bytes must be non-empty and at most 32 MiB")
        if hashlib.sha256(data).hexdigest() != artifact_id[7:]:
            raise ValueError("Artifact bytes do not match artifact_id")
        if (not isinstance(file_name, str) or not file_name or len(file_name) > 255 or
                file_name != os.path.basename(file_name) or "/" in file_name or "\\" in file_name or
                any(ord(char) < 32 for char in file_name)):
            raise ValueError("file_name must be a plain file name of at most 255 characters")
        mime_type = (mime_type or "application/octet-stream").split(";", 1)[0].strip().lower()
        if not re.fullmatch(r"[a-z0-9][a-z0-9!#$&^_.+-]*/[a-z0-9][a-z0-9!#$&^_.+-]*", mime_type):
            raise ValueError("mime_type must be a valid media type")
        if self.artifact_root is None:
            raise ValueError("Binary artifact storage requires a persistent RAG database")
        document_key = self._document_key(document_id, scope, scope_id)
        scope_directory = self.artifact_root / self._artifact_scope_key(scope, scope_id)
        scope_directory.mkdir(mode=0o700, parents=True, exist_ok=True)
        if scope_directory.is_symlink() or not scope_directory.is_dir():
            raise OSError("RAG artifact scope directory is not a real directory")
        os.chmod(scope_directory, 0o700)

        storage_name = uuid.uuid4().hex
        target_path = self._artifact_file_path(scope, scope_id, storage_name)
        temporary_path: Path | None = None
        prior_storage_name: str | None = None
        role = "original"
        with closing(self._connect()) as db:
            db.execute("BEGIN IMMEDIATE")
            try:
                document = db.execute(
                    "SELECT metadata_json FROM rag_documents WHERE document_key=? AND scope=? AND scope_id=?",
                    (document_key, scope, scope_id),
                ).fetchone()
                if document is None:
                    raise LookupError("RAG document not found in the requested scope")
                try:
                    metadata = json.loads(document["metadata_json"])
                except (TypeError, ValueError):
                    metadata = {}
                if not isinstance(metadata, dict):
                    metadata = {}
                own_artifact = metadata.get("artifact_id")
                parent_artifact = metadata.get("parent_artifact_id")
                if artifact_id not in {own_artifact, parent_artifact}:
                    raise ValueError("artifact_id is not part of this document's declared lineage")
                role = "derived" if artifact_id == own_artifact and parent_artifact else "original"
                existing = db.execute(
                    """SELECT storage_name, size_bytes FROM rag_document_artifacts
                       WHERE document_key=? AND artifact_id=?""",
                    (document_key, artifact_id),
                ).fetchone()
                if existing is not None:
                    prior_storage_name = existing["storage_name"]
                    prior_path = self._artifact_file_path(scope, scope_id, prior_storage_name)
                    try:
                        if (not prior_path.is_symlink() and prior_path.is_file() and
                                prior_path.stat().st_size == len(data)):
                            prior_bytes = prior_path.read_bytes()
                            if hashlib.sha256(prior_bytes).hexdigest() == artifact_id[7:]:
                                db.rollback()
                                return {
                                    "artifact_id": artifact_id, "role": role, "file_name": file_name,
                                    "mime_type": mime_type, "size_bytes": len(data), "already_stored": True,
                                }
                    except OSError:
                        pass

                file_descriptor, temporary_name = tempfile.mkstemp(prefix=".artifact-", dir=scope_directory)
                temporary_path = Path(temporary_name)
                with os.fdopen(file_descriptor, "wb") as output:
                    output.write(data)
                    output.flush()
                    os.fsync(output.fileno())
                os.chmod(temporary_path, 0o600)
                os.replace(temporary_path, target_path)
                temporary_path = None
                db.execute(
                    """INSERT INTO rag_document_artifacts
                       (storage_name, document_key, artifact_id, role, file_name, mime_type, size_bytes, created_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                       ON CONFLICT(document_key, artifact_id) DO UPDATE SET
                       storage_name=excluded.storage_name, role=excluded.role, file_name=excluded.file_name,
                       mime_type=excluded.mime_type, size_bytes=excluded.size_bytes, created_at=excluded.created_at""",
                    (storage_name, document_key, artifact_id, role, file_name, mime_type, len(data), int(time.time())),
                )
                db.commit()
            except Exception:
                db.rollback()
                if temporary_path is not None:
                    temporary_path.unlink(missing_ok=True)
                target_path.unlink(missing_ok=True)
                raise
        if prior_storage_name and prior_storage_name != storage_name:
            self._artifact_file_path(scope, scope_id, prior_storage_name).unlink(missing_ok=True)
        return {
            "artifact_id": artifact_id, "role": role, "file_name": file_name,
            "mime_type": mime_type, "size_bytes": len(data), "already_stored": False,
        }

    def get_document_artifact(self, document_id: str, artifact_id: str, *,
                              scope: str, scope_id: str) -> tuple[bytes, dict[str, Any]] | None:
        self._scope(scope, scope_id)
        if not isinstance(document_id, str) or not document_id or len(document_id) > 160:
            raise ValueError("Invalid document_id")
        if not isinstance(artifact_id, str) or re.fullmatch(r"sha256:[0-9a-f]{64}", artifact_id) is None:
            raise ValueError("Invalid artifact_id")
        document_key = self._document_key(document_id, scope, scope_id)
        with closing(self._connect()) as db:
            row = db.execute(
                """SELECT artifact_id, role, file_name, mime_type, size_bytes, storage_name
                   FROM rag_document_artifacts WHERE document_key=? AND artifact_id=?""",
                (document_key, artifact_id),
            ).fetchone()
        if row is None:
            return None
        path = self._artifact_file_path(scope, scope_id, row["storage_name"])
        if path.is_symlink() or not path.is_file():
            raise OSError("Stored artifact file is missing or unsafe")
        if path.stat().st_size != row["size_bytes"] or row["size_bytes"] > 32 * 1024 * 1024:
            raise OSError("Stored artifact size does not match its index")
        data = path.read_bytes()
        if hashlib.sha256(data).hexdigest() != artifact_id[7:]:
            raise OSError("Stored artifact failed SHA-256 integrity verification")
        return data, {
            "artifact_id": row["artifact_id"], "role": row["role"],
            "file_name": row["file_name"], "mime_type": row["mime_type"],
            "size_bytes": row["size_bytes"],
        }

    def list_documents(self, *, scope: str, scope_id: str, limit: int = 200) -> list[dict[str, Any]]:
        self._scope(scope, scope_id)
        if isinstance(limit, bool) or not isinstance(limit, int) or not 1 <= limit <= 500:
            raise ValueError("limit must be between 1 and 500")
        with closing(self._connect()) as db:
            rows = db.execute("""
                SELECT d.document_key, d.document_id, d.source_uri, d.created_at, d.metadata_json,
                       COUNT(c.chunk_key) AS chunk_count
                FROM rag_documents d
                LEFT JOIN rag_chunks c ON c.document_key=d.document_key
                WHERE d.scope=? AND d.scope_id=?
                GROUP BY d.document_key
                ORDER BY d.created_at DESC, d.document_id ASC
                LIMIT ?
            """, (scope, scope_id, limit)).fetchall()
            artifact_rows = db.execute(
                """SELECT a.document_key, a.artifact_id, a.role, a.file_name, a.mime_type, a.size_bytes
                   FROM rag_document_artifacts a
                   JOIN rag_documents d ON d.document_key=a.document_key
                   WHERE d.scope=? AND d.scope_id=?
                   ORDER BY a.document_key, CASE a.role WHEN 'original' THEN 0 ELSE 1 END, a.artifact_id""",
                (scope, scope_id),
            ).fetchall()
            artifacts_by_document: dict[str, list[sqlite3.Row]] = {}
            for item in artifact_rows:
                artifacts_by_document.setdefault(item["document_key"], []).append(item)
        documents: list[dict[str, Any]] = []
        for row in rows:
            try:
                metadata = json.loads(row["metadata_json"])
            except (TypeError, ValueError):
                metadata = {}
            if not isinstance(metadata, dict):
                metadata = {}
            artifacts = artifacts_by_document.get(
                self._document_key(row["document_id"], scope, scope_id), []
            )
            documents.append({
                "document_id": row["document_id"],
                "source_uri": row["source_uri"],
                "created_at": row["created_at"],
                "chunk_count": row["chunk_count"],
                "metadata": metadata,
                "source_record": self._source_record_payload(
                    document_id=row["document_id"], document_key=row["document_key"],
                    scope=scope, scope_id=scope_id, source_uri=row["source_uri"],
                    created_at=row["created_at"], metadata=metadata,
                ),
                "artifacts": [{
                    "artifact_id": item["artifact_id"], "role": item["role"],
                    "file_name": item["file_name"], "mime_type": item["mime_type"],
                    "size_bytes": item["size_bytes"],
                } for item in artifacts],
            })
        return documents

    def delete_document(self, document_id: str, *, scope: str, scope_id: str) -> bool:
        if not isinstance(document_id, str) or not document_id or len(document_id) > 160:
            raise ValueError("Invalid document_id")
        self._scope(scope, scope_id)
        document_key = self._document_key(document_id, scope, scope_id)
        with closing(self._connect()) as db:
            db.execute("PRAGMA foreign_keys=ON")
            db.execute("BEGIN IMMEDIATE")
            row = db.execute("SELECT 1 FROM rag_documents WHERE document_key=?", (document_key,)).fetchone()
            if row is None:
                db.rollback()
                return False
            artifact_rows = db.execute(
                "SELECT storage_name FROM rag_document_artifacts WHERE document_key=?", (document_key,)
            ).fetchall()
            chunk_rows = db.execute("SELECT chunk_key FROM rag_chunks WHERE document_key=?", (document_key,)).fetchall()
            for chunk in chunk_rows:
                db.execute("DELETE FROM rag_fts WHERE chunk_key=?", (chunk["chunk_key"],))
            db.execute("DELETE FROM rag_chunk_concepts WHERE chunk_key IN (SELECT chunk_key FROM rag_chunks WHERE document_key=?)",
                       (document_key,))
            db.execute("DELETE FROM rag_chunks WHERE document_key=?", (document_key,))
            db.execute("DELETE FROM rag_documents WHERE document_key=?", (document_key,))
            db.commit()
        for artifact in artifact_rows:
            self._artifact_file_path(scope, scope_id, artifact["storage_name"]).unlink(missing_ok=True)
        return True

    def retrieve(self, query: str, *, scope: str, scope_id: str, top_k: int = 5,
                 candidate_limit: int = 20) -> list[dict[str, Any]]:
        self._scope(scope, scope_id)
        if (isinstance(top_k, bool) or not isinstance(top_k, int) or
                isinstance(candidate_limit, bool) or not isinstance(candidate_limit, int) or
                not 1 <= top_k <= 20 or not top_k <= candidate_limit <= 100):
            raise ValueError("Invalid retrieval limits")
        fts_query = safe_fts_query(query)
        if not fts_query:
            return []
        with closing(self._connect()) as db:
            try:
                lexical = db.execute("""
                    SELECT c.*, d.metadata_json, d.created_at, bm25(rag_fts) AS bm25_score
                    FROM rag_fts
                    JOIN rag_chunks c ON c.chunk_key=rag_fts.chunk_key
                    JOIN rag_documents d ON d.document_key=c.document_key
                    WHERE rag_fts MATCH ? AND c.scope=? AND c.scope_id=?
                    ORDER BY bm25_score ASC, c.document_id ASC, c.chunk_id ASC LIMIT ?
                """, (fts_query, scope, scope_id, candidate_limit)).fetchall()
            except sqlite3.OperationalError:
                return []
            results: dict[str, dict[str, Any]] = {}
            lexical_ranked_ids: list[str] = []
            for row in lexical:
                chunk_key = row["chunk_key"]
                lexical_ranked_ids.append(chunk_key)
                try:
                    metadata = json.loads(row["metadata_json"])
                except (TypeError, ValueError):
                    metadata = {}
                if not isinstance(metadata, dict):
                    metadata = {}
                source_record = self._source_record_payload(
                    document_id=row["document_id"], document_key=row["document_key"],
                    scope=scope, scope_id=scope_id, source_uri=row["source_uri"],
                    created_at=row["created_at"], metadata=metadata,
                )
                block_ref = self._block_ref(
                    document_key=row["document_key"], chunk_key=chunk_key,
                    chunk_id=row["chunk_id"], content=row["content"],
                    page_number=row["page_number"], start_offset=row["start_offset"],
                    end_offset=row["end_offset"],
                )
                results[chunk_key] = {
                    "chunk_id": row["chunk_id"], "document_id": row["document_id"],
                    "content": row["content"], "source_uri": row["source_uri"],
                    "page_number": row["page_number"], "scope": row["scope"], "scope_id": row["scope_id"],
                    "source_record": source_record, "block_ref": block_ref,
                    "score": 0.0, "retrieval_path": ["fts5"],
                }

            graph_ranked_ids: list[str] = []
            query_concepts = concepts(query, limit=GRAPH_QUERY_CONCEPT_LIMIT)
            if query_concepts:
                query_concepts = query_concepts[:GRAPH_QUERY_CONCEPT_LIMIT]
                graph_rows = db.execute(
                    """
                    SELECT c.*, d.metadata_json, d.created_at, COUNT(DISTINCT ce.concept) AS shared_concepts
                    FROM rag_chunk_concepts ce
                    JOIN rag_chunks c ON c.chunk_key=ce.chunk_key
                    JOIN rag_documents d ON d.document_key=c.document_key
                    WHERE ce.concept IN (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                      AND c.scope=? AND c.scope_id=?
                    GROUP BY c.chunk_key
                    ORDER BY shared_concepts DESC, c.document_id ASC, c.chunk_id ASC LIMIT ?
                    """,
                    (
                        *query_concepts,
                        *([None] * (GRAPH_QUERY_CONCEPT_LIMIT - len(query_concepts))),
                        scope,
                        scope_id,
                        candidate_limit,
                    ),
                ).fetchall()
                for row in graph_rows:
                    chunk_key = row["chunk_key"]
                    graph_ranked_ids.append(chunk_key)
                    record = results.get(chunk_key)
                    if record is None:
                        try:
                            metadata = json.loads(row["metadata_json"])
                        except (TypeError, ValueError):
                            metadata = {}
                        if not isinstance(metadata, dict):
                            metadata = {}
                        source_record = self._source_record_payload(
                            document_id=row["document_id"], document_key=row["document_key"],
                            scope=scope, scope_id=scope_id, source_uri=row["source_uri"],
                            created_at=row["created_at"], metadata=metadata,
                        )
                        block_ref = self._block_ref(
                            document_key=row["document_key"], chunk_key=chunk_key,
                            chunk_id=row["chunk_id"], content=row["content"],
                            page_number=row["page_number"], start_offset=row["start_offset"],
                            end_offset=row["end_offset"],
                        )
                        record = {
                            "chunk_id": row["chunk_id"], "document_id": row["document_id"],
                            "content": row["content"], "source_uri": row["source_uri"],
                            "page_number": row["page_number"], "scope": row["scope"], "scope_id": row["scope_id"],
                            "source_record": source_record, "block_ref": block_ref,
                            "score": 0.0, "retrieval_path": [],
                        }
                        results[chunk_key] = record
                    record["retrieval_path"].append("concept_graph")

            fused_scores = reciprocal_rank_fusion([lexical_ranked_ids, graph_ranked_ids])
            for chunk_key, score in fused_scores.items():
                results[chunk_key]["score"] = score

            return sorted(results.values(), key=lambda item: (-item["score"], item["document_id"], item["chunk_id"]))[:top_k]
