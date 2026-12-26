# Stage 1 — evidence ledger

**Purpose:** observed evidence only. Requirements live exclusively in [the master plan](docs/ALANDI_MASTER_PLAN_RU.md); current work point lives in [NOW.md](NOW.md).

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

A documentation/workflow-only successor commit to the runtime checkpoint triggers:

- Independent Quality Sentinels and root app smoke;
- full Stage 1 Chromium via `[full-chromium]`;
- Ruff/Bandit/Semgrep via `[static-analysis]`;
- published Pages exact-revision smoke;
- SHA-bound Server Release Pack.

These results must be read from the Actions runs attached to that exact successor SHA. Do not transfer a PASS from an older SHA to a newer runtime.

## Not verified / owner gates

- Owner-host Gateway installation, actual owner credentials, live inference/search and worker round-trip.
- Clean-profile export/import/recovery and cross-project isolation on a fresh browser profile.
- Physical iOS/Safari Files round-trip, real microphone permissions, browser speech/TTS and real-device viewport/keyboard.
- No production host, secrets, DNS/Tunnel, paid resource or provider account was changed.

**E1.30 remains OPEN until the exact-SHA release gates and the owner/device gates are satisfied.** IMPLEMENTED is not VERIFIED; queued/running/skipped/stale-SHA is not PASS.

## 2026-12-26 Stage 1 implementation pass — evidence

**App/runtime source SHA:** `c4be4d640d6992b396e68ea5c059868371262273`
**Verification/test/CI SHA:** `609310fd6232ab751168b19118ec677493171bc0`

- IMPLEMENTED: Managed Provider Hub status scope fix; static HTML Direct Chat boot surface; lower-priority root module preload; one-screen mobile welcome with compact New Chat action; settings/function-panel hierarchy; generic hover glow and project Create/Save orbit removal.
- IMPLEMENTED: Quality workflow CSS path filter includes `assets/css/**`; Stage 1 browser regression checks mobile first-use at 320×740 and 390×844, New Chat visibility/position, composer viewport and no document overflow.
- PASS on verification SHA so far: Jekyll build, Integrity, Security, Context, Published Pages release contract and GitHub Pages deployment (run `51932619227`); Graphify advisory (run `51932620830`).
- PASS on runtime SHA: Server Release Pack (run `51932389612`, artifact `17906490308`, SHA-256 `47eb37dddc71d36bf7ec068c5001d74221e498690d9676eef5159f08bb26e4d7`); Gateway Lite (run `51932389630`).
- Full Chromium and required root app boot on run `51932620874` were still in progress when this record was prepared. Record only their terminal outcomes; queued/running/cancelled/skipped is not PASS.
- Owner-host Gateway installation and live authenticated model/search/worker smoke remain unverified because no Google Cloud/SSH host connection or owner credentials are exposed here. iOS/Safari/voice and clean-profile transfer remain owner/device gates.
- Offline Core remains separate Stage 2. **E1.30 remains OPEN** pending exact-SHA browser acceptance plus owner/device gates.
