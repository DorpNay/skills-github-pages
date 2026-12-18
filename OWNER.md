# aLandi — OWNER HANDOFF

This file contains owner-only actions. It is not evidence that a host is installed or that a live smoke has passed.

## Short path

1. Download the final alandi-server-release-<SHA> Actions artifact only after its Server Release Pack run is green and SOURCE.json matches the accepted SHA in ACCEPTANCE.md. Do not use an older pack just because it exists.
2. On the target Linux host, verify SHA256SUMS, unpack into a staging directory, run server_pack.py verify, then run install without --apply (dry-run). Confirm OS/architecture, Python 3.12+, free disk/RAM and the chosen model route.
3. Create Gateway and provider secrets locally on the host. Keep them in the local env file only; never put them in Git, Pages, tickets or this chat. Apply installation only after the dry-run and a backup are acceptable.
4. Install the Gateway dependencies and one selected model/runtime according to docs/OWNER_DEPLOYMENT_RUNBOOK_RU.md. Do not download every model or optional knowledge corpus.
5. Set ALANDI_BASE_URL, ALANDI_API_KEY and ALANDI_MODEL in the local shell, then run the included scripts/owner-smoke.sh as documented in the runbook. It checks authenticated completion, configured web search with HTTPS attribution, a private backup plus restore rehearsal and rollback dry-run. Search is reported BLOCKED when SearXNG is not enabled. Actual restore is not applied; actual rollback requires a separate explicit --apply-rollback flag.
6. On real devices, check iOS Safari ZIP download/Files file-picker import, browser dictation permissions, speech output and the practical half-duplex voice path. Record browser/device and observed result without sending secrets.
7. Confirm the exact SHA, authenticated completion, source-attributed search, backup/restore rehearsal, rollback readiness and device checks. Only then can E1.30 move to accepted.

## Owner-only acceptance evidence

Record in ACCEPTANCE.md:
- Target OS/architecture, Python version, available RAM/disk and selected model route.
- Exact release SHA and SHA256SUMS verification result.
- Dry-run and apply/install status (redact hostnames and all secrets).
- Completion result/model ID/HTTP status; never paste the API key or private prompt.
- Search status and returned public HTTPS source URLs.
- Backup archive location/checksum (do not upload the archive); restore rehearsal and rollback dry-run result.
- iOS Safari, microphone/dictation and TTS results, including browser/device versions.

Do not publish the private backup archive, env file, database, model weights or API keys. Host/DNS/TLS/Tunnel/firewall/paid-resource and production deployment remain separate owner decisions.
