# Offline knowledge packs — aLandi

**Status:** P5.15 foundation implemented; ZIM archives are catalogued and hash-pinned, but are not downloaded, indexed or available to chat yet.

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

OpenStreetMap is a separate ODbL dataset, not mixed into unrelated corpora. The candidate stack is Geofabrik regional PBF + Natural Earth (public domain) + GeoNames (CC BY 4.0) + filtered Wikidata (CC0), each in its own independently attributed namespace. OSM's region and dated checksum must be pinned before acquisition. iFixit community repair content is CC BY-NC-SA 3.0; bulk reuse in a commercial product is blocked without a commercial license. The future repair corpus must prefer individually licensed manufacturer/public-domain manuals and preserve per-document provenance.

## Implemented search bridge — CI VERIFIED, live integration OPEN

The Gateway exposes authenticated `POST /v1/knowledge/kiwix/search` when `ALANDI_KIWIX_ENABLED=true`. It resolves `pack_id` only from the committed manifest, calls an operator-managed `kiwix-serve` on HTTP loopback, bounds response bytes/results, disables redirects, filters article links to the selected book and returns `kiwix://` locators with snapshot date, language, corpus license and source catalogue metadata. The feature is off by default. The Gateway does not install/start Kiwix, download/extract archives or accept arbitrary URLs/filesystem paths. Kiwix is a separate GPL-3.0 process.

Exact Gateway CI on `d95ba739b3ffff78794bab9f50f84b98ffcf947e` passed for Python 3.12/3.13/3.14, including repository regression tests, deployment preflight and six-layer offline evaluation. This uses MockTransport; it does not prove a real Kiwix server or downloaded archive works.

## Still not implemented

The current slice does not fetch article bodies, extract clean text, create SourceRecord/BlockRef records, enforce per-contribution attribution, add citations to chat, or prove network-denied RU/EN/TH retrieval. Kiwix's `kiwix-tools` is GPL-3.0 and must remain a separately reviewed optional component unless its copyleft obligations are deliberately accepted. P4.8/P5.11 remain open until RU/EN/TH golden retrieval tests, scope/attribution tests, offline E2E and owner-device resource benchmarks pass.
