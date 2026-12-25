# Stage 1 — evidence ledger

**Purpose:** observed evidence only. Requirements live exclusively in [the master plan](docs/ALANDI_MASTER_PLAN_RU.md); current work point lives in [NOW.md](NOW.md).

## Current candidate

**Candidate SHA:** `b7fc6d1291d033009176f1bf2b3b49dd66b1c649` on `stage1-final-first-paint`  
**Main base:** `d63a26dc87a8117fd4722933cf31b0d058d93df4`

- Predecessor `f23668d5`: root smoke FAILED because the three-mode choice popover extended beyond the right viewport edge at 320px; 26 other assertions passed.
- Follow-up `093473c` was cancelled after the next commit moved the branch. It is not PASS.
- Current candidate adds fixed, collision-aware viewport placement and a vertical clamp. This exact SHA has not yet completed acceptance.

## Runtime implementation checkpoint

**Runtime SHA:** `a743a80247fa8020d524ac3531438a6ec290728b`

- **Pages build/deploy:** PASS, run `51683664037`.
- **Gateway + repository regression on native ARM64:** PASS, run `51683666247`; 602 Gateway tests and 54 repository tests passed. The same run installed Ollama ARM64, pulled the pinned `huihui_ai/qwen3.5-abliterated:4B` model and completed real inference: “The local aLandi ARM64 model smoke is working.” This is CI-host evidence, not owner-host installation.
- **Search/source attribution Chromium regression:** PASS, run `51683666181`; 5 passed.
- **Lite Gateway Tests:** PASS, run `51683666105`; Python 3.12, 3.13 and 3.14 matrices passed.
- **Server Release Pack:** PASS, run `51683666167`; artifact `17807798837`, 2,542,519 bytes, SHA-256 `598b9e30dc2a53cc4b13ed5df8d8f25c9af377dabb07210c5a27910b74be9315`.
- **Graphify:** PASS (advisory only), run `51683666102`.
- **Internet Off regression:** missing/off request intent filters web tools before local and managed-provider inference; direct `/v1/search/web` denies before outbound I/O; explicit On is required; bounded local delegation and historical tool messages remain. Browser rejects model-generated search calls when Off. Deterministic tests are included in the Gateway and E2E suites above.
- **Cloudflare architecture:** no account resource, Worker, DNS, Tunnel, billing or deployment was created. Official docs were checked; Pages + self-hosted Python Gateway remains the Stage 1 runtime.

## Final exact-SHA release checkpoint

A single documentation checkpoint commit on this candidate triggers:

- Independent Quality Sentinels and root app smoke;
- full Stage 1 Chromium via `[full-chromium]`;
- Ruff/Bandit/Semgrep via `[static-analysis]`;
- published Pages exact-revision smoke;
- SHA-bound Server Release Pack.

Required terminal results: root smoke, full Chromium, Gateway, security/context/integrity sentinels, static analysis and SHA-bound Server Release Pack. Read them from Actions attached to the final SHA; do not transfer earlier PASS evidence.

## Not verified / owner gates

- Owner-host Gateway installation, actual owner credentials, live inference/search and worker round-trip.
- Clean-profile export/import/recovery and cross-project isolation on a fresh browser profile.
- Physical iOS/Safari Files round-trip, real microphone permissions, browser speech/TTS and real-device viewport/keyboard.
- No production host, secrets, DNS/Tunnel, paid resource or provider account was changed.

**E1.30 remains OPEN until the exact-SHA release gates and the owner/device gates are satisfied.** IMPLEMENTED is not VERIFIED; queued/running/skipped/stale-SHA is not PASS.
