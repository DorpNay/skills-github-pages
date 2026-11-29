# aLandi — NOW / checkpoint для немедленного продолжения

Срез: 2026-11-29 · repo `DorpNay/skills-github-pages` · branch `main`
Текущий HEAD: записать точный SHA после ближайшего коммита.
Canon: AGENTS.md v4.0 · P0–P8: `docs/ALANDI_MASTER_PLAN_RU.md` · источники/лицензии: `INTEL.md`.

## Owner gates и инварианты
- Main-first, exact parent + CAS fast-forward; никаких force-push/rebase/reset.
- Не merge/close PR, не делать destructive delete; не менять Pages workflows/settings/manual deploy, DNS/Tunnel/host/firewall/secrets/permissions, billing без отдельного узкого разрешения.
- Pages auto-publish protected; обычный main commit может вызвать штатный workflow.
- Direct chat — default; нет silent provider/model fallback. Private prompts/files/voice не отправлять внешним сервисам.
- Самую большую основную модель предоставляет владелец; не скачивать. Бинарные веса не хранить в Git/Pages.
- VERIFIED только по exact SHA и отдельной среде; CI pass не доказывает готовность target host/device.

## Срез реализации 2026-11-29
- `a1eefb51`: pinned Qwen3-TTS-12Hz-0.6B-Base revision `5d83992436eae1d760afd27aff78a71d676296fc` как evaluation candidate; 2.8 GB disk budget; downloader preflight учитывает estimated snapshot bytes.
- `38547dd`: Offline Core pack manifest, checksum-sealing/download scripts, owner runbook and 3-artifact builder.
- `7b59030` / `f16e3be`: manifest push trigger и исправление условия запуска discover job.
- `ec94523`: local LibreOffice Office-to-PDF adapter + Project Sources staged action; default-off; operator must place it in rootless network-disabled sandbox before enabling. Not a full Office editor and not a sandbox installer.
- `78edd83`: capability expectation aligned to `disabled`; Gateway tests passed on Python 3.12/3.13/3.14.
- Latest known main before this checkpoint: `9c1d9b1`; refresh SHA before writes.
- Pack run `#46239022113` on `f16e3be`: resolver/bootstrap/runtime-and-speech succeeded. Bootstrap artifact #15300947439 (84 KB; expires 2027-02-27; digest in Actions); runtime/speech artifact #15300379869 (8.57 GB; same expiry; digest in Actions). Helpers/server-runtime was still running at last poll. A newer run `#46239515766` is queued after manifest update and will create refreshed bootstrap for the Office instructions.
- Primary model `qwen35_uncensored_main` and 4B comparator intentionally excluded. OpenShell/Bonsai are candidates, not installed sandboxes; Python caches target Ubuntu 24.04 x86_64.
- Qwen3-TTS is an acquisition/evaluation candidate only: no chat adapter, persistent personal voice profile, target hardware performance, or RU/TH parity verified. Voice samples stay local and require explicit owner consent.
- INTEL verdicts: LifeOS/herdr/Zoetrope INSPIRE; Freebuff INSPIRE only (privacy); Maxun AGPL, no core embed; LibreOffice conversion ADAPT/full Collabora/WOPI DEFER; Coolify INSPIRE ops; WanGP REJECT paid/hosted embedding; LFM3-Omni DEFER (speech locale gap); Chatterbox retired; Qwen3-TTS ADAPT evaluation.
- Agent Relay had no live shared agents; no parallel work claimed.

## Product state
- P0: broad Chromium release gate remains open; Pages, Gateway and browser suites are separate evidence.
- P1: aCodingi partial; browser editor exists, general shell/sandbox unavailable. aNoteBooki stable useful base; expansion frozen.
- P2: direct chat default; provider consent/retry constraints exist.
- P3: AgentRun event/task strip exists. This slice adds RU/EN accessible progress meter from actual Gateway task states; exact-head browser E2E pending.
- P4: extraction registry, staged import queue, per-file SHA-256/project scope, explicit local Office-to-PDF action exist. Durable Artifact IDs/lineage, persistent conversion queue and unified Library remain open.
- P5: offline shell/storage diagnostics and acquisition caches exist; pack builder exists. Target install, server parity and network-denied dependency closure open.
- P6: Whisper/Piper prototypes; voice-cloning candidate acquired; adapter/profile/quality unverified.
- P7: per-request alternate route consent; narrow 429 retry only.
- P8: owner-only host/DNS/Tunnel/billing/release operations remain gated.

## Next
Continue P4 stable Artifact IDs and provenance across conversion/import; then extend AgentRun replay/timeline over its existing event journal. Keep one event store and legacy event_id cursor compatibility.
