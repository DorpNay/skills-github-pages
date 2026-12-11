# RAG retrieval ranking: RRF change and acceptance

**Date:** 2026-10-28  
**Scope:** bounded change in `gateway/rag/lazy_graph_rag.py`; no API, schema, dependency, or feature-flag change.  
**State:** candidate implementation; do not claim retrieval-quality improvement until exact-head tests and a labelled corpus evaluation pass.

## Why change the ranker

The current retrieval combines FTS5/BM25 candidates and lexical-concept overlap candidates whose raw scores have different scales. Adding those values makes the resulting score dependent on arbitrary scaling. Reciprocal Rank Fusion (RRF) uses candidate rank positions instead:

`RRF(d) = Σ 1 / (k + rank_i(d))`

The implementation uses the conventional `k=60` starting point from the original RRF paper, deduplicates an item within each input ranking, and bounds ranking count and length. The resulting value is a **ranking score, not confidence or probability**. Source URI, page number, scope filtering, document identity, and deletion behavior must remain unchanged.

Reference: Cormack, Clarke & Büttcher, *Reciprocal Rank Fusion outperforms Condorcet and individual Rank Learning Methods* (SIGIR 2009), https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf. RRF is a baseline hypothesis, not a guarantee that every dataset improves.

## Determinism and safety

- FTS5 ties use stable secondary ordering by document and chunk IDs.
- Concept-graph ties use stable secondary ordering by document and chunk IDs.
- Duplicate candidate IDs within a single ranking contribute only once.
- Invalid or unbounded input rankings are rejected.
- Existing scope-bound IDs and source/page provenance are retained.
- The existing `ALANDI_RAG_ENABLED=false` default is unchanged.
- Rollback: revert this change; if a deployment-specific issue requires an immediate operational stop, keep the RAG feature flag disabled.

## Verification matrix

| Gate | What it proves | Status in this change |
| --- | --- | --- |
| RRF unit tests | Consensus ordering, duplicate behavior, deterministic output, input bounds | Required on exact PR head |
| Retrieval contract test | Scope isolation, source URI/page metadata, retrieval path and descending rank score | Required on exact PR head |
| Existing six-layer synthetic evaluation | Regression smoke for FTS/concept fixtures, deletion and related backend contracts | Required on exact PR head |
| Labelled golden set (at least 50 queries) | Comparative Recall@5, MRR/nDCG and citation correctness | Not available; no quality-improvement claim |
| Live corpus / target host | Actual relevance, p50/p95 latency, peak RSS and index size | Not run; requires approved corpus and target runtime |

The project’s Recall@5 threshold is a proposed acceptance target, not an observed production result. Record baseline and candidate metrics on the same queries and corpus before promoting RRF as a quality improvement. Also test repeated ingestion, source deletion, invalid scope, and cross-project isolation.

## Decision

Proceed only if exact-head CI passes and no scope/provenance/deletion regression appears. Keep RAG disabled until the operator explicitly configures and validates the local gateway. Do not add embeddings, a reranker, or another framework in this slice; first measure whether RRF changes ranking on a labelled dataset.


## Public multilingual baseline candidate: MIRACL testA

MIRACL provides human-generated monolingual queries and human relevance judgments across 18 languages. Its official testA split includes English (734 queries / 5,617 judgments), Russian (911 / 8,777) and Thai (992 / 10,432). The dataset card exposes positive and negative passages; negative passages are also judged by native speakers. This is a useful public retrieval benchmark, not a substitute for aLandi's own de-identified domain corpus.

The repository contains an offline-only adapter:

```bash
python gateway/evals/import_miracl.py \
  --input en=/path/to/miracl-en-testA.jsonl \
  --input ru=/path/to/miracl-ru-testA.jsonl \
  --input th=/path/to/miracl-th-testA.jsonl \
  --queries-per-language 50 \
  --output /tmp/alandi-miracl-testA-150.json

python gateway/evals/run_rag_golden_eval.py \
  /tmp/alandi-miracl-testA-150.json --top-k 5 \
  --output /tmp/alandi-miracl-report.json
```

Export each language's `testA` split from the official `miracl/miracl` Hugging Face dataset as JSON Lines with `query_id`, `query`, `positive_passages` and `negative_passages`. The adapter reads only local files; it never downloads datasets, contacts Hugging Face, calls a model or transmits private data. It deterministically selects 50 rows per language by SHA-256 order, keeps positive and negative judged passages, preserves language-specific scopes, validates MIRACL `X#Y` passage IDs and uses the article page URL as source provenance. The resulting 150-query JSON is a local evaluation artifact; do not commit it.

**License boundary:** the MIRACL topics/qrels and corpus dataset cards declare Apache-2.0. The passage text itself comes from Wikipedia snapshots. Wikipedia text is generally under CC BY-SA 4.0 and GFDL, with possible article-specific imported-content notices. The adapter records the page URL and license notice; keep the generated passage export local and review attribution/share-alike obligations before redistribution. The Apache-2.0 dataset-card label does not erase upstream article terms.

**Metric caveat:** this adapter provides passage-level qrels. The existing evaluator's Recall@k, MRR and nDCG operate on passage IDs. Its `relevant_source_precision_at_k` is page-URL-level, so two passages from the same article may share a source URL; do not interpret that metric as passage-level citation correctness. MIRACL does not evaluate aLandi's generated answer citations, private scope graph or target-host latency. Run the same corpus/query export against the baseline and candidate. The evaluator now emits query-weighted overall metrics, `metrics_by_scope` entries (one per language scope), and an unweighted `macro_scope_metrics` aggregate so a larger language split cannot dominate the summary. Latency percentiles remain per scope and query-weighted overall; they are not averaged as if quantiles were additive. Add a separate permissioned aLandi-domain set before claiming product relevance.

References:
- MIRACL homepage and testA counts: https://project-miracl.github.io/
- MIRACL dataset card / annotation schema: https://huggingface.co/datasets/miracl/miracl
- MIRACL passage corpus and `X#Y` IDs: https://huggingface.co/datasets/miracl/miracl-corpus
- Wikipedia reuse and attribution: https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use
