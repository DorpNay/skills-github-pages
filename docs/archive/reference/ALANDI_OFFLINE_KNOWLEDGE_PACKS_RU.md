# Offline knowledge packs — aLandi

**Status:** P5.15 PARTIAL. ZIM archives are catalogued and hash-pinned; the Gateway supports bounded article fetch and scoped Wikipedia-only RAG indexing. aNoteBooki now exposes corpus catalog/search, explicit Wikipedia import and preview-only Stack Exchange reading. Archives are not downloaded or mounted on an owner device, a real Kiwix runtime is not verified, and normal-chat citation integration is still open.

## What is in the source catalogue

The canonical machine-readable inventory is `models/offline-knowledge-packs.manifest.json`. It pins 22 Kiwix ZIM snapshots with exact META4 URL, snapshot date, size, SHA-256, language, archive flavour and a per-corpus rights notice.

The initial catalogue contains:
- Full-text English and Russian Wikipedia (`nopic`, no pictures), plus their smaller `mini` editions and Thai mini/full-text candidates.
- The full English Stack Overflow archive, the Russian Stack Overflow archive, and targeted Unix/Linux, Server Fault, Super User, Engineering, Software Engineering, Network Engineering, Electronics and Reverse Engineering archives.
- English, Russian and Thai Wikisource text archives.
- Current Russian and multilingual Project Gutenberg archives plus the older full English archive.

A `mini` Wikipedia archive contains only each article's introduction and infobox; `nopic` contains the full text without pictures. The two are not interchangeable. The largest English/Russian Wikipedia snapshots are approximately 52.7 GB / 18.4 GB; global Stack Overflow is approximately 114.9 GB. These are optional owner-selected files, not the default installation. The multilingual Gutenberg archive is approximately 197.7 GB; Kiwix's current Gutenberg catalogue has no Thai-language archive, so Thai Wikisource is the present offline text candidate.

## Safe acquisition

Run from a checked-out repository on the owner-controlled target machine:

```bash
python scripts/download_knowledge_packs.py --list
python scripts/download_knowledge_packs.py --pack wikisource-th --pack gutenberg-ru
```

The second command is a dry run. Actual transfer always needs explicit selection and a separate flag:

```bash
python scripts/download_knowledge_packs.py \\
  --root /mnt/owner-data/alandi/knowledge-packs \\
  --pack wikisource-th --pack gutenberg-ru \\
  --download
```

For the full Stack Overflow archive, the selection is explicit and the preflight will show the required disk space before any network request:

```bash
python scripts/download_knowledge_packs.py \\
  --root /mnt/large-disk/alandi/knowledge-packs \\
  --pack stackoverflow-en-full
```

Append `--download` only after confirming the target disk and available space. Verify already downloaded archives without network access:

```bash
python scripts/download_knowledge_packs.py \\
  --root /mnt/owner-data/alandi/knowledge-packs \\
  --pack wikisource-th --pack gutenberg-ru \\
  --verify-only
```

Downloads use Kiwix META4 metadata. Before transfer, the downloader requires the live filename, byte length and SHA-256 to match the pinned manifest; redirects and mirrors are restricted to an explicit HTTPS host allowlist. Transfers reuse aLandi's existing validated Range/resume and atomic-promotion implementation. Each archive is stored outside Git with `SOURCE.json` and `SHA256SUMS.local`. Files are never extracted, installed, activated, or uploaded to Actions/Pages. A changed upstream snapshot fails closed until its metadata is reviewed and repinned.

## Rights and limits

The archive SHA-256 proves transfer integrity, not the rights of every embedded contribution. Wikipedia, Stack Exchange, Wikisource and Project Gutenberg have different attribution and licensing rules. Keep source URLs and relevant per-page/post/work notices with retrieval results. Project Gutenberg makes no worldwide public-domain warranty; non-U.S. use needs local rights review.

Stack Exchange licensing is revision-specific: content before 2011-04-08 uses CC BY-SA 2.5; from 2011-04-08 to before 2018-05-02 uses 3.0; on/after 2018-05-02 uses 4.0. Each edit creates a new revision with the license applicable on that revision date. Attribution must retain the author/pseudonym, supplied title, source URL, exact license version and license URL, and modification indication where applicable. See https://stackoverflow.com/help/licensing and https://meta.stackexchange.com/questions/347758/creative-commons-licensing-ui-and-data-updates.

OpenStreetMap is a separate ODbL dataset, not mixed into unrelated corpora. The candidate stack is Geofabrik regional PBF + Natural Earth (public domain) + GeoNames (CC BY 4.0) + filtered Wikidata (CC0), each in its own independently attributed namespace. OSM's region and dated checksum must be pinned before acquisition. iFixit community repair content is CC BY-NC-SA 3.0; bulk reuse in a commercial product is blocked without a commercial license. The future repair corpus must prefer individually licensed manufacturer/public-domain manuals and preserve per-document provenance.

## Implemented Notebook bridge — browser acceptance pending

The aNoteBooki UI now loads the pinned 22-pack catalog through the configured Gateway, selects a language/corpus, searches local Kiwix, and requests an article only after a user action. A verified Wikipedia article may be imported into the active Notebook; the local record preserves its canonical source URI, corpus rights notice, available article license link, parser/version, snapshot, archive filename/size/SHA-256 and source-catalog URL. Imported text becomes available to existing local evidence retrieval; it is not automatically sent to aServi.

Stack Exchange results can be opened in a **preview-only** panel when their canonical URL is verified. Preview content is not persisted and is not eligible for AI/RAG until each question/answer/revision is split and its author, title, exact CC BY-SA revision version, source URI, license URL and modification history are retained. One question page may contain several independently licensed posts; archive-level license text or a single page-level author is insufficient.

Catalog metadata reports `availability: not_verified`; a manifest entry is not evidence that the archive is present in the local Kiwix process.

## Implemented Gateway bridge — CI VERIFIED on exact main SHA, real runtime OPEN

The Gateway exposes authenticated `POST /v1/knowledge/kiwix/search`, `POST /v1/knowledge/kiwix/article` and `POST /v1/knowledge/kiwix/index` when `ALANDI_KIWIX_ENABLED=true`. It resolves pack IDs only from the committed manifest, calls an operator-managed `kiwix-serve` on HTTP loopback, bounds response bytes/results, disables redirects, filters search links to the selected book and returns stable `kiwix://` locators. Article fetch accepts only a pinned pack and safe relative ZIM path, limits raw response size/content type, extracts bounded text and validates canonical source URLs against the pack's allowlisted source host.

The indexing route currently enables only Wikipedia ZIMs with the expected CC BY-SA corpus notice and a verified canonical source URI. It writes scoped RAG chunks with Unicode-code-point BlockRef offsets and a SourceRecord carrying the full corpus rights notice, article-level license link when present, source URL, parser/version, snapshot date, pack ID, archive filename, byte size, SHA-256 and source-catalog URL. Stack Exchange, Gutenberg and other non-Wikipedia packs are deliberately rejected until item-level licensing/attribution is supported; archive-level checksum is not treated as proof of each contribution's rights. Feature remains off by default. The Gateway does not install/start Kiwix or download/extract archives. Kiwix is a separate GPL-3.0 process.

Exact-head checks on `037d1fb2aa678aa1a4222b28246e5e3e48e6ee1b`: Lite Gateway Tests run `47112289272` PASS on Python 3.12/3.13/3.14; Graphify run `47112289254` PASS; Pages build/report/deploy run `47112286563` PASS. These tests use MockTransport; they do not prove a real Kiwix server or downloaded archive works.

## Still not implemented / acceptance open

No archive is downloaded to an owner device or mounted; no live Kiwix process has been verified. The browser/Notebook does not yet expose a complete pack-download/search/index lifecycle, normal Direct Chat does not automatically cite these results, and RU/EN/TH network-denied golden retrieval E2E remains open. Per-item rights and attribution for Stack Exchange/Gutenberg are not implemented. Kiwix's `kiwix-tools` is GPL-3.0 and remains a separately reviewed optional component. P4.8/P5.11 remain open until golden retrieval, cross-scope/attribution tests, offline E2E and owner-device resource benchmarks pass.
