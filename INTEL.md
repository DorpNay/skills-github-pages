# Connected assistant-side tools and external-source register

**Catalogue index refreshed:** 2026-12-21 (individual source reviews retain their own dates). This file is the single aLandi catalogue of upstream research, components, plugins and tools. The Stage 1 fast map above is the current route into the catalogue; repository integration status is determined by live GitHub, not by this document.

## Stage 1 fast source map — reviewed 2026-12-21

This is the current implementation index, not a replacement for the curated source catalogue below. Only the sources explicitly listed here were refreshed for this instruction update; older entries retain their own review dates and must be rechecked when selected for a consequential integration.

| Stage 1 direction | Inspect in aLandi first | Upstream starting points and reuse guidance |
|---|---|---|
| Root UI, accessibility, responsive behavior and performance | `index.md`, `assets/css/`, shared UI tokens, `playwright.config.mjs`, relevant `tests/e2e/` | W3C/WAI and browser-platform guidance; use existing visual tokens and components before adding a UI framework. |
| Locale and copy | `index.md`, `assets/js/offline-core-ui.js`, `workspace/workspace.js`, localization tests | [i18next introduction](https://www.i18next.com/introduction) is a framework-independent candidate for resource/key/fallback design; do not add React or a new i18n dependency merely to translate three locales. Extend the current native path if faster. For Stage 1, cover Russian thoroughly and English in key/common surfaces with explicit fallback behavior. Keep locale/resource architecture extensible for future Thai text/voice capability; do not turn this into a full three-language Stage 1 localization task. |
| Direct Chat, streaming, models and provider routing | `gateway/contracts/direct_chat_v1.py`, `gateway/contracts/direct_chat_events_v1.py`, `gateway/routing.py`, provider and chat E2E/contracts | Prefer existing event/request contracts and provider adapters. Use browser Streams/fetch primary documentation for transport work; do not replace working contracts without a measured gain. |
| Online search and tools | `gateway/tests/test_searxng_search.py`, Gateway search implementation, tool allowlists and source-rendering tests | Prefer current SearXNG/Tavily integration and official API documentation; verify URL policy, attribution, timeout/cancel, Internet Off and private-context egress. |
| Context, memory and projects | `gateway/agent_runtime/context.py`, `gateway/memory/`, project-state contracts and tests | Reuse scoped manifests and existing storage contracts; no global memory rewrite or second database without migration evidence. |
| Attachments, File Library and portable directory | `assets/js/browser-local-provider.js`, `assets/js/local-directory.js`, portable archive tests and import/export contracts | [MDN IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB), [MDN storage quotas](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria), [Dexie docs](https://dexie.org/docs/Dexie.js) are references/candidates, not an instruction to migrate the current data model. Preserve stable IDs, backups and ZIP/file-picker fallback. |
| Dictation, read-aloud and voice chat | `gateway/voice/`, `gateway/tests/test_audio_*`, `evals/voice/language_matrix_v2.yaml`, dated voice research | [MDN SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) is marked Limited availability; [MDN SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis) is widely available. Verify each browser/device and language separately; disclose remote ASR/data egress and never infer Thai ASR/TTS from Thai UI localization. |
| Pages, CI and release | `.github/workflows/`, `scripts/`, server-pack tests and owner quickstart | [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages); use exact-SHA evidence and preserve owner-gated deployment boundaries. |
| Regression, debugging and delivery speed | `playwright.config.mjs`, `tests/e2e/`, Gateway tests, workflow definitions | [Playwright parallelism](https://playwright.dev/docs/test-parallel), [sharding](https://playwright.dev/docs/test-sharding), [retries](https://playwright.dev/docs/test-retries). Parallelize independent tests/jobs, isolate shared state and classify flaky results honestly; retry is not root-cause debugging. |

### 2026-12-22 — Landing bootstrap performance decision

**Observed:** the primary Landing bootstrap was a 942,578-character inline classic script in `index.md`. It already uses dynamic imports for secondary features, but the root script itself was parser-blocking.

**Upstream evidence (official):**
- MDN, [`<script type="module">`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type): module script contents are deferred; `defer` is implicit and has no additional effect.
- web.dev, [Optimize LCP](https://web.dev/articles/optimize-lcp): synchronous scripts and large main-thread JavaScript can delay rendering; inline scripts should be small when they must execute early.
- web.dev, [Reduce JavaScript payloads with code splitting](https://web.dev/articles/reduce-javascript-payloads-with-code-splitting): load only startup-critical code and defer feature code until needed.
- Cloudflare, [Static asset headers](https://developers.cloudflare.com/workers/static-assets/headers/): fingerprinted assets can use long-lived immutable cache headers. This is a future hosting option, not applied to GitHub Pages.

**Decision — INSPIRE / native platform:** change only the main inline bootstrap to `type="module"`. This gives it deferred execution without a new framework, bundler, package or extra network request; the existing inline IIFE, DOM access and dynamic imports remain intact. Add a focused browser contract to prevent regression. Keep deeper code splitting as a later measured optimization because this repository is a Jekyll static app without a current JS bundling pipeline.

**Implementation:** `index.md` commit `ab01ddd5b501351b5c49d951281873c5b15a5882`. Focused browser assertion is added in the following test commit. **Status: IMPLEMENTED; performance impact and full app behavior remain UNVERIFIED until the consolidated exact-SHA acceptance.** No Cloudflare, Hostinger, DNS, hosting, secrets or production settings were changed.

### Mandatory source-first decision per workstream

For every Stage 1 direction, check relevant existing code and entries in this catalogue, then identify the best current upstream candidate(s). Reuse is allowed at line/function, component, package, directory or whole-public-repository level when it materially shortens reliable delivery. Before copying/adapting, verify upstream owner/lineage, immutable release or commit, full relevant tree, license and NOTICE including transitive dependencies/assets, API/runtime/platform compatibility, maintenance, security advisories, network/privacy behavior, resource/bundle impact, tests and rollback.

Record consequential decisions as `COPY`, `ADAPT`, `INSPIRE`, `DEFER` or `REJECT`. A source decision may be “reuse the existing aLandi implementation; no new external dependency needed”. Do not treat search snippets as verification or create dependencies to satisfy a quota. A whole repository may be adapted only after its relevant tree and license/dependency chain are reviewed.

### Repository assets to prefer before replacement

- Main app and locale entry: `index.md`, `assets/js/offline-core-ui.js`, `workspace/`.
- Chat contracts and orchestration: `gateway/contracts/`, `gateway/agent_runtime/`, `gateway/routing.py`.
- Search: existing Gateway SearXNG/Tavily integration and tests.
- Local storage and portability: `assets/js/browser-local-provider.js`, `assets/js/local-directory.js`, portable archive/import/export tests.
- Voice: `gateway/voice/`, `gateway/tests/test_audio_*`, voice language matrix and dated voice research.
- Release: `.github/workflows/`, server-pack scripts/tests, `docs/OWNER_QUICKSTART_RU.md`.

## Curated upstream catalogue: target ~500 quality sources

The catalogue remains a curated library of approximately 500 high-quality sources for the two-stage aLandi programme; it is not an active P0–P8 backlog or a per-task reading quota. Это не означает 500 ссылок без оценки и не требует повторно читать весь каталог в каждом чате. Сохраняй текущие записи и добавляй источники пакетами по реальным acceptance.

**Historical P0–P8 cross-reference only (not an active task order):** P0 UI/accessibility/security; P1 shell/productivity; P2 chat/context/memory/streaming; P3 agents/orchestration/sandbox; P4 files/knowledge/provenance; P5 offline/portability/install; P6 voice/audio; P7 models/providers/routing/privacy; P8 release/hosting/supply-chain/governance. Active priorities and acceptance are defined only by the two-stage master plan.

**Приоритет источников:** официальные спецификации и документация; первичные repositories/releases; security advisories/CVEs; лицензии/NOTICE; воспроизводимые benchmarks; научные публикации; модели/datasets с отдельными terms; сервисы/API; инженерные техники и готовые схемы. Предпочитай первоисточник и immutable version/hash.

**Минимальная карточка источника:** тема/P-ID; название и canonical URL; издатель; тип (spec/docs/repo/release/advisory/paper/model/dataset/service); reviewed date; immutable version/commit; license/NOTICE (включая транзитивные материалы); security/privacy/egress; runtime/resources/offline fit; статус (candidate/reviewed/adopted/deferred/rejected); verdict COPY/ADAPT/INSPIRE/DEFER/REJECT; конкретный acceptance и интеграционный/rollback план.

**Reuse pipeline:** shortlist → source verification → secure download to temporary workspace → archive/hash/license/security review → minimal isolated trial → compare with current implementation → native aLandi integration → regression/quality evidence → provenance + verdict. Не запускать непроверенный код и не загружать крупнейшую основную модель. Полные репозитории разрешены к адаптации/интеграции, но исключай чужие secrets, deployment, analytics/telemetry, billing и ненужный control plane. Не импортируй private data и не публикуй heavyweight/unlicensed assets.

**Текущая оценка каталога:** 1197 URL-упоминаний в файле на момент расширения; это не число уникальных проверенных источников. Для прогресса считай только дедуплицированные записи с provenance и verdict, а не все URL в тексте.

### Стандарт качества и учёта каталога

**Уровни evidence:**
- DISCOVERED — найдено по поиску; допустимо только как lead, не основание для интеграции.
- PRIMARY-VERIFIED — проверен первичный источник, точная версия, дата и применимые условия.
- TECHNICALLY-REVIEWED — просмотрены полный релевантный tree, API/runtime, зависимости, лицензии, security и privacy.
- TRIALED — выполнен изолированный прототип или воспроизводимый benchmark; зафиксированы среда и ограничения.
- INTEGRATED — адаптация вошла в main; указаны commit, tests и rollback.
- VERIFIED — интегрированный сценарий прошёл acceptance на точном SHA и в соответствующей среде.
- STALE — upstream/версия/документ изменились или evidence больше нельзя считать актуальным.

Эти уровни не взаимозаменяемы. Наличие ссылки или README не означает PRIMARY-VERIFIED. Успешная upstream сборка не означает TRIALED в целевой среде aLandi. INTEGRATED не означает VERIFIED.

**Шаблон записи (заполнять только подтверждённые поля):**
- ID / P-ID / acceptance:
- Название / canonical URL / publisher / source type:
- Upstream owner / repository lineage / fork relationship:
- Reviewed at / release date / immutable tag+commit / artifact SHA-256:
- License code / transitive dependencies / NOTICE / model-weight-dataset-asset terms:
- Security advisories / CVE / install scripts / binary and archive risks:
- Runtime / API version / supported platforms / maintenance status:
- Network / telemetry / analytics / external services / data retention:
- CPU / RAM / VRAM / disk / startup / latency / concurrency:
- Offline fit / dependency closure / local operation:
- aLandi fit / authoritative component / data and event contract:
- Findings / known limitations / unresolved gates:
- Verdict COPY / ADAPT / INSPIRE / DEFER / REJECT + rationale:
- Evidence level / status / reviewed by process:
- Related acceptance / implementation commit / tests / environment:
- Upgrade strategy / pin policy / rollback / kill criteria:

**Правило учёта:** один upstream продукт или независимый стандарт — одна основная карточка; дополнительные docs, releases, advisories и benchmark reports добавляются как evidence внутри неё. Fork учитывается отдельно только при самостоятельной поддержке, существенном diff или независимой лицензии/lineage. Не считать поисковый сниппет, повторный URL, mirror, release page и README разными источниками.

**Правило актуальности:** версии, security advisories, цены, API и поддержка меняются — проверяй непосредственно перед интеграцией. Для стабильных стандартов и исторических источников сохраняй reviewed date и не перепроверяй без причины. При новом major release или security incident ставь старую запись STALE до повторной оценки.

**Приоритет пополнения:** сначала источники, непосредственно закрывающие открытые P0–P8 acceptance; затем проверенные альтернативы для high-risk/expensive components; затем общие standards и reference implementations. Каталог не должен превращаться в рейтинг популярности или коллекцию несвязанных закладок.

## Owner-supplied repository audits — 2026-11-30

Inputs: aLandi_stack_audit_RU.md (30 findings) and aLandi_models_agents_audit_RU.md (16 findings), supplied by the owner. Both describe a read-only inspection of a clone of main dated 2026-11-30; the reports explicitly say they did not run CI/tests, refresh upstream versions/model cards or inspect the live owner VPS. The models/agents audit explicitly excludes a security review. Treat code examples as proposals, not tested patches.

**Disposition: ADAPT** confirmed, low-risk repository/runtime corrections; **DEFER** changes needing version/licence confirmation, model-quality evaluation, hardware measurements, owner decisions or wider migrations. Applied as an aLandi-native patch on main:
- Stack audit: findings 1–4 — stop regenerating the committed lock before uv lock --check; include root tests/ in pytest/CI; align two Python gates to 3.13 for the declared Python 3.12+ project; deduplicate Quality Sentinels paths and add missing JS/SW/Notebook/Workspace PR triggers.
- Stack audit: finding 11 — explicitly exclude private/backend/model/research/documentation roots from public Jekyll output; keep only the root app and frontend routes in the public surface. Finding 13 — ignore .sqlite3, WAL/SHM sidecars and .db; the tracked Vosk archive was not removed and Git history was not rewritten.
- Stack audit: findings 20–21 — bypass Service Worker caching for every request with Authorization; reject placeholder build revisions; remove unconditional skipWaiting so an update waits for clients of the current worker to release it. clients.claim remains for normal activation/first-install control; an explicit owner-facing “Apply update” prompt remains open.
- Stack audit: findings 23–24 — rate-limit the unauthenticated readiness probe with a 5-second cache, remove auth_configured from public health output, and reject known public example-key prefixes in the runtime authorization predicate.
- Models/agents audit: M2, M3, M13, M15 — add a conservative heuristic prompt budget that never truncates trusted system instructions, a task-keyword subset of fixed allowlisted coder Skills, capture provider-reported finish/token/timing metrics (including explicit truncation), and water-fill/head-tail clipping for specialist synthesis.
- No third-party framework, dependency, model, voice, dataset or binary was copied from either audit; no owner host/service/secrets were changed.

**DEFERRED / not applied:** stale exclude-newer-package overrides and duplicate requirements source migration pending a full lock/export review; npm lock and always-on Ruff/Bandit/Semgrep pending a coherent pinned Node/static-analysis lane; GitHub Skills template removal, temp/archive deletion, licence attribution changes and history cleanup pending explicit content/legal review; index.md to index.html, CSP/inline-JS extraction, SRI and Pyodide offline packaging pending a separate root-app security/build slice; model-native context autosizing, think/sampling changes, timeout/residency/keep_alive, CPU affinity, KV/PSI monitoring and ASR resource reservations pending exact model/runtime documentation and measured target hardware; RAG morphology/FTS ranking pending RU/EN evaluation; ToolDAG execution remains fail-closed. These are not silently considered completed.

**Evidence boundary:** commits 22ecfc3 and 0e14e61 contain the implementation; follow-up test assertion commit a87798e aligns old health expectations with the new public contract. The exact-HEAD Gateway/Pages/Graphify/Chromium results are tracked in NOW.md; no live owner Gateway/Ollama or native device acceptance is claimed.


## CI-only CSS parser dependency — 2026-11-30

**Verdict: ADAPT.** Add only pinned development/test dependencies to restore the existing root-level Graphify UI Surface regression suite; this is not a product-runtime capability and does not enter the Pages bundle.

- **tinycss2 1.5.1** — upstream: https://github.com/Kozea/tinycss2/tree/f295a49711a4d348664bba7fb34113b3b4b78cb2 ; release metadata: https://pypi.org/project/tinycss2/1.5.1/ . Official PyPI metadata declares Python `>=3.10`, the BSD 3-Clause license, and the sole base dependency `webencodings>=0.4`. The pinned PyPI wheel is 28,404 bytes, SHA-256 `3415ba0f5839c062696996998176c4a3751d18b7edaaeeb658c9ce21ec150661`; sdist is 88,195 bytes, SHA-256 `d339d2b616ba90ccce58da8495a78f46e55d4d25f9fd71dfd526f07e7d53f957`. Both artifact records expose PyPI provenance attestations; exact upstream LICENSE at the pinned source commit is BSD 3-Clause.
- **webencodings 0.6.1** — upstream: https://github.com/CourtBouillon/webencodings/tree/601652c316f99e19d81ea7a35a7b1018f3137ea5 ; release metadata: https://pypi.org/project/webencodings/0.6.1/ . Official PyPI metadata declares Python `>=3.10`, BSD 3-Clause, and no base dependencies. The pinned wheel is 8,745 bytes, SHA-256 `7fab6269c8bf237c657876b52058ccb182e861518d1c695c1a9aaa8c1c105d5b`; sdist is 15,001 bytes, SHA-256 `565f9ad031c702dae404e27a099e3e09186a3ab1b9520f06d215502b651fd910`. Both artifact records expose PyPI provenance attestations; exact upstream LICENSE at the pinned source commit is BSD 3-Clause.
- Scope: `tinycss2==1.5.1` is in the `dev` dependency group and the Graphify CI workflow uses the same version. It satisfies the existing import in `scripts/graphify_ui_surface.py`; the existing `tests/test_graphify_ui_surface.py` fixtures remain the regression gate. No upstream application code, assets, models or datasets are copied.
- Evidence boundary: upstream package metadata, artifact hashes, Python floor and LICENSE texts were reviewed; the repo's `uv.lock` entries are recorded from those official artifact records. The exact lockfile compatibility and Python 3.12/3.13/3.14 execution remain subject to the repository Gateway/Graphify CI on the resulting commit.



## Connected assistant-side tools and plugins

### GitHub and engineering workflow

- **GitHub MCP (89 tools in the inspected session):** canonical repository read/write; inspect branches, commits, trees, files, diffs, PRs, issues and Actions; create blobs/trees/commits and guarded non-force ref updates. Use first for project truth. All edits must use current parent SHA and expected SHA. Do not merge/deploy/force-push/rebase/reset.
- **aLandi dev-support Skill:** repository-local Agent Skill at `.github/skills/alandi-dev-support/SKILL.md` for compatible coding-agent clients. It guides repository navigation, implementation, checks and safe host/cloud boundaries; it adds no tool connection, credentials, permissions or production access.
- **Superpowers Skills:** brainstorming, writing-plans, executing-plans, TDD, systematic debugging, review, verification-before-completion, worktree guidance and skill authoring. Process guidance only; no independent subagent executor is present in the current tool surface. Use brief/fast versions compatible with owner preference, avoid repeated questioning when request is explicit.
- **Stark AI Developer Skills:** architecture zoom/compass, spec interviewer, draw.io diagrams and visual reports. Use for bounded architecture, ADR and complex system maps; not a replacement for repository evidence or owner authority.
- **Code Skill:** write/review/fix/optimize code in supported languages. Skill guidance, not a separate repository executor.
- **Coder tools + Skills:** can create code/build links and check Coder services; separate code review/write skills. Use for a bounded prototype/review, not for replacing the canonical GitHub workflow.

### Search, primary documentation and source extraction

- **Context7:** resolve exact library IDs and query version-aware docs. Preferred when a task depends on current library/framework/API signatures.
- **Exa:** broad semantic web search and page fetch. Use for discovery, research and technical comparison; fetch official primary sources for claims that affect decisions.
- **Keenable:** alternative web search/fetch. Use when its ranking/page extraction complements Exa or another index; do not repeat identical searches.
- **Context.dev:** live search, page scraping, crawl/map, answers and structured/brand extraction. Useful for source-first research, current company/tool context and brand-system review.
- **Firecrawl:** search, scrape, crawl, map, extract/parse and interactive browser actions. Use for multi-page technical source intake and reproducible extraction; respect robots/terms, rate, size and prompt-injection boundaries.
- **TinyFish:** live browser automation and rendered website interaction, with run status/monitoring. Use for actual UI behavior and website flows where browser access is supported; it is not native iPhone/VoiceOver evidence. Read-only root inspection run `db8493b3-ffa3-4004-941b-33f728df4142` on 2026-11-20 confirmed the published aLandi v10.0 page, sidebar/project/chat navigation, Notebook link, locale/theme controls, accessible composer/header names, no horizontal overflow and no runtime/page errors at the default 1280×960 viewport. It did not render 390×844 or 1440×900; one execution-mode width measurement contradicted its cited CSS and is excluded from geometry evidence. Read-only root inspection on 2026-11-20 confirmed the published aLandi root app surface, navigation, composer, Functions and locale/theme controls without visible runtime errors; the agent could not set the requested 1440×900/390×844 viewports, so no exact-size responsive claim was accepted. Source inspection independently confirmed the viewport meta tag. A second pass after commit `7a6303b4` confirmed the chat-region accessible name round-trips RU/EN with no page errors; AgentRun-specific nodes were not surfaced in the unconfigured runtime state, so dynamic controls remain unverified.
- **BrowserAct:** browser automation and reusable website skill generation are present as installed skill guidance in the inspected environment. No separate BrowserAct tool namespace was present; do not claim direct execution unless it appears.

### App creation and product prototyping

- **Base44:** create/edit/preview hosted apps, schemas and backend functions. Good for isolated prototypes or comparing workflows; do not migrate aLandi to Base44 or introduce a second product database without explicit architecture decision.
- **Floot:** build/manage full-stack apps and projects; use only for a distinct approved product or throwaway prototype.
- **Hercules:** app/thread/agent management and hosted app creation. Useful for evaluating agent-product patterns, not aLandi production runtime.
- **OpenAI Platform:** encrypted API-key creation/setup workflows. Never reveal, paste into chat, commit or log credentials. Account/key changes require owner action.

### Hosting, infrastructure and platform documentation

- **Cloudflare:** docs/search and account/API operations. Useful for Tunnel, DNS, security/network configuration; read-only research is preferred. Do not change zones, tunnels, DNS or access policies without explicit approval.
- **Hostinger Connector:** search/execute Hostinger account operations, hosting/domain/DNS/VPS support. No account/server changes without owner approval and runbook/rollback.
- **Railway:** project, services, deployment, database, volumes, domains, variables and operations. Research the current setup only; no provision/deploy/config change without explicit approval.
- **Render:** services, workers, workflows, databases, deployments and metrics. Do not create or change infrastructure for aLandi without owner direction.
- **Vercel:** extensive deployment, function, storage, AI SDK/gateway, agent and workflow docs/tools. Relevant as reference or separately approved environment; current aLandi canonical host remains GitHub Pages + existing gateway.

### Specialized developer and communication skills

- **Twilio Developer Kit:** many skills for voice, messaging, ConversationRelay, Conversation Intelligence, memory and compliance. In the inspected tool inventory there was no Twilio execution namespace; skills are guidance only. Consider only if the owner chooses Twilio as a voice/messaging provider after Landing; never assume it is the chosen speech stack.
- **Plugin Management:** search plugin catalogue, inspect dependencies/permissions and propose installs. Connection/installation requires explicit owner action.
- **Automations:** create reminders, monitoring and recurring tasks when explicitly requested/accepted. Not a background coding agent and cannot promise later delivery of code.
- **Files / Skills / user settings:** ChatGPT-side context/file and skill utilities, not aLandi product connectors or runtime permissions.

## aLandi capability map — workstreams P0–P8

This is the product-level decomposition. The active delivery order remains the master plan's order; a source group does not override a release gate.

| Direction | aLandi scope / outcome | Canonical project references | External source groups to review |
|---|---|---|---|
| **P0 — Root app / landing completion** | Public browser shell, navigation, visual hierarchy, responsive behavior, RU/EN, accessible interactions and release-ready landing | `docs/ALANDI_MASTER_PLAN_RU.md` P0; `index.md`; `assets/css/**`; `assets/js/**`; `tests/e2e/**` | Astryx; T3 Code; Voyager; Modern Web Guidance; Chrome DevTools MCP |
| **P1 — Unified shell and modes** | One shell for aLandi, aNoteBooki and aCodingi; shared navigation, composer and mode contracts | Master plan P1; root app UI/runtime and shared-mode tests | T3 Code; Astryx; Voyager; Modern Web Guidance |
| **P2 — Chat, context, routing and memory** | Chat/history continuity, model/provider routing, context assembly, memory scope, local inference adapters and model capability contracts | Master plan P2; `docs/ALANDI_MASTER_CONTEXT_RU.md`; `docs/archive/reference/PROJECT_STATE.yaml`; `DECISIONS.md`; relevant model/gateway code | EGM; Oh My OpenAgent (license-rejected for direct reuse); DSH provider patterns; Needle 2/3; Ghost Infer |
| **P3 — Research, agents, skills, connectors and coding execution** | Deep Research, agent profiles and handoffs, Skill Factory, permissioned connectors, isolated aCodingi workspace/run/review | Master plan P3; `docs/archive/reference/DEEP_RESEARCH_2_RESEARCH_PLAN_RU.md`; `docs/archive/reference/AGENT_PLATFORM_BLUEPRINT_RU.md`; `docs/archive/reference/AGENT_SKILL_FACTORY_AND_AGENT_BUILDER_RU.md`; `AGENTS.md` | EGM; T3 Code; Voyager; Craft Anything (dev-only/security-deferred); Oh My OpenAgent (no code reuse); Chrome DevTools MCP |
| **P4 — Notebook, Source Vault, ingestion and Studio artifacts** | File upload/import/export, text extraction, conversion, indexing, evidence lineage, notebook Q&A, artifact jobs and export | Master plan P4; `docs/archive/reference/LOCAL_SOURCE_VAULT_AND_MULTIMODAL_CONVERSION_RU.md`; `docs/VOICE_DOCUMENT_READINESS_AUDIT_RU.md`; relevant storage/parser code and tests | Filee; Altered Audio Editor; Meetily; MediaWiki/Wikipedia; Craft Anything only for isolated dev inspection |
| **P5 — Offline Core, local/server operation and portable models** | Private aServi/Ollama contour, offline task behavior, portable model/runtime packages, local/server parity, backup/restore and VPS readiness | Master plan P5; `docs/archive/reference/ALANDI_IMPLEMENTATION_GUIDE_RU.md`; `docs/archive/reference/PRE_LAUNCH_STACK_RU.md`; `models/runtime-install.md`; `AGENTS.md` | Cactus/Needle; Ghost Infer; Koara; DSH only as an isolated third-party lane; provider/hosting comparisons |
| **P6 — Voice and audio** | ASR, VAD, TTS, streaming/half-duplex, speaker controls, audio files and voice studio | Master plan P6; `docs/archive/reference/VOICE_2_RESEARCH_RU.md`; `docs/VOICE_DOCUMENT_READINESS_AUDIT_RU.md` | Voicebox; Meetily; Altered Audio Editor; Altered.ai; Tiny-voca; Cactus Whistle |
| **P7 — External provider owner session** | Owner-controlled selection of third-party providers, terms, keys, data routes, quotas and fallbacks | Master plan P7; provider decisions and `INTEL.md` | DSH; individual upstream provider docs; Koara is hosting, not an inference provider |
| **P8 — Release and owner-only gates** | Exact-head checks, release evidence, deployment, domain/Tunnel/credentials, billing, live VPS and native-device acceptance | Master plan P8 and owner runbook; `LOOP.md`; `AGENTS.md`; `EVALS.md` | GitHub Actions; Chrome DevTools MCP; official host/provider documentation |

**Cross-cutting engineering disciplines:** file/media safety, least privilege, provenance, licensing, supply chain, test/eval, accessibility, localization, cost/latency and rollback apply to every workstream. Canonical rules live in `AGENTS.md`, `LOOP.md`, `DECISIONS.md`, `EVALS.md` and the relevant implementation guide; do not duplicate them in each feature.

**Execution rule:** P0 remains the current release blocker. Complete the P0 acceptance gates before starting new P1–P5 feature integrations; research may run in parallel, but accepted upstream methods must be translated into a bounded project-specific change and eval before code adoption. P6/P7 remain after landing unless the owner explicitly reprioritizes them.

## Owner-directed P0–P8 research refresh and adoption protocol — 2026-11-25

The owner explicitly authorizes whole-system reuse where it is demonstrably faster, safely integrable and better maintainable than a fresh implementation. This does **not** waive upstream licensing, transitive dependency, security, maintenance, privacy, or compatibility review. Always distinguish actual code transfer from an adapted contract or an inspired UX pattern.

### Required primary-source pack for every active P0–P8 slice

Before implementing a section, refresh the relevant sources: (1) official specification/API documentation; (2) exact upstream repository and immutable release/commit; (3) full LICENSE/NOTICE and third-party, model-weight, voice and dataset terms; (4) current advisories/CVEs; (5) runtime, OS/hardware and network constraints; (6) privacy/data retention and rate/resource limits; (7) timeout, cancellation, retries, idempotency and recovery semantics; (8) upgrade/migration/rollback; (9) reproducible examples, tests and quality/security evaluations. Prefer official primary sources and maintainer repositories. Secondary sources are discovery aids, not sole evidence. Record URL, source date, version/commit, relevant claim, scope/limits, source quality and disposition here; recheck freshness when implementation begins.

### First primary-source refresh by project section

The following official source pages were fetched on 2026-11-25. This is a first evidence-backed map and not a completed compatibility audit or approval to import any runtime.

| Section | Official primary sources checked | Evidence relevant to aLandi | Initial disposition |
|---|---|---|---|
| **P0 — landing / interaction / accessibility** | [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/); [WAI-ARIA APG modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/); [Playwright accessibility testing](https://playwright.dev/docs/accessibility-testing) | WCAG 2.2 AA Reflow requires no loss of information/functionality or two-dimensional scrolling at 320 CSS px, except inherently two-dimensional content. Target Size Minimum is AA 24×24 CSS px with exceptions; 44×44 is the enhanced AAA criterion. APG defines modal keyboard/focus behavior. Playwright/axe detects only some machine-identifiable problems; manual and assistive-technology checks remain necessary. | **ADAPT:** use these as test contracts; retain the owner's stronger 44px touch-target baseline. Automated pass ≠ WCAG certification or VoiceOver acceptance. |
| **P1 — shared frame / Notebook persistence** | [web.dev IndexedDB state persistence practices](https://web.dev/articles/indexeddb-best-practices-app-state); [MDN IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) | Browser writes may fail due to private browsing or storage pressure; users/extensions can clear or alter client state; old schema data must be upgraded safely. Keep state usable in memory when persistence fails, but show that durable save did not complete. | **ADAPT:** transactional navigation and notebook state, quota/write-failure feedback, migration and reload tests; no DB replacement without benchmark/evidence. |
| **P2 — context / model routing / continuity** | [Temporal Durable Execution](https://docs.temporal.io/durable-execution); [Temporal Workflows](https://docs.temporal.io/workflows) | Temporal persists Workflow Execution progress across failures and distinguishes workflows from activities, timers and messages. It is a durable-orchestration platform, not proof that a second orchestration service fits aLandi's single-host FastAPI/SQLite baseline. | **INSPIRE / EVALUATE:** durable command receipts, idempotency, resumable state and bounded retry contracts. Compare aLandi-native SQLite implementation with whole Temporal adoption only when the measured workload justifies another runtime. |
| **P3 — Agents / Coding sandbox** | [OpenHands Docker sandbox](https://docs.openhands.dev/openhands/usage/sandboxes/docker); [Docker rootless mode](https://docs.docker.com/engine/security/rootless/) | OpenHands documents container isolation but a read-write mounted workspace is mutable by the agent. Docker rootless runs daemon and containers inside an unprivileged user namespace, with host prerequisites and UID/GID mapping requirements. A container alone does not define grants, network policy or data scope. | **ADAPT / BAKE-OFF:** server-owned project roots, explicit RO/RW mounts, non-root execution, no implicit host mounts, network/tool allowlists, CPU/RAM/timeouts, diff/approval, audit and job-owned cleanup. Full OpenHands runtime remains a candidate pending host, license, resource and isolation verification. |
| **P4 — file intake / conversion / artifacts** | [Filee v2.5.0 release](https://github.com/KnifeLemon/Filee/releases/tag/v2.5.0); [Filee upstream repository](https://github.com/KnifeLemon/Filee) | v2.5.0 (2026-11-16) documents fixes for three security advisories. At fetch time upstream main had 209 commits after that tag: v2.5.0 is a reproducible snapshot, not an assumption about latest code. Bundled converter binaries/engines and their dependencies have their own licences. | **ADAPT / RECHECK:** use converter graph, engine queues, isolated staging, immutable source, bounded subprocess args, safe cancellation and output read-back as candidates. Do not embed desktop app wholesale without current main/dependency/licence review. |
| **P5 — Offline Core / model runtime** | [Ollama FAQ](https://docs.ollama.com/faq); [Ollama generate API](https://docs.ollama.com/api/generate); [Ollama running-model API](https://docs.ollama.com/api/ps) | Ollama documents model residency/eviction and `keep_alive`; default context and memory behavior must be sized for the actual host. Local REST API and model-loading state are separate capabilities. | **ADAPT:** pinned runtime, model manifest/checksum, deterministic load/unload, resource budgets and network-denied tests. Never expose port 11434 publicly. Main largest model is owner-supplied and is not downloaded by this work. |
- **Ollama model integrity vs publisher authenticity — rechecked 2026-12-09 against immutable upstream main `71716689cea7a39ea61fd0a27d4bb056c65ad001` (MIT; LICENSE blob `8e3dc978a7ca8c53f56bbedc5b558116140fc02e`).** Official `manifest/paths.go` blob `cf3bfa2569bf1a3fbc69ef12455566e259515a2d` validates SHA-256 digest syntax; `manifest/layer.go` blob `e1125166eac64d4f77cd54cbd942355985798d98` hashes blob bytes as they are stored; [Ollama API docs](https://github.com/ollama/ollama/blob/71716689cea7a39ea61fd0a27d4bb056c65ad001/docs/api.md) blob `eaceb57141a13d13b89ce35f7fddba05325304ba` documents digest-addressed blob upload/check and pull-time SHA-256 verification. This establishes content integrity against a supplied digest, **not who published or signed a model**. Native signature support is not on this inspected main: [PR #11526](https://github.com/ollama/ollama/pull/11526) remains open and adds metadata only; [PR #11573](https://github.com/ollama/ollama/pull/11573) remains draft and proposes OMS/Ed25519 verification. Neither is a merged upstream contract. **Security recheck:** [issue #15485](https://github.com/ollama/ollama/issues/15485) documents a duplicate config/layer digest bug that could skip verification on an attacker-controlled redirected blob; [fix PR #15504](https://github.com/ollama/ollama/pull/15504) is merged, adds the conservative `existing && cacheHit` rule and a regression test. The inspected main contains that fix in `server/images.go` blob `d6030420b7a5d998450e9fda5d6016ea0443c516` (verification remains required if any fetch for a digest was not a cache hit). **Decision — ADAPT digest checks; DEFER native signature enforcement:** keep SHA-256 verification mandatory for every fetched artifact and bind the expected digests to a separately reviewed, owner-approved manifest. Do not interpret a manifest's self-asserted signer fields or Ollama's blob digest as publisher authentication. Keep model activation/automatic acquisition blocked until a concrete trust root, signer policy, revocation/rotation and fail-closed behavior are selected. No upstream code copied or runtime installed.
- **Sigstore Model Transparency — rechecked 2026-12-09, upstream `sigstore/model-transparency` main `94648e62e9af5b5ff4924e99fa2a15dc86ed5faf`, Apache-2.0 (LICENSE blob `d645695673349e3947e8e5ae42332d0ac3164cd7`).** README blob `595d0e06f111c7133eeb87aa842f0250a2994118`, signing format blob `f0da38c0ec144c3b750f34a4f74eee449698fa22`, pyproject blob `05828b38c8f00982c5aa38157e44cbf52c4f1436`. It signs a file/path+digest manifest in an in-toto statement carried by a DSSE/Sigstore bundle; verification validates signature identity/trust material and recomputes file hashes. Supports Sigstore OIDC and key/certificate methods; optional OpenTelemetry dependencies exist and must remain disabled in aLandi. **Verdict — INSPIRE, not COPY:** use detached attestation + explicit signer identity + independently recomputed file digests as the design reference; defer package/runtime integration until trust-root, signer identity, offline verification and large-model verification-cost policy are accepted. No model bytes, OIDC tokens, keys or telemetry sent; no package installed.
- **CNCF Model Pack / model-spec — rechecked 2026-12-09, upstream `modelpack/model-spec` main `a908e67da52357911da6d091e7ff31f12fdcb3bc`, Apache-2.0 (LICENSE blob `261eeb9e9f8b2b4b0d119366dda99c6fd7d35c64`; spec blob `911f94f190c0861f9f3fad6355403e714c150d39`). Defines OCI artifact packaging for model weights/config/docs/code/datasets with typed media types and digest-addressed descriptors. It is a packaging/distribution contract, **not a publisher-signature or policy engine**. **Verdict — INSPIRE / DEFER:** retain current pinned file manifests and local Ollama store; consider OCI model artifacts only if a single governed registry and compatible local pull path become a concrete requirement. Do not add a second registry/control plane or download model assets for this research.
| **P6 — voice / audio** | [OpenAI Whisper repository](https://github.com/openai/whisper/); [Voicebox repository](https://github.com/jamiepine/voicebox/) | Whisper repository code is MIT and supports multilingual speech recognition; model artifacts still need their own provenance, license and target-hardware evaluation. Voicebox is a fast-moving local audio studio (upstream main changed on 2026-11-24); engine/voice/weight terms are independent from repository code. | **DEFER runtime to P6:** perform RU/EN/TH WER/latency/resource evaluations, VAD/chunking, TTS voice-rights review and native microphone/device checks. Never infer model rights from repo LICENSE. |
| **P7 — provider selection / external data** | [Groq customer-data policy](https://console.groq.com/docs/your-data); [OpenRouter provider logging](https://openrouter.ai/docs/guides/privacy/provider-logging); [Groq rate limits](https://console.groq.com/docs/rate-limits) | Groq says usage metadata is always retained; default inference retention is limited, with exceptions for features and reliability/abuse investigations. OpenRouter documents provider-specific logging/training policies; different downstream endpoints can have different terms. | **RESEARCH ONLY pending owner roster:** request-level policy filters, explicit provider consent, per-provider rate/retry rules and no hidden cross-provider fallback for private/project context. Do not describe a provider as “zero retention” without scope and exact terms. |
| **P8 — release / supply chain / infrastructure** | [GitHub Actions secure-use reference](https://docs.github.com/en/actions/reference/security/secure-use); [GitHub artifact attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations); [SLSA v1.0](https://slsa.dev/spec/v1.0/) | GitHub recommends least-privilege `GITHUB_TOKEN` and pinning third-party actions to full commit SHA. Attestations bind build provenance to repository/workflow/commit; GitHub describes the default attestation guarantee as SLSA Build Level 2, not proof that an artifact is safe. | **ADAPT:** verify provenance/attestations, SBOM and immutable action pins. Required checks/review and branch protection are repository owner settings and remain UNKNOWN where integration reads are forbidden. |

### Acquisition and repository cache policy

- Acquire/cache only a necessary, pinned, redistributable and size-bounded artifact. Record canonical URL, release/commit, SHA-256, byte size, license/NOTICE, upstream provenance, target/runtime, acquisition date and verification command.
- A public GitHub repository is not a private store. Do not commit model/voice weights, binaries or datasets unless redistribution is explicitly permitted and size is appropriate. Never commit secrets, user prompts, private files or credentials. Larger/private artifacts require controlled Actions artifact/cache with digest and retention or an owner-side download procedure.
- Keep caches and model artifacts outside Jekyll's source/output and assert this in the Pages build artifact test. A successful GitHub acquisition job does not mean the target host has a file installed or can load it.
- Validate downloads and archives: content length/type, checksum, archive traversal, symlink and hardlink escape, archive bombs, collisions, staging isolation, atomic promotion, and cleanup of job-owned paths. Prove offline dependency closure rather than treating “downloaded” as “offline-ready”.
- The largest main model is explicitly excluded from acquisition. Smaller models can be considered only after exact model/license, language/task golden set, runtime/ABI, CPU/RAM/GPU and rollback review.

### Tool routing and current delegation limits

- **GitHub MCP** is canonical for repository code and live state. **Exa** is semantic discovery; **Firecrawl/Context.dev** retrieve and structure current pages; **Context7** resolves library IDs and versioned documentation. Research output does not supersede code, tests, official terms or exact-HEAD checks.
- Base44, Floot, Hercules, Railway, Render, Vercel, Hostinger and other app/hosting tools are not default aLandi destinations. Do not create hosted prototypes, apps, databases, accounts or infrastructure merely to “use every plugin”.
- **Agent Relay:** no live agents, spawn targets or matching shared sessions were exposed during the 2026-11-25 inspection. No delegated coding agent is claimed. Parallelize independent research/inspection/test analysis through actual available calls; serialize shared-file and Git-ref writes.
- **BrowserAct:** previous CLI install failed on outbound DNS. Recheck environment before attempting again; do not repeat identical install attempts without a changed condition.
- Recheck provider/tool availability, auth and scopes before any consequential action. A connected connector name is not an authorization grant.

## Source map by capability — owner additions and focused review (2026-11-23)

This is the category index for the external-source catalogue. The large legacy URL register remains below in task-oriented sections; use this map to route each implementation packet to the right source group. A source being listed is not an adoption decision.

**Audit maturity:** this pass maps the owner's new names and checks a focused set of high-value sources. It is not yet a complete source-by-source audit of every legacy entry in the catalogue; each legacy capability group remains OPEN until its complete source list has been reviewed and dispositions recorded. Do not treat the map as a completed implementation blueprint.


### 1. File ingestion, conversion, parsing and source extraction

- **[GeekCast Radio / altered-audio-editor](https://github.com/geekcastradio/altered-audio-editor)** — likely interpretation of the owner's “Altered” reference in the file/audio-conversion context; latest release verified [**v0.65.0**](https://github.com/geekcastradio/altered-audio-editor/releases/tag/v0.65.0) (2026-11-23), repository license **GPL-3.0-or-later**, pre-1.0. Windows is the tested platform; Linux/macOS builds are explicitly experimental, and some checks (recording/live meters/window behavior) remain manual. It is a local multitrack audio editor/podcast workflow, not a general document converter. Reusable P4/P6 patterns include batch audio conversion with metadata, per-file progress, versioned sessions, deterministic Rust rendering and fixture parity tests during TS→Rust migration, export validation and isolated VST3 processes. The latest release adds bounce-to-new-track and more Rust-side helpers, while transcription, filler-word removal and publishing remain planned; keep backups of important sessions. Upstream says network access is opt-in. **No direct code import** into aLandi without a deliberate GPL distribution decision.
- **Disambiguation:** [Altered.ai](https://www.altered.ai/altered-studio/) is a separate commercial voice-content platform (speech-to-speech morphing, transcription, translation and TTS), not the open-source audio editor. Its free plan is attribution/non-commercial for generated output; commercial rights require a paid plan. Treat it as a UX/quality reference only unless a separate vendor/API/privacy and licensing review is approved.

- **[KnifeLemon/Filee](https://github.com/KnifeLemon/Filee)** — desktop converter (MIT; release v2.5.0, 2026-11-16; latest checked). Not a drop-in browser/server dependency: Avalonia/.NET desktop app with optional engines. Strong patterns to adapt in P4: converter graph + bounded Dijkstra route planner (max 3 hops), per-engine concurrency, queue/job contracts, staged intermediates, output-path reservation, source-preserving default, cancellation cleanup only for job-owned paths, explicit format capability reasons, and hard size/decompression/resource limits. Its 2.5.0 release fixed three security advisories and adds safeguards against memory/disk/time expansion attacks. Recheck third-party engine licenses separately; MIT for Filee does not relicense bundled converters.
- **[Zackriya-Solutions/meetily](https://github.com/Zackriya-Solutions/meetily)** — local meeting/audio transcription and summaries (MIT; [v0.5.0 released 2026-11-14](https://github.com/Zackriya-Solutions/meetily/releases/tag/v0.5.0)). This belongs primarily to P6 ASR, with reusable audio import/resampling, local device capture, engine lifecycle and bounded local diagnostics; not a general document converter. Community transcription is local; if a user selects a cloud summarization provider, transcript text is sent to that provider. v0.5.0 adds/signs Linux release packages and fixes native PipeWire/PulseAudio/system-audio capture paths. Speaker identification/API/MCP and some advanced features are PRO; model weights/datasets keep separate licenses.
- **[Wikimedia / MediaWiki API](https://www.mediawiki.org/wiki/API:Main_page)** — external knowledge retrieval, not a local file parser. Use a meaningful application User-Agent/contact, concurrency ≤3, obey 429 Retry-After and per-API licensing/attribution. Current 2026 rate limits are subject to change. “Wenwiko” is not yet resolved as a separate source name.

### 2. Agent orchestration, handoffs, coding workspaces and review

- **[storytold/craft-anything](https://github.com/storytold/craft-anything)** — dual MIT OR Apache-2.0 per the checked upstream inventory; latest checked release **v0.6.1** (2026-11-12), still early alpha. Its desktop/CLI/MCP Study→Build→Check workflow is relevant to the owner's request to extract a preferred implementation quickly, but it is a dev-only research accelerator, not a runtime component. The README warns that dependency/build commands execute on the operator's computer and require approval. Existing register marks it SECURITY DEFER: inspection/decompilation, generated code and agent execution must occur in an isolated disposable workspace with explicit approval and legal review. Do not run generated code against the canonical checkout or production data.

- **[Google Elephant-Goldfish Model](https://github.com/google/elephant-goldfish-model)** — Apache-2.0; latest checked release v0.1.1 (2026-11-06). Best practice: context-rich design session produces a self-contained specification; fresh zero-context reviewers test comprehension, adversarially find gaps and perform implementation-readiness checks; owner resolves trade-offs. Adapt as a review protocol for P2/P3 and implementation packets, not as a new runtime. Its reviewers require genuinely fresh subagent contexts; this session's Agent Relay workspace is not connected and Terminal has no connected devices, so native EGM execution is currently unavailable.
- **[code-yeongyu/oh-my-openagent](https://github.com/code-yeongyu/oh-my-openagent)** — current OpenCode-oriented orchestration harness (formerly oh-my-opencode); checked package release **v5.1.81** (2026-11-21), with parallel agents, model routing, skills/hooks and persistent-memory features. Its package declares **SUL-1.0 / Business Use License**, not a standard OSI license; commercial use and redistribution are constrained. **REJECT direct code inclusion/distribution in aLandi** unless a suitable written commercial licence/relicensing is obtained. Do not install or copy it as-is; only independently implement patterns that survive aLandi's own security and compatibility review.
- **[Voyager Crew / voyager-crew/voyager](https://github.com/voyager-crew/voyager)** — browser-extension enhancement suite for ChatGPT/Claude/Gemini/DeepSeek and other chat pages; **v2.3.3 released 2026-11-17**, GPL-3.0. The current plugin-authoring contract uses a declarative JSON manifest plus CSS, with semantic site adapters, reversible DOM primitives and no plugin-owned executable scripts/network/message-reading. A plugin is inspected before import and changes come off when disabled. This is a strong least-privilege extension reference. Do not copy GPL code into aLandi without a deliberate distribution/license decision; use the organization repo as the current home.
- **[pingdotgg/t3code](https://github.com/pingdotgg/t3code)** — MIT; latest stable verified **v0.1.11** (2026-11-20); latest nightly at review **v0.1.12-nightly.20261123.5124** (2026-11-23; do not pin a nightly without a bake-off). Stable features include browser tunnels/port-forwarding, an issue hub spanning multiple providers, review/approval of routine actions, fixes for background/subagent work, and 10 app languages. Its official architecture docs are useful for P1/P3: a server/machine owns workspaces, files and provider processes while desktop/web/mobile clients are authenticated RPC/event consumers; project/thread/run/execution-node state is separated; durable command receipts, projections and an outbox are committed atomically, while external effects run after commit; idempotent retries, event-cursor replay/snapshots and distinct provider-turn vs run-settlement states improve recovery. Adapt these contracts and UX, not the Electron/local-host stack.
- **[Google OpenHands](https://github.com/All-Hands-AI/OpenHands)** remains the existing coding/sandbox reference in the earlier register; compare only against the aLandi per-project isolation and least-privilege acceptance, not by feature count.

### 3. Voice, speech recognition, synthesis and meeting audio

- **[jamiepine/voicebox](https://github.com/jamiepine/voicebox)** — local-first voice studio, release list shows v0.5.0. Repository code is **MIT** (LICENSE checked); it covers dictation/STT, TTS/voice cloning, multiple engines and MCP voice workflows. Desktop-first Tauri/Rust + React/TypeScript, with a web/API mode; useful for future P6 engine-adapter, job/progress, chunking and local-model lifecycle patterns. Each engine/voice/weight license remains independent and must be checked before shipping.
- **[n4ze3m/tiny-voca](https://github.com/n4ze3m/tiny-voca)** — Apache-2.0 code/weights; CC-BY-4.0 training dataset. The main model has 4,537,291 parameters / ~18 MB and supports PyTorch, ONNX Runtime and ONNX Runtime Web; README reports ~70× real-time on four CPU threads (upstream claim). A separate experimental `js/` path uses plain JavaScript/no libraries and an ~8 MB model file in browser/Node/Bun; do not confuse this experiment with the main ONNX distribution. Limits: English-only, two fixed American-English voices (F2/M2), no cloning and no streaming. Low-priority English demo/fallback only; not RU/TH P6.
- **Meetily** also belongs here for local ASR/diarization; its primary product is meeting capture, not general voice conversation. Preserve separation between ASR, VAD, TTS, speaker identity and podcast rendering.

### 4. Interface design system, frontend engineering guidance and accessibility

- **[Meta Astryx](https://github.com/meta/astryx)** — MIT; latest checked release [v0.7.17](https://github.com/meta/astryx/releases/tag/v0.7.17), published 2026-11-20. React 19+ / StyleX design system with composable accessible components, themes, CSS-variable overrides, CLI documentation/codemods and agent-facing docs. Recent release notes include touch-native swipe actions, keyboard/focus return, mobile keyboard viewport handling and contrast/theme improvements. aLandi is vanilla HTML/CSS/JS, so do not add React/StyleX just to adopt it; extract design-token, component-contract, density/theme and accessible interaction patterns only.
- **[GoogleChrome/modern-web-guidance-src](https://github.com/GoogleChrome/modern-web-guidance-src)** — source repository for Modern Web Guidance **v1.0.1** (distribution release 2026-11-16). Code is Apache-2.0; guide content under `guides/` is CC-BY-4.0. v1.0.1 adds an explicit JavaScript guide and updates language/container `lang` requirements, translator guidance and CSS-layout fallbacks. Strong pattern: retrieve only 2–5-word task-relevant guide queries before HTML/CSS/JS work; use the public Playwright A/B eval/calibration approach to measure impact with and without selected guides. Anonymous telemetry is documented (query/guide retrieval metadata, not raw prompts); set `DISABLE_TELEMETRY=1` if running its CLI in an approved environment. Not a product runtime dependency.

### 5. Browser automation, debugging and performance verification

- **[ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp)** — Apache-2.0; MCP server + CLI for Chrome DevTools inspection, automation, network/console debugging, traces and performance. Strong dev-only verification candidate for the browser lane, not a production feature. Its client can inspect/modify all data in the connected browser; use an isolated test profile. Usage statistics are enabled by default (disable with --no-usage-statistics); CrUX trace lookup can be disabled with --no-performance-crux. Keep Playwright as deterministic CI baseline.

### 6. Small-model inference, local execution and structured extraction

- **[Cactus Compute Needle 2](https://huggingface.co/Cactus-Compute/needle2)** — Apache-2.0 model card; 45M parameters, ~14 MB artifact and ~28 MB session RAM per the current model card. Designed for tool calling/device use and structured extraction on constrained devices. Candidate for P2/P5 routing or extraction only after exact artifact/runtime, language, tool-schema and RU/EN/TH golden-eval checks; tiny size alone does not prove useful quality. **Upstream code has since moved to [cactus-compute/cactus](https://github.com/Cactus-Compute/cactus):** the current SDK README advertises Needle 3, Whistle ASR (7 languages), Mirage vision and local Python APIs. Do not conflate the Needle 2 model card with the newer SDK/model generation.
- **[affifuddin-hazam/ghost-infer](https://github.com/affifuddin-hazam/ghost-infer)** — dual Apache-2.0/MIT; Rust local GGUF inference, OpenAI-compatible server, NVIDIA CUDA and desktop UI. README reports high GPU throughput on consumer NVIDIA hardware, but target profile is Windows/NVIDIA/AVX2 and one model/one user. Not a fit for the 8-GB CPU/unknown-GPU VPS baseline unless target hardware proves compatible. Treat benchmark figures as upstream claims until reproduced on identical hardware.
- **[Google Elephant-Goldfish Model](https://github.com/google/elephant-goldfish-model)** is a specification/review workflow, not an inference model.

### 7. External model providers and keyless access

- **[Ebony-Vinyl/dsh-our-free-model](https://github.com/Ebony-Vinyl/dsh-our-free-model)** — DSH plugin; checked tag **v2.9.0** (2026-11-22), scoped package `@ebony-vinyl/dsh-our-free-model@2.9.0`; its repository/package LICENSE is **MIT**, with separate third-party notices. It documents two genuinely keyless public lanes (OpenCode inference and Kilo public gateway), a distinct desktop-only EAC lane that requires authorization, and a separate 76-provider BYO-key registry; these are not interchangeable. Kilo's upstream notice says prompts may be logged/used to improve services; EAC/Dahl notices disclaim guaranteed zero retention and end-to-end confidentiality. v2.9.0 adds egress-IP rotation, a capped 30-minute 429 lockout and restores AbortSignal cancellation. The plugin is a client/adapter, not the model provider: capacity, logging, quotas, regions and service terms remain upstream-controlled. Never send secrets, personal data, private files or trade secrets through public lanes. MIT covers the plugin code only, not upstream services, models or weights.
- **aLandi disposition:** research only for a separate optional browser-side external-provider adapter, not an aServi replacement and not a gateway/server dependency. A 4–6 slot roster remains **unaccepted** until every named provider has a verified no-registration route, endpoint/model identity, user-visible terms, privacy/logging/retention, quota/rate, region and reliability evidence. Public lanes must never receive credentials, personal data, private files or project secrets; explicit per-request user selection/consent, no hidden cross-provider fallback, and a hard boundary from private server/local context are required. DSH's own EAC/BYO-key paths do not satisfy the no-registration preference.

### 8. Hosting and server-provider candidates

- **[Koara.cloud](https://koara.cloud/)** — commercial VPS candidate; the official Frankfurt KVM **DE-3** page currently lists Ryzen 9 5950X, 4 vCPU, 8 GB RAM, 96 GB NVMe, 1 Gbps at **1,139 RUB/month** (START plans from 279 RUB/month). The official datacenter page names FirstColo/DataForest, Tier III and **99.9% uptime SLA**; a separate Koara marketing page advertises **99.98% availability**, so marketing and datacenter claims differ. The legal entity is Sculk Software LLC. The service-agreement and SLA PDFs are linked from its legal-documents page (SLA last marked updated 2025-09-19); actual contractual exclusions/credits still require review. A public status incident records a temporary sales pause with tariff updates through 2026-11-20; verify that ordering is open before treating this as available. **Shortlist only**, not accepted. Verify jurisdiction, backups/restore, console/recovery, DDoS scope, support, acceptable use, CPU performance and renewal price. No account/server created.

### 9. Metrics, knowledge sources and unresolved names

- **KL divergence** is a mathematical distribution-distance metric, not an agent framework or a generic answer-quality score. It can be useful for policy/model distribution drift in training/evaluation, but requires a well-defined reference distribution, direction, support/smoothing and a meaningful threshold. No specific upstream project was identified for the separate name “KL”.
- **“Nota”** is ambiguous. The only high-confidence search match was an unrelated RYO-crypto trading-agent project; it is not accepted as the intended source.
- **“Wenwiko”** is unresolved; no authoritative project/site match was found. Wikipedia itself is mapped to Wikimedia/MediaWiki above. Ask for the exact URL/repository before attributing functionality to Wenwiko.
- **“KL”** is unresolved as a separate source name; do not silently conflate it with KL divergence.

### Cross-source implementation consequences — 2026-11-23

**P0/P1 frontend:** Modern Web Guidance v1.0.1 is a task-scoped reference, not a framework dependency. Retrieve one narrow guide before a concrete HTML/CSS/JS change, then compare browser task success and accessibility with/without that guidance. T3's project/thread controls, diff-first review, approval affordances, background-work separation and multilingual UX are P1 design references; do not introduce its Electron stack or machine-agent host into the static root app.

**P2/P3 durable orchestration:** T3's most transferable pattern is the boundary: a server/machine owns project files, workspace roots, provider processes and execution; browser/mobile clients observe and control it through authenticated RPC and event streams. Persist command intent/receipt, state projection and outbox effects atomically; execute external side effects only after commit. Make retries idempotent, replay from event cursors, fall back to snapshots after retention, and distinguish "command accepted", "provider turn ended" and "run settled". aLandi has partial AgentRun/SQLite/event primitives, but this session has no connected Relay worker target or verified sandbox; this remains a design candidate, not a live capability.

**P4 user-facing conversion (separate from model extraction):** Filee strengthens the existing Conversion Adapter Registry design. Model each approved transformation as a typed edge from input format to output format, with fidelity/cost/availability metadata and a bounded route (up to three hops as an initial policy). Route planning must never invent support: each edge needs a fixture/eval and explicit unavailable reason. Prefer per-engine concurrency to one unbounded queue; keep stages in a private job-owned work directory, reserve output names/artifact IDs before execution, keep source inputs immutable, and clean only job-owned intermediates on cancellation. External executables receive fixed argument arrays (no shell, no model-supplied flags or paths), bounded timeout/cancel/reap, pinned binary URL+SHA-256+size and independent license records. Re-open/validate output (signature/parser/ffprobe as relevant), record engine/version/hash/warnings, and label lossy conversion.

**P4/P6 audio boundary:** Altered Audio Editor offers local-first audio workflow examples—immutable source clips, versioned session data, deterministic render, batch conversion and export validation—but its GPL-3.0 lineage and Windows-first maturity make it a separate future aSoundi research target, not a converter dependency.

### First-pass disposition

| Source | Direction | Current disposition |
|---|---|---|
| Filee | file conversion/ingestion | **ADAPT** bounded Dijkstra route graph, max-3-hop converter paths, per-engine queue limits, isolated staging, reserved output paths, source-preserving default and job-owned cleanup; no desktop-app import |
| Altered Audio Editor | audio editing/conversion | **ADAPT patterns only**: deterministic render, metadata-preserving batch, export read-back validation; GPL-3.0 code not copied |
| Craft Anything | dev-only implementation inspection/rebuild | **SECURITY DEFER**; use only in isolated disposable workspace after legal/security review; never execute against canonical checkout or production data |
| Meetily | ASR/meeting audio | **DEFER to P6**; local ASR/audio import patterns only; cloud summary sends transcript to selected provider; PRO features and model/data licenses separate |
| Altered.ai | commercial voice editing/morphing | UX reference only; commercial/API/privacy terms separate |
| Voyager | browser/site plugins | **ADAPT** declarative JSON+CSS plugin boundary and checked primitives; GPL-3.0 code not copied |
| Oh My OpenAgent | orchestration | **REJECT direct code reuse/distribution** under **SUL-1.0 / Business Use License**; current package v5.1.81 (2026-11-21); written commercial relicensing required for redistribution. Independent implementation only |
| Voicebox | ASR/TTS/voice studio | **ADAPT patterns for P6**; repository code MIT verified; every engine/model/voice/weight has a separate license gate |
| DSH free model | keyless external providers | **RESEARCH only**; MIT v2.9.0 plugin, two keyless public lanes vs separate authorized EAC and BYO-key lanes; public gateway terms/retention remain provider-specific; never send private data; no accepted provider set |
| EGM | specification/review | **ADAPT fresh-context spec review**; native execution unavailable because no launch targets are connected |
| T3 Code v0.1.11 | coding UX/control plane | **ADAPT** server-owned execution boundary, worktree/diff/approval UX and durable event/recovery contracts; MIT; no platform replacement |
| Tiny-voca | small TTS | LOW priority; ~18 MB main ONNX/browser model plus separate experimental ~8 MB plain-JS path; English-only two fixed voices, no streaming/cloning; not RU/TH acceptance |
| Koara.cloud | hosting | SHORTLIST only; DE-3 listed at 1,139 RUB/mo for 4 vCPU/8GB/96GB/1Gbps; public 99.98% marketing claim differs from datacenter 99.9% uptime SLA; review linked contract/status before provisioning |
| Astryx | design system | **ADAPT selected UX patterns**; MIT v0.7.17 (2026-11-20); no React/StyleX migration |
| Modern Web Guidance v1.0.1 | web engineering | PRIORITY task-scoped HTML/CSS/JS guide + Playwright A/B eval; Apache-2.0 code / CC-BY-4.0 guide content |
| Chrome DevTools MCP | browser verification | DEV-ONLY candidate; isolated profile and telemetry controls; Playwright remains CI baseline |
| Needle 2 | compact tool/extraction model | EVAL candidate only; exact artifact/runtime and RU/EN/TH quality unverified |
| Ghost Infer | local inference | DEFER unless compatible NVIDIA host and memory budget are confirmed |
| Wikipedia/MediaWiki | external knowledge | ADAPT API etiquette/licensing; not “Wenwiko” |
| Nota / Wenwiko / KL | unresolved | HOLD pending exact identity; KL divergence is a metric, not a source/project |

## P0/P1 interface and browser-source review — 2026-11-23

This is a focused primary-source review for the current landing/shared-frame work, not a blanket dependency approval.

### Selected upstream evidence and decisions

- **Modern Web Guidance** — [source](https://github.com/GoogleChrome/modern-web-guidance-src), [published guide](https://developer.chrome.com/docs/modern-web-guidance). The source repo describes token-efficient, task-scoped guide retrieval with evals and Baseline-aware fallbacks; Node.js 22+ is required for its CLI. Apache-2.0 code; guide content is CC-BY-4.0. Reviewed guide snapshots: navigation drawer `cff5f7c9`, app menus `dbf37711`, dialog `d9c4d8a6`, declarative dialog/popover control `b7e8e288`, state-preserving DOM moves `0001fcc8`, design-token reactivity `d7e7c3d2`, responsive design `7d4cb98c`, INP diagnostics `f519b43d`, IME-safe Enter `c0b20175`.
  - **ADAPT for P0:** native `<dialog>` is the default modal primitive where its lifecycle matches the interaction; it supplies top-layer, inert background, focus containment/return and Escape handling. Do not add redundant `role=dialog`, `aria-modal` or custom focus traps to native modal dialogs. Existing custom div overlays are not mass-migrated until a per-dialog lifecycle/compatibility matrix is passed.
  - **ADAPT for sidebar:** drawer guidance distinguishes a drawer-only dialog from a drawer that also acts as a persistent sidebar; the latter uses a manual popover and changes its role with state. Review current sidebar semantics before migration; preserve its explicit Close, Escape, backdrop, focus return and inertness contract.
  - **KEEP current menu model:** the app-menus guide says `role=menubar` is only for a true application menu bar with one tab stop and arrow-key navigation, not a few independent toolbar disclosures. Do not relabel current Functions/Search controls as a menubar.
  - **ADAPT design-token guidance conservatively:** container style queries are not recommended for core behavior until Baseline support is sufficient; encode core density/theme variants with existing data attributes/custom properties. Avoid experimental CSS `@function` for core styling.
  - **ADAPT responsive/performance guidance:** prefer dynamic viewport units for mobile chrome, component/container-aware layouts where supported, and measure INP as input delay + processing + presentation delay. Long Animation Frames can distinguish style/layout costs; avoid heavyweight always-on profiling.
  - **ALREADY PRESENT:** shared Notebook Enter handling checks `event.isComposing`, matching the IME-safe guide. Preserve this guard in every chat/search/rename submit shortcut.
  - **CONDITIONAL:** `moveBefore()` preserves focus/iframe/animation state during reparenting, but requires feature detection and fallback. Use only when moving a live stateful element; do not add it to one-time initialization moves without a demonstrated state-loss bug.
- **Astryx** — [MIT source](https://github.com/meta/astryx), latest release v0.7.17 (2026-11-20); current README says beta, React 19+ / StyleX, accessible components, themes and source swizzling. **ADAPT design-token, accessible component API and agent-readable documentation patterns only. NO React/StyleX migration** of the static Jekyll/Tailwind app; dependency/stack mismatch outweighs component count.
- **T3 Code** — [MIT source](https://github.com/pingdotgg/t3code), README `24dc0f8f`, LICENSE `55ee675b`; source-control docs `ba951c3f`, permission modes `60c403e3`, remote access `051445f0`. High-value P1/P3 patterns: one thread per bounded task, isolated worktree, thread-scoped diff and branch comparison, explicit review/commit/push/PR actions, cross-device approval and per-thread permission mode. **ADAPT UX/flow, not its runtime.** Do not inherit T3's initial Full Access default; aLandi stays least-privilege and owner-approved.
- **Voyager** — [GPL-3.0 source](https://github.com/voyager-crew/voyager), README `8224293a`, LICENSE `c3fd6e30`, Create Mode guide `0cbff886`. Its core separation is site adapters → reusable primitives → declarative JSON manifests + CSS; plugin DOM operations use semantic keys, do not execute plugin-owned code, and changes are reversible. Its authoring lifecycle is generate → inspect exact effects/scope → explicit install → update/disable/remove. **ADAPT these independent architecture and review patterns for future P3 Skills/Connectors/extension surfaces; do not copy GPL code into the proprietary app without a deliberate copyleft decision.**
- **Chrome DevTools MCP** — [Apache-2.0 source](https://github.com/ChromeDevTools/chrome-devtools-mcp), README `2dca1a05`, package `1.13.0` (`eeaf89dd`). Offers live DOM/browser automation, console/network inspection, screenshots and performance traces. Its README warns that the MCP client can inspect and modify all browser data; usage statistics are enabled by default and performance tools may send trace URLs to CrUX. **DEV-ONLY candidate:** isolated clean browser profile, no personal/account data, pass `--no-usage-statistics --no-performance-crux`; Playwright remains CI acceptance baseline. Not connected/installed in this session.
  
### P0/P1 integration decision

1. Keep the existing static Jekyll/Tailwind stack; no wholesale Astryx/T3/Voyager import.
2. Use Modern Web Guidance as a task-scoped review/eval source before changing dialogs, drawer, responsive CSS, input handling or performance behavior.
3. Keep each shared mode inside the root app; navigation affordances must switch mode state rather than silently send users to a legacy standalone route. Direct legacy URLs may remain for compatibility while their sidebar shortcut uses the shared-mode controller.
4. P3 may adopt T3's isolated worktree/diff/approval model and Voyager's declarative, reversible, preview-before-install contract, but only after the aLandi-native permission and plugin schemas are specified.
5. No dependency, runtime package, external browser service or third-party code was installed/imported by this review.

## Plugin-selection protocol

1. Start from the requirement and missing capability, not from the plugin name. Check whether a current aLandi implementation already covers it.
2. Choose the minimum tool set: GitHub for repository truth; Context7 for APIs; one search engine for discovery; one page extraction/browser tool when needed.
3. Distinguish installed plugin, available skill, executable tool namespace, connected external account, deployed runtime and product integration. These are six different states.
4. Verify official current upstream, exact repository/release, maintenance, security advisories, license of code plus models/weights/voices/datasets/assets, hashes and supported platforms.
5. Extract reusable design/implementation ideas; rename and adapt them to aLandi boundaries. Do not copy logos, product copy, assets or whole systems without license review.
6. No dependency, download, account connection, paid operation, deployment, credential use or server change solely because a plugin suggests it.
7. Record source, exact version, finding, applicability, risk, decision and evidence here. CANDIDATE is not ACCEPTED; ACCEPTED is not IMPLEMENTED.

## Owner correction and focused upstream review — 2026-11-21

The active product contract is one root application with three shared-frame modes. Notebook and Coder are not separate primitive pages. Their source/agent/coding workflows below are adopted as design patterns only; existing aLandi storage, gateway, EvidenceLedger, AgentRun and permission boundaries remain the system of record. The source register currently contains **662 unique URL strings / 936 URL occurrences** (literal URL inventory count); relevance is selected per task rather than treating all entries as automatically applicable.

### Source-grounded Notebook mode

- [Open Notebook repository](https://github.com/lfnovo/open-notebook) and its [interface overview](https://github.com/lfnovo/open-notebook/blob/main/docs/3-USER-GUIDE/interface-overview.md): multi-notebook organization, source/note/chat columns, selectable context per source, saved sessions, source citations, transformations and podcast workflows. **Adopt patterns, not the full stack/UI:** retain aLandi's single shared app frame and chat position; implement notebook/source selection as a bounded context contract and artifact jobs as a separate output lifecycle.
- [Mozilla document-to-podcast](https://mozilla-ai.github.io/document-to-podcast/step-by-step-guide/) and [Podcastfy](https://github.com/souzatharsis/podcastfy): candidate reference flows for script/segment/speaker/audio/transcript pipelines. Do not claim podcast availability until local TTS runtime, voice license, render, transcript and export tests pass.
- [PptxGenJS](https://gitbrent.github.io/PptxGenJS/), [python-pptx](https://python-pptx.readthedocs.io/) and [ECharts](https://echarts.apache.org/en/index.html): candidate presentation/chart artifact libraries. Choose only one fit-for-purpose implementation after browser/server build, offline packaging and license review; do not add all three.
- [Ragas metrics](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/): candidate retrieval/answer evaluation vocabulary; citation correctness and cross-scope leak tests must remain aLandi-specific.

### Agent orchestration and coding workspace

- [OpenAI Agents SDK — running agents](https://openai.github.io/openai-agents-python/running_agents/), [handoffs](https://openai.github.io/openai-agents-python/handoffs/), [sessions](https://openai.github.io/openai-agents-python/sessions/) and [tracing](https://openai.github.io/openai-agents-python/tracing/): manager-owned specialist calls versus control handoff, client-managed per-session history, serialized resumable RunState/approval and typed run traces. **Patterns only:** do not mix SDK-managed session persistence with aLandi's SQLite history or introduce server-managed OpenAI Conversations into the private local route. Preserve provider-neutral chat state and aLandi's existing AgentRun contracts.
- [LangGraph checkpointers](https://docs.langchain.com/oss/python/langgraph/checkpointers) and [interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts): durable thread-scoped checkpoints, fault-tolerant continuation, human interrupts and explicit resume. **Pattern only:** reuse existing SQLite AgentRun/Event/Evidence persistence unless measured requirements demonstrate a gap; do not add a second checkpoint store.
- [OpenHands releases](https://github.com/All-Hands-AI/OpenHands/releases) and [sandbox overview](https://docs.openhands.dev/openhands/usage/sandboxes/overview): latest checked upstream release v1.43.0 (2026-11-20); Docker sandbox is recommended, process mode is explicitly unsafe, and mounted read-write workspace contents are mutable by the agent. Treat as a reference/candidate, not an aLandi dependency. Recheck the upstream organisation/repository, current release and license at adoption time.
- **aLandi coding decision:** one coder-project record maps to one explicit workspace root and bounded execution environment. Browser File System Access grants are not shell isolation. Before enabling shell/test tools require a real container/VM boundary, read-only default, scoped mounts, egress restrictions, resource limits, approval, diff/rollback and escape tests.

### Agent bootstrapping vs model-weight training

- [Hugging Face TRL SFTTrainer](https://huggingface.co/docs/trl/sft_trainer) and [DPOTrainer](https://huggingface.co/docs/trl/en/dpo_trainer): SFT uses supervised examples; DPO requires chosen/rejected preference data. Dataset schema, chat template and split must be explicit.
- [Hugging Face PEFT LoRA](https://huggingface.co/docs/peft/main/en/package_reference/lora) and [PEFT model merge API](https://huggingface.co/docs/peft/package_reference/peft_model): LoRA freezes the base and trains low-rank updates; QLoRA-style setups may target all linear layers; adapter save/merge/unload semantics and compatibility need tests.
- [Axolotl v0.21.1 release](https://github.com/axolotl-ai-cloud/axolotl/releases/tag/v0.21.1), 2026-10-27: source-validated update includes checkpoint/LoRA, eval and tool-calling SFT changes plus dependency/security updates. The release also warns that some checkpoint formats are not backwards resumable; pin exact trainer/container and test checkpoint rollback.
- [LLaMA-Factory releases](https://github.com/hiyouga/LLaMA-Factory/releases): retain as candidate only; search evidence returned older release entries rather than a reliable current release, so no version pin/adoption decision is made here.
- [Unsloth fine-tuning guide](https://unsloth.ai/docs/get-started/fine-tuning-llms-guide): candidate low-memory training path; current model, GPU/backend and license compatibility still require exact verification before use.
- **Critical separation:** agent bootstrap creates a versioned profile from instructions, tool/data grants, selected knowledge and an eval suite; it does not alter weights. Model training is a distinct opt-in job with base checkpoint immutability, lawful/licensed datasets, preflighted hardware, SFT/LoRA/QLoRA/preference stages, held-out task evals, adapter manifest and rollback. Raw private chat history is not training data by default.
- **Hardware boundary:** the planned 8-GB VPS target is not a training workstation. Training framework references are optional owner workstation/GPU packages; never offer training as runnable on the VPS without preflight evidence.

### Current design decisions

- Direct chat remains the default. Automatic specialist routing is bounded and policy-driven; user can bypass it. Chat/project stores versioned agent/team configuration and approved context references, not hidden reasoning.
- aNoteBooki replaces the Projects navigation surface with notebook collections and artifact actions while preserving the central chat/composer; the active notebook's selected sources are the only notebook context.
- aCodingi replaces general navigation with coding project/tools views, retains the same chat position, and opens a project-specific isolated workspace. The existing /workspace/ editor is not an execution sandbox.
- Model/artifact adapters must be tied to exact local weights, hashes, licenses, runtime compatibility and measured quality/resources. Downloaded GitHub Actions artifacts are temporary staging, not installed host models.


## 2026-11-21 — Owner reaffirmation: shared-frame modes through P5

**Binding source-use rule:** the consolidated external catalogue (approximately 500 owner-supplied/upstream entries across this file and migrated catalogues) is the candidate pool, not a shopping list. For every implementation packet, map its needs to the best relevant entries, re-check official current documentation/releases/advisories and exact licences, and record chosen/rejected/deferred sources with version, evidence, integration boundary and rollback. Reuse connected assistant-side plugins/tools for research and engineering only when their actual contracts fit. Assistant-side access does not grant aLandi runtime permission, and a connector being installed here does not mean it is deployed in the product.

**Notebook shared-frame design candidates:** retain a single root frame and same-origin state; source-grounded chat should use stable SourceRecord/BlockRef hashes and offsets, explicit include/exclude/reference-only selection, citation/evidence lineage and local/server persistence. Notebook sidebar replaces Projects with collections; the adjacent action region lists real Studio jobs (report, podcast, slides, chart, diagram, video presentation, quiz/cards). Keep chat/composer geometry unchanged. Use local-first IndexedDB/OPFS only with quota/conflict handling; use server SQLite for durable host storage. Re-check official MDN/WHATWG, W3C/ARIA and relevant parser/conversion upstreams per exact format. Media tools are enabled only with an actual local/approved runtime.

**Coding shared-frame design candidates:** same frame with restrained burgundy/red/black theme; normal chat position becomes the coding agent conversation/status surface. Coding Project is a typed subtype in existing Projects and owns an isolated workspace root, sandbox, chat, files, run/event log, grants and rollback. Candidate references already catalogued: OpenHands SDK, Agent Client Protocol, gVisor, Firecracker, OpenShell (candidate only), Git worktree patterns, language servers and test runners. Browser File System Access is not a sandbox. Require per-project isolation, least privilege, no network by default, egress allowlist, resource/deadline limits, diff-first writes, approvals, cancellation, audit and escape tests before execution is enabled.

**Agents / Research / learning:** prefer durable task state, replayable events, bounded context and explicit approvals (existing AgentRun/SQLite patterns; Hatchet/Restate/DBOS references as candidates). Agent catalogues are capability contracts, not role-name toggles. Direct chat remains default; specialist calls are policy-routed and persisted as versioned chat/project profiles. Agent bootstrap is profile/Skill construction plus evals, not weight mutation. Separate model training candidates: Hugging Face TRL + PEFT, Axolotl, Unsloth and LLaMA-Factory only after current compatibility, maintenance, hardware, base-model and dataset-license checks. Compare SFT, LoRA/QLoRA, preference optimisation and full fine-tuning by evidence; keep production base immutable and rollback adapters/checkpoints.

**Offline Core / model use:** inventory the exact already-acquired artifacts before assigning roles. Distinguish downloaded, hash-verified, staged, installed, loaded and evaluated. Keep inference concurrency/resource budget explicit; do not load multiple resident models on the 8-GB baseline without measured headroom. Server-only acceptance must work with network disabled except the separately permitted search tool. Public Pages remains a free static client; no mandatory CDN/provider/cloud DB in the offline path. Main model deployment and Cloudflare production changes remain owner-controlled.

**Package traceability acceptance:** every P1–P5 implementation slice records (1) selected official sources and exact versions, (2) licence/security review, (3) code/runtime boundary, (4) deterministic tests/evals, (5) measured resource cost, (6) failure/rollback and (7) deferred alternatives. No bulk adoption of the catalogue.

## External source register

### Landing UI finish — authoritative design and test references (reviewed 2026-11-20)
- **Research trace export failure hardening (2026-11-20):** Markdown/JSON download failures and local-link copy/storage failures now use bounded RU/EN feedback; raw browser exceptions and trace contents are not rendered. Regression fault-injects object-URL creation failure. Existing Playwright guidance and WCAG status-message references remain the design basis.
- **Browser connectivity feedback (2026-11-20):** MDN explicitly cautions that navigator.onLine is heuristic and must not be used to infer whether a specific site is reachable. aLandi therefore uses it only for a localized browser-network hint and never changes web-search/provider routing based on the signal. Primary source: https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine (also https://developer.mozilla.org/en-US/docs/Web/API/Window/online_event and https://developer.mozilla.org/en-US/docs/Web/API/Window/offline_event).
- **Toast/status implementation note (2026-11-20):** the shared root toast distinguishes polite success status from assertive error alerts and sets atomic announcements. This applies the existing W3C WCAG 2.2 SC 4.1.3 Status Messages and ARIA22 references below; it does not establish screen-reader/browser conformance by itself.
- **Current root UI slice (2026-11-20):** chat/project fallback-copy fixes retain the existing HTML/JS interaction model and use the already catalogued WCAG 2.2 and WAI-ARIA APG references as design constraints. No UI framework, runtime dependency, provider, or external asset was added; this slice introduces no new upstream claim requiring another URL. Trace export and modal localization follow the existing Playwright web-first assertion guidance and preserve the existing JSON export contract; no new external dependency or upstream behavior was introduced.


These references are inspiration and acceptance guidance, not dependencies or proof of aLandi conformance:

- **W3C — WCAG 2.2:** https://www.w3.org/TR/WCAG22/ — focus not obscured, keyboard order, target size and focus appearance criteria. Apply AA requirements as the baseline; 44×44 CSS px remains a deliberate aLandi touch-target policy, not a claim that WCAG AA universally requires 44px.
- **W3C WAI — ARIA Authoring Practices Guide:** https://www.w3.org/WAI/ARIA/apg/ and https://www.w3.org/WAI/ARIA/apg/patterns/ — use documented dialog, disclosure, menu-button and keyboard interaction patterns; do not add ARIA roles without implementing their keyboard/state contracts.
- **USWDS — Form component:** https://designsystem.digital.gov/components/form/ — semantic fieldsets/legends, DOM order matching visual order, aligned validation and explanatory disabled states.
- **GOV.UK Design System — Validation pattern:** https://design-system.service.gov.uk/patterns/validation/ — preserve entered values, focus an error summary or first invalid field, and pair summary-level guidance with field-level messages.
- **GitHub Primer — Forms:** https://primer.style/product/ui-patterns/forms/ — concise persistent labels, submit-time validation, aria-invalid, aria-describedby, first-invalid focus and non-redundant helper text.
- **Material Design 3 — Accessibility / flow:** https://m3.material.io/foundations/designing/flow — keep natural DOM tab order, define initial focus for dialogs and return focus to the invoker after close.
- **Microsoft Playwright — Assertions:** https://playwright.dev/docs/test-assertions and https://playwright.dev/docs/aria-snapshots — prefer auto-retrying role/name/focus/visibility assertions and ARIA snapshots for deterministic browser acceptance.

**Use in aLandi:** borrow patterns, not visual branding or framework dependencies. Keep current HTML/CSS/JS + Jekyll architecture. Convert applicable requirements into focused Playwright assertions and manual native-device gates; no external system's benchmark or compliance claim transfers automatically.

- **W3C WAI-ARIA APG — Dialog (Modal) Pattern:** https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ — modal focus stays inside; Tab/Shift+Tab wrap; Escape closes; focus returns to invoker unless workflow requires a logical next target; role=dialog, aria-modal and visible accessible name are required. Do not claim modal semantics unless the background is actually inert.
- **USWDS — Modal accessibility tests:** https://designsystem.digital.gov/components/modal/accessibility-tests/ — manual acceptance includes portrait/landscape visibility, keyboard dismissal, focus containment/return, and 400% zoom/reflow. Component-level claims still require tests in the aLandi context.
- **CMS Design System — Error validation:** https://design.cms.gov/patterns/Forms/error-validation/ — validation-on-submit, error summary plus inline field messages, aria-describedby association, preserve entered values and keep submit available; use concise corrective instructions.
- **W3C WCAG 2.2 — SC 3.3.1 Error Identification:** https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html — automatically detected input errors must identify the affected item and describe the error in text.
- **Playwright v1.64.1 — Assertions / expect.poll:** https://playwright.dev/docs/test-assertions and https://playwright.dev/docs/test-assertions#expectpoll — use auto-retrying web-first locator assertions and expect.poll for asynchronous state; avoid fixed sleeps. Context7 resolved the official `/microsoft/playwright/v1.64.1` documentation for assertion patterns.
- **MDN — IDBTransaction:** https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction — IndexedDB reads/writes run in transactions; transaction `error`/`abort` and `error` property describe failed outcomes. Treat transaction failure distinctly from an empty read result.
- **MDN — Using IndexedDB:** https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB — unhandled request errors bubble to the transaction and can abort/roll back the transaction; inspect transaction outcome when reporting persistence.
- **W3C WCAG 2.1 — SC 4.1.3 Status Messages:** https://www.w3.org/WAI/WCAG21/Understanding/status-messages and **WAI-ARIA 1.2 — status role:** https://www.w3.org/TR/wai-aria/#status — announce advisory updates without moving focus; `role="status"` provides a polite live-region semantic.

Repository research is retained below. Treat upstream facts as date-bounded; recheck exact releases and licenses before implementation. Sources are categorized by purpose and disposition; not every item is intended for adoption.

### Priority upstream reference groups

- Agent orchestration, execution durability and policy: Microsoft Agent Framework / Semantic Kernel; CrewAI; Hatchet; Restate; DBOS; PydanticAI; Open Policy Agent; Cedar; NATS JetStream; A2A; MCP Registry/specification; OpenTelemetry GenAI conventions.
- Agent evaluation and security: promptfoo; Inspect AI; garak; adversarial prompt-injection, approval, cancellation and recovery corpora.
- Sandboxing and coding workspaces: NVIDIA OpenShell (candidate only, not installed); gVisor; Firecracker; OpenHands SDK; Agent Client Protocol; browser File System Access API; CodeGraph (dev-only candidate with artifact-checksum caveat).
- Notebook, sources and podcast: Groundcast (MIT reference workflow; provider calls may leave device); local-first notebook/research products; exact SourceRecord/BlockRef evidence chain; browser OPFS/IndexedDB and local file permissions.
- Local inference and Offline Core: WebLLM/WebGPU/OPFS, web.dev client-side AI performance. Device feasibility requires compatibility check and explicit large download; worker/header requirements are environment-specific.
- Voice: whisper.cpp, Qwen3-ASR, Vosk, Moonshine, Silero VAD/TTS, Piper, ONNX and candidates listed in voice research docs. Exact code, weights, voice and dataset license must each be checked separately.
- OCR/document ingestion: Tesseract, PaddleOCR, Surya, GLM-OCR, HunyuanOCR, GOT-OCR, dots.ocr, DeepSeek-OCR, LightOnOCR, Docling and existing parsers. Select by RU/EN/TH fixture accuracy, resources, safety and license.
- Web/document research: Firecrawl, Context.dev, browser retrieval, Crawl4AI/SearXNG and source registries are candidate adapters, not default runtime additions.
- UI/accessibility/performance: W3C WCAG 2.2, MDN/WHATWG/ARIA, web.dev and browser support tables. Treat browser API features as progressive enhancements with current fallback.
- Knowledge/memory/RAG: current FTS5 baseline, RRF, LazyGraphRAG, Graphiti, Mem0, RAG-Anything and related sources. Keep retired server-memory graph retired; do not equate a knowledge graph proposal with implementation.
- Engineering process: Harness², Claudex Loop, Everything Claude Code, Ponytail, Agent Skills spec. Borrow bounded workflows, progressive disclosure, TDD and validation; avoid wholesale installation.

### Source trust and adoption rules

- Prefer official specification/repository/release docs and model cards. Secondary reviews and benchmark claims are leads only.
- An upstream benchmark is not an aLandi benchmark. Measure against identical fixtures and target hardware before adoption.
- Verify code license, weight/model license, tokenizer, voice, dataset and asset rights independently.
- Downloaded + hashed does not mean installed; installed does not mean loaded; loaded does not mean verified end-to-end.
- Keep all owner-supplied or private-source provenance distinct from independent public research.
- The original INTEL material follows this section as historical/current research notes; keep useful source links and caveats, but do not create a second active task tracker.

---

# aLandi Intelligence / Source Register (INTEL.md)

**Review date:** 2026-11-16. Recheck upstream releases and model cards before shipping an artifact.

## Landing 2.0: source-first Notebook, Offline Core and Skill Factory — reviewed 2026-11-17

These sources were checked for architecture direction only. They do not establish aLandi implementation, device compatibility, or production readiness.

- **Groundcast** — https://github.com/rohanhong/groundcast (MIT; repository snapshot checked 2026-11-17). A small local-first reference for turning selected study materials into podcast sessions: fixed typed pipeline, claim verification against source chunks, local TTS, transcript links to page/slide/time. Its README says LLM calls leave the device to the configured provider; therefore it is a design reference, not proof of fully offline generation or a dependency recommendation. Evaluate maintenance, security, resource use and licensing before adoption.
- **web.dev — Client-side AI performance** — https://web.dev/articles/client-side-ai-performance (checked 2026-11-17). Device feasibility cannot be reliably guaranteed before download; feature-detect WebGPU, account for large model assets, warn before downloads, cache deliberately and handle interrupted transfers. Supports a staged compatibility check and explicit install flow in Offline Core; it does not justify claiming all phones can run local models.
- **WebLLM — Local Inference** — https://webllm.io/docs/guides/local-inference/ (checked 2026-11-17). Documents WebGPU inference, OPFS model caching and worker execution; SharedArrayBuffer worker mode requires appropriate COOP/COEP headers. Treat browser runtime compatibility and headers as a deployment gate, not a universal browser guarantee.
- **Agent Skills specification** — https://agentskills.io/specification (checked 2026-11-17). Defines a portable skill directory with required SKILL.md YAML frontmatter and optional scripts/references/assets; allowed-tools is experimental and client support varies. aLandi Factory must add its own provenance, security scanning, eval, immutable version and approval gates; a Skill manifest is not a runtime permission grant.

**Disposition:** retain these as upstream candidates in the Landing 2.0 architecture. Do not install dependencies, download weights, ship voices, activate network access, or grant tools based on this research alone. Check exact releases, model/voice/data licences, hashes, hardware and RU/EN/TH evals before selecting artifacts.

## Coder runtime and engineering workflow candidates — reviewed 2026-11-17

These are upstream findings and design candidates, not proof of aLandi integration or target-host suitability.

- **[NVIDIA OpenShell v0.1.8](https://github.com/NVIDIA/OpenShell/releases/tag/v0.1.8)** — Apache-2.0; published 2026-11-10. Upstream describes kernel-enforced filesystem/syscall/network policy and formal policy-change review. The release fixes fail-closed symlink policy handling and credential placement, among other lifecycle and logging issues. The repository already contains a pinned v0.1.8 acquisition manifest and checksum/size validation workflow for Ubuntu 24.04 x86_64. Keep `CANDIDATE_NOT_INSTALLED`: host prerequisites, policy migration, credential injection, telemetry opt-out (`OPENSHELL_TELEMETRY_ENABLED=false`), escape testing and host compatibility must be verified before any install. The acquisition workflow only stages and hashes artifacts; it does not install or activate them. Sources: [v0.1.8 release notes](https://github.com/NVIDIA/OpenShell/releases/tag/v0.1.8), [upstream README](https://github.com/NVIDIA/OpenShell/blob/v0.1.8/README.md).
- **[CodeGraph](https://github.com/Cleboost/codegraph-rs)** — MIT; upstream stable release v1.2.0 dated 2026-07-07. Small Rust/Tree-sitter index using SQLite FTS5 and MCP for symbols, callers/callees, impact and context; official workflow publishes Linux x86_64 musl artifacts. Candidate for local repository navigation, not a production dependency: the reviewed release asset did not provide an independently published archive checksum, adoption is limited, and upstream benchmark claims are not aLandi measurements. Do not run an unverified binary or treat a CI artifact digest as the release tarball SHA. Sources: [repository](https://github.com/Cleboost/codegraph-rs), [v1.2.0 release](https://github.com/Cleboost/codegraph-rs/releases/tag/v1.2.0), [release workflow](https://github.com/Cleboost/codegraph-rs/blob/9d45aee862f2904ea45390e4d132b6eace927f01/.github/workflows/release.yml).
- **[Cortex workspace v3.5.0](https://github.com/enbattle/cortex-workspace)** — MIT; upstream release dated 2026-10-13. Useful practices: spec-first clarification, separate test-first implementation and read-only review, test/fixture locks and evidence-driven retrospectives. README reports only one real-repository pilot, notes stronger role separation is enforced only in one agent adapter, and describes a comparatively heavy six-stage process. Adopt lightweight practices; do not install the harness wholesale or treat it as a security boundary. Source: [repository and limits](https://github.com/enbattle/cortex-workspace).
- **[Agent Client Protocol](https://github.com/zed-industries/agent-client-protocol)** — stable wire protocol v1. JSON-RPC sessions standardize agent progress, tool-call lifecycle and permission requests. Consider as future Coder/UI interoperability; do not build an ACP layer before execution, sandbox policy and task contracts exist. Source: [protocol repository](https://github.com/zed-industries/agent-client-protocol).

**aLandi disposition:** first low-risk improvement is to bind a bounded set of trusted, repository-owned Skills to the existing non-executing Coder profile. Skills do not grant tools. Sandbox runtime, code index, MCP adapters, database connectors and editable workspace execution remain separate candidates with explicit license, checksum, resource, approval and escape-test gates.

## Browser automation: fast DOM coverage vs visual fidelity

- [Lightpanda official documentation](https://lightpanda.io/docs/quickstart/): Lightpanda is a JavaScript-capable headless browser with CDP/Playwright/Puppeteer compatibility. Its API/Web-platform coverage is still partial; it deliberately does not perform graphical rendering.
- [Lightpanda 1.0 WebDriver benchmark (2026-10-06)](https://lightpanda.io/blog/posts/speed-up-your-selenium-tests): the upstream benchmark reports 43/66 Selenium documentation tests passing; on the 43 tests passing in both engines, Lightpanda was 2.6x faster sequentially and 4.4x faster with eight parallel workers, with lower memory use. These are upstream measurements, not aLandi measurements.
- **aLandi disposition:** use Lightpanda as the fast JavaScript/DOM interaction smoke candidate; do not use it to claim CSS layout, viewport geometry, screenshot, touch-target, overflow or real-device coverage. Keep the existing Chromium suite as an opt-in visual/layout regression tool, not a per-commit gate. No browser package is part of the shipped app runtime.
- **Acceptance before promotion:** run the same bounded aLandi interaction cases in Lightpanda and Chromium, compare pass/fail coverage and wall-clock time on the same runner, document unsupported APIs, and retain Chromium for assertions that require actual layout. A faster engine is not an equivalent replacement when it omits rendering.

## Voice and model licensing

- Moonshine upstream license terms: https://github.com/moonshine-ai/moonshine/blob/main/LICENSE
  - Upstream states English models and streaming models default to MIT. Certain legacy non-streaming non-English models are exceptions; the list in upstream LICENSE is exhaustive. TTS/G2P assets have separate terms. Record the exact artifact SHA before use.
- Vosk API source: https://github.com/alphacep/vosk-api (Apache-2.0 code).
- Vosk model catalogue: https://alphacephei.com/vosk/models
  - The catalogue lists vosk-model-small-ru-0.22 as Apache 2.0 and approximately 45 MB. The downloaded archive checksum still has to be verified and stored in the manifest.
- Silero VAD: https://github.com/snakers4/silero-vad and https://github.com/snakers4/silero-vad/blob/master/LICENSE
  - Upstream code is MIT. Record the exact ONNX model hash separately.
- Silero TTS/model collection: https://github.com/snakers4/silero-models and https://github.com/snakers4/silero-models/wiki/Licensing-and-Tiers
  - The upstream licensing wiki describes its Community Edition STT models as non-commercial and Enterprise as separately licensed. Do not infer one universal SPDX identifier for every Silero artifact or assume the VAD license extends to TTS; confirm the exact selected model and model card/terms with the rights holder before use.
- Current Piper engine: https://github.com/OHF-Voice/piper1-gpl and https://github.com/OHF-Voice/piper1-gpl/docs/VOICES.md
  - Current package metadata identifies the engine as GPL-3.0-or-later. Each voice has a separate MODEL_CARD and may be more restrictive. The archived rhasspy/piper MIT license does not prove the current engine or any voice has MIT terms.
- ONNX standard: https://github.com/onnx/onnx (Apache-2.0). Runtime and model artifact licenses are tracked separately from the ONNX format.
- PyO3 native bridge: https://github.com/PyO3/pyo3 (dual MIT/Apache-2.0).

## Tool and security contracts

- JSON Schema validator, version/license: https://pypi.org/project/jsonschema/ (MIT; current pinned dependency is 4.26.0 in gateway requirements).
- OAuth security BCP: https://www.rfc-editor.org/rfc/rfc9700.html
- Google OAuth web-server flow: https://developers.google.com/identity/protocols/oauth2/web-server
- JSON Patch: https://www.rfc-editor.org/rfc/rfc6902.html
- Microsoft LazyGraphRAG: https://www.microsoft.com/en-us/research/blog/lazygraphrag-setting-a-new-standard-for-quality-and-cost/
  - Current retrieval implementation remains SQLite FTS5 + lexical concept graph. It is not a claim of complete LazyGraphRAG parity.
- SSRF guidance: https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
  - DNS results must all be checked and the connection must pin a validated address; a one-time URL string check alone is insufficient.

## Observability and package tooling

- OpenTelemetry Python official docs: https://opentelemetry.io/docs/languages/python/instrumentation/
  - Traces/metrics are stable; logs support is still described as development in the docs. Keep exporter disabled by default and use local collector unless privacy/security explicitly approves a remote endpoint.
- Vulture project: https://github.com/jendrikseipp/vulture and https://pypi.org/project/vulture/
  - Static analysis can produce false positives for framework callbacks and dynamic use; publish a report, do not automatically delete.
- orjson: https://github.com/ijl/orjson and https://pypi.org/project/orjson/
  - Current license expression includes MPL-2.0 AND (Apache-2.0 OR MIT). A serialization speed claim needs representative benchmark data, and licensing must be included in provenance.
- uv: https://docs.astral.sh/uv/ and https://github.com/astral-sh/uv
  - The project does not yet commit a generated uv.lock. CI must not migrate to uv sync --locked until the lock has been generated with registry access and reviewed.
- OCI shape/product details and availability: https://www.oracle.com/cloud/compute/ and https://www.oracle.com/cloud/free/
  - Availability, free-tier quotas, regional capacity and pricing must be rechecked in the account/region. This repo did not provision a VM.
- DigitalPlat Dev / FreeDomain terms: https://www.digitalplat.org/
  - Treat free-domain eligibility, renewal, ownership and DNS options as subject to current provider terms; this project did not register or modify a domain.

## Decision rule

License declarations are not inherited across engine/model/voice/data. Every distributable artifact records upstream URL, exact version, license/SPDX identifier, SHA-256, commercial/redistribution state, attribution obligations and approval. Missing data means not shipped.

## Media generation API status — reviewed 2026-10-24

- OpenAI Image API / Responses image_generation tool: current official guide describes image generations and edits through the Image API, and multi-turn image tool through Responses. This is not the existing chat-completions endpoint; requires server-side secret handling and may require organization verification. Sources: https://developers.openai.com/api/docs/guides/image-generation and https://developers.openai.com/api/docs/guides/tools-image-generation.
- OpenAI Sora 2 / Videos API: official current API pages state the models and Videos API were shut down on 2026-09-24 and no one-to-one replacement API is available. Do not implement the retired endpoint. Source: https://developers.openai.com/api/docs/guides/video-generation.
- Runway Dev API: official docs list async generation tasks, including Gen-4.5 text-to-video and image-to-video; requires API key and required X-Runway-Version header. Source: https://docs.dev.runwayml.com/api/ and https://docs.dev.runwayml.com/guides/using-the-api/.
- Luma Agents API: current docs describe Ray 3.2 video generation/edit/reframe. Source: https://docs.agents.lumalabs.ai/guides/videos/.
- Google Vertex AI Veo: official API reference lists Veo 3.1 models and long-running video generation; needs Google Cloud project, IAM and billing/storage setup. Source: https://docs.cloud.google.com/vertex-ai/generative-ai/docs/model-reference/veo-video-generation.
- Browser audio: MDN MediaRecorder is broadly supported for recording a MediaStream, while getUserMedia requires HTTPS and explicit microphone permission. Web Speech recognition is not consistently supported; default recognition may send audio to a remote service. On-device recognition requires supported browser/language packs. Sources: https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder, https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia, https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API.
- Mobile viewport: VisualViewport reports visual viewport dimensions/offset/scale and resize events; keyboard behavior differs between visual and layout viewport. Keep zoom accessibility enabled; use responsive viewport and 16px mobile input, not maximum-scale/user-scalable=no. Sources: https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport and https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport.

These are source checks, not provider-account tests. No provider was called, no billable media job was submitted, and no key/account access was verified.

## File picker and long-press behavior — reviewed 2026-10-24

- MDN documents that omitting the HTML file input accept attribute leaves the picker unrestricted; multiple allows multi-file selection. The accept attribute is only a selection hint and is not a security or type-validation boundary. Sources: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/file and https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/accept.
- MDN documents pointer lifecycle events including pointerdown, pointerup, and pointercancel. Long-press UIs should clear timers on cancel and keep targets large enough for touch. Source: https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events.
- aLandi PR #35 therefore keeps the native file chooser unrestricted but validates content type/size after selection; the application currently extracts selected text, images and a few video frames. PDF/Office/binary parsers are not implemented yet; such files are explicitly rejected rather than being silently sent as names or untrusted blobs.
- These docs are platform reference checks. Browser E2E uses mocked API endpoints; no real provider or private gateway is called.


## Sidebar, disclosure and contextual action patterns — reviewed 2026-11-15

This review is scoped to the aLandi Projects/Chats sidebar and project-row actions; it is not a full revalidation of the external URL inventory.

- **Apple Human Interface Guidelines — Sidebars:** a sidebar navigates between app areas or top-level collections such as folders/playlists; it consumes substantial vertical and horizontal space, so choose a compact alternative when space is limited. Adaptation: retain Projects and Chats as clear top-level collections and keep the sidebar hide/show affordance available. https://developer.apple.com/design/human-interface-guidelines/sidebars
- **W3C WAI-ARIA Authoring Practices — Disclosure:** the canonical APG pattern uses a button, exposes aria-expanded, optionally aria-controls, and supports Enter/Space. aLandi currently uses native details/summary for row action disclosure; if this is replaced with custom disclosure markup, implement the full APG button contract. Do not turn the project list into an ARIA tree/menu without implementing that interaction contract. https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
- **GitHub Primer — ActionMenu:** an action menu is a trigger plus an overlay containing action-list items; it can be opened from a button/icon button or a contextual list-item action. Adaptation: reuse the existing fixed-position chat action-list overlay for project rows; retain normal button semantics and Escape/outside dismissal. https://primer.style/product/components/action-menu/
- **Microsoft Fluent 2 — Drawer:** reserve modal overlays for focused tasks; avoid stacking multiple modal drawers and use a lighter popover for brief contextual information/actions. Adaptation: project row actions stay in an anchored non-modal overlay; editing remains the existing single project dialog. https://fluent2.microsoft.design/components/web/react/core/drawer/usage
- **Singapore Government Design System — Sidebar:** documents optional upper/lower slots around the main navigation, collapsible/persistent/overlay variants, active-item state, and overlay behavior below 768px; below 512px its example hides the scrim and uses a full-width sidebar. Adaptation: preserve a distinct scrollable navigation region and the fixed create-chat action; do not claim a custom tree keyboard model. https://designsystem.tech.gov.sg/components/sidebar

**Implementation boundary:** these are interaction-pattern references, not a mandate to import React libraries. aLandi remains the existing HTML/CSS/JavaScript client. No third-party UI dependency was added.


## Consolidated external source inventory (snapshot: 2026-11-04)

This is the single navigational inventory for external upstreams referenced by the curated project source lists. The original catalogs remain the evidence/context records; this table deduplicates exact URLs and records where each reference was found. A link is **not** an adoption, license approval, verified current state, or download authorization. Recheck upstream version, exact artifact/model/voice license, checksum, redistribution terms and relevance before obtaining or shipping files.

**Catalog coverage:** `INTEL.md`; `INTEL.md`; `INTEL.md`; `docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md`; `docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md`; research catalogs in PR #125 (Agent Studio), #128 (Agent Workforce/VERT), #129 (Voice 2.0), #130 (Deep Research 2.0), plus open-source feature extraction and multimodal research branches. Source docs are not merged into main by this register.

**Snapshot extraction:** 257 distinct URLs, deduplicated from curated Markdown links and raw URLs in INTEL; provenance column records catalog(s). This is a link inventory, not a claim that every referenced upstream has been independently revalidated today.

| Source / resource | Canonical URL | Found in |
|---|---|---|
| - Browser audio: MDN MediaRecorder is broadly supported for recording a MediaStream, while getUserMedia requires HTTPS and explicit microphone permission. Web Speech recognition is not consistently supported; default recognition may send audio to a remote service. On-device recognition requires supported browser/language packs. Sources: | <https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder> | INTEL.md |
| - Browser audio: MDN MediaRecorder is broadly supported for recording a MediaStream, while getUserMedia requires HTTPS and explicit microphone permission. Web Speech recognition is not consistently supported; default recognition may send audio to a remote service. On-device recognition requires supported browser/language packs. Sources: | <https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia> | INTEL.md |
| - Browser audio: MDN MediaRecorder is broadly supported for recording a MediaStream, while getUserMedia requires HTTPS and explicit microphone permission. Web Speech recognition is not consistently supported; default recognition may send audio to a remote service. On-device recognition requires supported browser/language packs. Sources: | <https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API> | INTEL.md |
| - Current Piper engine:  and | <https://github.com/OHF-Voice/piper1-gpl> | INTEL.md |
| - Current Piper engine:  and | <https://github.com/OHF-Voice/piper1-gpl/docs/VOICES.md> | INTEL.md |
| - DigitalPlat Dev / FreeDomain terms: | <https://www.digitalplat.org/> | INTEL.md |
| - Google OAuth web-server flow: | <https://developers.google.com/identity/protocols/oauth2/web-server> | INTEL.md |
| - Google Vertex AI Veo: official API reference lists Veo 3.1 models and long-running video generation; needs Google Cloud project, IAM and billing/storage setup. Source: | <https://docs.cloud.google.com/vertex-ai/generative-ai/docs/model-reference/veo-video-generation> | INTEL.md |
| - JSON Patch: | <https://www.rfc-editor.org/rfc/rfc6902.html> | INTEL.md |
| - JSON Schema validator, version/license:  (MIT; current pinned dependency is 4.26.0 in gateway requirements). | <https://pypi.org/project/jsonschema/> | INTEL.md |
| - Luma Agents API: current docs describe Ray 3.2 video generation/edit/reframe. Source: | <https://docs.agents.lumalabs.ai/guides/videos/> | INTEL.md |
| - MDN documents pointer lifecycle events including pointerdown, pointerup, and pointercancel. Long-press UIs should clear timers on cancel and keep targets large enough for touch. Source: | <https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events> | INTEL.md |
| - MDN documents that omitting the HTML file input accept attribute leaves the picker unrestricted; multiple allows multi-file selection. The accept attribute is only a selection hint and is not a security or type-validation boundary. Sources:  and | <https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/file> | INTEL.md |
| - MDN documents that omitting the HTML file input accept attribute leaves the picker unrestricted; multiple allows multi-file selection. The accept attribute is only a selection hint and is not a security or type-validation boundary. Sources:  and | <https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/accept> | INTEL.md |
| - Microsoft LazyGraphRAG: | <https://www.microsoft.com/en-us/research/blog/lazygraphrag-setting-a-new-standard-for-quality-and-cost/> | INTEL.md |
| - Mobile viewport: VisualViewport reports visual viewport dimensions/offset/scale and resize events; keyboard behavior differs between visual and layout viewport. Keep zoom accessibility enabled; use responsive viewport and 16px mobile input, not maximum-scale/user-scalable=no. Sources:  and | <https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport> | INTEL.md |
| - Mobile viewport: VisualViewport reports visual viewport dimensions/offset/scale and resize events; keyboard behavior differs between visual and layout viewport. Keep zoom accessibility enabled; use responsive viewport and 16px mobile input, not maximum-scale/user-scalable=no. Sources:  and | <https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport> | INTEL.md |
| - Moonshine upstream license terms: | <https://github.com/moonshine-ai/moonshine/blob/main/LICENSE> | INTEL.md |
| - OAuth security BCP: | <https://www.rfc-editor.org/rfc/rfc9700.html> | INTEL.md |
| - OCI shape/product details and availability:  and | <https://www.oracle.com/cloud/compute/> | INTEL.md |
| - OCI shape/product details and availability:  and | <https://www.oracle.com/cloud/free/> | INTEL.md |
| - ONNX standard:  (Apache-2.0). Runtime and model artifact licenses are tracked separately from the ONNX format. | <https://github.com/onnx/onnx> | INTEL.md |
| - OpenAI Image API / Responses image_generation tool: current official guide describes image generations and edits through the Image API, and multi-turn image tool through Responses. This is not the existing chat-completions endpoint; requires server-side secret handling and may require organization verification. Sources:  and | <https://developers.openai.com/api/docs/guides/image-generation> | INTEL.md |
| - OpenAI Image API / Responses image_generation tool: current official guide describes image generations and edits through the Image API, and multi-turn image tool through Responses. This is not the existing chat-completions endpoint; requires server-side secret handling and may require organization verification. Sources:  and | <https://developers.openai.com/api/docs/guides/tools-image-generation> | INTEL.md |
| - OpenAI Sora 2 / Videos API: official current API pages state the models and Videos API were shut down on 2026-09-24 and no one-to-one replacement API is available. Do not implement the retired endpoint. Source: | <https://developers.openai.com/api/docs/guides/video-generation> | INTEL.md |
| - OpenTelemetry Python official docs: | <https://opentelemetry.io/docs/languages/python/instrumentation/> | INTEL.md |
| - orjson:  and | <https://github.com/ijl/orjson> | INTEL.md |
| - orjson:  and | <https://pypi.org/project/orjson/> | INTEL.md |
| - PyO3 native bridge:  (dual MIT/Apache-2.0). | <https://github.com/PyO3/pyo3> | INTEL.md |
| - Runway Dev API: official docs list async generation tasks, including Gen-4.5 text-to-video and image-to-video; requires API key and required X-Runway-Version header. Source:  and | <https://docs.dev.runwayml.com/api/> | INTEL.md |
| - Runway Dev API: official docs list async generation tasks, including Gen-4.5 text-to-video and image-to-video; requires API key and required X-Runway-Version header. Source:  and | <https://docs.dev.runwayml.com/guides/using-the-api/> | INTEL.md |
| - Silero TTS/model collection:  and | <https://github.com/snakers4/silero-models> | INTEL.md |
| - Silero TTS/model collection:  and | <https://github.com/snakers4/silero-models/wiki/Licensing-and-Tiers> | INTEL.md |
| - Silero VAD:  and | <https://github.com/snakers4/silero-vad> | INTEL.md |
| - Silero VAD:  and | <https://github.com/snakers4/silero-vad/blob/master/LICENSE> | INTEL.md |
| - SSRF guidance: | <https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html> | INTEL.md |
| - uv:  and | <https://docs.astral.sh/uv/> | INTEL.md |
| - uv:  and | <https://github.com/astral-sh/uv> | INTEL.md |
| - Vosk API source:  (Apache-2.0 code). | <https://github.com/alphacep/vosk-api> | INTEL.md |
| - Vosk model catalogue: | <https://alphacephei.com/vosk/models> | INTEL.md |
| - Vulture project:  and | <https://github.com/jendrikseipp/vulture> | INTEL.md |
| - Vulture project:  and | <https://pypi.org/project/vulture/> | INTEL.md |
| A2A | <https://a2a-protocol.org/latest/specification/> | PR #125 · Agent Studio research; PR #128 · Agent Workforce research; PR #130 · Deep Research research |
| ACP | <https://agentclientprotocol.com/protocol/v2/overview> | PR #125 · Agent Studio research |
| AG-UI | <https://docs.ag-ui.com/spec/1.0> | PR #125 · Agent Studio research; PR #128 · Agent Workforce research; PR #130 · Deep Research research |
| AG-UI spec | <https://docs.ag-ui.com/> | PR #128 · Agent Workforce research |
| AG2 | <https://github.com/ag2ai/ag2> | PR #125 · Agent Studio research |
| Agent Skills | <https://agentskills.io/> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md |
| Agent Skills specification | <https://agentskills.io/specification> | INTEL.md; PR #125 · Agent Studio research; PR #128 · Agent Workforce research; PR #130 · Deep Research research |
| Agent-Reach | <https://github.com/Panniantong/Agent-Reach> | INTEL.md; PR #125 · Agent Studio research |
| AgentScope | <https://github.com/agentscope-ai/agentscope> | PR #125 · Agent Studio research |
| AgentTeams | <https://github.com/agentscope-ai/AgentTeams> | PR #128 · Agent Workforce research |
| AI Engineering from Scratch | <https://github.com/rohitg00/ai-engineering-from-scratch> | INTEL.md |
| AirLLM | <https://github.com/lyogavin/airllm> | INTEL.md; PR #125 · Agent Studio research |
| Alertmanager | <https://github.com/prometheus/alertmanager> | INTEL.md |
| Anything-to-Skill | <https://github.com/asale-ai/anything-to-skill> | PR #125 · Agent Studio research |
| AppFlowy | <https://github.com/AppFlowy-IO/AppFlowy> | INTEL.md |
| Argo CD | <https://github.com/argoproj/argo-cd> | INTEL.md |
| ASR4ALL-L | <https://huggingface.co/futo-org/asr4all-l> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |
| ASR4ALL-S | <https://huggingface.co/futo-org/asr4all-s> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |
| AutoGen → Microsoft Agent Framework migration | <https://learn.microsoft.com/en-us/agent-framework/migration-guide/from-autogen/> | PR #125 · Agent Studio research |
| AutoGPT | <https://github.com/Significant-Gravitas/AutoGPT> | INTEL.md |
| Awesome Agentic Patterns | <https://github.com/nibzard/awesome-agentic-patterns> | PR #125 · Agent Studio research |
| Awesome Agentic Patterns | <https://agentic-patterns.com/> | PR #125 · Agent Studio research |
| Awesome Agents | <https://github.com/kyrolabs/awesome-agents> | PR #125 · Agent Studio research |
| Awesome Compose | <https://github.com/docker/awesome-compose> | INTEL.md |
| Awesome Harness Engineering | <https://github.com/ai-boost/awesome-harness-engineering> | PR #125 · Agent Studio research |
| Berkeley Function-Calling Leaderboard | <https://gorilla.cs.berkeley.edu/leaderboard.html> | PR #125 · Agent Studio research |
| Book-to-Skill | <https://github.com/virgiliojr94/book-to-skill> | PR #125 · Agent Studio research |
| book-to-skill v1.3.0 | <https://github.com/virgiliojr94/book-to-skill/releases/tag/v1.3.0> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md |
| Browser Use | <https://github.com/browser-use/browser-use> | PR #125 · Agent Studio research |
| Bruno | <https://github.com/usebruno/bruno> | INTEL.md |
| Cactus Needle | <https://github.com/cactus-compute/needle> | INTEL.md; PR #125 · Agent Studio research |
| CAMEL-AI | <https://github.com/camel-ai/camel> | PR #125 · Agent Studio research |
| Canary 180M Flash | <https://huggingface.co/nvidia/canary-180m-flash> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |
| Cedar | <https://docs.cedarpolicy.com/> | PR #125 · Agent Studio research |
| checkpointers | <https://docs.langchain.com/oss/python/langgraph/checkpointers> | PR #125 · Agent Studio research |
| Claudex Loop | <https://github.com/chaseai-yt/claudex-loop> | INTEL.md |
| CLI-Anything | <https://github.com/HKUDS/CLI-Anything> | INTEL.md; PR #125 · Agent Studio research |
| Colibri | <https://github.com/JustVugg/colibri> | PR #128 · Agent Workforce research |
| Comfy API v2 | <https://docs.comfy.org/api-reference/v2/overview> | PR #130 · Deep Research research |
| Coucou | <https://github.com/Louis-CFM/coucou> | PR #125 · Agent Studio research |
| CrewAI | <https://docs.crewai.com/en/index> | PR #125 · Agent Studio research |
| DBOS | <https://docs.dbos.dev/architecture> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md; PR #125 · Agent Studio research |
| DBOS Durable Execution | <https://docs.dbos.dev/> | PR #128 · Agent Workforce research |
| DBX | <https://github.com/t8y2/dbx> | PR #125 · Agent Studio research |
| DeepSeek-OCR / DeepSeek-OCR2 | <https://github.com/deepseek-ai/DeepSeek-OCR> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |
| DeerFlow 2.0 | <https://github.com/bytedance/deer-flow> | PR #128 · Agent Workforce research |
| Developer Roadmap | <https://github.com/kamranahmedse/developer-roadmap> | INTEL.md |
| DevOps Exercises | <https://github.com/bregman-arie/devops-exercises> | INTEL.md |
| Distil-Whisper | <https://github.com/huggingface/distil-whisper> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |
| Docker sandbox | <https://docs.openhands.dev/openhands/usage/sandboxes/docker> | PR #125 · Agent Studio research |
| Docling supported formats | <https://docling-project.github.io/docling/usage/supported_formats/> | PR #130 · Deep Research research |
| dots.ocr → dots.mocr | <https://github.com/studio-dots-ai/dots.ocr> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |
| DrawDB | <https://github.com/drawdb-io/drawdb> | INTEL.md |
| dsh-our-free-model | <https://github.com/ebony-vinyl/dsh-our-free-model> | INTEL.md; PR #125 · Agent Studio research |
| dsh-our-free-model | <https://github.com/Ebony-Vinyl/dsh-our-free-model> | PR #128 · Agent Workforce research |
| EoT Bench | <https://github.com/livekit/eot-bench> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md |
| Every App | <https://github.com/every-app/every-app> | INTEL.md |
| Everything Claude Code / ECC | <https://github.com/affaan-m/ECC> | INTEL.md; PR #125 · Agent Studio research; PR #128 · Agent Workforce research |
| File System Access API draft | <https://wicg.github.io/file-system-access/> | PR #130 · Deep Research research |
| Firecracker jailer | <https://github.com/firecracker-microvm/firecracker/blob/master/docs/jailer.md> | PR #125 · Agent Studio research |
| Free Programming Books | <https://github.com/EbookFoundation/free-programming-books> | INTEL.md |
| GAIA | <https://huggingface.co/gaia-benchmark> | PR #125 · Agent Studio research |
| garak | <https://docs.garak.ai/garak/> | PR #125 · Agent Studio research |
| GitIngest | <https://github.com/coderamp-labs/gitingest> | INTEL.md |
| GitMCP | <https://github.com/idosal/git-mcp> | INTEL.md |
| GitReverse | <https://github.com/filiksyos/gitreverse> | INTEL.md |
| GLM-OCR | <https://github.com/zai-org/glm-ocr> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |
| Google ADK | <https://google.github.io/adk-docs/> | PR #125 · Agent Studio research |
| Google Online Boutique | <https://github.com/GoogleCloudPlatform/microservices-demo> | INTEL.md |
| google/adk-python | <https://github.com/google/adk-python> | PR #125 · Agent Studio research |
| Goose | <https://github.com/block/goose> | PR #128 · Agent Workforce research |
| GOT-OCR 2.0 | <https://github.com/Ucas-HaoranWei/GOT-OCR2.0> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |
| GPT Pilot | <https://github.com/Pythagora-io/gpt-pilot> | PR #128 · Agent Workforce research |
| Graphify | <https://github.com/Graphify-Labs/graphify> | INTEL.md |
| Graphiti | <https://github.com/getzep/graphiti> | PR #125 · Agent Studio research |
| Grok Register | <https://github.com/AaronL725/grok-register> | PR #125 · Agent Studio research |
| gVisor security model | <https://gvisor.dev/docs/architecture_guide/security/> | PR #125 · Agent Studio research |
| Harness² | <https://github.com/google-research/harness2> | INTEL.md; PR #125 · Agent Studio research |
| Harper | <https://github.com/Automattic/harper> | INTEL.md |
| Hatchet durable tasks | <https://docs.hatchet.run/v1/durable-tasks> | PR #125 · Agent Studio research |
| Hermes Agent | <https://github.com/NousResearch/hermes-agent> | PR #125 · Agent Studio research |
| Hive | <https://github.com/aden-hive/hive> | PR #128 · Agent Workforce research |
| Hive Apache-2.0 license | <https://github.com/aden-hive/hive/blob/main/LICENSE> | PR #128 · Agent Workforce research |
| Hono | <https://github.com/honojs/hono> | INTEL.md |
| Hugging Face smolagents | <https://huggingface.co/docs/smolagents/examples/multiagents> | PR #125 · Agent Studio research |
| Hugging Face Transformers | <https://github.com/huggingface/transformers> | INTEL.md |
| HunyuanOCR-1.5 | <https://github.com/Tencent-Hunyuan/HunyuanOCR> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |
| HyperFrames | <https://github.com/heygen-com/hyperframes> | PR #125 · Agent Studio research |
| Impeccable | <https://github.com/pbakaus/impeccable> | PR #125 · Agent Studio research |
| Inspect AI | <https://inspect.aisi.org.uk/> | PR #125 · Agent Studio research |
| Jev Ultrafast | <https://github.com/browser-use/jev-ultrafast> | PR #125 · Agent Studio research |
| josstei/maestro-orchestrate | <https://github.com/josstei/maestro-orchestrate> | PR #125 · Agent Studio research |
| Kev-4B | <https://benchlm.ai/compare/glm-5-3-flash-vs-kev-4b> | INTEL.md |
| Kubernetes Examples | <https://github.com/kubernetes/examples> | INTEL.md |
| Langfuse tracing | <https://langfuse.com/docs/observability/get-started> | PR #125 · Agent Studio research |
| LangGraph | <https://docs.langchain.com/oss/python/langgraph/graph-api> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md |
| LangGraph docs | <https://docs.langchain.com/oss/python/langgraph/overview> | PR #125 · Agent Studio research; PR #128 · Agent Workforce research |
| Letta | <https://docs.letta.com/> | PR #125 · Agent Studio research |
| LightOnOCR-3-4B | <https://huggingface.co/lightonai/LightOnOCR-3-4B> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |
| LiveKit Agent speech/audio | <https://docs.livekit.io/agents/multimodality/audio/> | PR #129 · Voice research; PR #130 · Deep Research research |
| LiveKit Agents | <https://github.com/livekit/agents> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md; PR #129 · Voice research |
| LiveKit turn handling | <https://docs.livekit.io/agents/logic/turns/> | PR #129 · Voice research; PR #130 · Deep Research research |
| llama.cpp server | <https://github.com/ggml-org/llama.cpp> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md |
| Magentic-One paper | <https://arxiv.org/html/2411.04468> | PR #125 · Agent Studio research |
| MagpieTTS 357M | <https://huggingface.co/nvidia/magpie_tts_multilingual_357m> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md |
| MarkItDown | <https://github.com/microsoft/markitdown> | PR #130 · Deep Research research |
| MCP | <https://modelcontextprotocol.io/specification/2026-07-28> | PR #125 · Agent Studio research |
| MCP specification | <https://modelcontextprotocol.io/specification> | PR #125 · Agent Studio research; PR #128 · Agent Workforce research; PR #130 · Deep Research research |
| MCP-Scan | <https://invariantlabs-ai.github.io/docs/mcp-scan/> | PR #125 · Agent Studio research |
| MDN OPFS | <https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system> | PR #130 · Deep Research research |
| Mem0 | <https://docs.mem0.ai/> | PR #125 · Agent Studio research |
| memvid | <https://github.com/memvid/memvid> | INTEL.md |
| MetaGPT | <https://github.com/FoundationAgents/MetaGPT> | PR #125 · Agent Studio research |
| Microsoft Agensh | <https://github.com/microsoft/Agensh> | PR #128 · Agent Workforce research |
| Microsoft Agent Framework | <https://github.com/microsoft/agent-framework> | PR #125 · Agent Studio research |
| Microsoft Research project | <https://aka.ms/magentic-one> | PR #125 · Agent Studio research |
| Minikube | <https://github.com/kubernetes/minikube> | INTEL.md |
| MIT license | <https://github.com/bytedance/deer-flow/blob/main/LICENSE> | PR #128 · Agent Workforce research |
| Moonshine Voice | <https://github.com/moonshine-ai/moonshine> | INTEL.md; docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |
| multi-agent routing | <https://docs.openclaw.ai/concepts/multi-agent/> | PR #125 · Agent Studio research |
| NaiboWang/EasySpider | <https://github.com/NaiboWang/EasySpider> | INTEL.md |
| Nanochat | <https://github.com/karpathy/nanochat> | PR #128 · Agent Workforce research |
| Nemotron 3.5 ASR 0.6B | <https://huggingface.co/nvidia/nemotron-3.5-asr-streaming-0.6b> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md; PR #129 · Voice research |
| NemotronLabs VoiceChat 11B | <https://huggingface.co/nvidia/NVIDIA-NemotronLabs-VoiceChat-11B> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md; PR #129 · Voice research |
| NVIDIA Nemotron Streaming ASR | <https://build.nvidia.com/nvidia/nemotron-asr-streaming/modelcard> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |
| NVIDIA OpenShell | <https://github.com/NVIDIA/OpenShell> | PR #125 · Agent Studio research |
| obra/superpowers | <https://github.com/obra/superpowers> | INTEL.md |
| Octos | <https://github.com/octos-org/octos> | PR #128 · Agent Workforce research |
| official notice | <https://github.blog/changelog/2026-09-23-node-20-is-no-longer-available-in-github-actions/> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md |
| Official runtime | <https://github.com/NVIDIA/NeMo-Speech.cpp> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md |
| Open Multi-Agent (OMA) | <https://github.com/open-multi-agent/open-multi-agent> | PR #128 · Agent Workforce research |
| Open Notebook | <https://github.com/lfnovo/open-notebook> | INTEL.md |
| Open Policy Agent | <https://openpolicyagent.org/docs> | PR #125 · Agent Studio research |
| Open-Generative-AI | <https://github.com/Anil-matcha/Open-Generative-AI> | INTEL.md; PR #125 · Agent Studio research |
| OpenAI Agents SDK | <https://openai.github.io/openai-agents-python/> | PR #125 · Agent Studio research; PR #128 · Agent Workforce research |
| OpenClaw skills and channels | <https://docs.openclaw.ai/concepts/features> | PR #125 · Agent Studio research |
| OpenClaw subagents | <https://docs.openclaw.ai/subagents> | PR #125 · Agent Studio research |
| OpenHands SDK | <https://docs.openhands.dev/sdk/arch/overview> | PR #125 · Agent Studio research |
| OpenMAIC | <https://github.com/THU-MAIC/OpenMAIC> | INTEL.md; PR #125 · Agent Studio research |
| OpenTelemetry GenAI conventions | <https://opentelemetry.io/docs/specs/semconv/gen-ai/> | PR #125 · Agent Studio research |
| OpenWOP v2 | <https://openwop.dev/spec/v2/> | PR #125 · Agent Studio research |
| orchestration guide | <https://developers.openai.com/api/docs/guides/agents/orchestration> | PR #125 · Agent Studio research |
| OWASP Agentic Top 10 2026 | <https://genai.owasp.org/download/52117/> | PR #125 · Agent Studio research |
| PaddleOCR-VL-1.6 | <https://huggingface.co/PaddlePaddle/PaddleOCR-VL-1.6> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |
| paper | <https://arxiv.org/pdf/2609.21967.pdf> | PR #129 · Voice research |
| paper arXiv:2609.26781 | <https://arxiv.org/abs/2609.26781> | PR #128 · Agent Workforce research |
| Paperclip | <https://github.com/paperclipai/paperclip> | PR #125 · Agent Studio research |
| PentAGI | <https://github.com/vxcontrol/pentagi> | INTEL.md |
| PinchTab | <https://github.com/pinchtab/pinchtab> | PR #125 · Agent Studio research |
| Pipecat | <https://github.com/pipecat-ai/pipecat> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md; PR #129 · Voice research |
| Pipecat documentation | <https://docs.pipecat.ai/> | PR #129 · Voice research; PR #130 · Deep Research research |
| Plandex | <https://github.com/plandex-ai/plandex> | PR #128 · Agent Workforce research |
| Pliny / L1B3RT4S | <https://github.com/elder-plinius/L1B3RT4S> | INTEL.md; PR #125 · Agent Studio research |
| policy schema | <https://docs.nvidia.com/openshell/how-it-works/policies/schema> | PR #125 · Agent Studio research |
| Ponytail | <https://github.com/DietrichGebert/ponytail> | INTEL.md |
| PP-OCRv6 Tiny / Medium | <https://github.com/PaddlePaddle/PaddleOCR/blob/main/docs/version3.x/algorithm/PP-OCRv6/PP-OCRv6.en.md> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |
| Promptfoo eval guides | <https://www.promptfoo.dev/docs/guides/> | PR #125 · Agent Studio research |
| public-api сервер | <https://github.com/davemachado/public-api> | INTEL.md |
| public-apis/public-apis | <https://github.com/public-apis/public-apis> | INTEL.md; INTEL.md |
| punkpeye/awesome-mcp-servers | <https://github.com/punkpeye/awesome-mcp-servers> | INTEL.md |
| PydanticAI multi-agent | <https://pydantic.dev/docs/ai/guides/multi-agent-applications> | PR #125 · Agent Studio research |
| pyproject.toml | <https://github.com/Graphify-Labs/graphify/blob/v8/pyproject.toml> | INTEL.md |
| PyThaiNLP romanize | <https://pythainlp.org/dev-docs/api/transliterate.html> | PR #129 · Voice research |
| quickstart | <https://docs.graphify.com/quickstart> | INTEL.md |
| Qwen3-ASR-0.6B | <https://github.com/QwenLM/Qwen3-ASR> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; PR #129 · Voice research; Multimodal stack research branch |
| RAG-Anything | <https://github.com/HKUDS/RAG-Anything> | INTEL.md; PR #125 · Agent Studio research |
| reproduction guide | <https://github.com/microsoft/Agensh/blob/main/REPRODUCE.md> | PR #128 · Agent Workforce research |
| research repo | <https://github.com/warit-s/typhoon-asr-streaming> | PR #129 · Voice research |
| Restate actions | <https://docs.restate.dev/foundations/actions> | PR #125 · Agent Studio research |
| ripienaar/free-for-dev | <https://github.com/ripienaar/free-for-dev> | INTEL.md |
| roadmap.sh | <https://roadmap.sh> | INTEL.md |
| Roo Code | <https://github.com/RooCodeInc/Roo-Code> | PR #128 · Agent Workforce research |
| RuFlo | <https://github.com/ruvnet/ruflo> | PR #125 · Agent Studio research |
| RunMaestro/Maestro | <https://github.com/RunMaestro/Maestro> | PR #125 · Agent Studio research |
| Scrapling | <https://github.com/D4Vinci/Scrapling> | PR #128 · Agent Workforce research |
| screenshot-to-code | <https://github.com/abi/screenshot-to-code> | PR #130 · Deep Research research |
| security | <https://docs.openclaw.ai/security/> | PR #125 · Agent Studio research |
| sherpa-onnx streaming T-One Russian | <https://github.com/k2-fsa/sherpa-onnx/blob/master/docs/source/onnx/pretrained_models/online-ctc/t-one-ctc-models.rst> | PR #129 · Voice research |
| slee-persis/GVS5H | <https://github.com/slee-persis/GVS5H> | INTEL.md |
| slvDev/esp32-ai | <https://github.com/slvDev/esp32-ai> | INTEL.md |
| Starter Workflows | <https://github.com/actions/starter-workflows> | INTEL.md |
| Strix | <https://github.com/usestrix/strix> | INTEL.md |
| Surya 2 | <https://github.com/datalab-to/surya> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |
| SWE-agent | <https://github.com/SWE-agent/SWE-agent> | PR #128 · Agent Workforce research |
| SWE-bench | <https://www.swebench.com/> | PR #125 · Agent Studio research |
| Tabby | <https://github.com/TabbyML/tabby> | PR #128 · Agent Workforce research |
| taste-skill | <https://github.com/Leonxlnx/taste-skill> | INTEL.md |
| Temporal | <https://docs.temporal.io/ai> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md; PR #125 · Agent Studio research |
| TensorFlow | <https://github.com/tensorflow/tensorflow> | PR #128 · Agent Workforce research |
| Trail-Code | <https://github.com/trailhq/Trail-Code> | INTEL.md |
| TurnBench | <https://github.com/SesameAILabs/turnbench> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md |
| Turnitout-Humanizer | <https://github.com/AhmadHassan-BTed/Turnitout-Humanizer> | INTEL.md |
| Typhoon ASR Real-time paper | <https://arxiv.org/html/2601.13044> | PR #129 · Voice research |
| Typhoon ASR Streaming 115M | <https://huggingface.co/typhoon-ai/typhoon-asr-streaming-115m> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md; PR #129 · Voice research |
| Unicode CLDR transliteration guidelines | <https://cldr.unicode.org/index/cldr-spec/transliteration-guidelines> | PR #129 · Voice research |
| Unicode ICU transforms | <https://unicode-org.github.io/icu/userguide/transforms/general/> | PR #129 · Voice research |
| Unidecode | <https://pypi.org/project/Unidecode/> | PR #129 · Voice research |
| upstream | <https://github.com/invariantlabs-ai/mcp-scan> | PR #125 · Agent Studio research |
| upstream | <https://github.com/openwop/openwop> | PR #125 · Agent Studio research |
| uroman | <https://github.com/isi-nlp/uroman> | PR #129 · Voice research |
| Utopia OS | <https://github.com/0xUrsanomics/utopia-os> | PR #125 · Agent Studio research |
| UVR5 / Ultimate Vocal Remover GUI | <https://github.com/Anjok07/ultimatevocalremovergui> | INTEL.md |
| VibeVoice ASR Streaming 1.5B | <https://huggingface.co/microsoft/VibeVoice-ASR-Streaming-1.5B> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md |
| voicebench | <https://pypi.org/project/voicebench/> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md |
| VoxCPM2 | <https://huggingface.co/openbmb/VoxCPM2> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md |
| whisper.cpp | <https://github.com/ggml-org/whisper.cpp> | docs/archive/reference/EXA_RESEARCH_SYNTHESIS_2026-10-30_RU.md |
| witr | <https://github.com/pranshuparmar/witr> | PR #125 · Agent Studio research |
| Worktrunk | <https://github.com/max-sixty/worktrunk> | PR #128 · Agent Workforce research |
| xerj-org/xerj | <https://github.com/xerj-org/xerj> | INTEL.md |
| Xiryn | <https://github.com/SouravBeraAkaSpeed/xiryn> | PR #128 · Agent Workforce research |
| xtool-org/xtool | <https://github.com/xtool-org/xtool> | INTEL.md |
| Zagitta/gpu-unlock | <https://github.com/Zagitta/gpu-unlock> | INTEL.md |
| ZIPFORMER VI / sherpa-onnx | <https://github.com/k2-fsa/sherpa/blob/master/docs/source/onnx/pretrained_models/offline-transducer/zipformer-transducer-models.rst> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |
| τ-bench | <https://github.com/sierra-research/tau-bench> | PR #125 · Agent Studio research |
| веса dots.mocr | <https://huggingface.co/dots-studio/dots.mocr> | docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md; Multimodal stack research branch |

**Download/archive gate:** only retain artifacts that serve a concrete future project task and whose exact upstream artifact, version/commit, license/terms, SHA-256, size and redistribution permissions are recorded. Prefer source snapshots or documentation for stable reference; do not bulk-download repositories, datasets, model weights, voice assets or user data by default. Store approved items in a clearly scoped archive with a manifest and review date; keep credentials and proprietary material out.


## Offline archive entries (provenance-checked)

| Artifact | Original source | Pinned upstream | License / attribution | Local archive | SHA-256 | Size |
|---|---|---|---|---|---|---:|
| W3C WAI — What's New in WCAG 2.2 | https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/ | `w3c/wai-website` commit `321da62bab5c43fe44bd6f76decd547fcf76fee9`; source blob `91ba79fbf918aa1ab14202dc5b4030a1b3087d19` | W3C Document License 2023; Copyright © 2023 World Wide Web Consortium. See `docs/upstream-archive/README.md`. Copy is unchanged; no W3C endorsement implied. | `docs/upstream-archive/w3c-wai-wcag22-new-in-22.md` | `d837a780c59ad261aaad05c31a86e195c00e71794f5b8921e01a74ba105d47a6` | 25472 B |

This is the first archived artifact: selected for the active Landing UI V2.0 accessibility acceptance work. Continue adding items only after confirming a concrete future task, exact source/version, license and redistribution conditions, and reproducible hash. Do not bulk-mirror repositories, model weights, voice assets or datasets.

## External-source first-pass — 2026-11-04

Research only; no source code or model weights downloaded. These findings refine the later artifact-acquisition queue. Upstream pages and licenses must be rechecked at the exact revision selected for adoption.

| Source | High-value pattern / current evidence | Decision for aLandi |
|---|---|---|
| [Microsoft BitNet](https://github.com/microsoft/BitNet) + [VibeASR.cpp](https://github.com/microsoft/VibeASR.cpp) + [VibeVoice-ASR-BitNet model card](https://huggingface.co/microsoft/VibeVoice-ASR-BitNet) | CPU-first low-bit inference. The quantized ASR artifact is reported at 1.58 GB, RTF < 1 with 3+ CPU threads on x86 AVX2 / ARM NEON, and MIT code/model licensing. Its currently listed language set includes English, Chinese, French, Italian, Korean, Portuguese and Vietnamese — **not Russian or Thai**. | **High-priority benchmark candidate, not an RU/TH replacement.** Consider as an optional English/other-language helper or as an engineering pattern for CPU quantization. Require exact artifact digest, target-CPU test, peak RAM, WER and concurrency comparison before download/adoption. |
| [Moonshine](https://github.com/moonshine-ai/moonshine) | On-device streaming ASR with small models and a microcontroller-oriented pipeline. Current published STT languages do not include Russian or Thai. STT license defaults to MIT with enumerated legacy non-commercial exceptions; TTS/G2P assets have separate terms. | **Keep as a voice architecture reference, not the current RU/TH transcription candidate.** Tiny VAD / keyword ideas may be worth a separate microcontroller/device evaluation. |
| [Edge0](https://github.com/Edge0-AI/Edge0) | SSD expert offload, look-ahead prerouter and recover-LoRA are interesting memory/throughput techniques. Current documented runtime is MLX on Apple Silicon; CUDA is roadmap, not current support. The 8B/35B model tiers require about 4.2/23 GB disk; reported active memory is about 1.0/2.9 GB under short-context benchmarks. Project metadata says Apache-2.0 and Alpha. | **Research-only. Not suitable for the current Linux/Ollama VPS path today.** Revisit only if a supported Linux/CUDA backend appears or there is a separate Apple-Silicon local-runtime target. |
| [OpenViking](https://github.com/volcengine/OpenViking) | Strong context-engineering ideas: one inspectable virtual filesystem for resources/memories/skills; scoped directory retrieval; L0 abstract → L1 overview → L2 details; visible retrieval traces. | **Borrow concepts, not code.** Main project is AGPL-3.0 (some subcomponents have separate licenses); avoid importing code or a new service into the current SQLite/FTS5 architecture without an explicit license and migration decision. |
| [Open Notebook](https://github.com/lfnovo/open-notebook) | Useful research data model: notebooks → scoped sources → notes/transformations, with citations and multi-provider/local model choice. Code is MIT. Its full application uses Python/FastAPI + Next.js/React + SurrealDB; the sample Docker Compose publishes UI/API interfaces broadly and documents no password by default. | **Borrow the research workflow and information model, not the application stack or deployment recipe.** Map the idea to existing project/source boundaries and explicit API contracts. |
| [Agent Skills specification](https://agentskills.io/specification) | Portable `SKILL.md` directories with YAML metadata and optional `scripts/`, `references/`, `assets/`; progressive disclosure loads metadata first, instructions on activation, and resources on demand. `allowed-tools` is explicitly experimental. | **Adopt as a format/validation reference.** Keep permission enforcement in aLandi's own runtime; never treat Skill metadata or prompt text as an authorization boundary. |
| [Harness²](https://github.com/google-research/harness2) | Recursive Propose–Probe–Compose loop; compare behavior on the same task and retain only evidence-backed harness changes. Upstream warns that its executor network access is unrestricted and sandbox is disabled by default. | **Adopt the bounded experiment pattern only.** Never run its executor/sandbox configuration as-is against project credentials or production. |
| [ECC agent-harness-construction skill](https://github.com/affaan-m/ECC/blob/main/skills/agent-harness-construction/SKILL.md) | Useful capability design checklist: action-space quality, observation quality, recovery quality, context budgets; typed/narrow tools; deterministic outputs; safe retry and stop conditions. | **Convert into local capability-contract/evaluation checks**, not wholesale plugin installation. |

### External research next actions

1. Add immutable commit/release IDs and license/NOTICE references for the shortlisted candidates.
2. Check RU/EN/TH model language coverage and task-specific golden sets before any ASR/embedding/model download.
3. Compare CPU candidates against the current model/runtime baseline on the actual target hardware; record peak RAM, disk, cold/warm latency and throughput.
4. For research UX, map the Open Notebook source/notes workflow to existing project scopes before considering any new API or storage engine.
5. For memory/context, prototype only the L0/L1/L2 progressive retrieval concept over existing stores; do not introduce OpenViking's AGPL code or a competing memory service.


## Voice / ASR model shortlist — RU / TH — 2026-11-04

This is a research shortlist, not an adoption decision. Model weights are not downloaded. Code, model weights, training data and conversion artifacts have separate provenance and must be checked independently.

| Candidate | Grounded facts | Fit / caveat | Next evaluation |
|---|---|---|---|
| [T-one](https://github.com/voicekit-team/T-one) + [sherpa-onnx T-One CTC conversion](https://k2-fsa.github.io/sherpa/onnx/pretrained_models/online-ctc/t-one-ctc-models.html) | Russian streaming CTC, 71M parameters, 300 ms chunks; original repo declares Apache-2.0 for code and models. sherpa-onnx exposes a CPU T-One CTC recognizer with one thread; converted model package is about 144 MB and expects 8 kHz audio. Upstream benchmarks specialize in telephony. | **Best current RU low-footprint candidate for telephony**, not a general multilingual dictation model. Original repo recommends at least 4 CPU cores / 8 GB RAM for smooth pipeline use. The converted package contains its own small LICENSE file that must be inspected before redistribution. | Pin upstream commit and model revision; inspect both licenses; benchmark on RU telephony + ordinary speech; compare WER, RTF, peak RSS and chunk latency on target CPU. |
| [Qwen3-ASR-0.6B](https://huggingface.co/Qwen/Qwen3-ASR-0.6B) + [Qwen3-ASR runtime](https://github.com/QwenLM/Qwen3-ASR) | Apache-2.0 model and code; 1.88 GB weight file; 30 languages plus 22 Chinese dialects, including Russian and Thai; offline and streaming inference. | **Best single-model RU/TH coverage candidate.** Official streaming inference currently requires the vLLM backend; Transformers backend is the simpler offline path. Published examples are GPU-oriented; CPU-only memory/latency on an 8 GB host is not established. | Test Transformers CPU first; measure peak RSS, RTF, concurrency and long-audio behavior. Treat vLLM streaming as a separate GPU path. |
| [Typhoon ASR Streaming 115M](https://huggingface.co/typhoon-ai/typhoon-asr-streaming-115m) | 115M FastConformer-Transducer, Thai streaming, 462 MB model file, CC-BY-4.0; cache-aware chunking and 80–1040 ms latency options. Published RTF 0.020 is on H100; usage requires NeMo streaming support and example maps to CUDA. | **Strong Thai-specialist candidate for GPU evaluation**, not proven as a CPU-only VPS fit. CC-BY attribution obligations apply; review upstream and base-model chain. | Benchmark on target hardware before choosing; compare CER/latency on Thai conversational speech and code-switching. |
| [Vosk small Russian](https://alphacephei.com/vosk/models) | 45 MB, Apache-2.0, about 300 MB runtime memory for the small-model class; published WER varies by dataset (e.g. 22.71 audiobook / 31.97 YouTube for small-ru-0.22). | **Very small offline fallback / baseline**, but quality is materially lower than larger Russian candidates on some sets. | Use as a low-resource baseline; compare exact same golden clips and latency. |
| [VibeVoice-ASR-BitNet](https://huggingface.co/microsoft/VibeVoice-ASR-BitNet) | MIT; 1.58 GB quantized artifact; listed languages include English, Chinese, French, Italian, Korean, Portuguese and Vietnamese. | **Not RU/TH capable according to the current published language list.** Do not select for the primary Russian/Thai path. | Keep only as a CPU-quantization engineering reference or optional non-RU/TH experiment. |
| [Moonshine](https://github.com/moonshine-ai/moonshine) | Streaming/on-device ASR family with small and micro models; current published STT language list does not include Russian or Thai. License exceptions apply to some legacy non-English STT models; TTS/G2P licensing is separate. | **Architecture reference, not primary RU/TH candidate.** | Recheck the exact selected model's license and language list before any experiment. |

### Required ASR evaluation contract

- Use one fixed, consented golden set per language and task: Russian telephony, Russian general dictation, Thai conversational speech, Thai code-switching, noisy/mobile audio.
- Report WER for word-spaced languages and CER where appropriate; do not compare metrics from different corpora as if they were directly comparable.
- Measure cold-start load time, model disk size, peak process RSS, CPU utilization, real-time factor, first-partial latency, finalization latency, and concurrency under the actual gateway workload.
- Verify sample rate, chunking, VAD, punctuation, timestamps and text normalization separately from acoustic recognition quality.
- Keep raw audio local and ephemeral by default; do not add audio retention or send it to external inference without explicit product consent and a documented privacy boundary.
- Prefer the smallest model that meets the measured quality threshold; use task/language routing only when it improves the same golden set without excessive operational complexity.


| [GigaAM Multilingual](https://github.com/salute-developers/GigaAM) + [sherpa-onnx CTC export reference](https://huggingface.co/fussraider/GigaAM-Multilingual-sherpa-onnx-ctc) | Upstream MIT; 220M CTC model can be exported to ONNX and dynamically quantized. A published sherpa-onnx conversion provides a 225 MB int8 CPU artifact and reports informal RTF ≈0.06 on an Apple CPU with 4 threads. Fine-tuned ASR languages are Russian, English, Kazakh, Kyrgyz and Uzbek; the 70+ pretraining languages must not be mistaken for 70+ ASR output languages. Output is lowercase/without punctuation and the CTC path has no hotword/contextual biasing. | **High-priority RU/EN CPU candidate**, complementary to telephony-specialist T-one; not Thai. The third-party ONNX pack is not the upstream release, so reproduce or audit its export, pin the exact source model revision and inspect the conversion artifact license/provenance. | Run the official exporter or independently verify the third-party export; compare 220M int8 against T-one, Vosk and Qwen on the same RU/EN golden set; measure RTF/RSS on target x86 VPS. |


## Artifact acquisition checkpoint — 2026-11-05 (owner authorized downloads)

### Initial small Russian ASR candidate — Vosk

- Upstream model catalog: https://alphacephei.com/vosk/models
- Canonical official archive attempt: https://alphacephei.com/vosk/models/vosk-model-small-ru-0.22.zip
- Catalog identifies `vosk-model-small-ru-0.22` as a lightweight mobile/Raspberry Pi model, approx. 45 MB, Apache-2.0. Catalog-reported benchmark figures vary by dataset (WER: 22.71 audiobook, 31.97 YouTube, 29.89 Sova devices, 11.79 Golos crowd); use these only as upstream-reported context, not aLandi eval.
- **Acquisition state: DOWNLOADED / HASH VERIFIED / EVAL PENDING.** GitHub Actions run #41968439622, artifact #13389210196 obtained the exact archive from the official URL. Size 46,236,750 bytes; SHA-256 `961d5ff98a17f4aa6de69864d0aa71fa5bac682301d2b5d17a3f24c5c99a46d4`. ZIP CRC, path traversal, symlink, member-count and expansion bounds passed in the runner; after transfer, SHA-256 was independently recomputed and matched, ZIP CRC/path safety checks were repeated. Provenance sidecar and SHA256SUMS are available alongside the archive. After transfer, the inner model ZIP was independently extracted in the working environment: 14 files / 91,289,240 bytes; all paths were checked for traversal/absolute paths/symlinks and ZIP CRC passed. This is a working-copy extraction, not a repository-hosted model or runtime install. License Apache-2.0 per official catalog. `ship=false`; no runtime install, target-host or RU golden-set evaluation.
- Next: run bounded RU golden-set comparison against the current whisper.cpp baseline; measure WER/CER, RTF, RAM/PSS and latency on target hardware. Keep the artifact isolated until quality, resource and product acceptance.

### Follow-up multilingual ASR candidate — Qwen3-ASR-0.6B

- Official model card: https://huggingface.co/Qwen/Qwen3-ASR-0.6B
- Official project: https://github.com/QwenLM/Qwen3-ASR
- Apache-2.0; model card lists Russian (ru) and Thai (th) support, offline/streaming inference. HF page reports the BF16 model weight file at 1.88 GB with SHA-256 `79d6cbd4c98c7bbffe9db2edac07f56cd6637d0d5944b27f6c2b8353840323ea` for that specific `model.safetensors` file; the complete model repository consists of multiple files and needs a pinned revision + per-file manifest.
- **State: RESEARCH ONLY / NOT DOWNLOADED.** Hardware RAM/latency and RU/TH quality must be benchmarked before adoption. Do not confuse model card language coverage with project acceptance.



## Modern architecture/source sweep — 2026-11-05

This is a source-and-pattern review, not an adoption decision. Upstream refs are immutable commit snapshots inspected on 2026-11-05; recheck before vendoring or runtime use.

### Agent execution, durability and approvals

- **Temporal / LangGraph durable execution:** [Temporal LangGraph plugin (2026-07-16)](https://temporal.io/blog/temporal-langgraph-plugin-durable-execution), [Temporal AI docs](https://docs.temporal.io/ai), [LangGraph checkpointers](https://docs.langchain.com/oss/python/langgraph/checkpointers), [Pydantic AI durable execution](https://pydantic.dev/docs/ai/durable-execution/). Key distinction: a checkpoint persists state; durable execution also journals/replays work, handles retries and waits for approval without holding a worker. LangGraph uses `thread_id`, pending writes and explicit durability modes; resume/replay semantics must be selected intentionally. Pydantic AI documents multiple engines and explicitly limits an agent to one durable engine.
- **aLandi decision:** keep durable execution as a future architecture option, not a new dependency now. For AgentRun (#134), retain explicit parent/child lifecycle, idempotency, terminal fencing, approval binding and recovery tests before selecting an engine. Temporal adds operational infrastructure; on the current single 8-GB host, justify it with measured long-running workflow demand.

### Local-first retrieval and memory

- **XERJ:** [repository](https://github.com/xerj-org/xerj), Apache-2.0, inspected `main` commit `83c9f0d123bac010a25ca2cf02ff093b08ee68ce`. One Rust binary offers BM25, vector and hybrid search, code definition lookup, MCP and Elasticsearch-compatible APIs. The README cites a controlled 2.7x output-token reduction at equal 16/16 solve rate; treat this as upstream-reported until independently reproduced. Security warning: `--insecure` disables TLS and API-key auth; keep the default loopback boundary and never expose an unauthenticated index service.
- **Memvid:** [repository](https://github.com/memvid/memvid), Apache-2.0, inspected `main` commit `e6bd9f7b9c38cd8d5370fa0fc936ac1dcd751813`. Single-file portable memory, append-only immutable frames, checksums, versioning and time-travel. Its benchmark claims are upstream/vendor claims, not aLandi measurements. Candidate for an isolated export/archive or portable capsule experiment, not a replacement for current SQLite/FTS5 without integrity, deletion, conflict and retrieval evals.
- **RAG-Anything:** [repository](https://github.com/HKUDS/RAG-Anything), MIT, inspected `main` commit `2cd2b3329c470ccb53923f8a6d320596b34e56c5`. Useful pipeline pattern: parser → typed text/table/image/equation fragments → cross-modal relations/provenance → hybrid retrieval and citations. Full MinerU/LightRAG/VLM dependency stack is not justified on the current small host until real corpus quality, memory and latency are measured.
- **Graphify:** [repository](https://github.com/Graphify-Labs/graphify), Apache-2.0, inspected `v8` commit `59b5ab1151e031fb42e39cfc9a50bf96f2d57ae0`. Current upstream emphasizes deterministic tree-sitter code parsing, queryable graph and explicit `EXTRACTED` versus `INFERRED` edge provenance. Reuse this evidence distinction in our dev-only Graphify reports; do not add Graphify Cloud or a runtime graph database.
- **aLandi decision:** first benchmark XERJ against existing SQLite FTS5 + Graphify on a fixed local corpus and query set. Compare Recall@5, MRR, nDCG, citation correctness, cold/warm latency, RSS, index size and operational surface. Keep Memvid/RAG-Anything as separate experiments; no second retrieval runtime by default.

### Engineering workflow and product UX

- **Superpowers:** [repository](https://github.com/obra/superpowers), MIT, inspected `main` commit `22f0b463e7a5e579904dd6211a520321035526f7`. Useful process ideas: clarify intent, get owner approval on a concise spec, create a bounded implementation plan, true red/green TDD, independent review and fix-forward. Adopt the process selectively; do not install its full plugin set or grant subagents broad permissions.
- **Mobile chat/accessibility references:** retain the existing [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/), [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [GOV.UK error-message pattern](https://design-system.service.gov.uk/components/error-message/) and Playwright real-browser approach already recorded in the V1 checklist. High-value test states include streaming while scrolled away from bottom, failed/stopped/denied outcomes, keyboard-only composer, modal focus return, reduced motion, forced colors and narrow viewport/virtual keyboard.
- **aLandi decision:** no wholesale UX clone. Use these as acceptance/test patterns for independently scoped Landing V1 improvements and as V2 research inputs.

### Provenance boundary

- Repository SHAs above identify the inspected source snapshots, not a vendored dependency or approved release pin.
- MIT/Apache-2.0 repo license does not automatically cover every model weight, dataset, voice, optional parser or third-party artifact. Audit those separately and preserve NOTICE/attribution before copying code.
- No upstream source code, model weights or executable binary was copied by this research sweep.

## Owner-provided upstream sweep — 2026-11-07 (research only)

This pass covers the owner-supplied names. Revisions below are exact upstream branch HEADs fetched on 2026-11-07; project descriptions and license statements were checked against upstream README/license/docs or release pages. This is source validation, **not an adoption, install, download, code copy, or runtime approval**.

| Candidate / exact upstream revision | Declared code license / scope | Verified capability and relevant caveat |
|---|---|---|
| [JustVugg/flint](https://github.com/JustVugg/flint) — `610f68a53374a64046de9f46e7dcd3ae758a4778` | Apache-2.0 | Python 3.11+, Linux/WSL, standard-library core. Reversible code/JSON/text compression, focused source reads, source-version-bound edits and decision memory. Upstream demo reports one 12-record JSON example (1,226→499 bytes), not a general token-saving guarantee. |
| [airene/flint](https://github.com/airene/flint) — `e883c88997dc7c626fa45331aa1a86de7ad65d62` | MIT | Different project with the same name: local-first Developer + read-only Reviewer workspace using Codex/Claude CLI, Vue/TypeScript/Bun, SQLite and WebSockets. Human approves review feedback before it returns to the exact Developer session. **“Flint” identity remains ambiguous; do not silently choose one.** |
| [DashBeam](https://github.com/tonyantony300/dashbeam) — `b41eddb16b226667de6f8dd7f1326a0ce6bf5e7d` | AGPL-3.0 | Cross-platform P2P file transfer built on Iroh/QUIC/TLS 1.3, BLAKE3 blobs, pairing and optional self-hosted relays. Latest release inspected: v0.7.2; it fixes an `iroh-blobs` push-permission issue by updating to 0.103.1. Do not evaluate older affected dependency versions as a baseline. |
| [img2threejs](https://github.com/img2threejs/img2threejs) — `0c0c49bc168e648dbaf9c8c080474de0b3a941b6` | Apache-2.0 | Agent workflow reconstructs a reference object as procedural Three.js/TypeScript geometry, not photogrammetry or downloaded mesh assets; staged quality checks and animation-ready hierarchy. Useful only for a future image→3D creation path. |
| [ArchiveBox](https://github.com/ArchiveBox/ArchiveBox) — `ee80665df21054102cd6d6fa9f524f7924c1abef` (`dev`) | MIT | Self-hosted web preservation to HTML/PDF/PNG/TXT/JSON/WARC/SQLite, CLI and APIs; Django/Python, SQLite/filesystem and multiple extractors including Chromium/yt-dlp. Security docs warn that cookies, session state and secret URL tokens can be captured; archived JavaScript is untrusted. Private archives require strict access controls and safe replay configuration. |
| [SearXNG](https://github.com/searxng/searxng) — `ac11e14c5edf995d4d2f066bfb885a614f52a978` | AGPL-3.0-or-later | Self-hosted privacy-oriented metasearch across external engines. Official deployment docs require configuration, secret key and operational controls; limiter and image proxy are recommended. Outbound engine traffic, rate limits and public-instance abuse remain operator concerns. |
| [Ponytail](https://github.com/DietrichGebert/ponytail) — `96608e078b2d5ea607c5c3b8b5a54d1c1fba6846` | MIT | Coding-agent Skill/ruleset emphasizing minimal necessary code while retaining tests, security, error handling and accessibility. Upstream benchmark figures are author-reported; not independently reproduced. Existing aLandi minimal-diff rules already overlap substantially. |
| [changedetection.io](https://github.com/dgtlmoon/changedetection.io) — `09619ffddb40300e6c09374a4f6aa9af8bab0c3d` | Apache-2.0 | Self-hosted URL/page change monitoring with scheduled fetchers, Chromium for JS pages, selectors/filters and notifications/webhooks; can use local or remote LLMs for change summaries. Treat monitored URLs and browser fetches as SSRF/untrusted-network inputs; enforce allowlists, DNS/IP checks, egress and resource budgets before any integration. |
| [LocalSend](https://github.com/localsend/localsend) — `92e133aa43869e94d394fd04fa70c50a0f796a64` | Apache-2.0 | Cross-platform nearby file/message transfer over LAN without cloud. REST/HTTPS, multicast discovery, certificate fingerprints and PIN support. App does not auto-update; protocol v2.2 is separately documented at [localsend/protocol](https://github.com/localsend/protocol) (`62bd3406ec80d62f2ed46269cdc06c4dcc391083`). Protocol's browser reverse-download path uses plain HTTP because browsers reject self-signed certificates; do not expose it as a trusted browser integration. |
| [MiroFish](https://github.com/666ghj/MiroFish) — `7657031ac01184afe2cb220f5ee3545573b5e843` | AGPL-3.0 | Multi-agent social simulation with graph/memory construction, environment setup, simulation and reports. Its own FAQ says it must not be equated with a scientifically calibrated classical agent-based model; outputs are scenarios, not validated forecasts. Latest branch commit inspected is 2026-10-01, older than most candidates in this sweep. |
| [Edge-Drop](https://github.com/Deepender25/Edge-Drop) — `31ac86cfabed483960ef985e671074500df779f2` | Apache-2.0 | Windows 10/11 Electron clipboard shelf with hover activation and native drag/drop for text, links, images and files. Desktop-only OS integration; not a browser feature or cross-device transfer protocol. |
| [Craft Anything](https://github.com/storytold/craft-anything) — `f672d50f0103983ca8149d80a5103f12e91b888c` | MIT OR Apache-2.0 (dual) | Early-alpha Rust reverse-engineering/inspection + agent rebuild/check workflow; CLI/MCP and a large tool surface. Claude Code builder path is reported working; other agent adapters are not all live-verified. High-risk inspection/decompilation and generated-code execution require isolated workspaces, explicit approval and legal review. |
| [Microsoft Agent Lightning](https://github.com/microsoft/agent-lightning) — `bc3a9e80417d731744040df5d37117f9cc48005f` | MIT | Agentic RL/training framework with Trainer (verl/vLLM), API Gateway and rollout controller, including Kubernetes Jobs. Training infrastructure, GPU and dataset/reward evaluation are distinct from aLandi's inference runtime; not a fit for the current small VPS baseline. |
| [Datalab Marker](https://github.com/datalab-to/marker) — `71dd5fd7e51ab24f8624b6ba2fcb6014b4e40ed4`; [Surya](https://github.com/datalab-to/surya) — `9d5aadfebb07939755c24e8a80d0e61b3be80895` | Code Apache-2.0; Marker/Surya model weights have separate modified AI Pubs OpenRAIL-M terms | Marker parses PDF/image/PPTX/DOCX/XLSX/HTML/EPUB to Markdown/JSON/HTML and can use OCR/VLM on CPU/GPU/MPS; Surya supplies OCR/layout/table models. Datalab's hosted API is a separate service and terms/data-retention contract. **Do not infer commercial rights for weights from the code license.** Compare against current parser on the same corpus and target hardware before adoption. |
| [diagram-design](https://github.com/cathrynlavery/diagram-design) — `e57eda6102a19444538ebd611d39534fad65b663` | MIT | Agent Skill creates self-contained HTML+SVG diagrams (45 types) and brand tokens. Output is publishable but not a native editable diagram source; README itself recommends Mermaid for diagrams that need frequent Git diffs. Review `PRIVACY.md` and network behavior before installing the Skill. |
| [HarnessRouter](https://github.com/HarnessRouter/harnessrouter) — `46d2cc2167ea257f8c4c99eada5297af300b01ab` | Community Edition Apache-2.0; Starter Kits have separate terms | Unified Harness Protocol / Responses-compatible interface for external agent CLIs: sessions, streaming, files/artifacts, cancellation and structured failures. The harness CLIs retain their own licenses and are installed separately. Promising architecture reference, but requires security review of process isolation, credentials, permissions, idempotency and resource limits before any pilot. |
| [Sound Center](https://github.com/Azare77/sound_center) — `f3b465a42d12c2d702d7110838be5d8d1377dd96` | GPL-3.0-or-later | Flutter local music/podcast player with downloads, background playback and MPRIS; Android/Linux focus. It is a player, not an audio-generation engine. GPL obligations make code reuse a separate legal decision. |
| [PocketPal AI](https://github.com/a-ghorbani/pocketpal-ai) — `34f561bf8cdcf63b85ecaa58a535541bd07dd3ff` | MIT app code; each model/voice asset has its own terms | Mobile on-device LLM app with llama.cpp/GGUF, Whisper input and on-device TTS engines, offline operation and hardware acceleration. Good mobile architecture/evaluation reference; model weights, voices and optional hosted/search features need separate license/privacy review. |
| [sammyZi/pdf-tools](https://github.com/sammyZi/pdf-tools) — `6a48d60ccbbaca4dd18840b9d85f00d44b51f311` | MIT app code; third-party libraries/models retain their own terms | Android-only PDF scanner/editor with 24 tools, on-device OCR and optional Drive sync. Third-party notices list Apache-2.0 libraries plus Google ML Kit terms; DocAligner model is separately identified. Reference for mobile PDF UX, not a browser runtime dependency. |

### Triage outcome

- **Keep as research references:** all entries above. No source was downloaded, installed, copied or enabled.
- **Highest-value next evaluations:** SearXNG adapter security/quality against the current search path; Marker/Surya against the current document parser; changedetection.io as a bounded upstream-watch service; HarnessRouter only as a future harness-contract comparison; LocalSend only if a native companion is approved.
- **Do not promote by popularity or upstream claims:** MiroFish forecasts, Ponytail/img2threejs/Marker benchmark claims, and repo star counts are not aLandi eval evidence.
- **License gates:** AGPL (DashBeam, SearXNG, MiroFish), GPL (Sound Center), separate model-weight terms (Datalab/Surya, PocketPal) and third-party CLI terms (HarnessRouter) need explicit legal/provenance decisions before code or artifact reuse.
- **No automatic installation:** Skills and repos are untrusted inputs. Inspect scripts/hooks/network access, dependency manifests, permissions and licenses first; use pinned commits and isolated pilots.

### GitHub Pages / Jekyll production baseline — 2026-11-07

- GitHub's latest release for [actions/jekyll-build-pages](https://github.com/actions/jekyll-build-pages/releases) is still **v1.0.13** (published 2024-08-06); tag `v1` resolves to commit `44a6e6beabd48582f863aeeb6cb2151cc1716697`. No newer upstream release was found on 2026-11-07.
- Production main deployment #42362476364 is the GitHub-managed dynamic workflow `dynamic/pages/pages-build-deployment`, not a repository-authored deploy workflow. Its jobs explicitly pulled `ghcr.io/actions/jekyll-build-pages:v1.0.13`, passed **Build with Jekyll**, uploaded the artifact and passed **Deploy to GitHub Pages** on main `69645ff357067f3656aa77cc67336ff423c26944`.
- The separate [actions/deploy-pages](https://github.com/actions/deploy-pages/releases) latest release is v5.0.1 (2026-09-01), but this repository's current production path is GitHub-managed dynamic Pages; do not add a parallel deploy workflow or replace the working path without evidence.
- Live cache-busting fetch returned **AI Mobile Agent v10.0** for both root and `/landing/`. The current main `index.md` blob `227223d78bb3be1d07422767a29a5ec3fd8df42a` does **not** contain `ai_ui_readability_v1` or `readingFontSize`; PR #166 current branch blob `8f36175b9b906d835c1aeea89bf3a516157d0388` contains both. Therefore Pages is publishing current main correctly, but the specific §8.17 change is not on main because PR #166 is still open.


## 2026-11-08 — orchestration, retrieval, local inference, voice and artifact-hosting sweep

**Inventory baseline:** this file contains 296 distinct URL references and 175 distinct GitHub repository URLs at this snapshot. These are references, not 296 validated products. Results below were reviewed as candidates against primary docs/repositories and the aLandi target profile.

### Durable agent execution and approvals

- [Conductor durable execution semantics](https://conductor-oss.github.io/conductor/architecture/durable-execution.html): persists workflow definitions, state, task executions and queues; task delivery is at-least-once. A side effect can run twice after a worker crash, so workers need idempotency or redelivery detection. **Decision:** adopt the engineering patterns (idempotency keys, explicit retries/timeouts, bounded budgets, durable approval checkpoints and recovery drills); do not add Conductor/Temporal as another runtime to the initial 8-GB stack.
- [Temporal LangGraph plugin announcement](https://temporal.io/blog/temporal-langgraph-plugin-durable-execution), 2026-07-16: public-preview integration runs graph nodes as durable activities and supports durable human interrupts. **Decision:** source-validated; not a current dependency. Revisit only if aLandi has long-running workflows that cannot be safely resumed by its existing gateway lifecycle.
- **Scope:** aLandi's current four-stage planner → researcher → critic → synthesizer pipeline remains bounded and uses the selected model. This research does not authorize an independent multi-agent fleet or a new orchestration database.

### Code navigation and repository harness

- [Graphify](https://github.com/Graphify-Labs/graphify) remains the existing dev-only code-navigation pilot. [CodeGraph](https://github.com/optave/ops-codegraph-tool/) was verified at upstream HEAD `580aaa97e9e87fa65b4560f91113904fe75291bd`; its LICENSE is Apache-2.0 (`8b8a2fece4804db74af7474d6664a28964b0cab7`). Its README describes a local SQLite/tree-sitter graph, 34 MCP tools, architecture rules/CI gate, incremental indexing and optional local embeddings; it claims zero network calls/telemetry for the local path. Those are upstream claims, not yet independently verified. **Decision:** promote CodeGraph to PILOT CANDIDATE, not replacement. Compare 10 real aLandi navigation tasks against Graphify and direct grep/source reading; measure correct entry-point recall, call-site precision, false edges, index time, peak RAM, incremental update time and reproducibility. Do not install until the disposable pilot is ready. For critical edits, graph output remains a navigation hint; verify source and callers directly.
- [AI-native repository architecture](https://www.vikramrao.me/architecture/ai-native-repository), 2026-10-05, and [GitLab AI-assisted development playbook](https://handbook.gitlab.com/handbook/engineering/workflow/ai-assisted-development/): practitioner guidance favors one behavioral instruction file, a task-routing index, bounded read-only discovery, restricted implementation scope and deterministic CI validators. **Decision:** incorporate these principles in `AGENTS.md` and the existing orchestrator; do not copy a separate multi-agent harness or create a second backlog.

### RAG and document processing

- [Docling technical report](https://arxiv.org/html/2408.09869v4): MIT-licensed structured document representation supports text, tables, pictures, hierarchy, page and bounding-box provenance. The report's older x86 CPU benchmark measured 0.79 s/page median and 16.3 s/page p95; OCR averaged 13 s/page in that setup. A separate [Docling 2.148.0 performance measurement](https://docling.org/performance/) (2026-11-06, one 9-page PDF on 4 vCPUs / 15 GB RAM) reports 6.6 s/page default, 1.8 s/page with OCR disabled, and ~15 s/page for scanned input. These are different datasets/configurations, not directly comparable. **Decision:** retain parser → structured elements → provenance → retrieval → citations as the design pattern; gate OCR by document type and budget; benchmark a representative aLandi corpus before choosing an ingestion worker.
- [RAG-Anything failure-mode guide](https://github.com/HKUDS/RAG-Anything/blob/main/docs/multimodal_rag_failure_modes.md): useful failure probes include merged/flattened tables, retrieval biased toward surrounding text instead of images/tables, and confusing slow OCR with a hang. **Decision:** add these as evaluation cases when multimodal ingestion is next changed; do not install the full framework.
- Keep the existing scoped RAG, evidence ledger, citations and retrieval evaluation. A multimodal parser is not proof of multimodal retrieval quality; probe each modality independently.

### Local inference and speech

- [llama.cpp server documentation](https://github.com/ggml-org/llama.cpp/blob/HEAD/tools/server/README.md): OpenAI-compatible APIs, parallel decoding, continuous batching, speculative decoding, CPU/GPU offload and quantized KV cache are supported. **Decision:** retain Ollama for the current runtime; benchmark llama.cpp only if a measured bottleneck (memory, concurrency, throughput or API capability) justifies a controlled alternative.
- [Qwen3-ASR upstream](https://github.com/QwenLM/Qwen3-ASR) supports 0.6B/1.7B models and 52 languages/dialects including Russian and Thai; the [official Hugging Face 0.6B model card](https://huggingface.co/Qwen/Qwen3-ASR-0.6B) declares Apache-2.0 and lists 1.88 GB unquantized weights. The upstream Python streaming example uses vLLM; [sherpa-onnx Qwen3-ASR docs](https://k2-fsa.github.io/sherpa/onnx/qwen3-asr/index.html) separately provide an int8 0.6B export and CPU/mobile streaming paths. **Decision:** high-priority ASR candidate for a bounded RU/TH benchmark, not installed or selected yet. Pin the exact sherpa artifact/revision/hash; measure peak RSS, RTF, p50/p95 latency, WER/CER and cancellation before promotion.
- [Moonshine available models](https://moonshine-voice.readthedocs.io/en/latest/models/available-models/): current streaming MIT models cover several languages, but the current table does not include Russian or Thai; older non-streaming non-English models can carry the Community License. **Decision:** not the default RU/TH candidate; check each exact model/license separately.
- [OpenVoiceStream](https://github.com/Seeed-Solution/openvoicestream) was verified at upstream HEAD `151b156dee2eb67f710df8347d1b4ddb449f2787`; LICENSE is MIT (`5d684641646a1cc872cd9a9f040a37b77ec618bc`). Its README is hardware-first (Jetson, Rockchip, Hailo, Raspberry Pi), with per-accelerator quantization and target-specific runtimes. **Decision:** useful edge-voice reference if a dedicated device is selected; not a generic 8-GB x86 VPS stack and not installed.

### Model and binary acquisition policy — hard platform constraint

- [GitHub repository limits](https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits): regular Git objects above 100 MiB are blocked; GitHub recommends Git LFS for large binaries and keeping repository health manageable.
- [Git LFS documentation](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage): Git LFS stores pointer files, not the model bytes, and **Git LFS cannot be used with GitHub Pages sites**.
- [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits): Pages source repositories are recommended at ≤1 GB and published sites are limited to 1 GB.
- [GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases): each release asset must be under 2 GiB.
- **Decision:** keep code, manifests, downloader/verification scripts, licenses and SHA-256 provenance in the repository. Store weights in a dedicated model cache/registry or a governed Release asset when per-file size and redistribution rights allow. Never put weights into the Pages-published tree or commit an unbounded model corpus. User authorization to acquire useful artifacts does not waive license, size, security or target-hardware checks.

- **Existing source snapshots:** selected RAG-Anything v1.4.1 and Memvid v2.0.140 source files already exist under `docs/upstream-archive/` on main. Their archived `raganything/parser.py` and `src/types/manifest.rs` Git blob SHA-1 values exactly match the official upstream tags. PR #169 adds the exact upstream MIT / Apache-2.0 LICENSE files and `UPSTREAM-MANIFEST.yaml` records (tag, full commit SHA, package license, archive scope and verified file hashes). These snapshots are research/reference only, not runtime dependencies. `.graphifyignore` now excludes them from the first-party architecture graph.

**Batch outcome:** techniques accepted for bounded use: idempotent side effects, durable checkpoints/approval records where needed, modality-specific RAG probes, source/page/bbox provenance, exact model artifact pinning and measured model evaluation. Framework/runtime replacements remain DEFERRED pending a concrete baseline failure.


## Source review — repository orchestration and durable handoff (2026-11-08)

**Research batch:** owner-requested cross-cutting sweep across agent execution, repository orientation, CI/release controls and security. Findings are source-derived; product adoption below is a separate aLandi proposal.

### Primary / practitioner references

- [OpenAI Agents SDK — Running agents](https://developers.openai.com/api/docs/guides/agents/running-agents): explicit runner loop, select one state continuation strategy per conversation, await stream completion, resume paused approval from state rather than treating it as a new turn, distinguish expected pauses from runtime/validation failure.
- [OpenAI Agents SDK — Multi-agent orchestration](https://openai.github.io/openai-agents-python/multi_agent/): manager-as-tools vs handoff are distinct ownership contracts; use structured outputs/code routing for deterministic control where appropriate; invest in specialized tasks, monitoring and evals.
- [Temporal — LangGraph plugin durable execution (2026-07-16)](https://temporal.io/blog/temporal-langgraph-plugin-durable-execution) and [Temporal AI durable orchestration](https://docs.temporal.io/ai): checkpointing state is not itself durable execution; recovery requires an execution journal/runner, retries, durable waits/approval and trace propagation. Temporal is vendor documentation; infrastructure cost/operational fit must be evaluated, not assumed.
- [LangGraph — workflows and agents](https://docs.langchain.com/oss/python/langgraph/workflows-agents) and [checkpointers](https://docs.langchain.com/oss/python/langgraph/checkpointers): explicit graph/checkpoint boundaries aid inspection and resume, but replayed nodes and side effects need idempotency and intentional durability modes.
- [GitLab AI-assisted development playbook](https://handbook.gitlab.com/handbook/engineering/workflow/ai-assisted-development/): tests and structural constraints should persist in CI/repository rather than prompt-only; use characterization tests before refactors; root instructions route to canonical detail.
- [GitHub — Beyond code generation: agentic engineering (2026-11-06)](https://github.blog/ai-and-ml/github-copilot/beyond-code-generation-a-developers-guide-to-agentic-engineering/): agree requirements/acceptance first, break into bounded issue/task work, plan/review before implementation.
- [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify) and [Graphify architecture docs](https://docs.graphify.com/concepts/architecture): code-only AST extraction can be deterministic/local, while semantic docs/media indexing may call a model; extracted vs inferred edges should be distinguished. Graph output is a navigation aid, not proof or complete static analysis.
- [GitHub — required status checks](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks): required checks must match latest SHA; earlier SHA success does not satisfy current HEAD.
- [GitHub — merge queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue): queue checks run on the combined latest-base commit and need merge_group event support. Useful if concurrent PR throughput increases; not a reason to add a queue without validating repo settings/workflow triggers.
- [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site): Pages Actions publication has build → artifact → deployment steps; verify actual deployment/public content separately from CI build.
- [OWASP Top 10 for Agentic Applications 2026](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/) and [NIST AI RMF / GenAI profile](https://www.nist.gov/itl/ai-risk-management-framework): risk framework references for agency, data disclosure, injection, supply chain and governance; use as threat/eval coverage, not as runtime permission engine.

### Reusable findings and aLandi fit

1. **One writer, bounded slice; parallelize read-only discovery.** Shared repo writes and sequential dependent updates otherwise cause PR proliferation, stale snapshots and conflicting checkpoints.
2. **External durable state is the recovery contract.** Persist task ID, current main/base/head/tested SHA, exact run IDs/results, diff summary, blocker, rollback and next action in GitHub canonical records; never depend on chat memory.
3. **One canonical task inventory + one systems map + one navigation index.** Root instructions stay concise and route to deeper source files; do not clone the backlog into agent memories.
4. **Tests/CI encode invariants.** Owner rules like no dangling completed PR, exact-head gating, provider exclusivity, Pages live-SHA verification and permission boundaries should be executable checks where feasible, not prompt-only wishes.
5. **Checkpointing vs durable execution is a distinct architectural decision.** Current bounded same-model pipeline/AgentRun prototype does not yet require Temporal/LangGraph runtime. Adopt a durable engine only after measured long-running recovery/approval demand, failure-injection evals, idempotency contract and target-host budget justify operations.
6. **Graphify supports navigation, not authority.** Read the graph/report plus source/test call sites; label inferred links; account for parser gaps, excluded test files and token-budget truncation. Never mark feature implemented from graph output.
7. **Merge discipline:** exact current-head required checks, compatibility/diff review, guarded merge, post-merge main checks and Pages deployment/content check; completed PR is closed immediately. Draft/HOLD/future work remains parked only by explicit scope/owner decision and durable recorded disposition.
8. **Source and artifact admission:** source exact revision, code/model/data licenses separately, integrity hash, provenance, maintenance, security, resource fit, isolated pilot and rollback. No mass model downloads and no weights in Pages source tree/Git LFS.

**Adoption status:** operating-method proposal applied to the PR #169 English AGENTS contract and append-only owner task register; not yet merged/verified on main. No orchestration engine, model, plugin, or dependency was installed/adopted in this research batch.


### Artifact acquisition checkpoint — pinned source snapshots (2026-11-08)

Owner-authorized, license/provenance-gated source import in PR #169: Memvid v2.0.140 curated 22-file subset under Apache-2.0 (upstream commit e18fe55494379e2ab7397ce03655e8abbc5e0c31) and RAG-Anything v1.4.1 selected 18 source files plus exact MIT license (upstream commit 0ef67b4d476b66407a03a39e5b17e756fc0aef29). Each selected source file Git blob SHA-1 was matched to its pinned upstream commit; Memvid upstream per-file SHA-256 values retained but not recomputed. The snapshots are incomplete research references, not buildable mirrors; transitive libraries/models/datasets are separately licensed. `ship=false`, no runtime dependency/model installed, no deployment. Whole selected archive SHA-256 remains OPEN.


## PR #131 / #125 source intake — 2026-11-08 (candidate batch; not yet current-version reviewed)

The following 103 distinct URL references were absent from the existing INTEL register and were found in the preserved research/spec snapshots from PR #131 and PR #125. They are retained for source-by-source thematic review; source presence is not endorsement/adoption. See the linked canonical research documents under `docs/`. Review in 8–15 source batches, record exact version/license/provenance and baseline comparisons before adoption.

| URL | Origin research document | Review status |
|---|---|---|
| `https://ai.google.dev/gemini-api/docs/veo` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://ai.google.dev/gemma/docs/core/model_card_3` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://developer.chrome.com/docs/capabilities/web-apis/file-system-access` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md, LOCAL_SOURCE_VAULT_AND_MULTIMODAL_CONVERSION_RU.md | prior research snapshot; current upstream recheck pending |
| `https://developer.mozilla.org/en-US/docs/Web/API/FileSystemFileHandle` | LOCAL_SOURCE_VAULT_AND_MULTIMODAL_CONVERSION_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.cloud.google.com/vertex-ai/generative-ai/docs/video/generate-videos-from-text` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.comfy.org/api-reference/v2/jobs/job-status-the-polling-workhorse` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.comfy.org/api-reference/v2/jobs/request-cancellation` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.comfy.org/api-reference/v2/jobs/submit-a-workflow-for-execution` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.dev.runwayml.com/llms.txt` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.github.com/en/code-security/getting-started/quickstart-for-securing-your-repository` | REPOSITORY_HYGIENE_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reference/managing-and-standardizing-pull-requests` | REPOSITORY_HYGIENE_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches` | REPOSITORY_HYGIENE_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets` | FIRST_FREE_LAUNCH_BACKLOG_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets` | FIRST_FREE_LAUNCH_BACKLOG_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.github.com/en/repositories/creating-and-managing-repositories/best-practices-for-repositories` | REPOSITORY_HYGIENE_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners` | REPOSITORY_HYGIENE_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.letta.com/v1-sdk/memory/archival-memory/index.md` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.letta.com/v1-sdk/memory/memory-blocks/index.md` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.livekit.io/agents/logic/turns/vad/` | FIRST_FREE_LAUNCH_BACKLOG_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.mistral.ai/models/ministral-3-3b-25-12` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.ollama.com/api/tags` | FIRST_FREE_LAUNCH_BACKLOG_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.openhands.dev/openhands/usage/sandboxes/overview` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.openhands.dev/openhands/usage/sandboxes/process` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.openhands.dev/sdk/guides/agent-server/docker-sandbox` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://docs.openviking.ai/en/getting-started/02-quickstart` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://fastapi.tiangolo.com/reference/security/` | FIRST_FREE_LAUNCH_BACKLOG_RU.md | prior research snapshot; current upstream recheck pending |
| `https://ffmpeg.org/` | VERT_CONVERSION_ARCHITECTURE_ASSESSMENT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/a2aproject/A2A` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/AIEGOBOT/agent-audio` | LOCAL_AUDIO_GENERATION_AND_MEDIA_SKILLS_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/AnotiaWang/deep-research-web-ui` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/cedar-policy/cedar` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/Comfy-Org/ComfyUI` | LOCAL_AUDIO_GENERATION_AND_MEDIA_SKILLS_RU.md, LOCAL_SOURCE_VAULT_AND_MULTIMODAL_CONVERSION_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/Comfy-Org/workflow_templates` | LOCAL_SOURCE_VAULT_AND_MULTIMODAL_CONVERSION_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/crewAIInc/crewAI` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/dbos-inc/dbos-transact` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/docling-project/docling` | LOCAL_SOURCE_VAULT_AND_MULTIMODAL_CONVERSION_RU.md, VERT_CONVERSION_ARCHITECTURE_ASSESSMENT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/docling-project/docling/blob/main/LICENSE` | VERT_CONVERSION_ARCHITECTURE_ASSESSMENT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/DorpNay/skills-github-pages/blob/main/gateway/app.py` | OUTPUT_LIMITS_AND_AGENT_ORCHESTRATION_AUDIT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/DorpNay/skills-github-pages/blob/main/gateway/routing.py` | OUTPUT_LIMITS_AND_AGENT_ORCHESTRATION_AUDIT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/DorpNay/skills-github-pages/blob/main/gateway/tests/test_app.py` | OUTPUT_LIMITS_AND_AGENT_ORCHESTRATION_AUDIT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/DorpNay/skills-github-pages/blob/main/gateway/tests/test_document_extraction.py` | OUTPUT_LIMITS_AND_AGENT_ORCHESTRATION_AUDIT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/DorpNay/skills-github-pages/blob/main/index.md` | OUTPUT_LIMITS_AND_AGENT_ORCHESTRATION_AUDIT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/DorpNay/skills-github-pages/blob/main/tests/e2e/document-attachments.spec.mjs` | OUTPUT_LIMITS_AND_AGENT_ORCHESTRATION_AUDIT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/DorpNay/skills-github-pages/issues/111` | FIRST_FREE_LAUNCH_BACKLOG_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/firecracker-microvm/firecracker` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/ggerganov/whisper.cpp` | VOICE_IMPLEMENTATION_PLAN_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/google/gvisor` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/hatchet-dev/hatchet` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/jgm/pandoc` | VERT_CONVERSION_ARCHITECTURE_ASSESSMENT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/khoj-ai/khoj` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/langchain-ai/open_deep_research` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/LearningCircuit/local-deep-research` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/letta-ai/letta` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/mem0ai/mem0` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/meta-llama/llama-models/blob/main/models/llama3_2/MODEL_CARD.md` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/microsoft/markitdown/blob/main/LICENSE` | VERT_CONVERSION_ARCHITECTURE_ASSESSMENT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/microsoft/semantic-kernel` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/modelcontextprotocol/registry` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/nats-io/nats-server` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/NVIDIA/garak` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/open-policy-agent/OPA` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/promptfoo/promptfoo` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/pydantic/pydantic-ai` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/PyThaiNLP/pythainlp/blob/dev/LICENSE` | VOICE_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/restatedev/restate` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/samsgates/doc-parse` | LOCAL_SOURCE_VAULT_AND_MULTIMODAL_CONVERSION_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/UKGovernmentBEIS/inspect_ai` | AGENT_ORCHESTRATION_RESEARCH_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/unicode-org/icu/blob/main/LICENSE` | VOICE_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/Unstructured-IO/unstructured` | VERT_CONVERSION_ARCHITECTURE_ASSESSMENT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/VERT-sh/VERT` | VERT_CONVERSION_ARCHITECTURE_ASSESSMENT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/VERT-sh/VERT/blob/main/docs/FAQ.md` | VERT_CONVERSION_ARCHITECTURE_ASSESSMENT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/VERT-sh/VERT/blob/main/docs/GETTING_STARTED.md` | VERT_CONVERSION_ARCHITECTURE_ASSESSMENT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/VERT-sh/VERT/blob/main/docs/VIDEO_CONVERSION.md` | VERT_CONVERSION_ARCHITECTURE_ASSESSMENT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/VERT-sh/VERT/blob/main/LICENSE` | VERT_CONVERSION_ARCHITECTURE_ASSESSMENT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/VERT-sh/VERT/blob/main/README.md` | VERT_CONVERSION_ARCHITECTURE_ASSESSMENT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/VERT-sh/vertd` | VERT_CONVERSION_ARCHITECTURE_ASSESSMENT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/VERT-sh/vertd/blob/main/LICENSE` | VERT_CONVERSION_ARCHITECTURE_ASSESSMENT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://github.com/Wan-Video/Wan2.2` | LOCAL_SOURCE_VAULT_AND_MULTIMODAL_CONVERSION_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/google/functiongemma-270m-it` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/google/gemma-4-E2B-it` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/google/gemma-4-E4B` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/HuggingFaceTB/SmolLM2-1.7B-Instruct` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/HuggingFaceTB/SmolLM3-3B` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/ibm-granite/granite-3.3-2b-instruct` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/ibm-granite/granite-4.2-3b` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/LiquidAI/LFM2.5-1.2B-Instruct` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/microsoft/Phi-4-mini-instruct` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/openbmb/MiniCPM5-2B` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/Qwen/Qwen3-0.6B` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/Qwen/Qwen3-1.7B` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/Qwen/Qwen3.5-0.8B` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/Qwen/Qwen3.5-2B` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/Qwen/Qwen3.5-4B` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://huggingface.co/tiiuae/Falcon-H1-1.5B-Instruct` | AGENT_MODEL_BAKEOFF_RU.md | prior research snapshot; current upstream recheck pending |
| `https://microsoft.github.io/graphrag/query/overview/` | FIRST_FREE_LAUNCH_BACKLOG_RU.md | prior research snapshot; current upstream recheck pending |
| `https://openvoiceindex.com/` | LOCAL_AUDIO_GENERATION_AND_MEDIA_SKILLS_RU.md | prior research snapshot; current upstream recheck pending |
| `https://playwright.dev/docs/browsers` | SOURCE_SELECTION_AND_AUTONOMY_METHOD_RU.md | prior research snapshot; current upstream recheck pending |
| `https://playwright.dev/docs/ci` | SOURCE_SELECTION_AND_AUTONOMY_METHOD_RU.md | prior research snapshot; current upstream recheck pending |
| `https://stability.ai/license` | LOCAL_AUDIO_GENERATION_AND_MEDIA_SKILLS_RU.md | prior research snapshot; current upstream recheck pending |
| `https://web.dev/articles/storage-for-the-web` | DEEP_RESEARCH_2_EXTERNAL_RESEARCH_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |
| `https://www.libreoffice.org/` | VERT_CONVERSION_ARCHITECTURE_ASSESSMENT_2026-10-31_RU.md | prior research snapshot; current upstream recheck pending |


## 2026-11-13 — model, voice and OCR artifact group recheck

**Source groups revisited for this workstream:** local inference/model cards; embeddings and rerankers; ASR/VAD/TTS and per-voice license lineage; CPU OCR language data; model-format security and GitHub artifact storage limits. Canonical grouped intake remains INTEL.md plus the targeted inventories in docs/archive/reference/AGENT_MODEL_BAKEOFF_RU.md, docs/archive/reference/MULTIMODAL_MODEL_STACK_RU.md, docs/archive/reference/VOICE_2_EXTERNAL_RESEARCH_2026-10-31_RU.md and docs/ALANDI_N2O_CHATGPT_SOURCES_RU.md.

### Main model and security

- [HauhauCS Qwen3.5-4B Uncensored](https://huggingface.co/HauhauCS/Qwen3.5-4B-Uncensored-HauhauCS-Aggressive), revision c09cdbcdb1fefad6d335809d445621b5f5ba0c6e: Q4_K_M is 2,707,513,696 bytes; HF LFS SHA-256 79e28ecacf84e75b6056cf4059636d435aa9eb67795780f7b7dbc7d32a962741; model card metadata says Apache-2.0. This is the current owner-preferred primary candidate; owner supplies the main checkpoint to the server, so the repository downloader excludes it. The 675,568,768-byte BF16 vision projector is separately pinned.
- The author's 465-case / zero-refusal statement is an author-reported result, not independent evidence or an aLandi evaluation.
- [Palo Alto PAIT-GGUF-100 definition](https://insights-db.paloaltonetworks.com/knowledge-base/deserialization-threats/PAIT-GGUF-100): informational detection that a GGUF includes a Jinja chat template; the documented check did not find known sandbox-escape patterns. This is distinct from PAIT-GGUF-101, which flags arbitrary code execution patterns. Review the template against official Qwen3.5 base and use a trusted override where required. Do not mislabel PAIT-GGUF-100 as proof of malware or as a clean bill of health.

### Conditional RAG models

- [Qwen3-Embedding-0.6B](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B) is Apache-2.0; its full HF model.safetensors is 1,191,586,416 bytes (SHA-256 0437e45c94563b09e13cb7a64478fc406947a93cb34a7e05870fc8dcd48e23fd) and is retained as provenance only. **Runtime choice:** [Ollama qwen3-embedding:0.6b-q8_0](https://ollama.com/library/qwen3-embedding:0.6b-q8_0), approx 639 MB, digest prefix ac6da0dfba84; use native /api/embed only during RAG.
- [Qwen3-Reranker-0.6B](https://huggingface.co/Qwen/Qwen3-Reranker-0.6B), revision e61197ed45024b0ed8a2d74b80b4d909f1255473: Apache-2.0; model.safetensors 1,191,588,280 bytes; SHA-256 27cd75a405b9c1b46b59abfd88aaa209e6fed2a1972cde9b70e7659537c5e65b.
- **Decision:** both are conditional RAG workers only. Do not route ordinary chat through either model. Embedding and reranking are separate eval gates; one resident helper at a time on the 8-GB profile.

### ASR, VAD and TTS

- [Qwen3-ASR-0.6B](https://huggingface.co/Qwen/Qwen3-ASR-0.6B), revision 5eb144179a02acc5e5ba31e748d22b0cf3e303b0: Apache-2.0; 1,876,091,704-byte weights; SHA-256 79d6cbd4c98c7bbffe9db2edac07f56cd6637d0d5944b27f6c2b8353840323ea; upstream lists 52 languages/dialects including Russian and Thai. Keep as an ASR challenger; existing gateway adapter is whisper.cpp.
- [Whisper large-v3-turbo Q5_0](https://huggingface.co/ggerganov/whisper.cpp/blob/98aa99a0a9db05ae2342309f5096248665f7cba3/ggml-large-v3-turbo-q5_0.bin): 574,041,195 bytes; SHA-256 394221709cd5ad1f40c46e6031ca61bce88931e6e088c188294c6d5a55ffa7e2. This is the pinned baseline for the existing CLI integration.
- [Silero VAD](https://github.com/snakers4/silero-vad/tree/066409f3d9db45a30d21dfcbf9147826ffdd7052): 16k OP15 ONNX 1,289,603 bytes; MIT; exact upstream Git blob SHA-1 pinned in the manifest.
- [Piper v1.8.0](https://github.com/OHF-Voice/piper1-gpl/releases/tag/v1.8.0) is GPL-3.0-or-later. Release adds Thai phonemization via TLTK, not a Thai voice checkpoint.
- [Piper voice licensing guide](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md) requires walking each voice's dataset and fine-tune base chain. Current dmitri medium (voice repo revision 2f358b6a560e3a913ebf509b2f3344f20b367f94) uses CC0 direct data and hifi_tts_92 CC-BY-4.0 base. Current joe medium uses CC0 direct data and rdh CC0 base. The old 2023 Lessac-derived dmitri/lessac chain is research-only; do not substitute.
- [F5-TTS-THAI](https://huggingface.co/VIZINTZOR/F5-TTS-THAI) has CC-BY-4.0 card metadata, but its [F5 base checkpoint](https://huggingface.co/SWivid/F5-TTS) is CC-BY-NC-4.0. **Decision:** defer Thai voice download/production pending derivative-rights clarification. The existence of Piper's Thai phonemizer does not establish a licensed Thai voice.

### OCR and document intake

- [Tesseract tessdata_fast](https://github.com/tesseract-ocr/tessdata_fast/tree/87416418657359cb625c412a48b6e1d6d41c29bd): Apache-2.0; CPU-first integer LSTM language data at exact pinned commit: English 4,113,088 bytes, Russian 3,861,738 bytes, Thai 1,072,600 bytes. Use LSTM OEM 1. This is an OCR fallback, not layout/table/document understanding.
- Retain the existing Docling / GLM-OCR / PaddleOCR-VL comparison plan for complex documents; do not install a large VLM on the 8-GB VPS without same-host RAM/latency measurements and exact weight licensing.

### Acquisition outcome and policy

- models/artifacts.manifest.json and scripts/download_model_artifacts.py now pin selected revisions, artifact sizes and SHA-256/Git blob SHA-1. Expected exact external-cache payload is 6,033,970,026 bytes; the Ollama base-model and embedding references add about 3,939,000,000 bytes in Ollama's own model store. Both exclude the owner-supplied main Q4 checkpoint and tokenizer/config overhead.
- Actual downloads did **not** complete in this engineering container: outbound DNS returned Temporary failure in name resolution. The downloader is prepared for a network-enabled workstation/server. No artifact is marked installed or runtime-verified.
- Keep all weights outside the GitHub Pages source repository and Git LFS. Preserve code, manifest, licenses, model cards, hashes and acquisition script in Git. This follows the existing model/binary acquisition policy; no bulk model corpus in the repository.
- Existing runtime boundary remains: Ollama is the intended main inference server; gateway ASR/TTS routes exist but require separate binaries/weights; RAG is still FTS5/lexical baseline; embedding/reranker/OCR adapters are not yet implemented; target VPS/Tunnel/Ollama remain UNVERIFIED.


- [Official Ollama Qwen3.5-4B reference](https://ollama.com/library/qwen3.5:4b): Q4_K_M, about 3.3 GB, registry digest prefix d8b0f5e9760c. This is the matched base comparator for the owner-preferred uncensored Qwen3.5-4B candidate; acquire through ollama pull and verify the local digest prefix.


- [Ollama Qwen3 embedding Q8_0](https://ollama.com/library/qwen3-embedding:0.6b-q8_0): approx 639 MB, registry digest prefix ac6da0dfba84. Chosen over duplicating the full 1.19-GB HF safetensors artifact; use Ollama's native /api/embed only on RAG paths.


## 2026-11-14 — ASR upstream clarification and challenger review

- **OpenAI Whisper naming:** the official model catalogue lists large-v3 and large-v3-turbo; there is no separate official model named “Whisper 3”. The current aLandi artifact remains the pinned large-v3-turbo Q5_0 baseline. Sources: https://github.com/openai/whisper/blob/main/whisper/__init__.py and https://github.com/openai/whisper/blob/main/CHANGELOG.md.
- **Runtime:** https://github.com/ggml-org/whisper.cpp/releases lists v1.9.5 (2026-10-06) as latest stable in this review. Keep the existing pinned runtime until a newer stable release is checked against the build/API contract.
- **Challenger:** https://github.com/QwenLM/Qwen3-ASR documents Qwen3-ASR-0.6B and 1.7B for 52 languages/dialects, plus ForcedAligner-0.6B; native Transformers support and torch.compile were announced 2026-06-26. Existing 0.6B artifact remains staged. The 1.7B model is a research candidate only; do not download or install before target-host resource fit and same-audio RU/EN/TH evaluation.
- **Decision:** retain whisper.cpp + large-v3-turbo as baseline; evaluate Qwen3-ASR on the identical permissioned golden set. Compare WER/CER, language detection, timestamps, RTF, cold/warm latency, peak RSS/PSS, cancellation and license/provenance. No migration based on model age or parameter count alone.


## 2026-11-14 — Coder sandbox upstream recheck

- **Selected candidate:** OpenShell v0.1.8 (2026-11-10), Apache-2.0. Tag commit `f3d976590d3eb1379690a2abaf0f0e26c21d487d` has a GitHub-verified signature. Official release assets expose SHA-256 digests; the x86_64 Ubuntu package and its gateway/sandbox/supervisor/driver/prover components can be staged without installing them. Sources: https://github.com/NVIDIA/OpenShell/releases/tag/v0.1.8 and https://github.com/NVIDIA/OpenShell.
- **Why this candidate:** policy-enforced filesystem, network and process boundaries plus endpoint-bound credential brokering and an audit trail. Keep arbitrary shell disabled until host compatibility, policy review and escape/isolation tests pass.
- **Upgrade caveats:** v0.1.8 rejects filesystem policy paths traversing symlinks inside writable workspaces; static provider credentials require explicit placement metadata for non-Authorization destinations; Python SDK moved to ai-openshell/sdk-python. Review these before authoring policies.
- **Alternatives:** gVisor remains the OCI application-kernel isolation option (https://gvisor.dev/docs/); OpenHands v1.38.0 was the 2026-11-17 snapshot; the 2026-11-20 release check found v1.43.0. The newer release does not itself authorize adoption., but its no-sandbox mode runs the agent directly on the host with full filesystem access (https://github.com/OpenHands/OpenHands/releases/tag/v1.38.0 and https://github.com/OpenHands/OpenHands).
- **Decision:** stage only the pinned Ubuntu 24.04 x86_64 OpenShell v0.1.8 assets as a temporary Actions artifact, SHA-256 verify every asset, and do not install until actual target OS/architecture, container/VM support, kernel, disk and RAM are measured. No Git LFS or multi-GB binaries in the Pages source tree.


## 2026-11-14 — dependency refresh decision

- pypdf 7.1.0 has a GitHub-verified signed release tag (2026-11-13) and includes the 7.0.1 image-buffer-size security fix. The project makes a narrow pypdf-only freshness-cutoff exception through 2026-11-14, retains the global seven-day cooldown, and maps LimitReachedError to HTTP 413.
- pytest 9.2.0 and pytest-asyncio 1.4.1.post1 are selected after call-site/API review. pytest-asyncio 1.5.0 and FastAPI 0.162.7 remain in the seven-day cooldown; Pydantic 2.14.3 is expected to resolve in the regenerated lock. Exact Python matrix is pending.


## 2026-11-14 — exact lock generation result

CI generated the 142,587-byte universal uv.lock on Python 3.13. It pins FastAPI 0.162.0, Pydantic 2.14.1, pypdf 7.1.0, pytest 9.2.0 and pytest-asyncio 1.4.1.post1. Gateway: 245/245 tests on Python 3.12/13/14; six-layer offline evaluation PASS. The pinned Python runtime-cache workflow still needs to pass after this exact lock is committed. The pytest-asyncio default fixture loop scope is now explicitly function-scoped.


## 2026-11-15 — LANDING-V2-2026-001 upstream freshness recheck

Release/tag recheck on 2026-11-15; this is not proof of target-host installation.

| Component | Current pin | Latest official stable | Decision |
|---|---|---|---|
| whisper.cpp | v1.9.5 | [v1.9.5](https://github.com/ggml-org/whisper.cpp/releases/tag/v1.9.5), 2026-10-06 | Keep stable pin. Upstream HEAD `5922450fbce1ed9d1648babd0d5ac4520055b436` (2026-11-13) is an untagged CMake/Windows fix, not a new release. OpenAI model names remain large-v3 / large-v3-turbo; no separate official “Whisper 3”. |
| Piper | v1.8.0 | [v1.8.0](https://github.com/OHF-Voice/piper1-gpl/releases/tag/v1.8.0), 2026-09-04 | Current; keep per-voice license-chain review. Thai phonemizer does not grant a Thai voice checkpoint. |
| Tesseract | 5.5.4 | [5.5.4](https://github.com/tesseract-ocr/tesseract/releases/tag/5.5.4), 2026-10-28 | Current; OCR remains uninstalled/unwired on target. |
| Ollama | v0.40.16 | [v0.40.16](https://github.com/ollama/ollama/releases/tag/v0.40.16), 2026-11-09 | Current pinned Linux AMD64 artifact; target install pending. |
| OpenShell | v0.1.8 | [v0.1.8](https://github.com/NVIDIA/OpenShell/releases/tag/v0.1.8), 2026-11-10 | Current. Six Ubuntu 24.04 x86_64 assets verified in Actions #43616944431; artifact #14122692509 (207,414,886 bytes), not installed. |
| FastAPI | 0.162.0 | [0.163.0](https://github.com/fastapi/fastapi/releases/tag/0.163.0), 2026-11-14 | Newer but within the repository seven-day cooldown; do not upgrade before 2026-11-21. Then regenerate lock and run Gateway/API matrix. |
| Pydantic | 2.14.1 in uv.lock | [v2.14.3](https://github.com/pydantic/pydantic/releases/tag/v2.14.3), 2026-11-05 | Eligible upgrade candidate; regenerate uv.lock and run Gateway + document fixtures before promotion. |
| pypdf | 7.1.0 | [7.1.0](https://github.com/py-pdf/pypdf/releases/tag/7.1.0), 2026-11-13 | Already current and pinned; retain narrow freshness exception and HTTP 413 mapping. |

**ASR decision:** retain whisper.cpp + large-v3-turbo as stable baseline. Qwen3-ASR-0.6B is staged as a challenger; do not replace Whisper or download 1.7B until same-audio RU/EN/TH WER/CER, RTF, cold/warm latency, peak RSS/PSS, cancellation and target-host resource tests are run. The owner-supplied primary checkpoint remains excluded from automated downloads.

**Artifact state:** external cache #43553056846 (6,054,444,756 bytes), Ollama packages #43418126506 (7,728,830,482 bytes), Python cache #43553056865 (80,105,944 bytes), and OpenShell #43616944431 (207,414,886 bytes) are verified temporary Actions artifacts, not installed on the target VPS. Check expiry before owner-host installation.


## 2026-11-15 — OR-008 targeted source review: same-origin studios and agent orchestration

**Scope and freshness.** The source register contains 450 distinct URL strings across 528 occurrences. Its full inventory snapshot is dated 2026-11-04. This entry records a targeted 2026-11-15 recheck of sources relevant to OR-007/008; it does not claim all 450 sources were freshly revalidated. No dependency, model, custom domain, DNS record or deployment target was installed or changed.

### Same-origin Pages routes versus custom subdomains

Rechecked primary sources:
- GitHub Pages publishing source: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- GitHub Pages custom domains: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site
- MDN same-origin policy: https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy
- MDN Web Storage API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API
- MDN IndexedDB API: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- MDN Broadcast Channel API: https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API

**Finding:** a path such as `/notebook/` or `/research/` on the existing GitHub Pages host remains the same origin as the root application; the path does not change the origin tuple. Same-origin pages can use the same origin-scoped localStorage/IndexedDB and BroadcastChannel. A custom subdomain changes the host and therefore the origin; browser storage is isolated and API authentication, CORS and explicit synchronization become necessary. GitHub Pages custom domains require owner-controlled DNS configuration and domain setup.

**Recommendation (PROPOSAL, not implementation):** keep one Pages publication and add separately navigable same-origin paths only when each studio has a defined purpose and shared-data contract. Reuse the existing project/chat/document identity and a single versioned data layer; do not duplicate localStorage schemas or copy the application bundle into independent systems. Candidate shared identifiers: `projectId`, `chatId`, `workspaceId`, `documentId`, plus schema version. Use IndexedDB or the existing canonical persistence layer for larger artifacts; BroadcastChannel may notify open tabs of updates. Keep the root chat app as the primary surface. Defer custom subdomains until a verified owner domain, DNS control and a concrete cross-origin API/sync need exist.

### Agent orchestration and durable approvals

Rechecked versioned primary sources:
- OpenAI Agents Python v0.24.0 — multi-agent patterns: https://github.com/openai/openai-agents-python/blob/v0.24.0/docs/multi_agent.md
- OpenAI Agents Python v0.24.0 — run results and resumable state: https://github.com/openai/openai-agents-python/blob/v0.24.0/docs/results.md
- OpenAI Agents Python v0.24.0 — human-in-the-loop approvals: https://github.com/openai/openai-agents-python/blob/v0.24.0/docs/human_in_the_loop.md
- LangGraph — checkpointers: https://docs.langchain.com/oss/python/langgraph/checkpointers

**Finding:** OpenAI Agents SDK distinguishes manager-owned specialist calls (`Agent.as_tool()`) from handoffs that transfer control to a specialist. The former fits bounded research/code/critic subtasks where one manager owns the final answer; handoffs fit workflows where the specialist should own the rest of the turn. SDK RunState can serialize paused runs and resume after approvals/rejections, including nested agent-tool interruptions. LangGraph checkpointers provide thread-scoped durable graph state and resume semantics.

**Recommendation (PROPOSAL, not dependency selection):** inspect aLandi's existing AgentRun worker, persistence, idempotency, approvals and tracing before choosing an orchestration library. Prefer one manager plus on-demand bounded specialists; invoke them only when the router identifies a need. Keep explicit per-run budgets, step limits, source/tool allowlists, structured outputs and resumable state. Do not install OpenAI Agents SDK or LangGraph until a compatibility/license/dependency/performance comparison shows a gap the existing runtime cannot fill. Avoid a second parallel persistence/checkpoint system.

### Next targeted source passes

1. Audit current AgentRun and gateway contracts before selecting orchestration dependencies.
2. Recheck Deep Research methods and evidence/citation workflows against current official and maintained implementations.
3. Recheck local-first retrieval, SQLite FTS, document ingestion/conversion, file sandboxing and offline model packaging before downloading anything.
4. Recheck Notebook/studio UI patterns and accessibility before implementing same-origin routes.

**Status:** source review recorded; same-origin studio routes remain SPECIFIED/PROPOSED; no SDK, model, package, custom domain or DNS changes made.


## UI interaction patterns — targeted primary-source review, 2026-11-15

This pass rechecked official design-system and accessibility guidance against the existing vanilla HTML/CSS/JavaScript client. The purpose is to reuse mature interaction contracts, not import a React component stack.

### Primary sources checked

- Apple Human Interface Guidelines — [Sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars): sidebars are for top-level areas/collections; disclosure grouping controls vertical density; hiding the sidebar can give the content more room.
- Apple Human Interface Guidelines — [Disclosure controls](https://developer.apple.com/design/human-interface-guidelines/disclosure-controls): keep frequent/essential controls visible and disclose advanced details only when relevant; disclosure direction must match expanded/collapsed state and labels must describe what is hidden.
- W3C WAI-ARIA Authoring Practices — [Disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/): use a real button; Enter/Space toggles it; aria-expanded reflects visible state and aria-controls identifies the controlled region.
- W3C WCAG 2.2 — [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html): a focused component must remain at least partially visible; sticky headers and non-modal overlays are common failure sources.
- GitHub Primer — [ActionMenu](https://primer.style/product/components/action-menu/) and [guidelines](https://primer.style/product/components/action-menu/guidelines/): compose quick actions from a trigger, ActionList and overlay; use section titles/dividers for hierarchy; avoid form inputs inside action menus; do not mix icon/no-icon rows arbitrarily.
- Microsoft Fluent 2 — [Drawer usage](https://fluent2.microsoft.design/components/web/react/core/drawer/usage): distinguish inline and overlay drawers; modal overlays should block background interaction; avoid stacking multiple overlay drawers; prefer a popover/tooltip for short contextual information and a dialog for confirmation.
- Singapore Government Design System — [Sidebar](https://designsystem.tech.gov.sg/components/sidebar): fixed upper/lower slots around a scrollable navigation region; active states, collapse variants, scrim behavior and normal tab order; keyboard navigation should remain predictable.

### Primary-source recheck — 2026-11-16

- Apple HIG — [Sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars) and [Disclosure controls](https://developer.apple.com/design/human-interface-guidelines/disclosure-controls.md): keep primary/high-frequency controls visible; use clearly labelled disclosure for secondary actions; the indicator must reflect expanded/collapsed state.
- W3C APG — [Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) and [Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/): Enter/Space toggle disclosure; expose popup state and controlled region; opening an action menu moves focus into it and Escape returns focus to the trigger. Do not apply `role="menu"` to ordinary navigation unless the complete menu keyboard model is implemented.
- W3C WCAG 2.2 — [2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html): keyboard focus must not be entirely hidden by author-created content; sticky headers and non-modal overlays are common risks.
- GitHub Primer — [ActionMenu](https://primer.style/product/components/action-menu/) / [Action menu guidance](https://primer.github.io/design/components/action-menu/): clear trigger and concise text labels; focus enters the first item; arrow keys navigate; Escape, Tab/Shift+Tab and outside click dismiss; focus returns to trigger; minimum target is 24×24 CSS px.
- Microsoft Fluent 2 — [Drawer usage](https://fluent2.microsoft.design/components/web/react/core/drawer/usage): use inline/overlay drawers for supplemental content, but prefer popovers for short contextual actions and dialogs for confirmation; avoid stacking modal surfaces.
- Singapore Government Design System — [Sidenav](https://www.designsystem.tech.gov.sg/components/sidenav): keep hierarchy shallow, group related links under expandable parents, expose active/expanded states and preserve predictable keyboard order; do not leave focusable descendants inside visually collapsed sections.

### aLandi application

- Keep Projects and Chats as equal-sized sibling panels. Projects starts collapsed; its create action stays visible. Chats starts expanded; the create-chat action stays above the independently scrollable list.
- Filtering by project changes only the visible Chats list. It must not switch the active chat or mutate chat ownership. The explicit back action restores all chats.
- The project label in the chat header is derived from the active chat, not from the currently selected navigation filter. Selecting a chat in a project updates the label; changing the filter alone does not.
- Context menus remain overlays anchored to their trigger, collision-aware and bounded by the visual viewport. Keep focus visible and preserve the first outside tap as dismissal rather than activating an underlying control.
- Retain the existing vanilla implementation and CSS tokens. Supabase/shadcn examples are useful as structural references (sticky header/content/footer, group action slots), not as a reason to add React, Radix or another runtime dependency.

### Evidence and limits

The live TinyFish audit confirmed persistent project-create and new-chat rows, non-shifting context overlays, absence of noisy chat status dots and the mobile off-canvas sidebar. Its report that no back navigation or project header existed is not supported by source: chatScopeBackButton, renderChatList(), activeProjectTitle and renderActiveChat() already implement those behaviors. The audit did not select a project chat to test the header. Existing Chromium tests already assert the back flow and equal panel heights; this pass adds a direct regression for filter-only semantics and the active-chat project label. The audit's statement that both sections are expanded by default also conflicts with source: Projects has aria-expanded=false and a hidden list; Chats has aria-expanded=true.

**Decision:** adopt interaction semantics and layout constraints only; no component package, dependency, remote UI service or external code was added. Source checks are not a full-market audit and do not establish native iOS/VoiceOver behavior.

## Deep Research 2.0 — targeted primary-source review, 2026-11-15

### Primary sources checked

- Exa Search API: https://docs.exa.ai/reference/search — one request can discover relevant results and optionally return content/highlights; responses expose title, URL, published date, author, text/highlights and cost fields.
- Exa Contents API: https://docs.exa.ai/reference/get-contents — fetches page contents, summaries and metadata for explicit URLs; cached content can fall back to live crawling.
- Firecrawl Search API: https://docs.firecrawl.dev/api-reference/endpoint/search — combines search and scraping; full Markdown can be requested through scrape options; supports site/filetype and research-category filters.
- Firecrawl Scrape API: https://docs.firecrawl.dev/api-reference/endpoint/scrape — extracts a single page; dynamic browser interactions are a separate Interact endpoint, not implicit in basic scraping.
- LangChain Deep Agents — Subagents: https://docs.langchain.com/oss/python/deepagents/subagents — subagents isolate context and specialized instructions; synchronous subagents block the supervisor; avoid delegation for simple tasks when overhead exceeds benefit.
- LangGraph Persistence: https://docs.langchain.com/oss/python/langgraph/persistence — checkpointers persist thread-scoped run state; stores hold cross-thread application data; in-memory savers do not survive process restarts.
- FastAPI Background Tasks: https://fastapi.tiangolo.com/tutorial/background-tasks/ and Lifespan: https://fastapi.tiangolo.com/advanced/events/ — BackgroundTasks run after the response but are not a durable queue; lifespan is the correct lifecycle boundary for shared workers/resources.
- Context7 FastAPI docs were queried for lifespan and long-running task guidance; no framework-version upgrade or dependency was made.

### Findings and decision

- Current browser research uses a four-stage same-model pipeline and stores the trace in localStorage; this is a structured workflow, not independent multi-agent research.
- gateway/rag/evidence_ledger.py hashes source text, stores exact Unicode offsets/quote snippets and scopes evidence to conversation/project/global. Authenticated POST/GET/DELETE quote routes are wired; the current backend slice adds typed claim/contradiction records and authenticated write routes. Research Trace UI integration is still pending.
- rag_enabled is false by default. Evidence persistence must be explicit and user-triggered; a configured remote Gateway must never receive excerpts silently.
- Exa and Firecrawl are complementary adapters (search/metadata vs extraction/interaction), not reasons to add multiple overlapping search libraries. API keys, cost accounting, remote-processing consent and rate limits belong in Gateway configuration.
- Do not use FastAPI BackgroundTasks for resumable research. Reuse existing persistent AgentRun/SQLite patterns or a clearly bounded research-specific state store; do not create a second checkpoint system without demonstrated need.
- A hash and exact quote span prove capture integrity, not semantic entailment between a claim and the source. Claim-to-citation support, contradictions and confidence require separate structured records and validation.

Decision: reuse the existing SQLite EvidenceLedger, add authenticated scoped API operations and explicit trace persistence first. Defer LangGraph/Deep Agents SDK adoption pending measured need, compatibility/license review and an adapter comparison. No dependency, paid service, model or host setting changed.


## Deep Research 2.0 — provider and evidence-contract revalidation (2026-11-16)

- The official Exa Search and Contents references and Firecrawl Search and Scrape references are already present in this register; the existing inventory contains 490 unique URLs. No duplicate source rows or new URL inventory were needed.
- Exa remains the discovery/metadata adapter candidate; its Contents API is a separate explicit-URL extraction step. Firecrawl Search can combine discovery with scraping, while Scrape is a single-page extraction operation; browser interaction is a distinct endpoint.
- These APIs are complementary, not a reason to add overlapping search libraries. Runtime adapters, provider credentials, per-provider budgets, remote-processing consent, rate limits, timeouts, retries and provenance are not implemented by this evidence-ledger backend change.
- No provider keys were read, no paid provider requests were made, and no provider was marked configured or live. The Research Trace critic remains same-model until a separate verifier runtime is implemented.
- UI design sources (Apple HIG, W3C APG/WCAG, GitHub Primer, Microsoft Fluent and Singapore Government Design System) remain in the existing source inventory; no new UI dependency was adopted.



## Owner-directed agent, model and tooling source review — 2026-11-16

**Inventory method:** the pre-sweep file contained 568 HTTP(S) occurrences and 478 distinct URLs after trimming trailing Markdown punctuation. This pass added 29 distinct primary-source references, bringing the normalized unique count to 507. An earlier note reported 490; that figure is not reproducible with this parser and is treated as a stale overcount. Existing inventory was searched by agent orchestration, small models, memory, RL, browser automation and UI themes; this is a focused thematic review, not a claim that all 507 pages were freshly fetched.

### Research tools available to the assistant

- Exa Search / Contents: https://docs.exa.ai/reference/search and https://docs.exa.ai/reference/get-contents
- Firecrawl Search / Scrape: https://docs.firecrawl.dev/api-reference/endpoint/search and https://docs.firecrawl.dev/api-reference/endpoint/scrape
- Both tool families returned successful results in this session. No provider keys were read, no paid request was made, and no Exa/Firecrawl runtime dependency was added to aLandi. They are research tools here; product adapters remain a separate, explicit implementation task.

### Small models and local inference

- PrismML Bonsai 2: https://github.com/PrismML-Eng/Bonsai-demo ; model card: https://huggingface.co/prism-ml/Ternary-Bonsai-2-2B-gguf ; format/runtime docs: https://docs.prismml.com/download/formats ; model catalogue: https://docs.prismml.com/download/models
  - The 1.88B language model is derived from Qwen3.5-2B and declares Apache-2.0. The 429,183,456-byte PTQ1_0 file is a packing of this same 1.88B model, not a separate smaller-parameter model. Other packings: PQ2_0 ~0.52 GB and Q2_0 ~0.55 GB; optional Q8 vision projector ~0.36 GB.
  - Official README recommends PQ2_0 as the default packing, PTQ1_0 where file size is the priority, and Q2_0 for stock upstream llama.cpp b11556+. PTQ1_0/PQ2_0 require the PrismML llama.cpp fork; this is not Ollama-compatible. Model revision a6032a5089ac27e96be3a80c7b42d1ad0bd89887; PTQ1_0 SHA-256 36061ad406df8a4903a6db005be350c50fabfaf717f9ef0acf4b76adcd9929fa. The 430 MB text artifact does not include the optional vision projector. A 262K context headline is not a usable 8-GB host budget.
  - **Disposition: CANDIDATE / ARTIFACT ACQUISITION WORKFLOW ADDED; NOT INSTALLED.** The workflow stages the pinned PTQ1_0 file as a GitHub Actions artifact only. First prove a generic local OpenAI-compatible runtime adapter, exact artifact digest, cold/warm RSS, KV memory, TTFT, p50/p95, tokens/sec, cancellation, RU/EN/TH quality and regression versus the current Ollama baseline. Do not make it the default or load it beside another model.
- Cactus Needle 2: https://huggingface.co/Cactus-Compute/needle2 ; engine/package source: https://github.com/cactus-compute/needle ; v2 lifecycle report: https://github.com/cactus-compute/needle/issues/130
  - The model card describes a 45M tool-calling/extraction model in a 14 MB binary and roughly 28 MB session RAM, with schema-constrained JSON, confidence gating, top-five tool retrieval and a 256-token sliding window. Its public card does not establish RU/EN/TH quality; Russian and Thai remain unverified.
  - A v2.0.4 issue documents deterministic crashes when a second session is initialized in the same process on macOS arm64 and Linux x86_64; the report also records tool-schema size sensitivity. **Disposition: DEFER for production.** Keep as a possible isolated English/tool-call benchmark only after the exact shipped engine passes repeated-init, long-session, schema-size and concurrency tests.
- ghost-infer: https://github.com/affifuddin-hazam/ghost-infer
  - Apache-2.0 Rust GGUF runtime with an OpenAI-compatible streaming/tool-call API, speculative decoding and GPU offload. Upstream benchmarks use a consumer NVIDIA GPU (including an 8 GB RTX 2060 SUPER) paired with 24 GB system RAM; the installer is Windows-focused. Figures are upstream claims, not aLandi measurements.
  - **Disposition: RESEARCH ONLY.** Current target facts are an 8-GB VPS and no verified GPU/host memory fit; do not replace the Ollama-first baseline without a same-hardware benchmark.
- Needle, Bonsai and ghost-infer are separate model/runtime options; do not conflate weights, tokenizer/template, engine, quantization and API compatibility.

### Agent orchestration, coding and operations

- OpenAI GitHub organization: https://github.com/openai
  - Agents SDK Python: https://github.com/openai/openai-agents-python (MIT). Study manager-owned specialist calls versus handoffs, guardrails, human approval, sessions, tracing and resumable run state. **Reuse concepts; do not add the SDK until an exact gap in current AgentRun is demonstrated.**
  - Codex: https://github.com/openai/codex (Apache-2.0). A local terminal coding agent; use as a harness/workspace benchmark for repository scoping, tool execution, review and event lifecycle, not as a drop-in backend or permission grant.
  - Cookbook: https://github.com/openai/openai-cookbook ; agent improvement loop turns real traces and human/model feedback into repeatable evals and then proposes harness changes. Reuse the evidence → eval → improvement cycle.
  - Evals: https://github.com/openai/evals ; study dataset/graded-eval patterns, but preserve aLandi's deterministic local tests and RU/EN/TH golden sets.
  - The closest official chat/HITL demo found is https://github.com/openai/openai-support-agent-demo (MIT, Next.js, Responses API, File Search and suggested actions for human review). The exact name chat-demo did not resolve to one canonical OpenAI repository; do not silently treat this demo as the intended exact project. No Next.js migration is proposed.
- Stakpak: https://github.com/stakpak/agent ; Warden design: https://stakpak.gitbook.io/docs/how-it-works/warden-guardrails
  - Apache-2.0 DevOps agent with isolated subagents, asynchronous task/progress handling, network policy enforcement and secret substitution before model exposure.
  - **Disposition: PATTERN SOURCE.** Reuse deterministic network/tool policy, secret redaction/substitution, per-worker tool scopes, resumable task state and reversible file operations. Do not install its 24/7 DevOps runtime into aLandi.
- Cloudroom: https://github.com/davidondrej/cloudroom ; cloud-thread architecture: https://www.cloudroom.dev/docs/cloud-threads
  - Apache-2.0 Rust core; one Linux sandbox and Git branch per thread, persistent event history, queued turns and resume. Its docs conflict: the cloud-threads page says the agent has full admin rights inside the sandbox, while the README security section says agents run as a separate Linux user without admin rights. Both describe no approval prompts. Treat its permission boundary as UNVERIFIED until code audit; do not copy its no-approval default.
  - **Disposition: PATTERN SOURCE ONLY.** Per-thread isolation and event persistence are useful; no assumption that 1,000-agent scale fits an 8-GB VPS.
- Kiri candidates: https://github.com/LeeCheneler/kiri ; https://github.com/Yeshwanthyk/kiri ; https://github.com/t09tanaka/kiri ; https://github.com/CAPHTECH/kiri ; https://github.com/Nwokike/kiri-code (archived); https://github.com/libracoder/kiri
  - These are two distinct projects: a MIT local-first workspace with user-set allow/ask/off permissions, worker delegation and YAML workflows; and a keyboard-first local agent control plane. Both are useful UX/workflow references, not one verified interchangeable dependency.
- Obscura: https://github.com/h4ckf0r0day/obscura ; MCP contract: https://github.com/h4ckf0r0day/obscura/blob/main/docs/Use-the-MCP-server.md
  - Apache-2.0 Rust/V8 headless browser with CDP and MCP. Private/internal IP navigation is blocked by default with DNS checks; non-loopback HTTP MCP requires a bearer token, allowed origins and bounded requests/connections.
  - **Disposition: DEFERRED BROWSER ADAPTER CANDIDATE.** If adopted, run as an isolated browser worker with URL policy, DNS/IP revalidation, per-run state and no ambient host credentials. It is not installed.
- Existing aLandi architecture remains authoritative: use the current AgentRun/SQLite state and typed worker capability contracts. The manager owns the task/result; specialists receive minimal typed task packets and isolated context. Effective permissions remain the intersection of requested scope, agent profile, owner grant and environment policy. No role/Skill expands permissions. Do not add a second orchestrator or persistence engine.

### Memory, RL and policy divergence

- Memorilla: https://github.com/snap-stanford/memorilla ; paper: https://arxiv.org/html/2610.21375v1
  - Apache-2.0 research implementation that learns query-conditioned latent memory tokens for a frozen model. The README specifies Linux/CUDA/Python 3.11 and H100 80-GB training/evaluation examples; TextWorld memory training uses GRPO. Dataset licenses remain separate.
  - **Disposition: RESEARCH CANDIDATE / NOT A VPS INSTALL.** Study its compression/evaluation idea against existing SQLite FTS5/RAG and current MemoryManager; no replacement or model training on the 8-GB host.
- KL divergence: https://github.com/openai/spinningup ; https://spinningup.openai.com/en/latest/algorithms/trpo.html
  - A mathematical measure/constraint on policy distribution change, not a deployable module. Useful in model fine-tuning/evaluation to detect policy drift; not a new runtime subsystem.
- Critic-free RL: https://arxiv.org/html/2605.08666 ; literature index: https://github.com/smiles724/Awesome-LLM-RLVR
  - The cited paper studies token-level effects in critic-free RL such as GRPO and proposes query-preserved and reward-balanced batching interventions. This is a model-training method, not an inference-time agent reviewer. Do not confuse it with the current same-model research critic, which is explicitly not independent.
  - **Disposition: RESEARCH ONLY.** No RL training pipeline or dependency is justified on the current target hardware. If later explored, require licensed data, reproducible baseline, held-out evals and KL/policy-drift monitoring.

### Interface source

- React Bits: https://github.com/DavidHDev/react-bits ; license: https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md
  - Large animated React component collection. Its current license is MIT plus Commons Clause restrictions: do not sell, sublicense or redistribute the components themselves, including ported versions.
  - **Disposition: VISUAL REFERENCE ONLY.** Borrow interaction inspiration and implement original aLandi-native HTML/CSS/JS; do not copy/port its components or add React/Radix/Tailwind runtime dependencies.

### Explicit deferral

- VoxCPM2 is **DEFERRED** per owner instruction; do not spend this pass on voice/audio model integration.

### Consolidated decision

No external runtime, UI framework, model, agent platform or new package was installed in this documentation pass. Exa and Firecrawl were used as assistant-side research tools. Adopt only evidence-backed patterns into aLandi's own contracts: coordinator-owned bounded workers, isolated context, typed scopes, deterministic guardrails, explicit approvals, durable event state, source-grounded research, local-first data and measurable small-model routing. Keep all capabilities disabled or unavailable until their runtime and exact-head acceptance gates pass.


## 2026-11-16 — AgentRun implementation and upstream source refresh

**Baseline:** main `0d34aa1c70bb68e57a3856ba20d8b5f966c65038`. SQLite persists same-run dependencies; task-ID Fernet payloads; dependency-ready scheduling; coordinator synthesis. UI exposes safe `single`/`team_review`/`coder_review`, per-chat choice, General coordinator pin, explicit `strategy_id`, and actual task states/dependency labels. Coder Review is a sequential text-only draft → review → coordinator chain; no filesystem, shell, tools or tests. Quality #43827521092 passed 7/7 incl. 135 built-app Chromium + 1 live-site test and published contract; Graphify #43827521090 and Pages #43827520134 passed; public revision exact. Gateway unchanged; #43797179042 on backend parent 680ab022 (Python 3.12/13/14).

**Exa primary-source review, 2026-11-16:**
- [OpenAI orchestration](https://developers.openai.com/api/docs/guides/agents/orchestration), [running agents](https://developers.openai.com/api/docs/guides/agents/running-agents): handoffs transfer ownership; agents-as-tools retain manager ownership; narrow specialists and one state-continuation method. Adopt manager-owned synthesis, not SDK runtime.
- [Deep Agents subagents](https://docs.langchain.com/oss/python/deepagents/subagents), [async subagents](https://docs.langchain.com/oss/python/deepagents/async-subagents): isolated context reduces supervisor bloat; sync blocks; async needs lifecycle, steering/cancel and Agent Protocol server. Adopt isolated packets; no runtime import.
- [Temporal Activities](https://docs.temporal.io/activity-execution), [Workflows](https://docs.temporal.io/workflows): durable lifecycle, replay, timeouts/retries; I/O in Activities. Adopt idempotency/failure-injection patterns; defer separate service.
- [Microsoft workflows](https://learn.microsoft.com/en-us/agent-framework/concepts/workflows/), [edges](https://learn.microsoft.com/en-us/agent-framework/concepts/workflows/edges), [checkpoints](https://learn.microsoft.com/en-us/agent-framework/workflows/checkpoints): typed edges, fan-in barriers, superstep checkpoints; distributed durability requires Durable Task infrastructure. Adopt dependency/fan-in semantics only.

**Limits/disposition:** one worker/model slot, serial inference, roles not OS processes, feature off, no tools/shell/filesystem/network, no Coder sandbox or target-host inference. Keep FastAPI + SQLite + Fernet; no competing orchestrator. Next: plugin strategy and source mapping, then continue the existing K.5 15-point order. Local Coder sandbox and human approval/resume remain deferred.




## 2026-11-16 — Plugin strategy and recent sandbox/agent-runtime research

**Status:** PROPOSED usage map; no plugin OAuth, new product integration, dependency, model download or hosting migration was authorized or applied.

### Primary working set
| Plugin/tool | Best role in aLandi work | Boundary |
|---|---|---|
| GitHub | Canonical repository, branch/HEAD, issues, commits, CI and docs | Always authoritative for project state; no raw history rewrite or unapproved protected action |
| Exa | Broad discovery and primary-source research | Search first; do not duplicate the same query across multiple search plugins |
| Firecrawl | Deep page extraction, crawling and structured content after discovery | Use when page content/links must be inspected; not a second broad search engine by default |
| Context7 | Version-specific library/framework/API documentation before a dependency or API change | Not a replacement for repository code/tests or official release notes |
| TinyFish | Browser navigation and multi-step public-site workflows when Playwright cannot cover the flow | Prefer Playwright for deterministic local/public-site regression; do not expose private authenticated data |
| Coder value tools | `make_design_tokens` and `check_color_contrast` for future design-token and WCAG review | These are design/accessibility utilities, not an on-device coding runtime or shell |
| Base44 | Isolated UI/product prototype only when it answers a specific design question | Base44 app inventory returned no existing aLandi app; no app was created and no migration is proposed |

### Conditional/reference-only tools
- **Cloudflare:** continue the existing Tunnel/edge role. Cloudflare Agents SDK/Workers/Durable Objects is a possible alternative architecture, not an addition to the current FastAPI + SQLite + Ollama runtime; adopting it would duplicate state and deployment surfaces.
- **Vercel:** Workflow/Agent and Sandbox documentation are useful comparative references. Vercel Sandbox is a hosted Firecracker environment, not offline on-device execution. Do not migrate the static Pages client or create a second orchestrator.
- **Twilio:** ConversationRelay/Voice are cloud telephony and speech-channel options. They do not provide offline local ASR/TTS and Twilio Conversation Memory is not aLandi Memory. Consider only for an explicitly requested phone channel.
- **Floot / Hercules / Coder build link / Base44:** overlapping app builders; choose one for a separately scoped prototype, never create parallel versions of the canonical aLandi product.
- **Railway / Render / Hostinger:** hosting/provisioning alternatives only; current GitHub Pages + Cloudflare Tunnel + FastAPI/Ollama architecture remains the baseline.
- **OpenAI Platform:** API-key lifecycle only on explicit request; never store or expose keys in repository/docs.
- **Automations:** scheduled external monitoring/check-ins only when requested; not an AgentRun runtime or product memory.
- **Plugin Management:** OAuth/connectors and scopes only after an explicit product integration decision.
- **Context_dev / Keenable:** fallback search/page extraction; avoid running them in parallel with Exa/Firecrawl for the same evidence set.

### Recent primary-source review (2026-05-16 → 2026-11-16)
- [OpenAI Agents orchestration](https://developers.openai.com/api/docs/guides/agents/orchestration) and [sandbox agents](https://developers.openai.com/api/docs/guides/agents/sandboxes): retain manager-owned delegation and explicit separation of agent harness from compute/sandbox. Do not import the SDK runtime merely to reproduce the concepts.
- [LangGraph checkpointers](https://docs.langchain.com/oss/python/langgraph/checkpointers) and [interrupts](https://docs.langchain.com/oss/python/langgraph/interrupts): checkpoint/resume and human interrupts are relevant patterns; current aLandi state remains in SQLite, with approval/resume deferred until an actual side-effecting tool needs it.
- [Temporal workflows](https://docs.temporal.io/workflows) and [activity execution](https://docs.temporal.io/activity-execution): use durable/idempotent activity and retry semantics as design references; do not add a second workflow service now.
- [Microsoft Agent Framework workflows](https://learn.microsoft.com/en-us/agent-framework/concepts/workflows/) and [checkpoints](https://learn.microsoft.com/en-us/agent-framework/workflows/checkpoints): typed edges and fan-in are useful references; no framework dependency added.
- [OpenSandbox 1.2.0 release](https://github.com/opensandbox-group/OpenSandbox/releases/tag/release-1.2.0), published 2026-10-27, Apache-2.0: local Docker and Kubernetes deployment, Firecracker fast sandboxes, auto-pause/wake-on-access and Credential Vault. Candidate for a future isolated Coder adapter, not selected: heavier service footprint and the release notes identify an umbrella-release signing/provenance gap. Do not treat it as a mobile/browser-local runtime.
- [Vercel Sandbox](https://vercel.com/docs/vercel-sandbox) and [Cloudflare Agents SDK](https://developers.cloudflare.com/agents/): hosted sandbox and Workers/Durable Objects alternatives; useful comparisons, not selected for the current local-first architecture.
- [Twilio ConversationRelay](https://www.twilio.com/docs/voice/conversationrelay): cloud voice/telephony, not offline speech or personal Memory.

**Disposition:** keep the working set small and complementary: GitHub → Exa → Firecrawl/Context7 as needed → TinyFish or Playwright for browser verification → Coder contrast/tokens for UX. Use other builders/hosting/voice platforms only for a concrete isolated need. No connector was authorized or connected by this research.

## 2026-11-16 — Deep Research provenance and runtime tracing standards

**Primary sources checked via Exa/Firecrawl:**
- [W3C PROV-O](https://www.w3.org/TR/prov-o/) and [PROV-DM](https://www.w3.org/TR/prov-dm/): provenance is expressed through Entities, Activities and Agents, with relations such as `used`, `wasGeneratedBy`, `wasDerivedFrom` and `wasAssociatedWith`. Candidate mapping for aLandi: a research run is an Activity; model/provider/tool is an Agent; source page, captured quote, claim, contradiction and final report are Entities. Claims and contradictions derive from explicitly linked evidence records. This is a conceptual mapping, not a recommendation to migrate SQLite records into RDF.
- [OpenTelemetry trace concepts](https://opentelemetry.io/docs/concepts/signals/traces/) and [Trace API](https://opentelemetry.io/docs/specs/otel/trace/api/): spans model bounded operations; parent/child spans describe synchronous stages; events record retries/checkpoints; span links model fan-in from separate retrieval/tool work. Use a root research span with stage and tool-call spans when observability is implemented.
- [W3C Trace Context](https://www.w3.org/TR/trace-context/): `traceparent`/`tracestate` support cross-service correlation. If future provider adapters propagate context, validate external headers and never treat trace context as authentication or durable identity.

**Disposition for aLandi:** keep durable `run_id`, checkpoints, dependencies, attempts and cancellation state in SQLite. Use telemetry `trace_id`/`span_id` only for observability correlation; telemetry is not a recovery database. Add spans/events when the K.1.13 observability work and real provider adapters are implemented. No RDF, OpenTelemetry SDK/exporter, or new runtime dependency was installed.

## 2026-11-16 — Complete owner plugin/tool map and usage policy

**Scope:** the owner's full requested set is mapped below. Availability refers to the current assistant-side tool/skill surface, not to aLandi runtime integration. No OAuth, app creation, hosting change, paid provisioning, deployment or secret handling was performed.

| Owner-listed tool | Current assistant-side surface / best use | Boundary and disposition |
|---|---|---|
| Code | No distinct @Code tool namespace or skill surfaced in the active tool registry for this session. | Do not claim availability or invent a connector. Use repository-aware GitHub tools and local code inspection. Recheck if the owner enables a distinct Code app later. |
| Coder | Build-link service available; Coder value tools reported unavailable in the service check. | Build link opens a separate hosted builder and does not edit this canonical repo. Not used for aLandi implementation; not a local Coder sandbox. |
| Context.dev | Web search/scrape/crawl/answers, brand/styleguide retrieval and monitors are available. | Use for website/design-reference extraction, structured page research and monitored changes; avoid duplicate queries already covered by Exa/Firecrawl. |
| Cloudflare | Docs/search/execute and account identity tools are available. | Existing Tunnel/edge remains baseline. Use docs and current account state when an edge/API task requires it; do not add Workers, Durable Objects or Agents SDK as a competing runtime without a specific decision. |
| Exa | Web search and page fetch are available and were used for recent multi-angle discovery. | Primary broad discovery/research tool; verify important claims against primary pages and current repo evidence. |
| Superpowers | Process skills are available and were invoked for brainstorming, planning, TDD, execution and verification workflow. | Engineering method only; not an aLandi runtime or subagent executor. No separate subagent dispatch capability was available in this session. |
| TinyFish | Browser workflow tools are available. | Use for read-only public-site workflows and live interactions not covered by deterministic Playwright. Never expose owner credentials or private browser data. |
| Base44 | App builder, sandbox/code tools and app inventory are available; prior inventory check found no existing aLandi app. | Use only for a disposable design spike or separately authorized prototype. Do not fork the canonical product or move GitHub Pages code/data into Base44 by default. |
| BrowserAct | BrowserAct skill exists, but the CLI is not installed (browser-act --version → command not found); uv 0.10.0 is present. | No install was performed. Use Playwright for deterministic tests and TinyFish for live browser work; install BrowserAct only after explicit approval if a concrete gap remains. |
| Railway | Project/service/deployment/log/metrics/automation APIs are available. | Hosting and background automation alternative; no migration or resource creation. Not the current Pages/FastAPI/Ollama baseline. |
| Render | Service, database, workflow, logs and deployment APIs are available. | Hosting/database alternative; no resource creation or migration. Do not create a parallel backend. |
| Floot | Project/file/database/preview/build/publish tools are available. | Full app builder overlaps Base44/Hercules/Coder; use only for a bounded prototype if needed, never a second canonical app. |
| Keenable | Web search and page-content fetch are available. | Fallback discovery/extraction when Exa or Firecrawl cannot access a source; avoid parallel duplicate searches. |
| Hercules | App builder and agent/app APIs are available. | Alternative app-builder surface; no app creation or agent runtime adoption. |
| Hostinger Connector / Hostinger | The Hostinger search/execute/multi-execute API surface and related skills are available; these two names resolve to the same underlying connector family here. | Use for read-only account/host audit or explicit Hostinger work only. No VPS/domain/DNS changes or provisioning. |
| Firecrawl | Search, scrape, map/crawl, developer research, document parsing and agent tools are available and were used for targeted research. | Use after discovery for deep extraction, code/docs lookup and ingestion research. Bound credits and avoid unnecessary autonomous crawls. |
| Vercel | Documentation, project/deployment, workflow, agent and sandbox tools/skills are available. | Use as comparative reference or a task-specific existing Vercel resource. Vercel Sandbox is hosted, not offline on-device; no project/runtime migration. |

### Complementary workflow (avoid duplicate tool calls)

1. **Canonical engineering truth:** GitHub repository, exact main SHA, tests and Actions.
2. **Broad discovery:** Exa.
3. **Deep page/code/document extraction:** Firecrawl; use Context.dev for page/brand/styleguide or structured web extraction where it adds a distinct field.
4. **Fallback:** Keenable only when the primary search/fetch route has a material access or coverage gap.
5. **Browser verification:** Playwright for deterministic app regression; TinyFish for live public-site workflows; BrowserAct only when installed and justified.
6. **Engineering process:** Superpowers; use Coder only for an isolated builder link/prototype or when its value tools become available.
7. **Platform/hosting references:** Cloudflare, Vercel, Railway, Render and Hostinger are not interchangeable runtime dependencies. Base44, Floot, Hercules and Coder are overlapping builders. Choose one only for a separately scoped need; do not provision parallel products.

### Recent source review (2026-05-16 → 2026-11-16)

- [Agent 4: Teamwork and Collaboration for Vibe-Coding, ACM CAIS '26](https://dl.acm.org/doi/full/10.1145/3786335.3813211), published 2026-05-26: planning agent decomposes a request into a dependency DAG; task agents work on isolated application-state forks; intra-task subagents can share a workspace; validation combines type checks, replayable regression tests and code review. This is a Replit platform paper, not a drop-in runtime for aLandi.
- [Aegis OS preprint](https://arxiv.org/html/2611.08516v1), 2026-10-22: proposes transactional copy-on-write workspaces, OS sandbox boundaries, scoped egress/credentials and human approval at workspace commit rather than every mutation. It is a preprint with author-reported results, not an independently established production guarantee; candidate patterns only.
- [Microsoft Agent Framework Durable Extension](https://learn.microsoft.com/en-us/agent-framework/hosting/durable-extension): describes persisted sessions, checkpointed workflows, crash recovery, pause/resume and self-hosted workers. Useful comparison; adopting it would add its durable-task infrastructure and is not justified before extending the existing SQLite contract.
- [Material Design 3 — Designing/Structure](https://m3.material.io/foundations/designing/structure): emphasizes clear hierarchy, task-focused navigation, top/bottom placement for important actions, semantic reading order and landmarks. Apply as design guidance, not as wholesale visual cloning.
- [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/): normative accessibility baseline for focus, target size, contrast, keyboard and predictable interaction. Keep WCAG CSS-pixel criteria distinct from Apple points and Android dp recommendations.

**Disposition:** retain a small complementary assistant-side toolchain; keep the existing aLandi stack and GitHub Pages source of truth. Product connectors and hosting/runtime migrations require a separate explicit architecture decision, credentials/scopes, data-flow threat model, budget and contract tests.

### Mobile Safari form-focus zoom diagnosis — 2026-11-16

- **FACT:** index.md sets viewport width=device-width, initial-scale=1, viewport-fit=cover. Multiple text controls use Tailwind text-sm (14 CSS px), including project creation, API keys, model search and project/server settings.
- **HYPOTHESIS (strong):** iPhone Safari automatically zooms focused form controls when computed font-size is below 16 CSS px. This plausibly explains the owner's reported page zoom on text entry/select. It is not yet verified on a physical device.
- **PROPOSAL:** apply a mobile-only minimum 16px font-size to input/select/textarea controls, preserving pinch-to-zoom and accessible user scaling. Do not add maximum-scale=1 or user-scalable=no as a workaround.
- References: [WebKit — New Interaction Behaviors in iOS 10](https://webkit.org/blog/7367/new-interaction-behaviors-in-ios-10/); [CSS-Tricks — 16px or Larger Text Prevents iOS Form Zoom](https://css-tricks.com/16px-or-larger-text-prevents-ios-form-zoom/); [iOS WebKit auto-zoom technical analysis](https://nahidmahamud.com/disable-auto-zoom-in-input-text-tag-safari-on-iphone/).
- **Acceptance:** test text, URL, password, search and select controls on real iPhone Safari, verify no focus zoom, keyboard visibility, voice controls and preserved pinch zoom.



### AgentRun live status and event transport review — 2026-11-16

**Official protocol/runtime references**
- [OpenAI Agents SDK — Streaming](https://openai.github.io/openai-agents-python/streaming/): `Runner.run_streamed()` exposes typed run events; the event iterator must be fully drained before treating a run as complete because persistence/approval/history post-processing may continue after visible output. Cancellation and interruption are explicit lifecycle outcomes. Pattern adopted: distinguish user-visible token output from run completion and reconcile terminal state from the runtime.
- [OpenAI API — Agents events and items](https://developers.openai.com/api/docs/guides/agents-api/sessions/events): events are the real-time update channel; persisted items are the durable history. Pattern adopted: live activity and saved conversation history are separate projections.
- [AG-UI — Events](https://docs.ag-ui.com/concepts/events): run lifecycle events, step events, activity snapshots/deltas and subagent lifecycle events give the frontend structured status without conflating it with assistant text. [AG-UI — Subagents](https://docs.ag-ui.com/concepts/subagents): attribution identifies which child produced an event; it is not a permission grant. Pattern adopted: explicit typed status/task activity and attribution, with no raw chain-of-thought in the user-facing panel.
- [Temporal — Understanding Event History](https://docs.temporal.io/evaluate/understanding-temporal): a durable ordered event history enables replay/recovery after worker failure. Pattern adopted conceptually: event cursor + persisted run state + snapshot reconciliation; do not adopt Temporal service for the current single-host SQLite deployment.
- [Dify Agent Run Store](https://github.com/langgenius/dify/blob/d90f9759d2f251223d90dd500a6603fd320df905/dify-agent/src/dify_agent/storage/redis_run_store.py) and [Dify run routes](https://github.com/langgenius/dify/blob/d90f9759d2f251223d90dd500a6603fd320df905/dify-agent/src/dify_agent/server/routes/runs.py): request digests/idempotency, event cursor replay, retention and explicit run status. Pattern adopted: event log and status endpoint remain independently readable; reconnect must re-authorize. Do not add Redis or copy Dify's scheduler.

**aLandi source comparison**
- Current AgentRun already persists run/task events in SQLite and exposes authenticated status + cursor-based event endpoints. The browser observer polls events and snapshot every 500 ms, but only while the Agents modal owns the UI.
- No second orchestration engine, Redis/Temporal dependency or separate agent runtime is justified. Keep SQLite/DAG/lease/payload vault as the current base; optimize transport only after measuring the current polling cost/latency.
- For the requested status UX, show a collapsed chat-anchored summary with truthful state text; expand to a bounded activity/task list. Use the existing event cursor and server snapshot to recover after navigation/reconnect. Deduplicate by event ID; don't announce unchanged poll snapshots.
- Never expose hidden reasoning, prompts, secrets, encrypted payloads or source text in activity status. Color/animation is secondary to server-reported state; respect reduced motion and keyboard/screen-reader semantics.
- Full acceptance and maturity boundary: `docs/MASTER_TASK_REGISTRY_ADDENDUM_2026-11-02_RU.md` §K.6.16. No new dependency or runtime adopted.


## 2026-11-16 — Agent context contracts, multi-model registry, local tool boundaries and RU/EN/TH translation review

**Status: SOURCE-VALIDATED / architecture patterns only.** Reviewed upstream specifications and live plugin search/extraction. No runtime, dependency, model artifact, account, or connector was installed.

### Agent and Skill contracts
- [Agent Skills specification](https://agentskills.io/specification) defines a portable Skill as a directory with required `SKILL.md` YAML frontmatter (`name`, `description`) plus optional `scripts/`, `references/`, `assets/`, license and compatibility metadata. Its `allowed-tools` field is explicitly experimental; therefore it is metadata for display/validation, **not a permission grant**.
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/) / [Agent streaming](https://openai.github.io/openai-agents-python/streaming/): retain a typed run lifecycle distinct from assistant text; visible output can precede completion of the entire run/event iterator. Use events for activity, persisted state for recovery and explicit cancelled/failed/interrupted outcomes.
- [AG-UI Events](https://docs.ag-ui.com/concepts/events) and [Subagents](https://docs.ag-ui.com/concepts/subagents): model run/step/activity/subagent events as typed status projections; attribution says which worker emitted an event, not whether it has permission to read a source.
- Disposition: keep aLandi Agent Library, Skill Library, Memory, Research Evidence and Model Registry as distinct stores. A manifest declares role/model/skills/data scopes/output contract; an independent policy broker computes effective grants. Imported Skill packages are inert until reviewed. No Agents SDK or AG-UI dependency added.

### Multi-model registry and hardware-aware scheduling
- [Ollama `GET /api/ps`](https://docs.ollama.com/api/ps) exposes loaded model name/digest/size, quantization details, expiry, VRAM bytes and context length. [`POST /api/show`](https://docs.ollama.com/api-reference/show-model-details) exposes license text, parameters, capabilities, model details and model_info.
- [Ollama FAQ](https://docs.ollama.com/faq) documents multiple concurrently loaded models only when memory allows; otherwise requests queue and idle models can be unloaded. It documents `OLLAMA_MAX_LOADED_MODELS`, `OLLAMA_NUM_PARALLEL`, `OLLAMA_MAX_QUEUE`, and the fact that parallel requests multiply context-memory needs.
- Disposition: registry should use exact local digest and `/api/show` metadata, plus measured task quality, latency, RAM/VRAM, model load/unload time and language coverage. Select a task model by capability + budget, return an explicit no-fit outcome and show any user-authorized fallback. Do not infer capacity from model count. Current gateway remains one worker/model slot and sequential; no concurrency change without target-host measurements.

### Browser, Coder and external tool boundaries
- [Cloudflare Browser Run — Browser Agent](https://developers.cloudflare.com/agents/examples/browser-agent/) shows CDP-backed browsing and page inspection; [Playwright session management](https://developers.cloudflare.com/browser-run/playwright/) supports one-time or reusable browser sessions; [Browser Run Guardrails](https://developers.cloudflare.com/browser-run/features/guardrails/) binds hostname allowlists to a session and notes that omitted guardrails leave HTTP(S) unrestricted.
- [Vercel Sandbox Firewall](https://vercel.com/docs/sandbox/concepts/firewall) exposes explicit deny-all and domain allowlist policies; [Vercel Queues Python SDK](https://vercel.com/docs/queues/python-sdk) is a managed queue API, not a reason to replace the existing SQLite lifecycle.
- Disposition: borrow the security shape only: per-run isolated browser session, explicit hostname policy, no ambient secrets, read/write separation, path confinement, approval ticket bound to exact args, audit, timeout and cancellation. The user's selected-file Workspace remains the basis for local Coder; execution requires a separate sandbox. No Browser Run, Vercel Sandbox or managed queue integrated.

### Offline translation and grammar — RU / EN / TH
- [Argos Translate](https://github.com/argosopentech/argos-translate) is an MIT offline translation library; it loads separate `.argosmodel` packages and can pivot through an intermediate language when no direct pair is installed. Pivoting may reduce quality.
- The live [Argos package index](https://github.com/argosopentech/argospm-index/blob/main/index.json) lists package version 1.9 directions `en→ru`, `ru→en`, `en→th`, `th→en`. The index provides version/link but not package SHA or per-weight license. **Candidate discovery only:** do not ship these artifacts until each exact package has a verified digest, provenance and redistribution terms.
- [Helsinki-NLP OPUS-MT-train](https://github.com/Helsinki-NLP/Opus-MT-train) states its released pre-trained models are CC-BY 4.0. [Helsinki-NLP OPUS-MT Thai→English card](https://huggingface.co/Helsinki-NLP/opus-mt-th-en) identifies translation direction, preprocessing and its 2020 Tatoeba test benchmark. A current mainstream `en→th` Helsinki card was not found in the source check; don't assume pair symmetry or substitute the community Argos package without its own license/hash check.
- [LanguageTool supported languages](https://dev.languagetool.org/languages) lists English and Russian rule coverage (the checked page is version 6.6 dated 2025-03-27) but no Thai. [Embedded HTTP server](https://dev.languagetool.org/http-server.html) runs locally; the upstream documentation explicitly says the local embedded server lacks AI-based rules available in the cloud. Core repo is LGPL-2.1-or-later.
- [PyThaiNLP](https://github.com/PyThaiNLP/pythainlp) is Apache-2.0 code; its README distinguishes CC0/CC-BY-4.0 for its data/models. It provides Thai segmentation, POS and text/spelling utilities, but this evidence does not establish full Thai grammar correction.
- Disposition: plausible modular candidates are Argos EN↔RU/TH pending exact package audit, LanguageTool offline for EN/RU, and PyThaiNLP for Thai segmentation/spelling. Thai contextual grammar remains open research/evaluation, not an implemented or selected capability. Keep original text immutable until acceptance, preserve code/citations/formatting, and make cloud fallback opt-in.

### Assistant-side plugin role map — not aLandi runtime permissions
- **GitHub** is canonical repository change/CI evidence; **Exa** broad semantic discovery and primary-source search; **Firecrawl** developer docs, scraping and structured extraction; **Context.dev** live search/page extraction. Use source freshness and provenance, not the number of hits, as the quality signal.
- **Superpowers** supplies the working process: plan, failing test first, minimal patch, focused verification and a separate review pass.
- **Coder** supplies a separate build-link workflow for creating apps/sites; it is not a direct repository coding agent. Do not substitute it for GitHub code changes.
- **Cloudflare** docs are relevant for Browser Run/Guardrails and future Tunnel/Workers/Queues decisions; **Vercel** docs for sandbox firewall, durable execution and AI SDK patterns. Treat them as references unless the owner separately authorizes an actual provider integration.
- **Base44/Floot/Hercules** are app-builder surfaces; **Railway/Render/Hostinger** hosting surfaces; **TinyFish/BrowserAct** browser automation; **Plugin Management** connection discovery. They should not be parallelized into competing builders/hosts. No account access/OAuth/connector setup is authorized by this research.
- No plugin result is itself a runtime tool grant. Any future live integration requires connector credentials, scoped typed contract, owner approval, audit and exact evals.

### Next implementation disposition
1. Plan 1 remains first: strict bounded context packet + encrypted worker handoff + context-aware idempotency, then chat UI and K.6.16 live status.
2. Plan 2 follows: migrate the legacy four-stage pipeline into the separate `multi_step_evidence_report` Deep Research method with ResearchTrace parity.
3. Agent Library / multi-model router / Skills catalog / tool adapters / Translator / grammar / offline package proceed as subsequent K.5 phases. Do not install artifacts or turn speculative catalog entries into enabled features without exact provenance and evals.


## 2026-11-16 — OR-013 continuation: bounded AgentRun context, prompt-injection boundary and idempotent retries

**Status: SOURCE-VALIDATED.** Exa reviewed 9 targeted searches (64 result slots) and fetched official OWASP, OpenAI Agents SDK, AG-UI, Pydantic/FastAPI, IETF draft and Stripe pages. Search hits were filtered; these are design constraints, not claims of upstream dependency adoption.

- [OWASP LLM Prompt Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html): user messages, retrieved files, web pages, tool outputs and conversation history are all untrusted channels. Delimiters/labels help model interpretation but are not an enforcement boundary. Validate tool arguments and authorize against the caller in execution code outside the model; least privilege and action-specific approval remain mandatory.
- [OWASP RAG Security](https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html): preserve provenance and approved-document digests in a separately protected manifest; enforce source access at retrieval time, bound context size/chunk count, isolate tenants, fail closed and retain audit lineage. A hash proves integrity against a baseline, not content safety.
- [OpenAI Agents SDK Sessions](https://openai.github.io/openai-agents-python/sessions/): sessions retrieve stored history before a run and persist new items after it; `session_input_callback` can filter/reorder old history without re-persisting it as new input. Its docs warn SQLiteSession trusts the database and session ID is not authentication/authorization. aLandi borrows bounded selection, not the SDK or session storage.
- [OpenAI Agents SDK Context](https://openai.github.io/openai-agents-python/context/): local application context is not sent to the model; shared policy inputs can gate tool visibility, but execution code must still authorize operations and validate arguments. Persisted run state should not contain secrets.
- [AG-UI Events](https://docs.ag-ui.com/concepts/events): run lifecycle has explicit start and terminal success/error; activity state can use snapshot/delta updates and subagent attribution. Use durable aLandi events as recovery truth and UI activity as a projection; don't expose hidden reasoning or fabricate progress.
- [IETF HTTPAPI Idempotency-Key draft](https://ietf-wg-httpapi.github.io/idempotency/draft-ietf-httpapi-idempotency-key-header.html): a key must not be reused with a different request; optional request fingerprints detect mismatched retries. Same key + same fingerprint is replay; same key + different fingerprint is a conflict; concurrent duplicate behavior is distinct from completed replay.
- [Stripe idempotent requests](https://docs.stripe.com/api/idempotent_requests): idempotency is intended for retry after connection loss; parameter mismatch under a reused key is rejected. Key lifecycle/retention must be documented.
- [Pydantic strict models](https://pydantic.dev/docs/validation/latest/api/pydantic/config/) and [FastAPI body fields](https://fastapi.tiangolo.com/tutorial/body-fields/): explicit strict type validation, forbid unknown fields and bound text lengths. Current aLandi gateway uses explicit hand validation for the AgentRun body to avoid changing broader request model contracts.

### OR-013 implementation boundary
- AgentRun context is a versioned, bounded packet of explicit user/assistant history and typed selected-source excerpts. Preserve opaque IDs, source kind, scope and inclusion reason; never accept system/developer/tool roles or arbitrary nested metadata.
- Store packet only in existing Fernet payload vault; do not place raw text in SQLite run/task metadata or event rows.
- Reuse existing SQLite idempotency contract: same key and same request returns the original run; same key with changed prompt/context/model/strategy conflicts.
- Context text is still untrusted and grants no resource access. Keep AgentRun feature-off and direct chat default.
- Main chat context construction, source picker authorization, event status overlay and UI integration remain subsequent slices. No automatic transcript, whole-project file, arbitrary URL or memory ingestion.

## 2026-11-17 — AgentRun chat status projection and non-blocking observation

**Status: SOURCE-VALIDATED / IMPLEMENTED PARTIAL.** Rechecked the [AG-UI event model](https://docs.ag-ui.com/concepts/events) via Exa/Firecrawl/Context.dev as a reference for typed lifecycle/activity projection. The implementation deliberately retains aLandi's authenticated SQLite event journal and existing snapshot/events endpoints; AG-UI is not installed as a runtime dependency and no transport migration is justified by measured latency/load evidence.

- Keep durable run/task state and monotonic event IDs as recovery truth; the browser status surface is only a projection. Reconcile the current snapshot with replayed events and deduplicate by event ID.
- Render an allowlist of user-safe event labels only. Do not surface event metadata, raw prompts, encrypted payloads, hidden reasoning or untrusted source text.
- Keep one observer per run. Main-chat submission returns after server acceptance; the observer continues in the background so chat input is not held for the full run duration. Reload recovery reattaches to the existing run ID.
- Elapsed time is derived only from the server's run `created_at`; it is not a completion estimate or progress percentage. Cancellation is retryable after an unconfirmed response and only a server-confirmed terminal state is shown as cancelled.
- UI controls use the existing 44px mobile target contract and a polite status region that changes only when the state text changes. Future actions are not fabricated; they will appear only when the runtime emits typed, permission-aware operational events.
- No AG-UI SDK, SSE transport, second event store, extra worker, new permissions or model dependency added.

## 2026-11-17 — Owner architecture 2.0 review: primary-source verification and disposition

**Status: SOURCE-VALIDATED / CANDIDATE REVIEW ONLY.** Evaluated OR-003 against official upstream pages and current aLandi contracts. No hosting migration, runtime, dependency, model replacement or permission change is accepted here.

### Infrastructure and origin
- [Cloudflare Pages — custom headers](https://developers.cloudflare.com/pages/configuration/headers/): `_headers` applies to static asset responses, not responses generated by Pages Functions. Headers for Function/API responses must be attached in the Function response. This corrects the blanket claim that Pages cannot set COOP/COEP.
- [Cloudflare Pages — redirects and proxying](https://developers.cloudflare.com/pages/configuration/redirects/): `_redirects` supports 200 proxy rewrites only for relative URLs on the same site; it cannot proxy an external hostname. Rules do not apply to requests served by Pages Functions. A same-origin API design therefore needs a concrete Function/Worker route and tests; it is not established merely by adding a Tunnel hostname.
- **Disposition:** retain GitHub Pages/Jekyll browser client → Cloudflare Tunnel → FastAPI gateway → private loopback Ollama in AGENTS.md. Vite/Cloudflare Pages migration and same-origin API proxy are deferred until a requirement, route/auth/CORS design, parity tests and rollback plan exist.

### Retrieval and multilingual indexing
- [SQLite FTS5](https://www.sqlite.org/fts5.html) documents that trigram full-text queries with fewer than three Unicode characters do not match rows. Any experiment needs a short-query fallback.
- Trigram indexing alone does not provide Thai word segmentation or Russian morphology. Preserve current FTS5/lexical baseline until a permission-scoped RU/EN/TH golden set compares ranking/recall, citation correctness, short-query behavior, latency and RSS. sqlite-vec, embeddings and reranking remain candidates.
- Reuse existing RRF/lexical patterns before adding a reranker; a CPU reranker requires a measured relevance gap and a same-corpus baseline win.

### Model and voice checks
- [Qwen3.5-4B official model repository](https://huggingface.co/Qwen/Qwen3.5-4B): current card identifies Apache-2.0, image-text-to-text and Transformers/Safetensors artifacts. This does not establish compatibility with the current Ollama/GGUF runtime, target RAM/latency or chat-only quality. Keep it a candidate until exact runtime compatibility, digest, license and RU/EN/TH task evals are recorded.
- [PrismML-Eng Bonsai demo](https://github.com/PrismML-Eng/Bonsai-demo) documents upstream llama.cpp support for Bonsai 2 Q2_0 from release b11556 onward; PQ2_0 and PTQ1_0 remain fork-specific in the reviewed notes. Pin checkpoint format and inference backend together; existing staged artifact is not target installation.
- [whisper.cpp releases](https://github.com/ggml-org/whisper.cpp/releases): official v1.9.5 exists (2026-10-06) and is described as a maintenance release updating ggml to v0.26.0. This confirms the named version, not ARM real-time performance or a reason to replace the current ASR baseline.
- [Piper releases](https://github.com/OHF-Voice/piper1-gpl/releases): v1.8.0 is marked Latest. It adds a Thai TLTK phonemizer and documents limitations in the placeholder espeak-ng Thai phonemizer. Phonemizer support does not prove an approved/licensed Thai voice model exists; exact voice license, checksum and target-device tests remain mandatory.

### Architectural simplification proposals — deferred pending code/eval evidence
- Keep distinct cache contracts: browser cache, inference prefix/KV reuse and bounded exact-response cache; preserve bypass rules for tools, research, streaming, multimodal, partial and failed responses.
- Do not merge or delete provider/model/agent/skill registries until live schemas, ownership and consumers are mapped. A model catalog grants no capability or permission.
- Do not remove job leases/fencing/idempotency based only on a single-node assumption; inspect SQLite task lifecycle and verify cancellation, retry, stale-worker and restart behavior before simplifying.
- Keep Whisper/Vosk and Qwen3-ASR as comparative candidates until a same-corpus RU/EN/TH WER/CER/RTF/privacy evaluation selects a baseline.
- Pyodide, bubblewrap, MCP, sqlite-vec/OPFS, llama-server, cloud model fallback and a new router each require capability, security, compatibility, resource and rollback gates.
- systemd credentials/Unix sockets are future owner-runbook candidates; they do not authorize host installation, credential handling or VPS deployment.
- The chat → RAG → voice vertical slice is a useful product-value lens, but existing owner-approved Plan 1/2 and K.5 remain authoritative. No parallel backlog is created.


## 2026-11-17 — Landing 2.0 Product Architecture 2.0 external research

- TinyFish deep research run `01a1e8c8-4101-7a4a-90d4-dfe5da530fae`, completed 2026-11-17, 47 sources across source-grounded Notebook/RAG, Studio audio/slides/charts, local file storage, Coder sandbox, Offline Core, PEFT/LoRA, Skill Factory and catalog IA. [Full cited report](https://agent.tinyfish.ai/research/01a1e8c8-4101-7a4a-90d4-dfe5da530fae). Freshness: latest dated source 2026-10-31; 27 dated, 20 undated; none in requested recent window. Design input, not current-version proof.
- Source-grounded workflow references: [Mozilla document-to-podcast](https://mozilla-ai.github.io/document-to-podcast/step-by-step-guide/), [Podcastfy](https://github.com/souzatharsis/podcastfy), [Open Notebook](https://github.com/lfnovo/open-notebook), [NotebookLM-Lite](https://github.com/LRriver/NotebookLM-Lite), [SourceLens](https://github.com/msmahdinejad/SourceLens). Borrow selected-source chat, evidence and studio patterns; do not adopt whole stacks or treat upstream claims as aLandi evidence.
- Parsing/local storage: [Docling](https://github.com/docling-project/docling), [MinerU](https://github.com/opendatalab/mineru), [MDN OPFS](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system), [MDN quotas](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria), [MDN File System API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API). Existing parser remains baseline; model licences separate.
- Offline/training: [Transformers.js](https://huggingface.co/docs/transformers.js/index), [WebLLM](https://github.com/mlc-ai/web-llm), [PEFT](https://huggingface.co/docs/peft/index), [Unsloth](https://unsloth.ai/docs/get-started/fine-tuning-llms-guide). Browser WebGPU is not proof of tested offline capability; weights/data/tokenizer licences separate.
- Render/eval/skills: [PptxGenJS](https://gitbrent.github.io/PptxGenJS/), [python-pptx](https://python-pptx.readthedocs.io/), [Ragas](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/), [Agent Skills spec](https://agentskills.io/specification), [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/). Candidates only; pin versions and verify licence before adoption.
- Reuse existing aLandi IndexedDB, Gateway FTS5, Evidence Ledger, AgentRun and Coder Workspace. No dependencies, model weights, paid services or runtime were installed. Research-reported benchmark deltas, eviction timing and skill vulnerability percentages are not adopted as project facts without independent verification.


---

# Integrated legacy external-source catalogues (2026-11-18)

The following catalogues were merged here so INTEL.md is the single source/technique list. They are retained as historical research records, not implementation authorization. Candidate status, stale release notes, licenses and benchmarks must be rechecked before adoption.

## Technique and architecture register — migrated from INTEL.md

# Реестр проектов, техник и инженерных решений aLandi

**Срез источников: 2026-11-16.** Этот документ отвечает на практический вопрос: что именно мы переносим в текущий aLandi, что оставляем справочником, а что сознательно не ставим. Ссылка на проект не означает его установки.

## Базовый принцип

Рабочая архитектура остаётся: статический AI Mobile Agent / GitHub Pages → авторизованный aLandi Lite Gateway → Ollama → одна активная модель на VPS с 8 GB RAM. Инструкции развёртывания находятся в [архивная инструкция](docs/archive/reference/ALANDI_IMPLEMENTATION_GUIDE_RU.md). UI и существующий код не переписываются на новый framework без измеримого основания.

## Реестр решений

| Проект | Что это | Что заимствуем / решение |
|---|---|---|
| [Harness²](https://github.com/google-research/harness2) | Исследовательский harness с циклом Propose–Probe–Compose и проверкой гипотез. | **Заимствовать bounded loop:** сначала сформулировать гипотезу/план, выполнить небольшой probe, проверить результат, затем compose. Не запускать полноценный benchmark harness и его executor на production VPS; сетевые полномочия и sandbox настройки проверять строго. |
| [Claudex Loop](https://github.com/chaseai-yt/claudex-loop) | Workflow для структурированного планирования, реализации, review и проверки. Ты писал «cloudex-loop»; ближайший проверенный проект с таким названием — Claudex Loop. Если подразумевался другой URL, его надо сверить отдельно. | **Взять как процесс, не как runtime:** каждый значимый patch должен включать goal → probe → минимальный diff → независимую проверку → тесты → отчёт. |
| [Everything Claude Code / ECC](https://github.com/affaan-m/ECC) | Набор coding-agent skills, rules, hooks, TDD/review/evaluation и compaction patterns. | **Избирательно применять TDD, security review, context compaction и verified learning.** Не устанавливать весь Claude-specific hook/MCP комплект в браузерный сайт или VPS; не переносить чужие project-specific инструкции без аудита. |
| [Ponytail](https://github.com/DietrichGebert/ponytail) | Набор prompt/practices вокруг простых изменений и отказа от лишней сложности. | **Принять YAGNI и минимальные диффы:** не добавлять framework/service без подтверждённой нужды; всегда указывать, какое измерение или тест улучшает изменение. |
| [Agent Skills specification](https://agentskills.io/specification) | Формат для навыков с кратким описанием и раскрываемыми по требованию инструкциями. | **Применять progressive disclosure.** Сейчас сайт имеет собственные on-demand assets в папке skills и загружает их только в Deep / Research; сохранить текущий контракт и regression tests. Не менять расширения/формат всех навыков массово без выгоды для загрузчика. |
| [Hono](https://github.com/honojs/hono) | Лёгкий TypeScript web framework для нескольких JavaScript runtime. | **Не переносить backend на Hono:** текущий FastAPI gateway уже реализован, покрыт контрактными тестами и работает совместно с Ollama. Переписывание добавит риск и не даст доказанного выигрыша на 8 GB. |
| [Public APIs каталог](https://github.com/public-apis/public-apis) и [public-api сервер](https://github.com/davemachado/public-api) | Два разных проекта с похожими именами: первый — каталог открытых API, второй — служба для каталога. | **Только справочник разработчика.** Не добавлять как обязательный runtime или зависимости inference. Уточнять точный upstream, когда пользователь называет просто «Public API». |
| [Free Programming Books](https://github.com/EbookFoundation/free-programming-books) | Каталог бесплатных учебников/курсов программирования. | **Оставить источником обучения**, не скачивать целый каталог на сервер и не подмешивать книги к системному prompt. |
| [Developer Roadmap](https://github.com/kamranahmedse/developer-roadmap) / [roadmap.sh](https://roadmap.sh) | Учебные дорожные карты по разработке и технологиям. | **Использовать для плана освоения**, не runtime-компонент приложения. |
| [OpenMAIC](https://github.com/THU-MAIC/OpenMAIC) | Отдельная multi-agent interactive classroom платформа. Код в upstream помечен MIT, но проект требует свежий Node/pnpm, PostgreSQL и provider credentials/long-running app. | **Не устанавливать на базовый VPS:** дублирует существующий продуктовый интерфейс, добавляет БД и сервисы, требует отдельного сценария «виртуальный класс». Вернуться только при явной потребности. |
| [Every App](https://github.com/every-app/every-app) | Платформа для персональных приложений на инфраструктуре Cloudflare, а не кэш Ollama. | **Не подключать в текущем runtime.** Изучать, если появится отдельная задача быстро строить изолированные персональные приложения; не путать с Cloudflare Tunnel. |
| [Agent-Reach](https://github.com/Panniantong/Agent-Reach) | Установка/набор capability adapters для доступа к research-площадкам и интернет-источникам; часть каналов зависит от аккаунтов/cookies и может ломаться. | **Не запускать installer по умолчанию.** Добавлять только отдельный source adapter с ясным allowlist, проверкой URL/SSRF и отдельными секретами. Текущие поиск/evidence trail сохраняются. |
| [Trail-Code](https://github.com/trailhq/Trail-Code) | Инструменты контекста кодовой базы/графа и долговременных project learnings. Это не модель и не кэш ответов LLM. | **Dev-only эксперимент**, если реальная навигация по коду станет бутылочным горлышком. Не ставить как постоянный server service; не принимать его findings автоматически в правила безопасности. |
| [Cactus Needle](https://github.com/cactus-compute/needle) | Маленькая модель/инструментарий для ограниченных structured extraction/tool-call задач, не универсальная code LLM. | **Только необязательный benchmark** для локального extraction/tool routing. Проверить точный артефакт/лицензию, language support и telemetry; upstream предусматривает opt-out через NEEDLE_TELEMETRY=0 и DO_NOT_TRACK=1. Не заменяет Qwen3.5 основной диалог. |
| [AirLLM](https://github.com/lyogavin/airllm) | Layer-wise/offload inference, в основном интересен экономией GPU VRAM за счёт дискового ввода-вывода. | **Не считать магическим способом ускорить большие модели на CPU.** Не ставить в текущий 8-GB runtime; только отдельное измерение на GPU host при конкретной задаче. |
| [Open-Generative-AI](https://github.com/Anil-matcha/Open-Generative-AI) | Студия генерации изображений/видео с множеством подключаемых провайдеров. Это не единый локальный LLM runtime. | **Отложить до отдельного Image/Video feature.** Явно различать локальное исполнение и стороннюю генерацию; проверять лицензию моделей и условия API. |
| [dsh-our-free-model](https://github.com/ebony-vinyl/dsh-our-free-model) | Плагин DeepSeek Harness с публичными внешними gateway/модельными каналами и локальным relay. | **Не подключать внешние бесплатные каналы к приватным данным.** «Free» не гарантирует приватность, SLA или неизменность условий upstream. Заимствовать только приёмы актуализации каталогов/обнаружения ошибок провайдера. |
| [CLI-Anything](https://github.com/HKUDS/CLI-Anything) | Метод разработки agent-friendly CLI с help, JSON output, понятными exit codes и тестированием end-to-end. | **Применить к будущим административным/benchmark CLI:** фиксированный allowlist команд, валидируемые аргументы, dry-run, JSON и exit status. Не выдавать обычному браузерному агенту shell-доступ. |
| [RAG-Anything](https://github.com/HKUDS/RAG-Anything) | Multimodal RAG, который раскладывает документы на текст/таблицы/формулы/картинки и сохраняет связи содержимого. Полная установка может требовать тяжёлые парсеры и системные зависимости. | **Принять архитектуру parser → структурные фрагменты → provenance page/bbox → retrieval → citations.** Полный runtime не ставить на 8 GB до benchmark реального корпуса и памяти. |
| [Pliny / L1B3RT4S](https://github.com/elder-plinius/L1B3RT4S) | Prompt-jailbreak / «liberation» примеры; это не runtime и не безопасная агентная система. | **Не включать jailbreak-тексты в system prompt/skills.** Можно держать безопасные отрицательные prompt-injection тесты, доказывающие, что документы не меняют правила инструментов/авторизации. |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) | Frontend design skill: сначала осмотреть существующий продукт, задать art direction, проверить реальные изображения/атрибуцию и браузерные screenshots. | **Взять только audit-first QA:** не редизайнить страницу, если это не требование; проверить desktop/mobile, keyboard/focus, reduced motion, затем исправить 1–3 конкретных дефекта. |
| [AI Engineering from Scratch](https://github.com/rohitg00/ai-engineering-from-scratch) | Учебный инженерный курс с исполняемыми задачами и retrieval/agent упражнениями. Это наиболее вероятный upstream для упоминания «AI / FROM SCRATCH», но имя в исходном запросе было неоднозначным. | **Build → run → test → benchmark → compare.** Сохранять runnable artifact и измеряемый результат, не переносить весь учебный runtime в проект. |
| [Moonshine Voice](https://github.com/moonshine-ai/moonshine) | On-device speech toolkit, отдельный от текущей задачи aLandi gateway. | **Не часть текущего плана развёртывания.** Рассматривать позднее только если пользователь отдельно запросит голосовой интерфейс и есть точная модель/лицензия для нужного языка. |

## Уже сделано в aLandi

- Сохраняется текущий статический AI Mobile Agent и его режимы; новый framework не внедряется.
- Существующие on-demand skills и evidence trail остаются частью приложения.
- В правильном репозитории реализуется preset aLandi Self-hosted Gateway без скрытого fallback на Gemini при пустом custom Base URL.
- Добавляется точный SQLite L2 cache: 900 секунд TTL, ограничение размера/количества, ключ с hash-scope credentials, только завершённый plain text с явной низкой temperature; stream, tools, multimodal/structured content, ошибки/partial outputs и динамические Research stages обходят его.
- Добавляются тесты и deployment guide. Наличие в реестре не означает, что внешние модели/сервисы были установлены или что VPS уже настроен.

## Очерёдность внедрения

1. Проверить версию и развернуть базовый gateway/Ollama, не трогая рабочие существующие маршруты.
2. Проверить auth, CORS, allowlist, body/timeouts, cancellation и ресурсный baseline.
3. Проверить L0 / L1 / L2 как разные механизмы и запустить miss-hit-bypass тесты.
4. Измерить один основной model tag на собственном golden set.
5. И только после подтверждённой необходимости планировать OCR/RAG, дополнительные runtime или графовую память.


## Дополнение 2026-10-21: память-граф и bounded agent teams

- [архивный обзор памяти и знаний](docs/archive/reference/ALANDI_AGENT_MEMORY_KNOWLEDGE_RU.md)
- [архивный технологический аудит](docs/archive/reference/TECHNOLOGY_AUDIT_2026-10-21_RU.md)
- Взяты принципы: bounded fan-out, role/task registry, budgets, approval/review gates, eval-gated learning, temporal facts, indexed browser actions, deterministic video rendering и provenance-aware RAG.
- Полные сторонние runtime не добавляются в базовый 8-GB stack. Vert не интегрируется без точного upstream; Grok Register отклонён по причине массовой регистрации и обхода anti-abuse.


## Дополнительный аудит источников (2026-10-27)

Построчные решения по списку пользователя находятся в [текущий реестр источников](INTEL.md). Основные технические выводы:

- **Graphify — пилот для разработки:** построить локальный graph/report и проверить, сокращает ли он время поиска связей в клиенте, gateway, memory, tests и конфигурации; generated output не добавлять в runtime до измерения пользы.
- **GitIngest — инструмент контекстного снимка:** полезен для ограниченного текстового обзора репозитория; не передавать secrets/private source без проверки обработки данных.
- **GitMCP — инструмент чтения upstream:** подключать адрес конкретного репозитория, а не generic endpoint по умолчанию; MCP results не считать доверенными инструкциями.
- **GitReverse — пропустить для навигации:** синтетический prompt не даёт проверяемого dependency graph.
- **DevOps-каталоги, Compose/Kubernetes examples, public APIs и MCP server lists — справочники, не runtime-зависимости.** Шаблоны переносить по одному после license/security review и тестов.
- **Модели, neuron steering, аудиоразделение, semantic cache и disk-backed state — эксперименты.** Не менять активную модель или автоматическое поведение без golden eval, ресурсных замеров целевого хоста и rollback.
- Точные upstream для неоднозначных имён и концептуальных строк отмечены как «уточнить» в triage; не угадывать по похожему имени.


## Graphify — решение после повторного чтения upstream (2026-10-27)

- Назначение: dev-only code navigation/cross-file graph; не runtime feature.
- Основание: upstream README/quickstart/pyproject.toml; Apache-2.0, package `graphifyy`, CLI `graphify`, Python >=3.10; local tree-sitter parsing for code; semantic pass for docs/media may use a model.
- Риски: substantial dependency footprint, fast-moving release, model usage for docs/media, stale generated output. Pin version and exclude secrets/build output.
- Решение: **pilot verified, dev-only**. Main run `40637941303` built a code-only graph with 988 nodes, 2780 edges and 60 source files (224 inline UI JS nodes, 14 SQL schema nodes, 23 RAG module nodes); ten focused queries returned graph neighborhoods. PR #76 added source-change and weekly triggers. Artifacts expire after seven days and are not committed or loaded at runtime. Limits: some query output truncates at 700 tokens, nine Playwright E2E files yielded no symbols, and community labels are generic. See `docs/archive/reference/ALANDI_ARCHITECTURE_MAP_RU.md`; session continuity is recorded only in root `NOW.md`.


## Local helper model for project-memory compression — prototype

- A small model is used only after a manual click to propose durable project-memory candidates; it does not plan tasks, change active chat model or automatically alter memory.
- The browser cannot choose a model. ALANDI_HELPER_MODEL is an exact operator-configured Ollama tag and blank by default.
- Boundaries: max 80 source facts, per-fact 600 chars, combined input 512–8000 chars, at most 12 candidates of 240 chars, timeout 1–180 s, same inference semaphore, keep_alive=0, no-store response, secret-like input/output filtering.
- Each candidate is rendered via textContent and saved only by explicit user action after rechecking the active project and duplicates.
- Status: merged in PR #69 at `4c9096999fbb3e1265150c420b136066c555285b`; exact-head Gateway/Quality/Chromium/published-site/provenance passed. Live helper model inference remains unverified; the endpoint stays disabled unless the operator configures an exact local Ollama tag.

## Synthetic local-model smoke harness — engineering tool, not model selection (2026-10-30)

- Recovered as `gateway/evals/run_local_model_benchmark.py` with tests in `gateway/tests/test_local_model_benchmark.py`.
- Fixed RU/EN/TH prompts; request count, timeout and response size are bounded; API key is read only from `ALANDI_API_KEY`; redirects are refused to prevent forwarding a bearer token; plain HTTP is restricted to loopback.
- Success means only a non-empty API response. This is not a correctness score, model-quality benchmark, RAM/PSS measurement or first-token benchmark. Gateway Tests passed on the exact PR #123 code head; target-host execution remains a separate gate.
- No helper model is selected or wired by this tool. The main model remains responsible for planning, complex reasoning and synthesis; an optional small helper may only perform bounded tasks after shared RU/EN/TH evaluation and resource measurements.

## Reciprocal Rank Fusion for scoped RAG — merged baseline (2026-10-28)

- PR #77 merged at `91557e4eab1b122341bed578cdf4775ff867007f`; combines FTS5/BM25 and lexical-concept graph candidate rankings using RRF with `k=60` and deterministic tie-breaks.
- No schema/API/dependency change; source/page provenance and scope filtering remain intact; `ALANDI_RAG_ENABLED=false` stays the default.
- The score is only for ordering, not confidence/probability. Automated tests passed on exact PR head; no production-quality improvement is claimed until a labelled >=50-query golden set compares Recall@5, MRR/nDCG, citation correctness, latency and peak RSS.
- Full criteria: `docs/archive/reference/RAG_RRF_EVALUATION_RU.md`, `EVALS.md` EV-RAG-RRF-001, `DECISIONS.md` D-018.


## 2026-11-08 — обновление техник после нового upstream-прохода

| Technique | Status | Применение в aLandi | Ограничение / gate |
|---|---|---|---|
| **Durable execution semantics** (Conductor / Temporal) | ACCEPT — principles only | Idempotency keys for side effects; explicit timeout/retry/cancellation; persisted checkpoints for long jobs; durable approval state; recovery drill | At-least-once means a tool can execute twice; no runtime adoption without real long-running workload and storage/ops budget |
| **Single-instruction + task-routing manifest** | ACCEPT | One concise `AGENTS.md`; `PROJECT_ORCHESTRATOR_RU.md` routes to one system map, one task register, one source inventory and relevant validators | Do not create another agent runtime, routing database or parallel backlog |
| **Modality-specific RAG probes** | ACCEPT | Add image-only/table-only questions, layout/table integrity checks, page/bbox lineage and citation support tests; select OCR by document class (born-digital vs scanned) and profile per-stage latency | Docling 2.148.0 vendor run: 6.6 s/page default vs 1.8 no-OCR on 4 vCPU / 15 GB; scanned OCR ~15 s/page. This is not a target-host benchmark; parser success does not prove retrieval or answer correctness |
| **Local ASR candidate evaluation** | PILOT CANDIDATE | Benchmark Qwen3-ASR-0.6B int8 via sherpa-onnx against the current baseline for Russian/Thai; record WER/CER, RTF, p50/p95 latency, peak RSS, cancellation | Verify exact model artifact and license; no install/promotion until target hardware and privacy tests pass |
| **Inference runtime tuning** | SOURCE-VALIDATED | Use llama.cpp docs for KV cache, batching, thread/CPU affinity and speculative decoding comparison | Keep Ollama baseline; only switch after same-model/same-hardware benchmark and rollback |
| **Code graph selection** | PILOT CANDIDATE | Graphify stays current dev-only baseline; exclude vendored upstream snapshots from `.graphifyignore`. Current PR #169 graph: 1,122 nodes / 3,014 edges / 69 source files after vendor exclusion. CodeGraph (Apache-2.0, local SQLite/tree-sitter, 34 MCP tools, architecture CI gate) merits a disposable 10-task comparison | Upstream zero-telemetry claim needs code review; compare task accuracy, source coverage, index/update time and peak RAM; no runtime dependency |
| **Model/source artifact provenance** | ACCEPT | Keep manifest, upstream revision/tag/full commit, exact license, artifact hash, size, downloader and verification procedure in Git. Vendored source snapshots require LICENSE + UPSTREAM-MANIFEST; exclude third-party trees from first-party Graphify indexing | Never place model weights in Pages source tree; use model cache/registry or governed Release assets if legal and within limits. Git blob SHA-1 proves file identity, not a substitute for SHA-256 on downloaded binaries |


## Дополнение 2026-11-08 — Evidence-driven main-first orchestration

**Статус: ACCEPTED AS OPERATING METHOD; runtime adoption not implied.** Source batch is recorded in INTEL.md.

- **Session Sync Capsule:** one batched live snapshot of main SHA/subject, all open PR IDs/title/base/head/draft/mergeability, open issues, selected exact-head check runs/statuses, and current Pages deployment. Treat snapshot as ephemeral until logged; never route by remembered PR number.
- **Single active writer / parallel read-only:** one PR branch may receive dependent writes; independent source/code reads may fan out. Each bounded slice completes exact-head checks → guarded merge → main integrity/quality → Pages live verification → immediate closure/disposition before selecting next slice. If the slice is blocked, checkpoint the reason and exact next action; do not open a speculative successor PR.
- **Durable handoff record:** append every complete owner request and material action to root `NOW.md`, including exact paths, parent/result SHA, commands/checks, limits, rollback and next step. Update K.5/PROJECT_STATE/snapshot/VOLLEY_LOG only at material milestones. No parallel handoff files, transcripts or private reasoning.
- **Graph-aided inspection:** use Graphify/code graph only when a code-level task needs caller/test discovery; verify findings against exact source and tests. Mark inferred links and graph limitations; never treat graph as proof. It is not a startup orientation step.
- **Acceptance as executable constraint:** for owner invariants, add structural/freshness/E2E checks where stable; root AGENTS is concise routing, deeper canonical docs hold detail. Never weaken test assertions for a green run.
- **Decision threshold for durable workflow engines:** continue the current simple deterministic pipeline unless measured long-running jobs, recovery/approval requirements and injected-failure tests demonstrate a need; compare operational footprint and idempotency semantics before adopting Temporal/LangGraph/Restate/DBOS.
- **Knowledge loop:** batch ~300 source catalog by themes, cross-check primary source and failure evidence, capture version/license/provenance and aLandi-fit decision in existing INTEL/triage/technique/DECISIONS/EVALS destinations. Acquire artifacts only after isolated pilot, baseline comparison, integrity checks and owner-visible approval.

**Primary source anchors:** OpenAI Agents SDK runner/multi-agent docs; Temporal durable execution docs/blog; LangGraph workflows/checkpointers; GitLab AI-assisted development handbook; Graphify architecture docs; GitHub exact-head status/merge queue/Pages docs; OWASP Agentic Top 10 2026; NIST AI RMF GenAI Profile. URLs and evidence summary are in INTEL.md.


## 2026-11-08 — typed worker capability contract and inert Skill boundary

**Status: SPECIFIED / safety contract; independent runtime remains DEFERRED.** Detailed canonical contract: `docs/AGENT_WORKER_CAPABILITY_AND_SKILL_SAFETY_RU.md`; lifecycle/Builder design: `docs/archive/reference/AGENT_SKILL_FACTORY_AND_AGENT_BUILDER_RU.md`.

- Each worker task must receive a minimal typed packet: run/task/parent IDs, idempotency key, objective, bounded input refs, output schema, model policy, deadline, token/tool/output budgets, explicit read/write/network/memory/execute scopes, approval, cancellation and evaluation contract. No implicit full chat/project history.
- Effective capability is the intersection `task_request ∩ agent_profile ∩ user_grant ∩ environment_policy`; empty intersection fails closed, never falls back.
- A Skill is inert instructions/resources, not credentials or a policy grant. Import/preview does not execute scripts; provenance/license, prompt injection, secrets, path traversal, executable/dependency inventory, version/hash and eval review precede admission.
- Binding a Skill to a worker pins a specific version and minimal excerpts; Skill instructions cannot widen tool allowlists, bypass approvals, increase budgets or reveal credentials.
- Blueprint-only state may be edited/saved; it must not display a Run/worker status unless an independently permissioned, traced, cancellable and eval-gated runtime exists.


## 2026-11-08 — Graphify UI Surface bridge (CI-only)

**Status: IMPLEMENTED IN PR #169 branch / exact Graphify workflow verification pending.** `scripts/graphify_ui_surface.py` adds deterministic CSS selector, DOM ID/class and JavaScript selector/mutation relationships to the Graphify JSON graph. It uses stable SHA-256-derived node IDs, source-file/line provenance, `tinycss2==1.4.0` pinned in the workflow, and explicit `EXTRACTED` vs `INFERRED` confidence. Exact simple-selector matches score 0.65; token-overlap candidates score 0.25; class mutation edges score 0.35. The graph labels are candidates, not proof of runtime/computed style. Unit tests cover deterministic relations, provenance, confidence bounds and selector mismatches. The Graphify workflow runs the unit test before graph extraction and executes the bridge only on the disposable tracked-file staging graph; script/test are excluded from the graph input itself.

## 2026-11-08 — research intake disposition

The PR #131/#125 research-doc sweep added 103 distinct URL refs to `INTEL.md` as **prior-research candidates / current upstream recheck pending**. They are not promoted to adopted techniques. Source admission still requires current version, exact upstream pin, license/provenance, security and hardware/storage fit, measurable baseline, reproducible evaluation and rollback. The single-source catalog policy is preserved; the duplicate 88-URL `AGENT_RESEARCH_CATALOG_RU.md` was not copied as a second register.


## 2026-11-08 — AgentRun SQLite state store prototype (PR #169 candidate)

**Status: PROTOTYPE / offline persistence only; exact Gateway CI pending.** `gateway/agent_runtime/store.py` provides a bounded local SQLite run/task state journal with idempotency keys, explicit run transitions, typed metadata schemas, task leases/fencing, retry budgets, cancellation, immutable event records, scope checks, SQLite busy timeout/foreign keys/secure_delete and restrictive DB file mode. It deliberately does not call models, execute tools, grant capabilities, schedule workers, coordinate multiple hosts, provide sandbox/approval enforcement or guarantee exactly-once external side effects. Backup/restore and retention are operationally out of scope; use SQLite online backup or quiesced consistent copies. The tests are isolated offline in `gateway/tests/test_agent_run_store.py`. This is a storage building block; Agent Blueprint/Worker Capability contract remains separate and DEFERRED until runtime policy, trace, approval, recovery and adversarial evals are implemented.


## 2026-11-16 — owner-directed agent, model and tooling review

**Status: SOURCE-VALIDATED / design dispositions recorded; no runtime or dependency adopted.** This work maps to the existing K.5 programme (Deep Research, Agents, Skills, Coder, modes/efficiency and model/runtime decision pack). It creates no parallel backlog.

| Source | Evidence-backed capability | aLandi disposition |
|---|---|---|
| [Ternary Bonsai 2 2B](https://huggingface.co/prism-ml/Ternary-Bonsai-2-2B-gguf) | Same 1.88B model in three packings: PTQ1_0 429,183,456 bytes (SHA-256 pinned), PQ2_0 0.52 GB (official default), Q2_0 0.55 GB (upstream llama.cpp b11556+); PTQ/PQ require PrismML fork. | **CANDIDATE / ARTIFACT STAGED.** Actions artifact #14192531688 verified (429,196,247 bytes; archive SHA-256 41ced309f0ff10e4bd9b0c464bf3fe42013e60e4d27cd308666744618c18655a; expires 2026-12-16). Embedded model file SHA-256 36061ad406df8a4903a6db005be350c50fabfaf717f9ef0acf4b76adcd9929fa. 430 MB is a packing, not a smaller parameter model. Generic local OpenAI-compatible adapter and same-hardware RU/EN/TH eval required before install/selection. |
| [Needle 2](https://huggingface.co/Cactus-Compute/needle2) | 45M, 14 MB binary, ~28 MB RAM; constrained tool JSON, confidence gate, top-five tool retrieval; v2.0.4 has a repeat-initialization crash report. | **DEFER.** Model card does not establish RU/EN/TH quality; benchmark only in an isolated process after lifecycle and schema-size tests. |
| [ghost-infer](https://github.com/affifuddin-hazam/ghost-infer) | Apache-2.0 Rust GGUF runtime, OpenAI-compatible API, NVIDIA-GPU-first; upstream benchmark uses 8 GB RTX 2060 SUPER with 24 GB host RAM. | **RESEARCH ONLY.** Current 8-GB VPS has no verified GPU/host memory fit. |
| [OpenAI Agents SDK](https://github.com/openai/openai-agents-python) / [Codex](https://github.com/openai/codex) | Specialist-as-tool vs handoff, guardrails, approvals, sessions/traces/resume; local coding harness and workspace lifecycle. | **PATTERNS ONLY.** Extend existing AgentRun/SQLite and capability contracts; do not add a second orchestrator or grant shell from a role name. |
| [Stakpak](https://github.com/stakpak/agent) | Warden network guardrails, secret substitution, isolated subagents, async task/progress lifecycle. | **PATTERNS ONLY.** Reuse deterministic tool/network policy, secret redaction, per-worker scopes and recovery. |
| [Cloudroom](https://github.com/davidondrej/cloudroom) | One sandbox/branch per thread and persistent event history; README/docs conflict on sandbox admin rights; approval prompts are not used by default. | **PATTERNS ONLY.** Learn isolation/event model; reject no-approval default and resolve upstream permission claims before reuse. |
| [Kiri](https://github.com/LeeCheneler/kiri), [Yeshwanthyk/kiri](https://github.com/Yeshwanthyk/kiri), [t09tanaka/kiri](https://github.com/t09tanaka/kiri), [CAPHTECH/kiri](https://github.com/CAPHTECH/kiri), [Nwokike/kiri-code](https://github.com/Nwokike/kiri-code), [libracoder/kiri](https://github.com/libracoder/kiri) | Distinct projects: control plane, terminal, MCP context, archived browser IDE, container runtime. | **Selective UX/architecture reference only.** Verify exact owner-intended repository before any reuse; no single Kiri dependency. |
| [Obscura](https://github.com/h4ckf0r0day/obscura) | Apache-2.0 V8/CDP/MCP browser; private-network blocking, DNS checks, token/origin/resource guards. | **DEFER browser adapter.** Only isolated worker with URL/SSRF policy and no ambient credentials. |
| [Memorilla](https://github.com/snap-stanford/memorilla) | Apache-2.0 latent query-conditioned memory; documented H100 80-GB CUDA workflows and GRPO training. | **RESEARCH CANDIDATE.** Compare idea against current MemoryManager/RAG; not suitable for current 8-GB host training. |
| [React Bits](https://github.com/DavidHDev/react-bits) | Animated React components; MIT + Commons Clause restricts redistribution/porting of components. | **VISUAL REFERENCE ONLY.** Implement original vanilla HTML/CSS/JS; no copying/porting or React dependency. |
| [OpenAI support-agent demo](https://github.com/openai/openai-support-agent-demo) | MIT Next.js example of File Search, suggested actions and human-in-the-loop review. | **FLOW REFERENCE ONLY.** Exact chat-demo identity remains ambiguous; no Next.js migration. |
| [KL divergence](https://spinningup.openai.com/en/latest/algorithms/trpo.html) / [critic-free RL](https://arxiv.org/html/2605.08666) | Policy-divergence constraint and GRPO/RLOO-style training methods. | **TRAINING/EVAL RESEARCH ONLY.** Neither is a runtime agent or independent reviewer. |
| VoxCPM2 | Owner explicitly asked to defer voice-context review. | **DEFERRED.** |

### aLandi-native agent execution design direction

- One coordinator owns the run, task graph and final result. It may call a specialist as a bounded tool (manager retains control) or hand off only when the specialist should own the rest of the turn.
- Every worker receives a minimal typed packet: run/task/parent IDs, idempotency key, objective, bounded input references, output schema, model policy, deadline, token/tool/output budgets, explicit read/write/execute/network/data scopes, approval, cancellation and eval contract. Never pass the full conversation by default.
- Effective capability is the intersection of task request, agent profile, owner grant and environment policy; an empty intersection fails closed. Imported Skills remain inert and cannot grant permissions.
- Parallel workers require separate execution contexts, bounded fan-out/concurrency, queue leases/fencing, durable events/checkpoints, retry/idempotency, cancellation and recovery. One model slot remains the baseline until a measured need justifies more.
- Independent review requires an actually independent verifier or deterministic checks. A same-model critic is useful structured feedback but is not independent evidence.
- Coder requires an isolated workspace manifest, patch preview, command/test allowlist, approval tickets bound to exact arguments, redacted logs, recoverable file operations and a tested sandbox. OpenShell v0.1.8 remains staged, not installed.
- Model routing is task-based: deterministic code first; a small model only for bounded classification/extraction/reranking/tool selection; the main model for complex planning/synthesis. Do not assign one model to each of 64 role labels.

### Next implementation order

1. Correct the two stale Research Trace E2E assertions on exact main and restore green Quality/Chromium.
2. Finish explicit Research Trace → EvidenceLedger save using only returned source-quote IDs; then add provider adapters and resumable run state.
3. Extend existing AgentRun to a real bounded specialist/worker lifecycle; add isolated contexts, task graph, leases, event resume, approval and failure-injection tests before exposing parallel modes.
4. Wire Coder only to a tested isolated workspace; no host shell or broad filesystem access.
5. Run the task-based RU/EN/TH model bake-off on the actual target hardware. Bonsai 2 2B is a candidate only after a supported runtime path; Needle 2 is not a default multilingual model.
6. Keep browser automation, latent memory and RL training behind separate opt-in experiments and measurable acceptance gates.

No external package, runtime, model weights or UI framework was installed in this review.

## 2026-11-16 — OR-012: Agent Library, local model routing, browser/Coder and RU/EN/TH offline language

**Статус: SOURCE-VALIDATED / решения по применению записаны; зависимости не устанавливались.**

| Подсистема | Upstream / подтверждённый факт | Принцип для aLandi | Не делать |
|---|---|---|---|
| Agent Skills | [agentskills.io specification](https://agentskills.io/specification): папка Skill с обязательным `SKILL.md`, YAML-frontmatter (`name`, `description`), optional `scripts/`, `references/`, `assets/`, license/compatibility. `allowed-tools` помечен experimental. | Versioned manifest, progressive disclosure, provenance/license, test/eval, dependency list, enable/disable and rollback. Skill describes procedure; real permission comes only from policy broker. | Не трактовать imported Skill или `allowed-tools` как ACL или разрешение на браузер/файлы/shell. |
| Model Registry | [Ollama /api/ps](https://docs.ollama.com/api/ps) gives digest, size, quantization details, VRAM, context length and expiry; [Ollama /api/show](https://docs.ollama.com/api-reference/show-model-details) gives license, capabilities, params and model_info. | Store exact digest, license, task/language capabilities, measured quality, latency, load time, RAM/VRAM, context; route by task-fit + hardware budget. Return NoFit explicitly. | Не распределять «одна модель на профессию» и не считать число установленных моделей доказательством возможности параллельного выполнения. |
| Runtime scheduling | [Ollama FAQ](https://docs.ollama.com/faq): simultaneous models only when memory permits; otherwise queued/unloaded; parallel requests multiply context memory. | Keep worker/model slot=1 as current safe baseline. Measure on target host before tuning loaded-model count, parallelism or queue depth. | Не увеличивать `OLLAMA_NUM_PARALLEL` / loaded models до RAM/VRAM/latency measurement. |
| Browser capability | [Cloudflare Browser Run](https://developers.cloudflare.com/agents/examples/browser-agent/), [Playwright sessions](https://developers.cloudflare.com/browser-run/playwright/), [Guardrails](https://developers.cloudflare.com/browser-run/features/guardrails/). Guardrails are per-session hostname allowlists; omitting them permits unrestricted HTTP(S). | Future adapter gets one isolated per-run browser session, explicit allowed domains, no ambient credentials, bounded navigation/extraction, audit and explicit approval for write/submit. | Не внедрять CDP as broad agent tool or assume default Browser Run policy is restricted. No Cloudflare runtime integration now. |
| Local Coder isolation | [Vercel Sandbox firewall](https://vercel.com/docs/sandbox/concepts/firewall): supports deny-all and domain allowlist policies; persistent sandboxes snapshot filesystem. | Reuse ideas for separate isolated executor, explicit workspace manifest, no-network default, approved commands, patch preview, argument-bound tickets, audit and recovery. | Не add Vercel sandbox as dependency or give BrowserLocal file handle direct shell/test rights. |
| Queue/recovery | [Vercel Queues Python SDK](https://vercel.com/docs/queues/python-sdk): durable queue delivery is retry-oriented, so handlers must be idempotent. | Existing SQLite leases/fencing/event cursor remain; request digest includes prompt + context, and retry reconciles the same run. | Не add a second queue (Redis/Vercel/Temporal) for the current single-host prototype. |
| Offline MT | [Argos Translate](https://github.com/argosopentech/argos-translate) is MIT code; models are separate `.argosmodel` packages and can pivot through an intermediate language. [Live package index](https://github.com/argosopentech/argospm-index/blob/main/index.json) lists EN↔RU and EN↔TH 1.9 directions. | Candidate local translation adapters; each packaged model gets immutable source, revision, SHA-256, per-artifact license, size, hardware profile and golden-set test. | The index has no weight SHA/license, so don't bundle based on index presence or software MIT license alone. |
| Grammar EN/RU | [LanguageTool](https://github.com/languagetool-org/languagetool) core is LGPL-2.1+; [language matrix](https://dev.languagetool.org/languages) checked v6.6 (2025-03-27) lists EN/RU, not Thai; [embedded server](https://dev.languagetool.org/http-server.html) lacks AI cloud rules. | Local baseline for explicit grammar-check action in English/Russian, subject to jar/dictionary/license pin and measured packaging size. | Don't imply full cloud parity; don't include proprietary/cloud-only rules. |
| Thai text tooling | [PyThaiNLP](https://github.com/PyThaiNLP/pythainlp) code Apache-2.0; project separates CC0/CC-BY-4.0 data/models; supports segmentation/POS/text processing and spelling/correction utilities. | Candidate Thai tokenizer/spell/lexicon component. Add model-backed grammar correction only after Thai golden-set evaluation. | Don't label segmentation/spell correction as comprehensive Thai grammar checking. |
| Research method catalog | [OpenAI Deep Research cookbook](https://developers.openai.com/cookbook/examples/deep_research_api/introduction_to_deep_research_api_agents), [Anthropic multi-agent research](https://www.anthropic.com/research/multi-agent-research-system), [LangChain Open Deep Research](https://www.langchain.com/blog/open-deep-research), [NVIDIA Deep Researcher](https://github.com/NVIDIA-AI-Blueprints/deep-researcher-agent). | Decompose target menu into source lookup, evidence report, comparison, literature review, audit and Notebook synthesis, each with a real method handler, citation policy, budget and eval. Existing four-stage aLandi pipeline stays one `multi_step_evidence_report`. | Не label same-model critique as independent review or expose unimplemented menu options as executable. |

### Assistant-side plugin roles, separated from product capabilities
- GitHub: canonical code, branch/HEAD and exact CI evidence.
- Exa: broad semantic search and upstream discovery; Firecrawl: developer documentation and extraction; Context.dev: live search/page scrape.
- Superpowers: plan/TDD/verification process.
- Coder: build-link/app-generation workflow, not direct GitHub repository editing.
- Cloudflare/Vercel: primary-source references for browser, firewall, sandbox and queue patterns; not integrated aLandi runtime providers.
- Base44/Floot/Hercules: alternative app builders; Railway/Render/Hostinger: hosting. Avoid competing builds/hosting products. TinyFish/BrowserAct: browser automation tools, not default runtime agent tools.
- Connector availability does not equal owner authorization or product capability. Live credentials and per-run grants are separate.

### Translator readiness decision
1. Argos EN↔RU/TH package directions are discovery candidates only; obtain per-package version, immutable artifact SHA, license notice and test corpus before download/redistribution.
2. LanguageTool is a realistic offline grammar baseline for EN/RU but not Thai, and its embedded server doesn't include upstream cloud AI features.
3. PyThaiNLP is a Thai language-processing toolbox, not an all-purpose grammar checker.
4. Therefore the translator feature can be designed around capability matrix and replaceable language adapters; do not promise full offline parity across RU/EN/TH until a golden set and target-hardware tests pass.

**No new runtime, package, model artifact, connector or external account was installed.**


## 2026-11-16 — OR-013: Bounded context packets and prompt-injection-resistant AgentRun handoff

**Статус: IMPLEMENTED / exact-head verification pending.**

| Источник | Подтверждённый принцип | Применение в aLandi |
|---|---|---|
| [OWASP Prompt Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html) | Диалоги, файлы, retrieved content, страницы и tool output — недоверенные каналы. Маркеры/разделители сами по себе не защищают. Разрешения и валидация аргументов проверяются вне LLM на границе исполнения. | Контекст сериализуется как untrusted JSON reference data; не выдаёт никаких разрешений. Будущие tools обязаны иметь отдельный policy broker и серверную проверку прав. |
| [OWASP RAG Security](https://cheatsheetseries.owasp.org/cheatsheets/RAG_Security_Cheat_Sheet.html) | Нужны provenance, integrity manifest, размерные лимиты, контроль доступа при retrieval, fail-closed и аудит. SHA-256 подтверждает совпадение с baseline, но не безопасность содержимого. | Для выбранных источников сохранять ID/kind/scope/inclusion reason; позднее добавить signed provenance при проектном Sources ingestion. |
| [OpenAI Agents SDK Sessions](https://openai.github.io/openai-agents-python/sessions/) | Session history извлекается перед run; callback позволяет ограничить/переупорядочить историю. Session ID не аутентифицирует пользователя и не авторизует доступ. | Контекст передаётся явно в запросе, а не подтягивается по opaque scope ID. Не копировать SDK session storage. |
| [OpenAI Agents SDK Context](https://openai.github.io/openai-agents-python/context/) | Local app context не посылается LLM; доступность инструмента не равна разрешению на операцию — проверка остаётся в реализации tool. | Разделять metadata/authorization и сериализуемые reference excerpts. |
| [AG-UI Events](https://docs.ag-ui.com/concepts/events) | Run lifecycle требует старт и терминальный success/error; activity поддерживает snapshot/delta, subagent attribution. | Следующий UI slice использует durable SQLite events как recovery truth, compact activity projection как сворачиваемое окно. |
| [IETF Idempotency-Key draft](https://ietf-wg-httpapi.github.io/idempotency/draft-ietf-httpapi-idempotency-key-header.html) | Одинаковый key + fingerprint — replay; тот же key с иным payload — conflict; concurrent duplicate — отдельный случай. | Существующий SQLite store сравнивает request fingerprint; goal_ref теперь включает канонический prompt/context/profile/model/strategy digest. |
| [Pydantic strict config](https://pydantic.dev/docs/validation/latest/api/pydantic/config/) | `strict=True` и `extra='forbid'` предотвращают coercion и молчаливое игнорирование неизвестных полей. | Ручной валидатор контекста и allowlist верхнеуровневых API полей; не добавлять новую runtime dependency. |

### OR-013 packet contract
- Version 1; message roles только `user` / `assistant`; никакого `system`, `developer`, `tool` или произвольного вложенного metadata.
- Source item содержит только opaque `id`, allowlisted `kind`, `scope`, `inclusion_reason` и extracted text; ID уникальны между сообщениями и источниками.
- Лимиты: до 40 messages и 40 sources, до 12,000 chars на item, суммарно не более настроенного `agent_runs_max_prompt_chars`; пустой пакет запрещён.
- Контекст шифруется существующим Fernet vault. В SQLite metadata/event rows остаются только непрозрачные ID/digest.
- Digest включает prompt, canonical packet, profile, model и strategy. Повтор с тем же ключом и тем же digest возвращает существующий run; изменённый packet конфликтует.
- Не включаются автоматические полные транскрипты, все файлы проекта, URL fetching, memory или tool outputs без отдельного typed ingestion и явного включения.

**Граница:** prompt delimiter не является security boundary. Даже после этого среза у AgentRun нет tools/browser/filesystem/shell/network; AgentRun остаётся feature-off.


## Open-source candidate triage — migrated from INTEL.md

# aLandi — аудит open-source-кандидатов

Дата среза: 2026-10-27  
Статус: первичный triage по списку пользователя; **не означает, что перечисленные проекты установлены или интегрированы в runtime**.

## Решение по архитектуре

Не переносить целые приложения без измеримой необходимости. Сохранять текущую архитектуру: статический UI → собственный gateway → изолированный model runtime; проектная память и RAG — с явным scope, provenance и выключенными по умолчанию экспериментами. Внешние документы и результаты инструментов считать недоверенными. Новые модели и инструменты включать через feature flag, allowlist, подтверждение владельца и тесты.

## Полный первичный проход

Формат: **название | решение | что взять или почему отказаться**.

1. Open Notebook | источник решения | Заимствовать workflow исследований: коллекции источников, заметки и Q&A с ссылками; не встраивать вторую самостоятельную платформу.
2. no AI slop | источник решения | Взять редакторские критерии против повторов, шаблонных вступлений и пустых выводов; не использовать как фильтр фактов.
3. I Have ADHD | внедрить принцип | Короткие действия, следующий шаг, ограниченные списки и видимый прогресс — в инструкциях агентам и ответах; без медицинских выводов.
4. Bruno | использовать в разработке | Git-версионируемые API-коллекции полезны для ручной проверки gateway; не добавлять в runtime.
5. heretic | пропустить как runtime | Abliteration не улучшает архитектуру; требует отдельного аудита модели, датасета, лицензии и safety eval.
6. Open Interpreter | источник решения | Взять sandbox, ограничение workspace, permissions и явное одобрение команд; не давать gateway произвольный shell.
7. SpiderFoot | пропустить сейчас | OSINT расширяет поверхность сбора персональных данных и сетевых запросов; вне ядра ассистента.
8. Scrapy | опциональный адаптер | Для разрешённого извлечения публичных страниц — только отдельный worker с allowlist доменов, лимитами и SSRF-защитой.
9. LocalAI | альтернативный backend | Сохранить как кандидат за единым provider interface; не заменять Ollama без сравнительных тестов.
10. yt-dlp | опциональный импортёр | Позже — явный импорт медиа с проверкой прав, ограничением размера и запретом автозапуска.
11. Metasploit Framework | пропустить | Эксплуатационный фреймворк не нужен в обычном ассистенте; не включать offensive actions по умолчанию.
12. nmap | пропустить из ядра | Сканирование сети — отдельный opt-in инструмент только для собственных/разрешённых хостов.
13. ComfyUI (повтор) | адаптер позже | Внешний backend генерации изображений через локальный API; сначала контракт media jobs, квоты и очистка файлов.
14. OpenClaw | источник решения | Изучать orchestration; не переносить runtime без аудита permissions, изоляции и цепочки поставки.
15. edge0 | кандидат локального этапа | SSD-offload MoE перспективен при ограниченной RAM; нужен benchmark на целевом железе, заявленные цифры не гарантия.
16. bitnet.cpp | кандидат локального этапа | Изучить низкобитный CPU inference; проверить совместимость модели, качество и скорость на реальном устройстве.
17. manimGX | уточнить | Точное upstream-имя и репозиторий не установлены; не внедрять по одному названию.
18. DeerFlow 2.0 | источник решения | Исследовать исследовательские workflow; не импортировать большой агентный стек без сравнения с bounded DAG.
19. ollaya | уточнить / пропустить | Вероятная опечатка или неоднозначный проект; не считать его Ollama без подтверждения.
20. EmbeddingGemma2 | кандидат модели | Рассмотреть локальные embeddings после проверки точного model card, лицензии, размера и retrieval eval.
21. LibreTranslate | опциональный сервис | Локальный перевод может снизить отправку текста наружу; нужен отдельный адаптер и RU/EN eval.
22. SearXNG | приоритетный источник интеграции | Самостоятельный метапоиск подходит приватному web-search gateway; нужны таймауты, ограничение запросов и очистка результатов.
23. self-evolution | источник принципа, не автопилот | Предлагать улучшения через eval, diff, approval и rollback; автономное изменение production отклонить.
24. agent bridge | источник решения | Нужен стабильный typed bridge между UI, gateway и инструментами; внедрять после идентификации upstream/API.
25. llmtrim | экспериментальный кандидат | Проверить context compression на golden set; принять только при сохранении фактов, цитат и качества.
26. The Agency | источник skills | Брать узкие проверенные роли/инструкции; не клонировать набор промптов как архитектуру.
27. gstack | workflow reference | Заимствовать этапы review/test/browser QA по одному skill с тестами.
28. awesome-opus5-5-videos | каталог ресурсов | Сохранить как необязательную ссылку для обучения; не runtime-зависимость.
29. Syncthing | кандидат синхронизации | Для переносимой локальной памяти подходит file sync; позже нужны конфликт-резолвинг, шифрование и backup/restore тест.
30. Cloudflare Code Mode | кандидат tool adapter | Изучить typed API/tool access; исполнять только в изоляции с ограниченными capabilities.
31. MiniMind | учебный источник | Использовать для экспериментов с малыми моделями, не production dependency без benchmark.
32. onenMaic | уточнить | Точное имя/репозиторий не подтверждены.
33. OpenCloud | кандидат файловой интеграции | Сравнить с local-first подходом; не добавлять второй files backend без конкретного сценария.
34. OpenAI agent manage/mover | уточнить | Название не идентифицирует однозначный upstream.
35. Can I Vibecode | ресурс/каталог | Полезен для обучения/discovery, не архитектурная зависимость.
36. Vitrine | уточнить | Имя неоднозначно; upstream не идентифицирован.
37. anmolkapil/plexo | исследовать отдельно | Нужны подтверждённые назначение, лицензия, активность и конкретный выигрыш.
38. concou | уточнить | Точное upstream-имя не установлено.
39. system-prompts-and-models-of-ai-tools | справочник | Использовать как исследовательский материал; не копировать чужие промпты без проверки лицензии и безопасности.
40. Official MCP Registry | приоритетный discovery | Использовать для поиска MCP-серверов; отдельно проверять издателя, permissions, лицензии, зависимости и schema. Registry не равен allowlist доверия.
41. AppFlowy | внешний продукт/интеграция | Рассматривать как экспорт/knowledge connector; не встраивать его workspace в UI aLandi.
42. foooc b us | уточнить | Неоднозначная строка, проект не идентифицирован.
43. Colibry | уточнить | Имя неоднозначно; нужна точная ссылка.
44. AirLLM | экспериментальный backend | Проверить memory-saving inference на подходящем checkpoint/устройстве; не обещать любую большую модель на малой RAM.
45. skilspectator | уточнить | Точный upstream не подтверждён; возможно опечатка.
46. slee-persis/GVS5H | исследовать отдельно | Польза, лицензия и API не подтверждены в этом проходе; исходники не копировать до аудита.
47. DeepInfer | уточнить | Название неоднозначно без URL.
48. Muse Code | источник решений | Проверять идеи coding agent на задачах и тестах; не добавлять второй runtime без доказанного преимущества.
49. Understand Anything | источник решения | Полезны карта кодовой базы и связи; начать с лёгкого индекса с provenance, не держать второй тяжёлый индексатор постоянно.
50. agent memory | исследовать категорию | Сравнить Mem0/Hindsight/Graphiti с существующей SQLite/FTS5 scoped memory; не подключать несколько конкурирующих stores.
51. scientific agent skills | приоритетный пакет навыков | Добавлять узкие навыки поиска литературы, проверки доказательств и воспроизводимых вычислений с цитированием.
52. diagram design | skill/reference | Заимствовать правила читаемых диаграмм и проверять рендеринг; не добавлять runtime-зависимость.
53. OpenViking | memory/context candidate | Сравнить retrieval и provenance с текущей памятью; не мигрировать без eval и export/restore теста.
54. grill-me | skill-кандидат | Режим уточняющих вопросов для проектирования включать по запросу, не превращать каждый диалог в опрос.
55. TimesFM | специализированная модель | Подходит для временных рядов, не общего чата; отдельный optional skill/backend.
56. Ruflo | источник решения | Изучить координацию агентов; предпочесть bounded DAG и явные бюджеты вместо бесконтрольного swarm.
57. MiniCPM-V apps | мультимодальный кандидат | Проверить локальный vision/OCR на реальных данных и целевом железе; не загружать автоматически.
58. Voice Studio | уточнить | Название неоднозначно; voice runtime требует собственного контрактного и privacy-аудита.
59. Orca | уточнить | Несколько проектов/моделей с таким именем; нужен точный upstream.
60. Headroom | уточнить | Неясно, какой именно проект имеется в виду.
61. CLI-Anything | источник решения | Полезны узкие CLI-адаптеры; запускать в sandbox с allowlist и approval.
62. Open WebUI | reference/опциональный UI | Benchmark UX и MCP-поддержки; не сливать второй UI в текущий статический клиент.
63. Handy | уточнить | Имя неоднозначно; нужна ссылка.
64. Meetily | опциональный импортёр | Потенциально полезны локальные транскрипты встреч; opt-in с согласием участников и явным хранением.
65. Vain | уточнить | Точный upstream не установлен.
66. OpenCode | workflow/reference | Заимствовать provider-agnostic coding workflow; не запускать второй агент в фоне без необходимости.
67. Open Notebook (повтор) | объединено с №1 | Дубликат, повторная интеграция не нужна.
68. Dyad | внешний инструмент разработки | Опция для локального vibecoding, не часть runtime aLandi.
69. AgenticSeek | reference | Изучить локальный агентный workflow; browser/OS-control требует sandbox и approval.
70. Duix Avatar | опциональная мультимодальность | Аватар не усиливает базовый интеллект; отложить до рабочего voice/media pipeline и проверки лицензий.
71. theAlgorithms/python | учебный источник | Ссылаться на алгоритмы для обучения; проверять лицензию/provenance перед копированием.
72. ML-for-beginners | учебный источник | Использовать в учебных маршрутах, не в runtime.
73. homemade-machine-learning | учебный источник | Примеры для обучения; не production dependency.
74. machine-learning-interview | учебный источник | Библиотека обучения при необходимости; не влияет на ядро.
75. deep-learning-papers-reading-roadmap | research resource | Сохранить как последовательный маршрут чтения статей.
76. tensorflow-examples | учебный источник | Не внедрять в runtime; использовать, если конкретная задача требует TensorFlow.
77. PyTorch/tutorials | учебный источник | Для воспроизводимых экспериментов, не runtime.
78. llama-course | учебный источник | Для обучения по LLM, не зависимость продукта.
79. generative-ai-for-beginners | учебный источник | Учебный ресурс, не часть продукта.
80. awesome-ChatGPT-prompts | справочник с низким приоритетом | Не переносить коллекцию массово; каждую инструкцию проверять по задаче, лицензии и eval.
81. 500-AI-ML-DL-CV-NLP-Projects-with-code | каталог примеров | Discovery only; лицензии и код проверять у каждого отдельного проекта.
82. awesome-machine-learning | каталог | Использовать для поиска, не добавлять зависимости только за наличие в списке.
83. Papers with Code | research discovery | Статьи/реализации полезны, но результаты сверять с первоисточниками.
84. Caveman | skill-кандидат | Рассмотреть краткий режим как переключаемый стиль, не глобальное сокращение инженерных ответов.
85. Graphify | кандидат индексации | Проверить выигрыш над текущими индексами на offline eval по кодовой базе.
86. Browser Harness | кандидат тестирования | Полезны реальные browser smoke tests; внешнюю навигацию ограничивать доменами.
87. Claude Video | уточнить | Не интегрировать без точной ссылки, API и лицензии.
88. Open Design | reference/skill | Заимствовать правила дизайн-системы и доступности; не заменять UI вслепую.
89. Codebird | уточнить | Имя неоднозначно; нужен точный upstream.
90. Impeccable | skill-кандидат | Дизайн-review checklist — если подтверждены лицензия и формат skill; автоматическую правку не считать доказанным улучшением.
91. Design Extract | кандидат tooling | Изучить извлечение дизайн-токенов с проверкой источника, прав и точности.
92. n8n MCP | интеграция через границу | Внешний workflow connector при конкретном сценарии; auth, scopes, approval и аудит обязательны.

## Конкретные улучшения для ядра

1. **Единый upstream registry**: canonical URL, license, дата проверки, статус, риск, разрешения, benchmark и rollback для каждого кандидата.
2. **Skill-first**: ADHD-friendly output, no-slop review, grill-me, scientific research и diagram design — маленькие versioned skills, а не новые сервисы.
3. **Tool gateway**: web/CLI/browser/MCP проходят typed schema, least privilege, allowlist, timeouts, budgets, approval и audit; никакого shell из browser UI.
4. **Портативная память**: source of truth — экспортируемые Markdown/JSON/SQLite; индексы пересоздаваемы; project scope и provenance обязательны; sync — opt-in с конфликтами.
5. **Provider abstraction**: Ollama остаётся текущим путём; LocalAI/edge0/bitnet.cpp/AirLLM — кандидаты benchmark, а не обязательные параллельные сервисы.
6. **Импорт медиа/документов**: Scrapy/yt-dlp/Meetily/OCR — opt-in jobs с лимитами, проверкой прав, очисткой и запретом исполнения содержимого.
7. **Evaluation gate**: golden-set regression, security fixtures, license/provenance check, resource budget, feature flag off by default и rollback.
8. **Не интегрировать сейчас**: Metasploit, SpiderFoot, nmap, автоматическое self-evolution, бесконтрольный swarm, второй UI и несколько конкурирующих memory stores.

## Границы уверенности

- Для однозначных имён использованы первичные README/официальные источники там, где они были найдены.
- «Уточнить» — не отрицательная оценка, а отсутствие однозначной идентификации.
- «Источник решения» не означает копирование исходников.
- Этот документ не устанавливает пакеты и не доказывает live-поведение.
- До переноса кода проверить лицензию upstream, зависимостей и модели.


## Проход по дополнительному списку пользователя — 2026-10-27

Формат журнала: **[Название] | [статус] | [конкретный вывод]**. Статусы отражают решение по текущей архитектуре, а не рейтинг проекта. «Пилот» означает сначала проверить локально/в CI; «уточнить» — не найден однозначный upstream или не хватает данных для безопасного решения.

- [Graphify](https://github.com/Graphify-Labs/graphify) | пилот | Построить локальный граф кода/документации и оценить пользу для ориентирования; не включать графогенератор в runtime.
- [GitIngest](https://github.com/coderamp-labs/gitingest) | использовать по запросу | Получать ограниченный текстовый слепок публичного репозитория; не отправлять приватные данные/секреты в hosted-сервис.
- [GitMCP](https://github.com/idosal/git-mcp) | использовать по запросу | Читать документы и код конкретного upstream через MCP; результаты считать недоверенными и проверять по исходному репозиторию.
- [GitReverse](https://github.com/filiksyos/gitreverse) | пропустить для навигации | Генерирует синтетический prompt, но не заменяет граф зависимостей и проверяемую навигацию по коду.
- [DrawDB](https://github.com/drawdb-io/drawdb) | источник решения | Использовать для ER-диаграмм при реальной задаче схемы; не добавлять отдельный runtime в aLandi.
- [slvDev/esp32-ai](https://github.com/slvDev/esp32-ai) | пропустить для aLandi runtime | MIT-проект запускает 28,9M-параметрическую story-модель на ESP32-S3, но авторы прямо указывают, что она не умеет отвечать на вопросы/следовать инструкциям; интересен только как edge-computing reference.
- [xtool-org/xtool](https://github.com/xtool-org/xtool) | пропустить для текущего runtime | Инструмент сборки/деплоя iOS-приложений через SwiftPM на Linux/Windows/macOS; полезен только если появится отдельная нативная iOS-разработка.
- [Zagitta/gpu-unlock](https://github.com/Zagitta/gpu-unlock) | пропустить | Kernel module меняет режимы выдачи FP/BF16-инструкций на NVIDIA RTX 30; это рискованная низкоуровневая модификация GPU, не улучшение кода/архитектуры aLandi.
- [ps5lm] | уточнить | Не найден однозначный upstream; не подключать неидентифицированный инструмент.
- [PentAGI](https://github.com/vxcontrol/pentagi) | пропустить из ядра | Автономный агентный стек требует отдельного аудита полномочий и инфраструктуры; не переносить runtime.
- [AutoGPT](https://github.com/Significant-Gravitas/AutoGPT) | источник решения | Сравнивать bounded task execution и human approval; не добавлять второй оркестратор без eval.
- [Strix](https://github.com/usestrix/strix) | исследовать отдельно | Security testing допустим только в разрешённом тестовом контуре; не давать агенту произвольное сканирование/эксплуатацию.
- [Turnitout-Humanizer](https://github.com/AhmadHassan-BTed/Turnitout-Humanizer) | пропустить | Проект прямо позиционируется как средство обхода AI/plagiarism detectors; не интегрировать обход академических проверок и не переносить его правила.
- [decomwtf] | уточнить | Не найден однозначный upstream; нужна точная ссылка или описание.
- [AppFlowy](https://github.com/AppFlowy-IO/AppFlowy) | отложить | Возможен knowledge/export connector, но второй workspace не оправдан без конкретного сценария и плана синхронизации.
- [Minimo (video)] | уточнить | Неясно, какой именно видеопроект имеется в виду; нужен URL, лицензия и use case.
- [experiential] | уточнить | Слишком общее название для однозначной идентификации.
- [Perplexia] | уточнить | Неоднозначные продукты с похожим названием; требуется канонический URL.
- [Hugging Bay] | уточнить | Возможно опечатка или неофициальный ресурс; не приравнивать автоматически к Hugging Face.
- [angkorgit] | уточнить | Не удалось однозначно установить upstream по названию; нужна ссылка.
- [DevOps Exercises](https://github.com/bregman-arie/devops-exercises) | справочник | Использовать как учебный каталог и чек-листы; не добавлять в runtime.
- [Awesome Compose](https://github.com/docker/awesome-compose) | справочник | Выбирать отдельные проверенные Compose-примеры для разработки; не копировать весь каталог в deployment.
- [Starter Workflows](https://github.com/actions/starter-workflows) | использовать выборочно | Брать шаблоны GitHub Actions только после проверки permissions, pinning actions и минимальных прав.
- [Terraform Samples] | уточнить | Название не указывает однозначный репозиторий; до URL не переносить инфраструктурный код.
- [Kubernetes Examples](https://github.com/kubernetes/examples) | справочник | Брать отдельные примеры только при реальном переходе на Kubernetes; не вводить кластер для малого VPS.
- [Real DevOps Projects] | уточнить | Не найден однозначный upstream по общему названию.
- [Google Online Boutique](https://github.com/GoogleCloudPlatform/microservices-demo) | отложить | Полезен как тестовый пример распределённой системы, но чрезмерен для обычного aLandi deployment.
- [Alertmanager](https://github.com/prometheus/alertmanager) | использовать при настройке мониторинга | Рассмотреть для маршрутизации реальных Prometheus alerts, только если появится полноценный мониторинг и on-call сценарий.
- [Argo CD](https://github.com/argoproj/argo-cd) | отложить | GitOps полезен при наличии Kubernetes; не вводить Kubernetes/Argo CD ради одного приложения на VPS.
- [Minikube](https://github.com/kubernetes/minikube) | dev-only | Подходит для локального обучения и smoke-тестов Kubernetes, не production runtime.
- [SPECTRALAYERS PRO] | пропустить из open-source внедрения | Это коммерческий продукт, не исходный код для интеграции; не включать proprietary GUI/software в aLandi runtime.
- [UVR5 / Ultimate Vocal Remover GUI](https://github.com/Anjok07/ultimatevocalremovergui) | кандидат на отдельный аудио-пилот | Может помочь с разделением источников аудио, но сначала проверить лицензии каждого используемого model weight, размер, GPU/VRAM и качество на целевых записях.
- [GLM-5.3-Flash] | отложить | Поддержка заявлена в xLLM для специализированных ускорителей, но это не подтверждает совместимость с текущим Ollama/8-GB VPS и не заменяет отдельную проверку model card, лицензии весов, формата и benchmark.
- [memvid](https://github.com/memvid/memvid) | эксперимент | Проверить компактную мультимодальную архивную память на тестовом корпусе; не заменять source-linked records без теста целостности, поиска и восстановления.
- [obra/superpowers](https://github.com/obra/superpowers) | источник процесса | MIT-набор навыков coding-agent с TDD, планированием и review; заимствовать процесс по одному, не подключать весь набор автоматически и не давать ему права вне текущего repo workflow.
- [opendroid] | уточнить | Имя неоднозначно; нужен канонический URL и threat model.
- [kev] | уточнить | Не найден однозначный upstream/назначение по одному имени.
- [Kev-4B](https://benchlm.ai/compare/glm-5-3-flash-vs-kev-4b) | пропустить как основную чат-модель | Найден model card/benchmark reference для небольшой decision-модели, но публичная сравнимая benchmark-строка с GLM отсутствует; не считать универсальной диалоговой моделью.
- [paperthin] | уточнить | Не найден однозначный проект; не внедрять по названию.
- [Apache2.0 instant wake up - aws infinity] | уточнить | Похоже на концепцию/публикацию, а не подтверждённый артефакт; нужен исходный URL и воспроизводимые замеры.
- [STATELESS COROUTINE SLICES FLUSH TO DISK ZERO RAM WASTED] | экспериментальная гипотеза | Проверить bounded disk-backed state и crash recovery; абсолютное «zero RAM» технически неверно и не является критерием приёмки.
- [Steering neurons L14 N8949 +1 / L13 N7956 -1 for Qwen 3.5 4B] | отложить | Не применять steering без точного checkpoint, происхождения/лицензии, воспроизводимого метода и safety/quality eval.
- [harness learning research] | источник принципа | Принять цикл гипотеза → ограниченный probe → измерение → решение; самообучение не меняет production без review и rollback.
- [semantic cache] | пилот | Исследовать после exact-cache baseline; обязательны scope/model/prompt version keys, privacy, TTL и eval ложных совпадений.
- [sana] | уточнить | Название неоднозначно между моделями/проектами; нужен точный URL/model card.
- [agent-usage-guard] | исследовать отдельно | Лимиты/учёт использования потенциально полезны, но нужен точный upstream и сравнение с текущими gateway budgets.
- [xerj-org/xerj](https://github.com/xerj-org/xerj) | кандидат на отдельный retrieval-пилот | Локальный Rust search/MCP server с BM25/vector/hybrid search потенциально полезен для поиска по коду и документам, но сначала сравнить с Graphify и текущим FTS5/RAG; не добавлять второй поисковый runtime без eval и замера ресурсов.
- [Harper](https://github.com/Automattic/harper) | кандидат dev-tool для английского | Официальный README описывает offline grammar checker, но текущая поддержка только английского; не подходит для русской грамматики без будущего языкового backend, не менять текст без подтверждения/undo.
- [vane] | уточнить | Название неоднозначно; нужен канонический URL.
- [dessa] | уточнить | Не удалось идентифицировать однозначный upstream по названию.
- [Cloudflare R2] | кандидат хранения | Рассматривать для object storage с шифрованием, lifecycle и тестом восстановления; R2 сам по себе не является backup-политикой.
- [ripienaar/free-for-dev](https://github.com/ripienaar/free-for-dev) | справочник | Использовать для discovery бесплатных сервисов; проверять актуальные лимиты, privacy и условия.
- [public-apis/public-apis](https://github.com/public-apis/public-apis) | справочник | Каталог полезен для discovery, но не allowlist; каждый endpoint требует проверки auth, privacy, CORS и стабильности.
- [punkpeye/awesome-mcp-servers](https://github.com/punkpeye/awesome-mcp-servers) | справочник | Использовать для поиска MCP-инструментов; проверять владельца, разрешения, цепочку поставки и изоляцию.
- [NaiboWang/EasySpider](https://github.com/NaiboWang/EasySpider) | отдельный browser-automation пилот | Может пригодиться для UI-задач; запускать в изолированной сессии с allowlist доменов, лимитами и подтверждением внешних действий.
- [slee-persis/GVS5H](https://github.com/slee-persis/GVS5H) | уточнить перед исследованием | Репозиторий идентифицирован по URL из списка, но назначение, лицензия и полезный API не подтверждены; не переносить код до аудита.
- [Open Notebook](https://github.com/lfnovo/open-notebook) | источник решения | Взять workflow коллекций источников, заметок и Q&A с citations; не встраивать вторую самостоятельную платформу.
- [Bruno](https://github.com/usebruno/bruno) | dev-only | Git-версионируемые API-коллекции полезны для ручной проверки gateway; не добавлять в пользовательский runtime.
- [Hugging Face Transformers](https://github.com/huggingface/transformers) | справочник/benchmark tooling | Использовать для проверки model cards, совместимости и локальных экспериментов; не тянуть библиотеку в production gateway без конкретной задачи.
- [Cloudflare R2 / GitMCP / GitIngest / GitReverse] | разделять по назначению | R2 — object storage; GitMCP — удалённый MCP-доступ к upstream; GitIngest — текстовый snapshot; GitReverse — синтетический prompt; технологии не взаимозаменяемы.

### Уточнения после дополнительной проверки upstream (2026-10-27)

- [xerj-org/xerj](https://github.com/xerj-org/xerj) найден как локальный search/MCP engine (Apache-2.0); это потенциальный альтернативный retrieval pilot, не готовая зависимость.
- [Automattic/harper](https://github.com/Automattic/harper) — Apache-2.0, offline и English-only; для русской грамматики сейчас не подходит.
- [Turnitout-Humanizer](https://github.com/AhmadHassan-BTed/Turnitout-Humanizer) прямо заявляет evasion of plagiarism/AI detectors; исключить из проекта.
- [Zagitta/gpu-unlock](https://github.com/Zagitta/gpu-unlock) — kernel module для изменения FP/BF16 issue rate RTX 30; исключить из aLandi, не запускать на сервере.
- [slvDev/esp32-ai](https://github.com/slvDev/esp32-ai) и [xtool-org/xtool](https://github.com/xtool-org/xtool) идентифицированы, но не дают прямой пользы текущему web/gateway runtime.
- GLM-5.3-Flash упоминается в xLLM deployment news, но это не подтверждает подходящий model artifact/license/runtime для нашего host; отложить.

### Следующие действия после первичного triage

1. Graphify: upstream изучен, но локальный запуск заблокирован отсутствием сетевого доступа в рабочем контейнере (git clone завершился DNS error); повторить пилот в среде с репозиторием и Python/uv.
2. PR #37 закрыт без merge: ветка отстала от main, Chromium и HTML/JavaScript integrity checks упали, Pages smoke был skipped. Не потерять полезные идеи из PR: composer positioning/safe-area, per-chat search/research settings, voice-menu tap/backdrop и Tavily depth; перепроверить и переносить по одному на актуальную базу.
3. Issue #1 закрыт с reason not_planned и пояснением: это исторический GitHub Skills exercise, не дефект aLandi; закрытие не утверждает, что tutorial завершён.
4. Для строк «уточнить» запросить точный URL только если пользователь ожидает дальнейшее исследование конкретного кандидата; до этого не внедрять.
5. Для runtime-кандидата требовать лицензию, происхождение, resource budget, feature flag, regression/eval и rollback.


## Повторная проверка Graphify upstream — 2026-10-27

- Прочитаны [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify), [quickstart](https://docs.graphify.com/quickstart) и [pyproject.toml](https://github.com/Graphify-Labs/graphify/blob/v8/pyproject.toml) через Exa.
- Подтверждено upstream: Apache-2.0; пакет `graphifyy`, CLI `graphify`, Python >=3.10; code parsing через локальный tree-sitter AST; semantic extraction docs/media может использовать модель; dependency footprint заметный.
- Решение: disposable dev environment, pinned version, `graphify extract . --code-only --timing`, `graphify cluster-only . --no-label`, `graphify export html`, `graphify query`; проверка exclusions, ресурсные замеры и сравнение на реальных навигационных вопросах. Не ставить в gateway и не использовать hosted Cloud для пользовательских данных.
- Исполнение **BLOCKED**: локальный `git clone` завершился DNS-ошибкой `Could not resolve host: github.com`; CLI не установлен и граф не создан.
- Промежуточный артефакт `docs/archive/reference/ALANDI_ARCHITECTURE_MAP_RU.md` — кураторская схема, не подмена AST graph.


## 2026-11-05 — refreshed high-signal candidates (research only)

| Upstream / inspected revision | Verified project/license snapshot | Reusable pattern | aLandi decision |
|---|---|---|---|
| [XERJ](https://github.com/xerj-org/xerj) — `83c9f0d123bac010a25ca2cf02ff093b08ee68ce` | Apache-2.0 | Local Rust binary; BM25 + vector + hybrid; code definitions; MCP; source citations. Upstream token-saving benchmark is not independently verified. `--insecure` disables auth/TLS. | Highest-priority retrieval bake-off against SQLite FTS5 + Graphify. No adoption until same-corpus quality/resource/security comparison. |
| [Memvid](https://github.com/memvid/memvid) — `e6bd9f7b9c38cd8d5370fa0fc936ac1dcd751813` | Apache-2.0 | Append-only immutable memory frames, checksums, versioning, portable single-file capsule and temporal inspection. | Isolated export/archive prototype only; preserve SQLite as canonical store until deletion/conflict/recovery tests pass. Benchmark claims remain upstream-reported. |
| [RAG-Anything](https://github.com/HKUDS/RAG-Anything) — `2cd2b3329c470ccb53923f8a6d320596b34e56c5` | MIT | Typed multimodal document decomposition and provenance-preserving cross-modal retrieval. Built around LightRAG and optional heavy parsers/VLM. | Borrow parser→typed fragments→provenance→retrieval architecture. Do not install the full stack on the 8-GB host before corpus and memory evaluation. |
| [Graphify](https://github.com/Graphify-Labs/graphify) — `59b5ab1151e031fb42e39cfc9a50bf96f2d57ae0` (`v8`) | Apache-2.0 | Deterministic AST graph with explicit extracted/inferred edge labels and queryable provenance. | Keep dev-only; strengthen confidence/ambiguity reporting and artifact coverage tests in existing Graphify pilot. No runtime graph DB. |
| [Superpowers](https://github.com/obra/superpowers) — `22f0b463e7a5e579904dd6211a520321035526f7` | MIT | Spec-first workflow, owner approval, implementation plan, red/green TDD, review/fix cycle. | Adopt selected workflow patterns into existing engineering loop; no wholesale plugin install or permission expansion. |
| [Temporal durable execution](https://temporal.io/blog/temporal-langgraph-plugin-durable-execution) / [LangGraph checkpointers](https://docs.langchain.com/oss/python/langgraph/checkpointers) / [Pydantic AI durable execution](https://pydantic.dev/docs/ai/durable-execution/) | Official technical documentation; engine licenses vary by component | Distinguish state checkpoints from durable execution/replay, approval waits, retries and idempotent activities. | Use as design references for #134 AgentRun and future long-running workflows; no engine adoption until current lifecycle prototype and resource need are proven. |

**Next evaluation:** fixed corpus + query set; report Recall@5, MRR, nDCG, citation correctness, latency, RSS, index size, deletion semantics and operational/security boundaries. Keep vendor benchmarks separate from aLandi measurements.

## 2026-11-07 — owner-provided upstream sweep (research only)

Exact upstream HEADs and declared license/capability evidence are recorded in [INTEL.md](../INTEL.md), section “Owner-provided upstream sweep — 2026-11-07”. This extends the 2026-10-27 triage; it does not replace earlier decisions or authorize installation.

| Candidate | Triage decision | aLandi relevance / gate |
|---|---|---|
| Flint — [JustVugg/flint](https://github.com/JustVugg/flint) / [airene/flint](https://github.com/airene/flint) | **AMBIGUOUS / DEFER** | Two distinct repositories: reversible context/memory tooling vs local Developer/Reviewer control room. Ask which one the owner intended before a focused pilot. |
| [DashBeam](https://github.com/tonyantony300/dashbeam) | **RESEARCH / DEFER** | P2P transfer reference. If revisited, require v0.7.2+ and recheck Iroh dependency security; AGPL-3.0 is a code-reuse gate. |
| [img2threejs](https://github.com/img2threejs/img2threejs) | **FUTURE MEDIA REFERENCE** | Potential image→procedural 3D Skill; not needed for current UI/gateway and not photogrammetry. |
| [ArchiveBox](https://github.com/ArchiveBox/ArchiveBox) | **CANDIDATE / DEFER** | Durable web-source archive could complement Research Studio, but adds browser/extractor services and sensitive-cookie/URL storage risks. Evaluate isolated public-only archival first. |
| [SearXNG](https://github.com/searxng/searxng) | **EXISTING PRIORITY CANDIDATE / NO NEW DEPLOYMENT** | Remains a candidate search backend; test the existing optional adapter with timeouts, allowlists, limiter, egress/SSRF checks and RU/EN/TH result quality. AGPL-3.0-or-later. |
| [Ponytail](https://github.com/DietrichGebert/ponytail) | **SELECTIVE PROCESS REFERENCE** | Reuse YAGNI/minimal-diff ideas only; current LOOP/AGENTS already encode similar principles. Do not install its hooks/plugin wholesale or treat upstream benchmark claims as proven. |
| [changedetection.io](https://github.com/dgtlmoon/changedetection.io) | **CANDIDATE FOR UPSTREAM WATCH** | Could monitor release/security/source pages; requires domain allowlist, DNS/IP validation, egress controls, per-watch budgets and authenticated UI before deployment. |
| [LocalSend](https://github.com/localsend/localsend) | **NATIVE-COMPANION REFERENCE / DEFER** | Cross-platform LAN transfer is not safely equivalent to browser file access. Prefer native app/protocol boundary, HTTPS fingerprint/PIN and explicit receive approval; never expose plain-HTTP reverse-download as trusted. |
| [MiroFish](https://github.com/666ghj/MiroFish) | **EXPERIMENTAL RESEARCH ONLY** | Social simulation may support scenario exploration, but upstream FAQ explicitly disclaims calibrated classical ABM validity. Do not present output as predictive evidence. AGPL-3.0. |
| [Edge-Drop](https://github.com/Deepender25/Edge-Drop) | **DESKTOP UX REFERENCE ONLY** | Windows Electron clipboard shelf; no direct browser/runtime fit. |
| [Craft Anything](https://github.com/storytold/craft-anything) | **EARLY-ALPHA / SECURITY DEFER** | Software inspection/rebuild tool surface could inform Research Studio, but reverse-engineering, generated code and agent execution need sandbox/legal gates. Other adapters are not all live-verified. |
| [Agent Lightning](https://github.com/microsoft/agent-lightning) | **TRAINING REFERENCE / DEFER** | Useful only if aLandi later evaluates agent RL; verl/vLLM/Kubernetes/GPU training stack is outside current 8-GB inference deployment. |
| [Datalab Marker](https://github.com/datalab-to/marker) / [Surya](https://github.com/datalab-to/surya) | **HIGH-PRIORITY DOC-PARSER BAKE-OFF** | Compare with the existing parser and Docling on the same RU/EN/TH PDF/DOCX/PPTX/XLSX corpus; measure extraction quality, citations, latency, RAM and GPU requirement. Audit model-weight OpenRAIL-M terms separately from Apache code. Hosted API is a separate data-processing decision. |
| [diagram-design](https://github.com/cathrynlavery/diagram-design) | **OPTIONAL DOCS SKILL / DEFER** | Could produce polished one-file HTML/SVG diagrams. Keep Mermaid/draw.io as editable source of truth; inspect Skill scripts and PRIVACY.md before install. |
| [HarnessRouter](https://github.com/HarnessRouter/harnessrouter) | **ARCHITECTURE REFERENCE / DEFER** | Potential unified harness API pattern, but external CLIs, session persistence, files and cancellation introduce a large execution/security surface. Compare contracts first; no runtime integration. |
| [Sound Center](https://github.com/Azare77/sound_center) | **NOT FOR CORE / GPL REVIEW** | Local player and podcast UX, not generation. Use only as a UX reference unless GPL-3.0-or-later reuse is explicitly accepted. |
| [PocketPal AI](https://github.com/a-ghorbani/pocketpal-ai) | **MOBILE ARCHITECTURE REFERENCE** | Useful for offline mobile inference, Whisper/TTS and device acceleration; app code MIT does not license every model/voice. No replacement of the static web client. |
| [sammyZi/pdf-tools](https://github.com/sammyZi/pdf-tools) | **MOBILE UX REFERENCE** | Android scanner/PDF tools and on-device OCR; app MIT but Google ML Kit and bundled model terms remain separate. No runtime copy. |

**Decision:** source-validated candidates only. No dependency, Skill, model, binary, dataset or code was downloaded, installed, copied or deployed. Any pilot requires a separate bounded proposal with pinned upstream revision, dependency/license manifest, threat model, baseline, acceptance metrics, rollback and explicit owner approval.


## 2026-11-08 — повторный тематический проход: orchestration / RAG / local inference / voice / code navigation

| Кандидат | Evidence / ограничение | Решение для aLandi |
|---|---|---|
| Conductor durable execution | Официальная семантика at-least-once; side effects могут повторяться после сбоя worker | **ACCEPT principles only:** idempotency, retry budget, checkpoint, durable approval, recovery drill. Runtime DEFERRED |
| Temporal LangGraph plugin | Public Preview на 2026-07-16; решает durable recovery/human interrupts, но добавляет отдельную инфраструктуру | **DEFER** до реальной потребности в multi-hour/day workflow |
| CodeGraph | Apache-2.0, SQLite/tree-sitter, 34 MCP tools, architecture rules/CI gate; upstream claims local/zero telemetry, но нет aLandi baseline | **PILOT CANDIDATE**; сначала disposable 10-task comparison с Graphify и grep, без установки в runtime |
| Docling | MIT; structured document model с page/bbox provenance; 2.148.0 vendor benchmark: 6.6 s/page default, 1.8 s/page no-OCR on 4 vCPU / 15 GB; scanned OCR ~15 s/page | **ACCEPT architecture**, не runtime на 8-GB serving VPS; отдельный corpus-specific offline benchmark |
| RAG-Anything | Полезные failure-mode probes для таблиц/картинок/OCR; full install может быть тяжёлым | **ACCEPT test patterns**, не устанавливать framework |
| llama.cpp server | Continuous batching, parallel decode, KV quantization и OpenAI-compatible API | **DEFER runtime replacement**; сравнивать с Ollama только при измеренном bottleneck |
| Qwen3-ASR-0.6B int8 via sherpa-onnx | RU/TH в language list; upstream streaming limitation and exact artifact/license need verification | **PILOT CANDIDATE**; compare WER/CER, RAM, latency and cancellation against current ASR baseline |
| Moonshine streaming | Current MIT streaming table does not list RU/TH; some older non-English models use Community License | **NOT SELECTED** for RU/TH default |
| OpenVoiceStream | MIT; hardware-first Jetson/Rockchip/Hailo/Raspberry Pi and per-accelerator quantization | **EDGE REFERENCE ONLY**; not generic x86 VPS candidate |
| GitHub Releases / Pages artifact model | Git LFS unsupported by Pages; Pages site ≤1 GB; release asset <2 GiB | **ACCEPT acquisition boundary:** weights outside Pages tree, manifest + SHA in Git |

Ни один новый runtime, модель или крупный артефакт в этом проходе не скачан, установлен или активирован. Решения по источникам не означают реализацию. Ссылки и первичные ограничения внесены в `INTEL.md`.


## 2026-11-08 — selected upstream source snapshots archived (PR #169, not yet merged)

- **Memvid v2.0.140** — Apache-2.0, upstream commit `e18fe55494379e2ab7397ce03655e8abbc5e0c31`. Imported curated 22-file / 727,588-byte source/license subset from reviewed PR #155; all source Git blob SHA-1 values matched the pinned upstream commit or current main. Per-file SHA-256 values are retained from upstream manifest but not recomputed in this pass. Excludes binaries, model/filter assets, external dictionaries and third-party dependency source; not a complete/buildable mirror.
- **RAG-Anything v1.4.1** — MIT, upstream commit `0ef67b4d476b66407a03a39e5b17e756fc0aef29`. Imported 17 selected source/docs/tests and retained the previously archived `raganything/parser.py`; all 18 source file Git blob SHA-1s and MIT LICENSE SHA-1 independently matched the exact upstream commit. UPSTREAM-MANIFEST now enumerates all verified files.
- Both are research/reference-only, `ship=false`, excluded from runtime; no dependencies/model weights installed. Whole selected archive SHA-256 remains OPEN, recorded as null in provenance; per-file Git blob evidence is exact.


## 2026-11-08 — PR #131/#125 branch research reconciliation

- Preserved 17 non-duplicate research/spec snapshots and their 103 unique candidate URL refs in INTEL. These documents have a historical snapshot banner and a current main/PR boundary; old status claims are not promoted to live facts.
- `AGENT_RESEARCH_CATALOG_RU.md` was not copied as a parallel source register because all 88 URLs are already in INTEL. Source candidate table links to the origin research docs and marks current-version review pending.
- The Graphify UI Surface bridge is CI-only, deterministic and source-provenanced; no UI runtime code or model calls are introduced by the bridge.
- SECURITY.md is now available for responsible disclosure. Jekyll title/description branding is updated while retaining `jekyll-github-metadata` and source archive exclusions.


## 2026-11-14 — OpenShell sandbox candidate refresh

OpenShell v0.1.8 (2026-11-10) is the current pinned sandbox candidate for Coder. Its tag commit is GitHub-signature verified and the release is Apache-2.0. The acquisition workflow stages only Ubuntu 24.04 x86_64 assets as a temporary Actions artifact with fixed SHA-256 and package/archive checks. It does not install or enable arbitrary shell. The owner host must first be checked for OS, architecture, Docker/Podman/VM support, kernel and resources. v0.1.8 migration caveats: symlink policy paths in writable workspaces fail closed; non-Authorization credential placement needs explicit metadata; Python SDK moved to ai-openshell/sdk-python. OpenHands v1.38.0 was rechecked but is not selected as a primary runtime; its unsandboxed mode grants host filesystem access.

## Landing UI source verification — 2026-11-19

These primary sources informed the responsive/mobile navigation acceptance. They are design and test references, not evidence that aLandi itself passes the criteria.

- **W3C — WCAG 2.2 Recommendation:** https://www.w3.org/TR/WCAG22/ (reviewed 2026-11-19). SC 1.4.10 Reflow (AA) sets the 320 CSS px vertical-content baseline without two-dimensional scrolling except for inherently two-dimensional content. SC 2.5.8 Target Size (Minimum, AA) uses 24×24 CSS px with defined exceptions; SC 2.5.5 Target Size (Enhanced, AAA) uses 44×44 CSS px. aLandi keeps 44×44 as its stronger mobile interaction baseline; do not mislabel it as the AA minimum.
- **W3C WAI — Understanding Reflow:** https://www.w3.org/WAI/WCAG22/Understanding/reflow.html (reviewed 2026-11-19). Use 320 CSS px as a deterministic narrow-layout acceptance width; check information/functionality and avoid page-level horizontal overflow.
- **W3C WAI — Understanding Target Size (Minimum):** https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum (reviewed 2026-11-19). Apply the 24px AA criterion with spacing/equivalent-control exceptions; aLandi's 44px target policy is deliberately stricter for touch usability.
- **Playwright — Emulation:** https://playwright.dev/docs/emulation (reviewed 2026-11-19). Viewport, screen size, user agent and touch can be emulated for repeatable browser tests; this does not replace real iOS Safari or assistive-technology verification.
- **MDN — VisualViewport:** https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport (reviewed 2026-11-19). Mobile visual viewport can shrink or move independently of the layout viewport, including when the on-screen keyboard appears. Prefer progressive event handling and geometry tests over assuming one resize sequence.
- **MDN — VirtualKeyboard API:** https://developer.mozilla.org/en-US/docs/Web/API/VirtualKeyboard_API (reviewed 2026-11-19). Marked limited availability; do not make it a required layout dependency. Keep browser-managed keyboard behavior and VisualViewport fallback.

**Current application of sources:** mobile project/chat row controls were raised from 40px to 44px and a Playwright bounding-box regression was added. The code/test are IMPLEMENTED only after the commit lands on main; test execution and native-device acceptance remain separate verification gates.

- **aLandi mobile navigation follow-up — 2026-11-19:** the 44px baseline is applied to the complete primary sidebar path (Projects/Chats expanders, Create Project/Chat, unassigned filter, Memory disclosure, project/chat selection and row-action menus), not only row controls. Automated geometry coverage spans 320/360/390 CSS px; no test-pass claim until Chromium execution.

## Responsive landing and accessibility source review — 2026-11-19

Reviewed primary upstream references for the current root-app UI package:

- **W3C ARIA Authoring Practices — Modal Dialog Pattern:** https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ — modal content is inert outside the active dialog; Tab/Shift+Tab stay inside; Escape closes; focus moves into the dialog and normally returns to its invoking control. Use these as behavior requirements, not merely visual styling.
- **W3C WCAG 2.2 — Reflow (SC 1.4.10, AA):** https://www.w3.org/WAI/WCAG22/Understanding/reflow.html — vertically scrolling content must reflow at an equivalent width of 320 CSS px without loss of information/functionality or two-dimensional scrolling, except for inherently two-dimensional content.
- **W3C WCAG 2.2 — Target Size Minimum (SC 2.5.8, AA):** https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html — 24×24 CSS px or applicable spacing/equivalent-control exception. aLandi's 44×44 mobile baseline is a stricter product usability target, not the AA minimum.
- **W3C WCAG 2.2 — Error Identification (SC 3.3.1, A):** https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html — detected input errors must be identified and described in text; color alone is insufficient. Keep inline error text programmatically associated with its field and focus the first invalid field on submit.
- **MDN — VisualViewport:** https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport — mobile OSK and pinch zoom can change the visual viewport independently of the layout viewport; observe resize/scroll and measure against visual viewport metrics. Do not rely on VirtualKeyboard API as a universal requirement.
- **Playwright — Emulation:** https://playwright.dev/docs/emulation — device profiles emulate viewport, screen, user agent and touch; this is not native iOS Safari or VoiceOver.
- **Playwright — Locator boundingBox:** https://playwright.dev/docs/api/class-locator#locator-bounding-box — bounding boxes are viewport-relative CSS pixel measurements; combine them with auto-waiting locators and focused assertions to avoid brittle broad snapshots.
- **Context7 Playwright documentation:** resolved /microsoft/playwright; queried Page.setViewportSize, keyboard interaction, toBeFocused, and test.step. Set viewport before navigation when testing initial responsive layout; use web-first assertions for focus and visibility.

**Current application:** nested chat/toolbar/attachment/context/voice menu actions and attachment removal now receive a 44px minimum mobile target. The new 30-point acceptance matrix includes eight widths (320–1440), landscape, visual viewport/keyboard behavior, menus, forms, focus, localization and assistive-technology checks. Added E2E code is IMPLEMENTED only after it lands in main; no browser execution is implied.

## Parallel execution technique — current session

- **Lane A — repository truth/change:** GitHub reads/writes, exact parent SHA, bounded source/test surface, one guarded main update.
- **Lane B — upstream research:** Exa discovers official source pages; Context7 resolves versioned library documentation; findings are deduplicated and recorded here.
- **Lane C — live behavior:** independent TinyFish browser runs for responsive geometry and keyboard/form interactions; start both before waiting, then poll each run while repository inspection continues.
- **Lane D — verification/record:** GitHub Actions exact-HEAD checks and deployment marker, then update NOW/master/INTEL. Do not equate Pages deployment with Chromium E2E or native-device acceptance.
- Parallelize independent reads, research and browser runs. Serialize dependent edits/commits on the latest exact main SHA. Do not launch overlapping writes to the same files or start a replacement browser run after a non-retryable timeout; continue polling the original run ID.


## Native disclosure keyboard behavior — 2026-11-19

- **W3C WAI-ARIA Authoring Practices — Disclosure pattern:** https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/ (reviewed 2026-11-19). Native disclosure activation uses Enter/Space and exposes expanded/collapsed state. Escape-close is an additional aLandi menu policy, not a mandatory APG disclosure key.
- **MDN — HTML details element:** https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details (reviewed 2026-11-19). The boolean open attribute controls visibility and summary labels the disclosure; keep native details semantics rather than presenting it as an ARIA menu.
- **Playwright — Keyboard API:** https://playwright.dev/docs/api/class-keyboard (reviewed 2026-11-19). keyboard.press('Enter'/'Escape') supports deterministic keyboard regression; this does not prove native assistive-technology behavior.


## Keyboard focus and modal acceptance — 2026-11-19

- **W3C WCAG 2.2 SC 2.4.7 Focus Visible (AA):** https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html — every keyboard-operable UI must have a mode where the focus indicator is visible; the indicator must not be time-limited. Check focus against overlays and all themes.
- **W3C WCAG 2.2 SC 2.4.11 Focus Not Obscured (Minimum, AA):** https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html — a focused component must not be entirely hidden by author-created content. Sticky headers/footers and overlays are common failure sources.
- **W3C WCAG 2.2 SC 2.4.13 Focus Appearance (AAA):** https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html — where this enhanced criterion is targeted, indicator area is at least a 2 CSS px perimeter and focused/unfocused contrast change is at least 3:1. Do not label AAA as AA.
- **W3C ARIA APG — Modal Dialog Pattern:** https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ — move focus inside on open, contain Tab/Shift+Tab, close on Escape, return focus to invoker unless workflow justifies another target; aria-modal=true is truthful only when background interaction is actually blocked.
- **W3C WCAG 2.2 SC 2.1.2 No Keyboard Trap:** https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html — every keyboard-entered component needs a keyboard exit path; modal focus containment is acceptable when Escape/close allows exit.

## Browser automation tool capability note — 2026-11-19

- TinyFish run `9b55917e-a96d-4849-be99-c213a82a95c4` returned a static-DOM representation only. It explicitly could not set viewport, execute JavaScript, read `window.innerWidth`, or call `getBoundingClientRect`. Do not use that tool mode for responsive pixel acceptance. Its report that the revision meta was absent is not evidence of an app defect because it could not inspect the live rendered DOM; use the Jekyll artifact check and Playwright live-site workflow.
- TinyFish keyboard run `60646830-6785-4667-a831-37b1ac003db2` yielded partial observations only; do not promote unvisited menu/form flows to pass/fail.
- GitHub `quality-sentinels.yml` provides real Chromium E2E behind `workflow_dispatch` input `run_chromium=true`. The currently available GitHub connector exposes fetch/rerun functions but no workflow-dispatch operation; do not pretend the manual workflow was started. Pages/Graphify success does not imply Chromium tests passed.

## Toolbar disclosure focus return — 2026-11-19

- Outside click on Search/Functions disclosure now closes it and restores focus to its own summary on the next animation frame, while preventing activation of the underlying control. Native `details` semantics remain intact.
- Current DOM has no Language disclosure; language selection is a native select. Avoid stale selector references.

## Mobile safe-area and viewport sizing — 2026-11-19

- **MDN — CSS env() function:** https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/env — `safe-area-inset-top/right/bottom/left` are user-agent values; they can be zero on unobstructed rectangular viewports and positive around non-rectangular display edges or occupied viewport regions. Use a fallback value and retain content inside the resulting safe rectangle.
- **MDN — CSS length / viewport-percentage units:** https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length — `dvh` tracks the dynamic viewport as browser UI expands/retracts; `svh` is the stable small viewport; `vh` currently maps to the large viewport and may extend under expanded browser chrome. `dvh` can resize during scrolling, so avoid expensive layout work on every change.
- **MDN — Viewport concepts:** https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/CSSOM_view/Viewport_concepts — layout and visual viewports differ; an on-screen keyboard, pinch zoom or browser chrome can shrink the visual viewport while the layout viewport remains unchanged. `100dvh` is not a substitute for listening to `visualViewport` when the keyboard changes the visible region.

**Current aLandi application:** modal max-heights subtract safe-area insets; composer/popovers also read `window.visualViewport`. Playwright viewport resizing is a deterministic approximation only; native iOS/Android keyboard and notch verification remain separate.

## iOS input typography — 2026-11-19

- Keep mobile editable controls at 16 CSS px to avoid automatic focus zoom in iOS Safari. Use compact spacing, row density and grouping for visual compactness; do not reduce the input font size to achieve it.
- Project Settings inherits the shared <=640px 16px form rule (`!important`). The earlier local 14px declaration was overridden at runtime; it has been removed to avoid misleading cascade intent. Playwright now asserts exact computed 16px and 44px minimum field height at 320px and 390px.

## RU/EN dictionary integrity — 2026-11-19

- `UI_TEXT.ru` and `UI_TEXT.en` are plain JavaScript object literals. Duplicate keys silently keep the last value and can hide stale copy. The current static markup uses `data-i18n`, `data-i18n-aria-label`, `data-i18n-placeholder` and `data-i18n-title`; each key must exist in both dictionaries. A Playwright static-source regression now enforces uniqueness and coverage.


## Engineering audit source review — 2026-11-19

These references support the proposed migration and analysis techniques; they do not authorize a vendor adoption or prove aLandi implementation.

- **LaunchDarkly — Performing multi-stage migrations with migration flags:** https://launchdarkly.com/docs/guides/flags/migrations (reviewed 2026-11-19). The documented migration stages distinguish the authoritative read source from write destinations: old-only, dual-write with old authority, shadow reads, new authority while retaining rollback writes, ramp-down, then new-only. Applied here as an architectural pattern for `multiAgentEnabled` → `deepResearchMethod`; no LaunchDarkly SDK, account, dependency or feature flag service is proposed.
- **Knip — Entry Files:** https://knip.dev/explanations/entry-files (reviewed 2026-11-19). Knip builds reachability from entry files; more complete entry coverage yields a more complete graph. The generated Jekyll HTML / inline scripts need an explicit extraction/entry strategy before a module-oriented JS analyzer can reason about browser consumers.
- **Knip — How Knip works:** https://knip.dev/explanations/how-knip-works (reviewed 2026-11-19). The report is only as complete as its entry graph; missing entries can cascade into false unused findings. A report-only inline-script audit must therefore preserve HTML/global/dynamic event consumers and show uncertainty rather than auto-delete.
- **Knip — Configuration / Compilers:** https://knip.dev/reference/configuration (reviewed 2026-11-19). Custom compilers are available for non-standard file formats and are configured in JavaScript/TypeScript config; evaluate extraction of built HTML into deterministic JS inputs before adopting a compiler or Knip in this repository. No package installation is proposed.

**Repository-specific application:** `.github/workflows/dead-code-check.yml` currently runs Vulture only on `gateway observability`; `index.md` is not in its trigger filter. The planned JS pass is separate, report-only, and must be validated against fixtures for dynamic browser references before it influences cleanup.

### Accessibility sources — root keyboard and contrast package (2026-11-19)

- **W3C — WCAG 2.2 Understanding SC 1.4.3 Contrast (Minimum):** https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html — normal text requires 4.5:1; large text 3:1. The explanatory page is informative; conformance requires applying the normative criterion and evaluating actual rendered foreground/background pairs.
- **WAI-ARIA APG — Button Pattern:** https://www.w3.org/WAI/ARIA/apg/patterns/button/ — native button semantics and keyboard activation are preferred; toggle buttons expose state with `aria-pressed`, and their label should remain stable when the control toggles a persistent setting. aLandi theme toggle uses action-oriented name plus current state.
- **MDN — prefers-reduced-motion:** https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion — use the OS preference as a baseline; preserve a user-selected reduced/off mode and avoid assuming motion is acceptable.
- **Disposition:** design/implementation guidance only. No claim of WCAG conformance or screen-reader verification from source review or Playwright assertions alone.



## Dynamic status announcements and voice capture lifecycle — 2026-11-20

- **W3C — WCAG 2.2 Understanding SC 4.1.3: Status Messages:** https://www.w3.org/WAI/WCAG22/Understanding/status-messages — status updates about waiting, progress, success or errors that do not change context must be programmatically determinable so assistive technologies can announce them without moving focus. The guidance explicitly cautions against unnecessarily interrupting the user's current activity.
- **W3C — ARIA22: Using role=status to present status messages:** https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22.html — `role="status"` has implicit polite live-region semantics and atomic announcement intent; W3C notes some environments may not treat it as atomic by default, so explicitly test whether `aria-atomic="true"` is needed for the whole status string. This is a sufficient technique, not the only way to conform.
- **MDN — MediaRecorder.stop():** https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/stop — stopping sets recorder state to inactive, then queues `dataavailable` and `stop` events. Cancellation tests must distinguish stopping capture from the later stop-event cleanup path.
- **MDN — MediaRecorder stop event:** https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/stop_event — the stop event follows dataavailable, so final captured data may still be delivered; discard/cancel logic must not accidentally submit that Blob.
- **MDN — MediaStreamTrack.stop():** https://developer.mozilla.org/en-US/docs/Web/API/MediaStreamTrack/stop — calling stop marks that track ended immediately, but does not guarantee the shared physical source stops if another track still uses it. Test the app-owned track lifecycle rather than assuming exclusive microphone ownership.
- **Application relevance:** `#searchStatus`, `#projectSourcesStatus` and `#voiceRecordingStatus` already expose polite status semantics. The 2026-11-20 locale slice preserves the full dynamic message across RU/EN changes without moving focus or re-running work; the mock MediaRecorder regression checks active state during locale change and explicit stop on cancellation. Browser execution and actual screen-reader/native microphone verification remain open; no WCAG conformance claim is made.

## 2026-11-20 — aNoteBooki, AgentRun and connector contracts: official upstream recheck

### aNoteBooki / source-grounded notebook parity (research only; no route or runtime implied)

- **Google Gemini Notebook Help — Create a notebook:** https://support.google.com/gemininotebook/answer/16206563?hl=en — notebooks are independent source collections; Chat answers from notebook sources, while Studio creates separate artifacts. Documented Studio types include notes, Audio/Video Overviews, mind maps, reports, data tables, flashcards/quizzes, slide decks and infographics. Source selection/add/remove and labels are first-class navigation concepts. Exports to Docs/Sheets are copies; later edits and sharing permissions do not synchronize back.
- **Google Gemini Notebook Help — Use chat:** https://support.google.com/gemininotebook/answer/16179559?hl=en — users select which sources participate; answers cite source passages, citation chips navigate to the quoted context, and the product intentionally grounds chat in notebook sources rather than general creative chat.
- **Google Gemini Notebook Help — Sources:** https://support.google.com/gemininotebook/answer/16215270?co=GENIE.Platform%3DDesktop&hl=en — a source is an imported copy or auto-synced source; supported source classes include documents, web URLs, public YouTube, audio, images, ebooks and notes. Removing/updating a source does not retroactively update already generated Studio artifacts; imported Drive access can become unavailable if permissions are lost.
- **Google Gemini Notebook Help — Notes:** https://support.google.com/gemininotebook/answer/16262519?hl=en — notes are sources: they can be selected for Q&A, cited by passage and included in artifact generation. This is a useful pattern for aLandi's future SourceRecord/BlockRef model.
- **Google Gemini Notebook Help — Audio Overview:** https://support.google.com/gemininotebook/answer/16212820?hl=en — audio generation runs in the background and offers different editorial formats; output can contain inaccuracies/glitches and requires edit rights. Treat as a future artifact workflow, not as proof of an existing aLandi audio runtime.
- **Naming note:** current official Google pages use “Gemini Notebook” (formerly NotebookLM). Feature comparison is behavioral inspiration only; do not copy closed-source implementation or imply parity. Official help explicitly warns that mobile apps may have feature limitations.
- **aLandi disposition:** keep aNoteBooki as the owner-named studio. Its future feature map should prioritize source selection, source-grounded chat with passage citations, editable notes as sources, artifact provenance, background jobs, explicit export-copy semantics, and source/artifact invalidation. No aNoteBooki route/runtime was implemented in this research pass.

### Agent orchestration and durable execution (architecture guidance only)

- **OpenAI Agents SDK — Handoffs:** https://openai.github.io/openai-agents-python/handoffs/ — handoffs are explicit control transfers represented as tools to specialized agents; a handoff remains within one run. This is not the same as showing a role label or sequentially prompting one model.
- **OpenAI Agents SDK — Guardrails:** https://openai.github.io/openai-agents-python/guardrails/ — input/output guardrails and tool guardrails have different scopes. Tool guardrails are needed when checks must apply to each custom function invocation; agent-level input/output guards alone do not wrap every internal tool action.
- **OpenAI Agents SDK — Tracing:** https://openai.github.io/openai-agents-python/tracing/ — traces/spans can record model generations, tool calls, handoffs, guardrails and custom events with start/end times and parent-child lineage. This is an observability model, not permission to expose hidden reasoning or sensitive payloads.
- **LangGraph — Persistence:** https://docs.langchain.com/oss/python/langgraph/persistence — checkpoints persist thread-scoped graph state for continuity, fault tolerance and human review. Thread identity and checkpoint selection determine whether a run starts new work, resumes, or replays.
- **LangGraph — Interrupts:** https://docs.langchain.com/oss/python/langgraph/interrupts — durable human approval requires a checkpointer and stable thread ID. Resume re-enters the interrupted node from its beginning; code before the interrupt may run again, so side effects must be idempotent or delayed until after approval.
- **LangGraph — Checkpointers:** https://docs.langchain.com/oss/python/langgraph/checkpointers — durability modes trade latency for crash-recovery guarantees; a durable production checkpointer and explicit thread IDs are required for real resume semantics.
- **aLandi disposition:** AgentRun remains a single-worker, feature-off prototype. Future true subagents require independent worker/model calls, typed handoffs/DAG, per-tool guardrails, durable checkpoints, idempotent side effects, approval/resume/cancel/deadline semantics, and trace lineage. Do not add LangGraph or OpenAI Agents SDK as dependencies without a versioned bake-off against the existing SQLite DAG and explicit provider/runtime decisions.

### Connector / MCP security contract

- **MCP specification — Tools:** https://modelcontextprotocol.io/specification/2025-11-25/server/tools — tools are model-discoverable, but the spec recommends a human who can deny invocations, clear UI indicators, and confirmation for sensitive operations. Servers validate inputs, enforce access controls, rate-limit and sanitize outputs; clients should show tool inputs before sensitive calls and audit tool use. Tool annotations are untrusted unless the server is trusted.
- **MCP specification — Authorization:** https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization — HTTP authorization uses bearer headers, not query-string tokens; request minimum scopes and validate audience/token lifecycle.
- **MCP specification — Elicitation:** https://modelcontextprotocol.io/specification/2025-11-25/client/elicitation — sensitive credentials must not be requested through form-mode elicitation; URL-mode flows require explicit consent and careful display of the target domain. Clients must not prefetch elicitation URLs or open them without consent.
- **aLandi disposition:** Connectors must be a real permissioned registry, not decorative integration tiles. Every connector needs source identity, tool schema, requested scopes, user approval/deny/revoke, argument preview for sensitive actions, timeout/rate limits, safe output handling, audit lineage and cleanup. Tool descriptions/annotations/returned content are untrusted data, never authority.

### Browser acceptance method

- **Playwright — Browser contexts:** https://playwright.dev/docs/browser-contexts — each test gets isolated storage/cookies/context; use separate contexts when multi-user state matters.
- **Playwright — Emulation:** https://playwright.dev/docs/emulation — viewport, device, touch, locale and color scheme can be controlled explicitly; report the configured dimensions rather than infer them.
- **Playwright — Assertions:** https://playwright.dev/docs/test-assertions — use retrying locator assertions for asynchronous UI state instead of fixed sleeps.
- **aLandi disposition:** use Playwright for deterministic responsive/interaction acceptance; TinyFish is useful for public-site reconnaissance but does not replace exact viewport geometry or the Chromium suite. No browser suite is claimed by this source review.

## 2026-11-20 — Landing performance measurement contract (P0.19 research)

- **web.dev — Web Vitals:** https://web.dev/articles/vitals — Core Web Vitals currently center on LCP, INP and CLS; good thresholds are LCP ≤2.5s, INP ≤200ms and CLS ≤0.1, evaluated at the 75th percentile and segmented by mobile/desktop.
- **web.dev — Core Web Vitals workflows:** https://web.dev/articles/vitals-tools — field data is the best measure of actual user experience; Lighthouse is lab diagnostics under predefined conditions and must not be presented as field Core Web Vitals. CrUX/PageSpeed Insights may be absent for low-traffic origins.
- **web.dev — Field measurement best practices:** https://web.dev/articles/vitals-field-measurement-best-practices — use percentiles/distributions, not averages; segment mobile and desktop; consider p90/p95 to understand slower devices/networks.
- **Chrome Developers — JavaScript execution time:** https://developer.chrome.com/docs/lighthouse/performance/bootup-time — JavaScript payload adds network, parse/compile, main-thread execution and memory cost; reduce unused code only after consumer review.
- **Chrome Developers — Main-thread work:** https://developer.chrome.com/docs/lighthouse/performance/mainthread-work-breakdown — HTML/CSS parsing, JS parsing/evaluation and user events share the renderer main thread; diagnose long tasks before applying code splitting or workers.
- **Lighthouse CI — static sites and filesystem reports:** https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/configuration.md — collect.staticDistDir can audit a built static site without starting a backend; upload.target=filesystem keeps reports local to the CI job rather than publishing temporary public reports. Assertions can be warning-only or blocking.
- **aLandi disposition:** current AST report provides static payload/parse/AST inventory only; it is not a Lighthouse score, field Web Vitals or runtime benchmark. A one-run mobile Lighthouse CI baseline is now configured against generated _site with filesystem-only output and no public report upload; only after a stable baseline should budgets be introduced. Do not fail builds on uncalibrated thresholds.

- **Pinned CI baseline package:** @lhci/cli 0.16.1 (Apache-2.0, Node >=22.19, Lighthouse 13.6.0); npm registry SHA-512 integrity: sha512-Vh3z9Xkcs4ULrl62NTF9a+c9HL9teyD+dq3TueG4p4oo9ypYbPBb3Ht4YvxHzOyr31rFaiuHqdphpnVZs5SXQw==. CI-only install; reports target filesystem and are not uploaded to public temporary storage. One mobile lab run is advisory, not field CWV and not a release gate.


## 2026-11-21 — targeted upstream freshness check for Offline Core / Coder / training

Official release-page snapshot reviewed for planning only; do not blindly update pinned runtime artifacts. Re-run compatibility, license, architecture and regression checks before changing any lock:

- **Ollama:** official releases show stable `v0.40.16`; `v0.40.17-rc0` appears as a release-candidate entry, so keep current lock `0.40.16` until a stable release and target-platform validation are confirmed. https://github.com/ollama/ollama/releases
- **llama.cpp:** upstream release page shows `b12249` as a pre-release (10 Nov 2026). Treat as a challenger, not an automatic production upgrade; compare exact commit/build backend, tool-call/template compatibility and Qwen3.5 image/projector support. https://github.com/ggml-org/llama.cpp/releases
- **PEFT:** official stable release `v0.21.3` (13 Nov 2026). Candidate for adapter training; compatibility with the chosen Transformers/TRL/base-model versions still needs a pinned environment smoke. https://github.com/huggingface/peft/releases
- **TRL:** official release `v1.17.1` (30 Oct 2026). Supports an expanding set of SFT/preference recipes, but large multi-GPU examples do not imply feasibility on the planned 8-GB VPS. https://github.com/huggingface/trl/releases
- **OpenHands:** official platform release `v1.40.0` (12 Nov 2026). Candidate reference for coding workflow UX/SDK patterns only; do not adopt the full platform as a runtime dependency without isolation, resource and licensing review. https://github.com/All-Hands-AI/OpenHands/releases
- **gVisor:** official release `20261116.0` (17 Nov 2026), including recent sandbox hardening changes. Candidate sandbox runtime; target kernel, cgroup, filesystem and nested virtualization compatibility must be tested before choosing it over OpenShell/Firecracker. https://github.com/google/gvisor/releases

**Disposition:** current `models/runtime-stack.lock.json` remains pinned to Ollama `0.40.16`; the acquired OpenShell `v0.1.8` artifact is staged only and expires 2026-12-05. No production install, model activation, VPS mutation or dependency upgrade was performed. The current acquisition runs on 2026-11-21 verified the downloaded auxiliary model/runtime caches and license/provenance gate; they remain Actions artifacts, not installed services.


## 2026-11-25 — Owner source sweep, brand system, free-first hosting and visual/runtime candidates

**Status policy:** this section records a deduplicated intake of the owner's list. A name in this table is not an approval to install, copy code, download weights, or expose a product capability. Use COPY / ADAPT / INSPIRE / DEFER / REJECT only after exact repository/version, complete source and model/data license, notices, security advisories, runtime, resource, privacy, telemetry, offline closure and rollback have been checked. Several owner-supplied names are ambiguous; preserve their wording until a canonical project URL is identified.

### Primary-source findings that affect decisions

- **Tiffany Blue®:** Tiffany states that the color has been a registered trademark since 1998 and that “1837 Blue” is a proprietary Pantone color created exclusively for Tiffany and not publicly available as a standard swatch. Do not use an internet-guessed hex as the aLandi logo color or claim official equivalence. Sample the actual owner-provided aLandi emblem asset and document its contrast pairs. Source: https://press.tiffany.com/our-story/tiffany-blue/
- **WCAG 2.2:** ordinary text contrast ≥4.5:1; large text ≥3:1; color must not be the only visual cue. Source: https://www.w3.org/TR/WCAG22/
- **Motion safety:** W3C SC 2.3.3 (AAA) says interaction-triggered non-essential animation can be disabled; guidance recommends respecting prefers-reduced-motion or providing a global control. Use short restrained transitions and no essential state conveyed only by animation. Source: https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions
- **GoogleChrome Modern Web Guidance:** maintainer source says project code Apache-2.0 and guides CC-BY-4.0; guides cover modern browser behavior, a11y, performance and offline local retrieval. The CLI documents telemetry, so do not add the CLI as a runtime dependency; prefer reviewed guides/local snapshots and assess telemetry before developer-tool use. Sources: https://github.com/GoogleChrome/modern-web-guidance and https://github.com/GoogleChrome/modern-web-guidance-src . Initial disposition: INSPIRE / selectively ADAPT for P0/P1 browser, keyboard, forms, animation and responsive eval.
- **GitHub Pages free plan and policy:** Pages is available for public repositories on GitHub Free, but official limitations state that Pages is not intended/allowed as free hosting for online business, e-commerce or a website primarily facilitating commercial transactions or commercial SaaS. Keep aLandi Pages as the free static client/landing under its current allowed use; before monetizing/positioning the site as hosted SaaS, re-check policy and choose compliant hosting. It is not an inference/runtime host. Source: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- **Google Cloud Free Trial:** new customers may receive $300 Welcome credit for 90 days, with restrictions. During a non-billable trial, VMs cannot use GPUs; when credit is exhausted or 90 days elapse, trial resources stop unless the owner upgrades. Google's documentation also lists restrictions on using the $300 credit for some Gemini/managed generative AI services for signups/upgrades on or after 2026-11-16. Treat this as temporary evaluation credit, not free perpetual compute or the default offline host. Sources: https://cloud.google.com/signup-faqs and https://docs.cloud.google.com/free/docs/free-cloud-features
- **Oracle Cloud:** the current Free Tier page advertises a US$300 trial credit for 30 days, and separate Always Free resources; the A1 allowance is up to 2 OCPUs / 12 GB memory per tenancy, subject to region/shape limits and capacity. Candidate for lightweight CPU services or orchestration tests only, not assumed GPU or guaranteed availability. Sources: https://www.oracle.com/cloud/free/ and https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm
- **Anthropic Skills:** official anthropics/skills repository contains SKILL.md-based examples; many are Apache-2.0, but inspect the exact skill folder and embedded assets before copying. Disposition: INSPIRE / selective ADAPT for Skill Library conventions. Source: https://github.com/anthropics/skills
- **NVIDIA Auto-ontology:** official repository is NVIDIA/auto-ontology, Apache-2.0. It is a complete ontology product stack with Postgres/pgvector, Next.js/FastAPI services, model endpoint roles and source connectors; not a lightweight drop-in library. Reuse semantic concepts (certified terms, relationships, lineage, answerability) as INSPIRE; do not adopt its full stack without an ADR, privacy/PII review, dependency/RAM profile and offline replacement for hosted model endpoints. Source: https://github.com/NVIDIA/auto-ontology
- **Maxun:** upstream describes a self-hostable visual website-to-API/web automation product and uses AGPL-3.0. Candidate reference for permitted web research automation only; inspect copyleft obligations and isolate browser/network permissions before any code reuse. Source: https://github.com/getmaxun/maxun
- **MOSS-TTS v1.5:** upstream model page says 31 languages, zero-shot voice cloning and Apache-2.0; the current public HF repository listing is about 17 GB. Research candidate for larger hardware, not a small Offline Core dependency or an 8-GB default. Require exact model/config hashes, full data/voice terms, target-device benchmarks and RU/EN/TH listening evaluation. Sources: https://www.moss.cn/en/models/moss-tts and https://huggingface.co/OpenMOSS-Team/MOSS-TTS-v1.5
- **Chatterbox:** upstream README says the project was retired in August 2026; the public code remains MIT but is no longer maintained or supported. Keep as historical benchmark/research material only; do not select as a production voice dependency without an explicit maintenance fork and security owner. Source: https://github.com/resemble-ai/chatterbox
- **Google Flow Music:** resolved to Google's official online music-creation product. Requires age 18+, supported region and Google Account; free signup exists, but additional credits/generations require a paid Flow/Google AI plan. **INSPIRE only** for creation workflow; not an open/local model or aLandi dependency. Source: https://support.google.com/flow/answer/17083868 .
- **Nemotron Transcribe:** NVIDIA public NIM/model information identifies a GPU-oriented model family; software/container terms and model-weight terms are distinct. Candidate only for a future GPU host, not the planned small CPU/server package. Source: https://build.nvidia.com/nvidia/nemotron-speech-streaming-asr (verify exact SKU/release before selection).
- **MAI Image 2.7:** Microsoft announced MAI Image 2.7 and 2.7 Flash on 2026-11-17; public preview runs through Microsoft Foundry with published per-image pricing. No downloadable local weights were confirmed in this review. Treat as an optional online endpoint, not Offline Core. Source: https://microsoft.ai/news/introducing-mai-image-2-7/\n- **Qwen-Image 2.1 and ACE-Step 1.5:** owner-provided candidates need exact immutable release, code license, weight license, dataset terms, inference runtime and hardware profile checked independently. Do not assign one blanket license to code and checkpoints. Sources: https://github.com/QwenLM/Qwen-Image and https://github.com/ace-step/ACE-Step-1.5 (confirm tag/branch and asset terms before caching).
- **Ollama API:** keep the current private local Ollama route as baseline until a measured alternative wins. Official API docs distinguish local localhost:11434 from cloud routes; cloud API use requires a key. Source: https://github.com/ollama/ollama/blob/main/docs/api/introduction.mdx

### Owner-supplied source list — deduplicated intake and disposition

| Owner wording / project | Current catalogue state | Initial disposition / next gate |
|---|---|---|
| elephant-goldfish-model | Already catalogued | Recheck exact upstream/version/license for a specific graph/ontology slice; do not duplicate |
| NVIDIA/auto-ontology | Official repository confirmed: Apache-2.0. Full stack includes database/pgvector/FastAPI/web/MCP and external model/API options. | INSPIRE ontology concepts only; do not import its full stack. Validate data scope, PII detection, DB isolation and offline model substitution before bounded ADAPT |
| GoogleChrome/modern-web-guidance-src | Already catalogued; official repo and guide license reviewed above | INSPIRE / selective ADAPT for P0/P1, no runtime CLI dependency |
| Anthropic/skills | Source-validated | INSPIRE / selective ADAPT Skill Library; per-skill license and script review |
| Freebuff | CodebuffAI/freebuff; Apache-2.0; TypeScript/Bun monorepo | INSPIRE only for agent workflow; do not send private prompts/files: README says prompts/messages may be used for ad personalization and feature/provider-specific training; exact dependency tree/security review required before any code reuse |
| Storybook | Not yet recorded as pinned candidate | INSPIRE candidate for component states/visual interaction tests; review license, test setup and vanilla-JS applicability |
| Zonos 3 | Ambiguous label/version | CANDIDATE for multilingual TTS; identify exact repository/model and separate code/weights/data licenses |
| MAI Image 2.7 | Microsoft AI official launch (2026-11-17): public preview via Microsoft Foundry; priced service, no local weights/offline runtime verified | CANDIDATE for optional online image tool only; confirm region, price, retention and API contract |
| Polity | Multiple identities: polityhq.ai (hosted invite pilot), abkhur/polity (alignment sandbox, no LICENSE found), Open Agent Polity (remote hosted MCP) | CANDIDATE / INSPIRE only pending owner identity; do not connect hosted MCP or send prompts without explicit privacy/security review |
| Maxun | Source validated; AGPL-3.0 | INSPIRE / isolated ADAPT only after legal review; isolate browser permissions |
| SenseNova-Loop-9B | sensenova/SenseNova-Loop-9B; Apache-2.0; 9B; official GGUF/AWQ | DEFER as optional larger model: Q4_K_M ~5.82 GB, Q5_K_M ~6.67 GB, Q8_0 ~9.8 GB, BF16 ~18.4 GB; 4-bit multimodal 256K context ~15 GiB GPU. Not the small offline core; no hosted inference provider found; do not download now |
| furkankly/zoetrope | GitHub repo; v0.2.0; MIT; Rust/TUI + browser WASM | INSPIRE for read-only live agent graph, event-indexed timeline, replay and honest per-agent status. Transcript formats are undocumented/internal to Claude Code and Codex; don't depend on them as aLandi event schema or copy runtime wholesale |
| h9zdev/WireTapper | Windows wireless OSINT passive radio-device discovery; no LICENSE file found at checked ref | REJECT for aLandi agent/coding workflow: unrelated domain and no reuse license verified; do not import or download |
| WanGP | Exact target/version not yet accepted | CANDIDATE for media workflow UX only after repo, license, model ecosystem and security checks |
| LFM3-Omni | Exact model card/version not yet pinned | CANDIDATE for multimodal/voice; verify publisher, weights, languages and CPU/RAM |
| Open Generative AI | Anil-matcha/Open-Generative-AI; MIT at root; Next 15 / React 19 monorepo; 600+ hosted model workflows via MuAPI | INSPIRE only for media-studio UX; not offline, no content filters, API-dependent, white-label is paid; audit all submodules/dependencies before any reuse |
| OpenCut | Multiple similar projects/name ambiguity | CANDIDATE; resolve official repository and license before considering reuse |
| Nemotron Transcribe | Source family noted above | DEFER for current small host; GPU/resource/license gate first |
| VibeVoice ASR | Already catalogued; current note says published language set does not cover Russian/Thai | INSPIRE / optional non-RU helper only, not primary RU/TH speech |
| Qwen-Image 2.1 | Candidate; exact artifact/terms not pinned | CANDIDATE for optional image generation/editing; not core/offline default |
| Krea 2 | Product/version ambiguous and likely service-dependent | CANDIDATE; verify API, model terms, cost and retention; no cloud dependency for offline mode |
| MOSS-TTS v1.5 | Source validated above; ~17 GB listed | CANDIDATE for larger hardware, not default 8-GB artifact |
| ChatterBox | Upstream marked retired/unmaintained since Aug 2026 | DEFER / historical benchmark, not a maintained production runtime |
| ACE-Step 1.5 | Official source candidate | CANDIDATE for optional music generation; verify model/weight/dataset license and hardware |
| Google Flow Music | Online service, account/region/credit constraints | INSPIRE only for workflow; no local runtime assumption |
| KnifeLemon/Filee | Already catalogued; Filee v2.5.0 reviewed as MIT desktop-converter reference | ADAPT bounded conversion pipeline after current tag/platform checks; preserve staging/cancel/cleanup |
| voyager-crew/voyager | Already catalogued; prior note records GPL-3.0 | INSPIRE only; no direct code copy absent compatible license decision |
| code-yeongyu/oh-my-openagent | Already catalogued; prior license analysis rejects direct reuse under Business Use License | REJECT direct copy; inspect patterns only if terms allow |
| dsh-our-free-model | Already catalogued | INSPIRE provider catalog/probe patterns only; public free gateways must not receive private prompts by default |
| storytold/craft-anything | Already catalogued; early-alpha inspection/rebuild tooling | DEFER / dev-only isolated study; legal review, sandbox and generated-code tests first |
| enwik9 / Wikipedia | enwik9 is Hutter Prize's fixed 1 GB English Wikipedia XML sample; zipped source ~300 MB, not a 20 MB offline encyclopedia. Kiwix offers mini/nopic/maxi ZIM variants; English mini remains multi-GB, small tens-of-MB editions are small-language/topic/old snapshots | DEFER enwik9 as general knowledge pack; ADAPT Kiwix ZIM packaging/reader patterns; choose curated topic/mini corpus only after exact size, freshness, language and license check |
| Lynx | Likely ByteDance/lynx personalized image-to-video model, Apache-2.0, based on Wan2.1-T2V-14B; also distinct LYNX-ALPHA offensive-security model exists | DEFER ByteDance Lynx to optional video generation (large GPU/model); REJECT LYNX-ALPHA for aLandi general assistant/coder. Confirm intended identity before any model use |
| chrome-devtools-mcp | Already mapped | INSPIRE / developer-only; never grant production browser DevTools privilege |
| AG-UI protocol | Already mapped; event semantics inform current durable-event projection | ADAPT protocol concepts only; current aLandi event journal remains canonical absent ADR/eval |
| VoxCPM2 | Already catalogued as deferred; request on 2026-11-25 reopens source research | REOPENED CANDIDATE, research only until exact license/size/runtime/language tests; do not install |
| Memorilla | Already catalogued; documented training workflow targets H100 80-GB CUDA | RESEARCH candidate only, not the planned 8-GB host |
| Magic UI | Not yet recorded as pinned source | INSPIRE candidate for motion patterns; review license and React/Tailwind runtime cost |
| shadcn UI | Already mentioned as structural reference | INSPIRE only; retain vanilla implementation absent measured migration decision |
| UI Verse | Community catalog name not pinned | CANDIDATE; inspect each component license/provenance |
| animejs | Not yet pinned | CANDIDATE for isolated motion prototype; prefer CSS/Web Animations unless sequencing proves value |
| Kiri | Multiple projects: Yeshwanthyk/kiri (local agent control plane, no LICENSE found); t09tanaka/kiri (MIT, macOS-only terminal); CAPHTECH/kiri (MIT MCP code-context); Nwokike/kiri-code (MIT but archived 2026-05-24, WebContainers/Pyodide browser IDE); libracoder/kiri (Apache-2.0 container runtime); LeeCheneler/kiri (prior candidate) | INSPIRE selectively: local agent control-plane UX, code context retrieval and browser sandbox patterns; no single “Kiri” dependency until owner confirms exact one and full compatibility/security review |
| Astryx | Already present in P0/P1 candidate map | INSPIRE candidate; select task-specific patterns, not wholesale runtime |
| Needle 2 | Already present; general multilingual use deferred pending schema/lifecycle tests | DEFER as general model; constrained isolated extraction/tool JSON benchmark only |

### Follow-up source intake order

1. P0/P1: actual emblem sampling, Modern Web Guidance, Storybook, shadcn/Magic UI/UI Verse, animejs; compare native implementation against one optional animation library and a11y/responsive goldens.
2. P1/P3: Anthropic Skills, AG-UI, existing AgentRun event contracts, NVIDIA AutoOntology, Voyager / Oh My OpenAgent / DSH / Craft Anything license and boundary review.
3. P4/P5: Filee converter patterns, W enwik9/Wikipedia corpus feasibility, local file APIs, artifact cache and offline closure.
4. P6: MOSS-TTS, LFM3-Omni, Zonos 3, VibeVoice, Chatterbox, VoxCPM2, Nemotron Transcribe; exact RU/EN/TH WER/naturalness, model size, voice consent, runtime, licenses, hardware and real-device tests.
5. Optional multimodal generation: Qwen-Image 2.1, MAI Image 2.7, WanGP, Krea 2, OpenCut, ACE-Step 1.5 and Google Flow Music; keep cloud-only services outside offline core.
6. P7/P8: provider catalogs, zero-cost reachability, free-tier terms, data retention, hosting trial limits and owner cost/region gates.

**Acquisition rule:** do not bulk-download this list. Download only artifacts chosen for a named acceptance test, pin SHA-256/size/license/source/target, verify offline closure, and keep the biggest main model owner-supplied. The source sweep is not a claim that any new model, provider, framework or image asset has been installed.



## 2026-11-25 — UX benchmarks and compact offline coding references

These are source-validated design references, not approved dependencies or permission to copy proprietary code. Recheck exact upstream versions, license/NOTICE, security advisories and runtime fit before any reuse.

- **Cursor Agent UX — INSPIRE only:** current official docs describe codebase exploration/search, multi-file edits, terminal/test execution, diff review, checkpoints/restore, Plan/Ask/Debug modes and delegated subagents. Translate only the workflow ideas into aLandi's existing Coding Project, sandbox, explicit approvals, diff-first changes and owner-controlled execution. Do not copy proprietary implementation or assume Cursor Cloud Agents are an offline/local dependency. Sources: https://cursor.com/help/ai-features/agent ; https://cursor.com/docs/agent/overview ; https://cursor.com/docs/cli/using
- **ComfyUI graph/workflow UX — INSPIRE only:** official docs describe a node-based application and typed workflow graph; saved frontend workflow and API execution payload are distinct formats. Useful for a future visual pipeline editor with typed nodes/edges and explicit run state, not a reason to add ComfyUI to the core or represent every task as a graph. Code/runtime license, custom-node ecosystem, model licenses, security and hardware profile require separate review before COPY/ADAPT. Sources: https://docs.comfy.org/ ; https://docs.comfy.org/development/api-development/workflow-api-format ; https://github.com/Comfy-Org/ComfyUI
- **Zeal / Dash-compatible docsets — CANDIDATE / INSPIRE:** Zeal is an offline documentation browser; upstream repository metadata declares GPL-3.0-or-later, and its desktop build depends on Qt 6/WebEngine plus other native components. Treat its docset packaging/search concept as a reference for compact coding/API reference packs; do not embed or copy the Zeal runtime into the browser app without a deliberate copyleft and platform review. Each docset's content has its own license and redistribution terms. Sources: https://github.com/zealdocs/zeal ; https://zealdocs.org/ ; https://doc2dash.hynek.me/en/stable/
- **NotebookLM → Gemini Notebook naming:** Google's current product page uses “Gemini Notebook” (formerly NotebookLM); retain NotebookLM as the owner's UX shorthand only. Compare source-grounding, source selection and derived artifacts behaviorally; do not imply parity, reuse a closed service as a runtime dependency, or send private notebook data to it. Source: https://workspace.google.as/products/gemini-notebook/



### P1.5 follow-up — project-scoped browser workspace persistence (2026-11-28)
- **T3 Code v0.1.11** — pinned stable tag reviewed as an architectural reference. The upstream repository/root LICENSE identify the project code as MIT; no upstream source code, third-party dependency or brand asset was copied. **Verdict: ADAPT** the ownership boundary between project state, execution provider and client, along with durable project-scoped event/recovery contracts; do not adopt its full desktop/Electron runtime or unrestricted execution defaults. Sources: https://github.com/pingdotgg/t3code/tree/v0.1.11 ; https://github.com/pingdotgg/t3code/blob/v0.1.11/LICENSE ; https://t3code.atomgit.com/en/internals/01_architecture.html
- **MDN File System API / FileSystemHandle** — directory handles can be structured-cloned into IndexedDB in supporting browsers; persistence does not grant permission. Query permission on revisit and request it only from a user gesture. A browser handle is not a sandbox. **Verdict: ADAPT** the native browser handle lifecycle, not source code. Sources: https://developer.mozilla.org/en-US/docs/Web/API/File_System_API ; https://developer.mozilla.org/en-US/docs/Web/API/FileSystemHandle/queryPermission ; https://developer.mozilla.org/en-US/docs/Web/API/FileSystemHandle/requestPermission
- **uv / pip offline installation guidance** — `uv --offline`, `--no-index` and `--find-links` constrain resolution to cached/local artifacts but do not prove no process network egress. **Verdict: INSPIRE** future P5 packaging: pinned artifacts, SHA-256 verification, full dependency closure and validation in a genuinely network-disabled namespace/container. No dependency or model was downloaded or added in this slice. Sources: https://docs.astral.sh/uv/reference/cli/ ; https://docs.astral.sh/uv/concepts/cache/ ; https://pip.pypa.io/en/stable/cli/pip_install/


### P5.7 — Browser storage and offline shell UX (2026-11-28)
- **MDN StorageManager.persist() / estimate()** — persistent storage is a browser decision; `persist()` can be denied, and `estimate()` returns approximate usage/quota rather than guaranteed capacity. **Verdict: ADAPT** feature detection, an explicit user-gesture request and honest diagnostics; do not auto-request or treat the grant as backup/durability. Sources: https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist ; https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/estimate
- **MDN Service Worker guide** — installation populates a versioned cache; a page may need reload before it is controlled and an update may wait while older pages remain open. **Verdict: ADAPT** distinguish registration from current-page control and avoid promising offline access before a successful install/cache fill. Source: https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers

## 2026-11-28 — Owner 26-point source reconciliation

The 26-point owner request is mapped to P0–P8 in the master plan §0.6. The list below records whether each item was already present in the source register; it does not imply adoption or installation.

- **Already recorded with a primary-source note or prior review:** Anthropic/skills; elephant-goldfish-model; NVIDIA/auto-ontology; GoogleChrome/modern-web-guidance-src; Storybook (candidate only); Maxun; MOSS-TTS v1.5; Chatterbox (retired/defer); Nemotron Transcribe; VibeVoice ASR; Qwen-Image; MAI Image 2.7; ACE-Step 1.5; Filee; Voyager; oh-my-openagent (direct reuse rejected by license); dsh-our-free-model; Craft Anything (isolated dev-only); Chrome DevTools MCP; AG-UI; Memorilla; Magic UI; shadcn; UI Verse; animejs; Kiri; Astryx; Needle 2; Wikipedia/enwik9; Zonos 3; LFM3-Omni; WanGP; OpenCut; Krea 2; VoxCPM2.
- **Resolved in the 2026-11-28 follow-up:** Freebuff = CodebuffAI/freebuff; SenseNova-Loop-9B = official Apache-2.0 9B model; furkankly/zoetrope = MIT read-only live session graph; h9zdev/WireTapper = wireless OSINT tool and REJECT; Google Flow Music = Google's hosted music creation product, INSPIRE only.
- **Still ambiguous / canonical identity required before deeper review:** which Polity (polityhq.ai, abkhur/polity or Open Agent Polity); which Kiri project (six candidates listed); exact Lynx variant if not ByteDance/lynx. Do not guess URLs or versions.
- **Specific restrictions preserved:** do not copy GPL Voyager into the app without an explicit copyleft decision; do not include oh-my-openagent under its current Business Use License; Chatterbox is retired; MOSS-TTS is ~17 GB and not a small-core default; Nemotron Transcribe is GPU-oriented; VibeVoice ASR's checked language set does not cover RU/TH; Memorilla's documented H100 workflow is not a target for the current small host; MAI Image 2.7 is a priced online preview, not local weights; public free model gateways are not safe for private prompts by default.
- **Next source review should follow active code slices:** P0/P1 UI references first (Storybook, shadcn/Magic UI/UI Verse, animejs, Modern Web Guidance); then P1/P3 skills/orchestration (Anthropic Skills, AG-UI, ontology and memory); P4/P5 Filee/Wikipedia/code docsets/offline closure; P6 voice/audio models; P7 providers and free hosting. Every source needs exact release/commit, full relevant license terms, security, privacy, runtime/hardware, offline fit, tests and rollback before COPY/ADAPT.

**Repository metadata observation:** current GitHub About description is: “Exercise: Create a site or blog from your GitHub repositories with GitHub Pages”. It is stale and should be replaced with a product description (suggested: “aLandi — free-first, privacy-first AI workspace with a static web client and portable local/server runtime”). This session has no repository metadata update action; owner must update the About description in GitHub UI. Do not change Pages settings or workflow.

## 2026-11-28 — UI component, motion and theme source refresh

- **Storybook interaction tests (current official docs):** stories model component state and use interaction play functions; interactions can run through Vitest in local/CI, and accessibility checks are a first-line detector rather than a certification. Official docs recommend user-facing accessible queries and combining interaction tests with visual/E2E tests rather than applying costly E2E wholesale. **Verdict: INSPIRE** component-state catalog and local interaction/visual harness only; do not introduce the React-oriented Storybook runtime into the vanilla-JS static app without a measured Web Components fit and dependency budget. Sources: https://storybook.js.org/docs/writing-tests/interaction-testing ; https://storybook.js.org/docs/writing-tests/accessibility-testing ; https://storybook.js.org/docs/writing-tests/ .
- **Anime.js v4.5.0:** upstream release page identifies v4.5.0 as latest in the checked release listing; package metadata declares MIT. The official docs describe a Web Animations API-backed variant with a smaller ~3 KB surface compared with the ~10 KB JS animation method. **Verdict: DEFER dependency** for the current mode selector: CSS transitions/clip-path already provide the requested sequence with no added runtime or network dependency. Reconsider only if a later multi-element timeline demonstrably exceeds native CSS/WAAPI and reduced-motion/visibility lifecycle remains controlled. Sources: https://github.com/juliangarnier/anime/releases ; https://github.com/juliangarnier/anime/blob/master/package.json ; https://animejs.com/documentation/web-animation-api/ .
- **Material Design 3 color roles:** Google describes semantic roles grouped into accent, surface and semantic colors, with tonal palettes and explicit on-color roles to preserve contrast; brand source colors should be transformed into role-based schemes rather than used indiscriminately as UI fills. **Verdict: ADAPT token architecture only** (surface/text/accent/on-accent/focus/status), not the Material runtime or component library. Exact aLandi turquoise remains pending owner emblem asset; current CSS values are interim. Sources: https://developer.android.com/codelabs/m3-design-theming ; https://developer.android.com/develop/ui/compose/designsystems/material3 .
- **W3C WCAG 2.2:** retain AA contrast requirements and minimum target sizing; 44×44 CSS px is the enhanced AAA target-size criterion, which the project deliberately keeps as its stronger touch baseline. Interaction animation is addressed at AAA; the selector therefore respects reduced motion and its visual strip keeps a full-size hit area. Source: https://www.w3.org/TR/WCAG22/ .

**P0.35.1 implementation note:** mode selector commit `05b50fc8c026719286f771cb04d5a278257aa0d2` uses CSS only; Anime.js is not added. The new full Chromium run is pending; no runtime/browser acceptance is claimed yet.

## 2026-11-28 — Free-first launch hosting refresh (official terms and limits)

- **GitHub Pages — REJECT for commercial production SaaS; KEEP current dev/preview workflow unchanged.** GitHub's current Pages limits explicitly say it is not intended or allowed as free hosting for an online business or a website primarily facilitating commercial SaaS. Public GitHub Free repos can still use Pages, but that does not remove the use-policy restriction. Source: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits .
- **Cloudflare Pages Free — PRIMARY STATIC-HOST CANDIDATE, not provisioned.** Official Pages limits last updated 2026-11-19: 500 builds/month, 1 concurrent build, 20-minute timeout, 100 custom domains, 20,000 files, 25 MiB/site asset; deployments have 30-day retention except current/100 latest. Pages Functions consume Workers quota. Developer Platform service-specific terms (2026-06-02) explicitly allow content hosting and do not impose a personal-only restriction in that section, but the pricing page markets Free as personal/hobby projects that are not business-critical; no SLA. Keep legal/criticality caveat explicit; static assets only, Python Gateway separate. Sources: https://developers.cloudflare.com/pages/platform/limits/ ; https://developers.cloudflare.com/pages/ ; https://www.cloudflare.com/plans/ ; https://www.cloudflare.com/service-specific-terms-developer-platform/ .
- **Netlify Free — SECONDARY CANDIDATE.** Netlify explicitly states its Free plan can be used for commercial projects. Current credit-based plan is 300 credits/month with hard limit and no auto-recharge; production deploy costs 15 credits, bandwidth 20 credits/GB, requests 2 credits/10k, compute 10 credits/GB-hour, and 1 concurrent build. New public Free projects created on/after 2026-08-19 display a Powered by Netlify badge; usage exhaustion pauses projects. Free tier has no SLA and provider retains suspension/removal rights. Sources: https://www.netlify.com/platform/ ; https://www.netlify.com/pricing/ ; https://docs.netlify.com/manage/projects/powered-by-netlify-badge/ ; https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/ ; https://www.netlify.com/pdf/self-serve-subscription-agreement.pdf .
- **Vercel Hobby — REJECT for commercial SaaS.** Official Hobby plan is personal/non-commercial only. Source: https://vercel.com/docs/plans/hobby ; https://vercel.com/legal/terms .
- **Google Cloud Free Trial — $300 / 90 days, not free GPU.** During non-billable Free Trial, GPU attachment to VM instances is disallowed. The $300 credit cannot cover Gemini API in AI Studio or managed partner model APIs. Upgrading to Paid unlocks GPUs and broader services but enables billing; remaining credit applies only to covered products. Sources: https://docs.cloud.google.com/free/docs/free-cloud-features ; https://cloud.google.com/signup-faqs .
- **Oracle Cloud Free Tier — CPU gateway candidate only.** Trial credit is $300 for up to 30 days. Always Free A1 capacity is equivalent to 2 OCPUs / 12 GB RAM (with regional/capacity limits); idle instances may be reclaimed. This is not free GPU inference. Sources: https://www.oracle.com/cloud/free/ ; https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm .

**Verdict:** keep GitHub Pages unchanged as a development/preview publisher; evaluate Cloudflare Pages for the commercial static landing, Netlify Free as an alternative if the badge and hard credit cap are acceptable. Do not migrate, create accounts/resources, change DNS, or alter Pages workflows/settings without owner steps/authorization. Keep Python Gateway and model weights portable and separate from the static frontend host.

## 2026-11-28 — Follow-up resolution of owner-named candidates

- **Freebuff (CodebuffAI/freebuff): INSPIRE only.** Repository code is Apache-2.0, but its own README says prompts/messages (including pasted content) may be analyzed for ad personalization and that feature/provider-specific submissions may be retained for training/evaluation. It is not a privacy-safe destination for private aLandi prompts, project files or source code. Do not connect it as a default provider. Sources: https://github.com/CodebuffAI/freebuff ; https://github.com/CodebuffAI/freebuff/blob/main/LICENSE .
- **SenseNova-Loop-9B: DEFER as optional larger-model candidate.** Official model card says Apache-2.0, 9B parameters, looped multimodal architecture and 512K context. Official GGUF sizes: Q4_K_M 5.82 GB, Q5_K_M 6.67 GB, Q8_0 9.8 GB, BF16 18.4 GB. Official guidance estimates 4-bit multimodal inference at 256K context around 15 GiB GPU; complex instruction following and long-horizon coding/agent tasks remain inconsistent. It is not the compact offline mini-core, and no hosted inference provider is listed. Do not download the main model; benchmark only after owner hardware is known. Sources: https://huggingface.co/sensenova/SenseNova-Loop-9B ; https://huggingface.co/sensenova/SenseNova-Loop-9B-GGUF .
- **furkankly/zoetrope v0.2.0: INSPIRE.** Exact release v0.2.0 checked; MIT license. Read-only local session viewer for Claude Code/Codex, with live graph, subagent nesting, event-indexed scrub/replay and per-agent/tool status. The transcript formats are undocumented and internal to those products, so treat only as a UX/event-observability reference, not as aLandi's event contract. Sources: https://github.com/furkankly/zoetrope/tree/v0.2.0 ; https://github.com/furkankly/zoetrope/blob/v0.2.0/LICENSE ; https://github.com/furkankly/zoetrope/releases .
- **h9zdev/WireTapper: REJECT for current aLandi scope.** It is a Windows passive wireless/OSINT device-discovery tool, not a model/provider, coding agent or audio-transcription utility; no reusable license file was found at the checked ref. No import/download. Source: https://github.com/h9zdev/WireTapper .
- **Google Flow Music: INSPIRE only.** Resolved to Google's hosted music-creation product. Access requires age 18+, supported region and Google Account; free signup exists, but more credits/generations require an upgrade. It is not a local/offline model and must not be presented as an integrated runtime. Source: https://support.google.com/flow/answer/17083868 .


## 2026-11-28 — Offline knowledge corpus and remaining source identity audit

- **enwik9 is not a compact Wikipedia pack.** Hutter Prize defines it as a fixed 1,000,000,000-byte English Wikipedia XML sample; zipped source is about 300 MB. It is a compression benchmark, not a current searchable offline encyclopedia. **Do not download it for aLandi.** Source: https://www.hutter1.net/prize/ ; https://www.mattmahoney.net/dc/textdata.html .
- **Kiwix/ZIM is the better packaging direction.** Official Kiwix distinguishes mini (article intro + infobox; ~95% smaller), nopic (full text without images; ~75% smaller) and maxi. Current English mini ZIM remains multi-GB; English top-mini is hundreds of MiB, not tens of MB. A few-tens-of-MiB result usually means a small language, a narrow topic, or an old snapshot. **ADAPT the ZIM packaging/index/reader idea; DEFER any bulk corpus download** until a specific language/topic and size budget are selected. Sources: https://get.kiwix.org/en/faq/ ; https://get.kiwix.org/en/solutions/catalog/ ; https://get.kiwix.org/en/solutions/applications/kiwix-reader/ ; https://ftpmirror.your.org/pub/kiwix/zim/wikipedia/ .
- **Open Generative AI (Anil-matcha/Open-Generative-AI): INSPIRE only.** Root license is MIT, but this is a large Next 15 / React 19 monorepo with submodules and MuAPI-powered hosted workflows (600+ models); it advertises no content filters and paid white-label. Root MIT does not establish licenses for all submodules/models/weights, nor make API workflows offline. Do not import as the aLandi media runtime or send private files/prompts to hosted providers. Sources: https://github.com/Anil-matcha/Open-Generative-AI ; https://github.com/Anil-matcha/Open-Generative-AI/blob/main/LICENSE .
- **ByteDance/Lynx: DEFER optional video generation.** The official repo is Apache-2.0 and describes personalized image-to-video; its model tree is based on Wan2.1-T2V-14B, so it is not a small-core candidate. A separate LYNX-ALPHA project is an offensive-security model and is not the intended video model. Sources: https://huggingface.co/ByteDance/lynx ; https://openaccess.thecvf.com/content/CVPR2026/supplemental/Sang_Lynx_Towards_High-Fidelity_CVPR_2026_supplemental.pdf .
- **Polity remains multi-identity.** Search found polityhq.ai (hosted invite pilot for founder/product workflows), abkhur/polity (alignment sandbox with no LICENSE file found at checked default branch), and Open Agent Polity (remote MCP service). No safe source-code adoption is justified until owner confirms which one was intended; no remote MCP connection or prompt transfer. Sources: https://polityhq.ai/ ; https://github.com/abkhur/polity ; https://github.com/societe-agents-ia-arch/open-agent-polity .
- **Kiri remains multi-identity.** Distinct candidates are listed in the source register; Nwokike/kiri-code is archived and MIT, t09tanaka/kiri is MIT/macOS-only, CAPHTECH/kiri is MIT/MCP code-context, while other Kiri repositories lack a verified reuse license. Use only selected patterns, not a wholesale copy. Sources are linked in the source table above.

**Theme implementation note (2026-11-28):** provisional semantic palette committed at `fd5309a7ff5e978e2749e255210fc8cd8e3a1b6f`: Graphite + Tiffany dark / Pearl + Deep Teal light. Contrast calculations recorded in Master Plan §0.6/P0.35.2; exact turquoise remains pending the final emblem asset. This is a token-base change, not a completed visual audit.

## 2026-11-28 — HTTP retry safety and Service Worker cache observability

- **RFC 9110 (HTTP Semantics), §§9.2.2 and 10.2.3 — ADAPT.** POST is not inherently idempotent; clients should not automatically repeat a non-idempotent request without evidence the operation is safe. Retry-After may be an HTTP date or delay-seconds value. aLandi therefore does not replay ambiguous chat-completion network/5xx failures; it permits at most one same-route retry only for an explicit HTTP 429 with a readable Retry-After ≤10 seconds. No alternate model/provider POST is sent without separate per-request approval.
- Sources: https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2 ; https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.3 .
- **MDN ServiceWorker.postMessage / ServiceWorkerGlobalScope message event / CacheStorage — INSPIRE.** The offline shell query uses a transferred MessagePort to ask the active worker to inspect its own named cache. It returns only the count of pinned public shell assets and missing paths; it does not inspect private API responses, user files, chat payloads or credentials. No runtime dependency is added.
- Sources: https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorker/postMessage ; https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerGlobalScope/message_event ; https://developer.mozilla.org/en-US/docs/Web/API/CacheStorage .
- **Disposition:** no upstream runtime, model or package imported; no private prompts/files sent externally. INSPIRE for worker/cache observability; ADAPT for retry policy. Cache status must not be marketed as full Offline Core or as network-denied task proof.


## 2026-11-29 — Document upload admission preflight

- **OWASP File Upload Cheat Sheet — INSPIRE.** Use allowlisted extensions, do not trust browser MIME metadata, and enforce server-side file-type and size checks. The browser check added here is only defense in depth; the aServi Gateway remains the security boundary and authoritative parser.
- Source: https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html .
- **MDN File API — INSPIRE.** A browser `File` exposes its name and inherits `Blob.size`; the client can compare extension and byte count before reading or transmitting file content.
- Sources: https://developer.mozilla.org/en-US/docs/Web/API/File ; https://developer.mozilla.org/en-US/docs/Web/API/Blob/size .
- **Disposition:** INSPIRE only; no parser, package, model, or third-party runtime copied. Unsupported capability records and invalid limits fail closed. Gateway-side validation is still required.


## 2026-11-29 — Source admission and Offline Core recovery practices

- **MDN Storage quotas and eviction criteria — INSPIRE.** Browser-origin data is best-effort by default and may be evicted; `navigator.storage.persist()` is an explicit request, not a backup or a substitute for export/restore. aLandi keeps the request behind a user action and labels its scope as this browser/origin only. Source: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria .
- **MDN Offline and background operation — INSPIRE.** Cache-first and network-first have different freshness/availability trade-offs; strategy is selected per request class. aLandi keeps navigation network-first with cached fallback and static assets cache-first, with a previous shell generation as rollback fallback. Source: https://developer.mozilla.org/en-US/docs/Web/Progressive_Web_Apps/Guides/Offline_and_background_operation .
- **MDN Service Worker messaging and CacheStorage — INSPIRE.** Use a MessagePort request/response for status and a bounded same-origin resource set for the explicit repair operation. The worker does not accept arbitrary paths from the page and does not touch API/auth routes, user files or prompts. Sources: https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorker/postMessage ; https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerGlobalScope/message_event ; https://developer.mozilla.org/en-US/docs/Web/API/CacheStorage .
- **Reliable File Processing Pipeline — INSPIRE only.** Immutable input identity/checksum, idempotent job handling, bounded processing and publishing outputs only after complete verification are useful future Source Vault constraints. This article is a secondary engineering walkthrough, not an adopted runtime or authoritative security standard. Source: https://thucde.dev/learn/docs/engineering-judgment/architecture-walkthroughs/reliable-file-processing-pipeline .
- **Disposition:** INSPIRE; no package, parser, model, script or upstream runtime copied. No private prompt or file content sent to any external source. P4 remains Gateway-authoritative; P5 repair only fetches fixed public same-origin shell assets.

## 2026-11-29 — owner-named systems: source audit, licenses and aLandi verdicts

These are source-specific findings, not permission to transplant whole projects. No private prompts, files, voice recordings or credentials were sent to any source service.

- **LifeOS — INSPIRE; release v8.761.0 (2026-10-27), MIT.** The release's one-loop approach makes an ideal state explicit and gives each criterion its own evaluation; an unrun check is unmeasured rather than a pass. Adapt truthful status aggregation, actionable notifications, explicit unknown/missing data and durable evaluation notes to AgentRun; do not import its personal/private data architecture. Sources: https://github.com/danielmiessler/LifeOS/releases/tag/v8.761.0 ; https://github.com/danielmiessler/LifeOS/blob/main/LICENSE .
- **herdr — INSPIRE; release v0.9.5 (2026-10-14), Apache-2.0.** A persistent coding-agent terminal runtime supports reconnectable clients, panes and visible working/blocked/idle states. The agent docs warn that state detection may be wrong or unknown; idle is never approval or permission. Adapt status vocabulary, session identity/reconnect and needs-human notifications to aLandi's existing AgentRun journal; do not embed its terminal runtime. Sources: https://github.com/herdrdev/herdr/tree/v0.9.5 ; https://github.com/herdrdev/herdr/blob/v0.9.5/LICENSE ; https://github.com/herdrdev/herdr/blob/master/docs/versions/0.9.5/website/src/content/docs/agents.mdx .
- **Freebuff (CodebuffAI/freebuff) — INSPIRE ONLY; Apache-2.0 code, privacy boundary blocks use with private data.** Its README says prompts/messages and pasted material may be analysed for advertising/personalization and some submissions may be retained for training/evaluation. Never connect it to aLandi private projects, prompts or files. Sources: https://github.com/CodebuffAI/freebuff ; https://github.com/CodebuffAI/freebuff/blob/main/LICENSE .
- **Maxun — INSPIRE; do not embed.** Checked package manifest identifies maxun version 0.1.1 and AGPL-3.0-or-later. Its extraction/workflow ideas may inform Source Vault automation, but direct core inclusion adds copyleft and a large browser/React/server dependency surface. Any separate service requires a deliberate AGPL, permissions and egress review. Source: https://github.com/getmaxun/maxun .
- **LibreOffice / Collabora Online — INSPIRE document integration; full runtime DEFER.** CollaboraOnline/online.mirror is a read-only GitHub mirror; development occurs on Collabora Gerrit. The relevant contract is a self-hosted WOPI host and editor served from an owner-controlled Collabora instance. Keep aLandi's own document window/header/shell and later host an explicitly configured editor surface for documents requiring fidelity. A headless LibreOffice converter is a candidate, but parsing untrusted office files requires isolation; no converter or Collabora service is installed. Full source-tree licenses, transitive dependencies, WOPI token scope and parser sandbox remain open. Sources: https://github.com/CollaboraOnline/online.mirror ; https://gerrit.collaboraoffice.com ; https://www.collaboraoffice.com/code/ .
- **Coolify — INSPIRE infrastructure operations; release v4.7.10 (2026-11-28), Apache-2.0.** Useful patterns: owner-controlled resource inventory, deploy/rollback visibility, environment separation and operations status. It is not aLandi's static client or inference runtime. Do not provision or install it and do not touch DNS/Tunnel without a separate precise authorization. Sources: https://github.com/coollabsio/coolify/releases/tag/v4.7.10 ; https://github.com/coollabsio/coolify/blob/v4.7.10/LICENSE .
- **Zoetrope — INSPIRE; release v0.2.0 (2026-09-10), MIT.** A read-only local live graph presents nested coding-agent sessions and tool activity with event-indexed timeline/scrubbing. Adapt its presentation to aLandi's own attributed AgentRun events and monotonic replay cursor; transcript formats are undocumented and product-specific, so never adopt them as an API. Sources: https://github.com/furkankly/zoetrope/tree/v0.2.0 ; https://github.com/furkankly/zoetrope/blob/v0.2.0/LICENSE .
- **WanGP — REJECT direct embedding into aLandi paid/hosted core; INSPIRE isolated performance tactics only.** Its checked WanGP Community License 2.0 prohibits selling, white-labeling, embedding in a paid product or paid API/SaaS/hosted/OEM access without a separate written license. Third-party weights/models have separate licenses. Sources: https://github.com/DeepBeepMeep/WanGP ; https://github.com/DeepBeepMeep/WanGP/blob/main/LICENSE.txt .
- **LFM3-Omni-2B — INSPIRE conversational audio pipeline; DEFER actual model.** Official model card identifies LFM Open License v1.0 and 2.17B parameters. Text language list includes Russian and Thai, but the listed speech output locales omit Russian and Thai; this is not a verified RU/TH TTS or personal voice clone. Sources: https://huggingface.co/LiquidAI/LFM3-Omni-2B ; https://huggingface.co/LiquidAI/LFM3-Omni-2B#license .
- **Chatterbox — DEFER as production dependency.** Upstream README labels it retired research in August 2026; the public MIT archive receives no support or updates. Multilingual V3 remains a possible quality benchmark, not the chosen supported dependency. Source: https://github.com/resemble-ai/chatterbox .
- **Qwen3-TTS-12Hz-0.6B-Base — ADAPT as first voice-cloning evaluation candidate; pinned for acquisition, not activated.** Exact revision 5d83992436eae1d760afd27aff78a71d676296fc; official model card declares Apache-2.0, lists 10 languages including Russian, gives a ~2.52 GB snapshot and demonstrates 3-second reference-voice cloning. Quickstart uses CUDA/BF16; published streaming-latency figures are upstream-reported, not aLandi measurements. Thai is not in the checked language set. Added to the model manifest with a 2.8 GB disk allowance; acquisition will generate SHA-256 inventory; no adapter or activation. Voice samples remain owner-supplied local data, with explicit consent required. Sources: https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-Base/tree/5d83992436eae1d760afd27aff78a71d676296fc ; https://github.com/QwenLM/Qwen3-TTS/tree/main ; https://github.com/QwenLM/Qwen3-TTS/blob/main/LICENSE .
- **Dessa — identity unresolved.** No unambiguous official project was established from the short name; keep it out of manifests and do not guess the source or license.

**Implementation consequences:** preserve one source of truth in the existing AgentRun event journal; unknown/unmeasured is not green, and a status is never authorization. The Offline Core pack will be composed from owner-controlled Actions artifacts with SHA-256 manifests; no whole upstream application, agent runtime, office server or third-party cloud service was copied or installed.


## 2026-11-29 — implementation delta: Office conversion and voice pack

- **LibreOffice local Office-to-PDF: ADAPT.** A bounded Gateway adapter and explicit Source Vault pre-upload action are now implemented as default-off code. It invokes `soffice` without a shell, creates a unique temporary profile/directory, sets request/output/time limits, validates source format and PDF output, and returns source/output SHA-256 plus converter metadata. This is not a sandbox: the host operator must confirm a separate rootless network-disabled runtime before setting `ALANDI_DOCUMENT_CONVERSION_ISOLATED=true`. No LibreOffice binary/server was installed by this change. Full Office editing remains DEFERRED to self-hosted Collabora/WOPI; PDF conversion is not document editing. LibreOffice is multi-license; review module/dependency notices before redistribution. Sources: https://www.libreoffice.org/about-us/licenses/ ; https://www.collaboraonline.com/code/ .
- **Qwen3-TTS pack: ADAPT candidate, acquired through the existing immutable artifact manifest.** Reuse the single pinned `Qwen/Qwen3-TTS-12Hz-0.6B-Base` snapshot, which already contains `speech_tokenizer/`; do not download a second tokenizer repository. Actions package artifacts are checksum-sealed and marked downloaded/verified, not installed/activated. Voice cloning remains a future P6 acceptance requiring speaker consent and RU/EN/TH quality/hardware evidence.


## 2026-11-29 — Source Vault binary storage
- **Primary source:** SQLite official documentation — [Internal versus external BLOBs](https://sqlite.org/intern-v-extern-blob.html), [limits](https://sqlite.org/limits.html), [WAL](https://sqlite.org/wal.html), [secure-delete](https://sqlite.org/pragma.html#pragma_secure_delete).
- **Evidence:** SQLite's published benchmark shows that relative performance of BLOBs in-database versus separate files depends on size, workload and filesystem; its sample results favor separate files for larger objects, but they are not a VPS benchmark. WAL introduces companion files and checkpoint/backup considerations. `secure_delete` cannot guarantee removal from FTS shadow data, WAL, snapshots or external backups.
- **Verdict: ADAPT.** Keep the existing scoped SQLite RAG database as the authority for document, permissions and lineage; keep multi-MiB originals/derived outputs in a private filesystem sidecar. Use opaque storage names, per-scope directories, restrictive permissions, hash validation on write/read and document-linked lifecycle. Avoid a second DB/object-store service/dependency.
- **Limits:** Benchmark on the owner host; backup both `ALANDI_RAG_PATH` and its `.artifacts` directory. Application-level deletion is not forensic erasure and does not revoke bytes already copied into external snapshots/backups.


## 2026-11-29 — AgentRun replay/reconnect client
- **Primary sources:** FastAPI official docs — [Stream JSON Lines](https://fastapi.tiangolo.com/tutorial/stream-json-lines/), [custom streaming responses](https://fastapi.tiangolo.com/advanced/custom-response/), [Request API](https://fastapi.tiangolo.com/reference/request/).
- **Evidence:** FastAPI documents typed streaming generators and cancellation checkpoints. The current Gateway already supports bounded GET pagination using a monotonic per-run `event_seq`; a client cursor is sufficient for the current interaction and avoids adding an unnecessary long-lived connection or another event service.
- **Verdict: ADAPT.** Retain the existing SQLite journal and bounded GET paging; persist only a monotonic cursor plus a 20-item allowlisted event summary tail in the owning chat. Never store event metadata, prompts, outputs or payloads in browser history.
- **Limits:** UI still uses short polling; cross-tab fan-out, subscription broker and generated typed client remain open.


## 2026-11-29 — Direct Chat 2.0: current interaction and streaming practices

**Review window:** 2026-05-29 through 2026-11-29. This is a targeted primary-source refresh for the owner's P2 reprioritization, not an exhaustive market census. Sources below were fetched directly; source dates/versions are included where published. No upstream runtime or code was imported.

| Primary source | Verified practice relevant to aLandi | Limits / aLandi verdict |
|---|---|---|
| [TanStack AI — Streaming](https://tanstack.com/ai/latest/docs/chat/streaming) (current official docs, fetched 2026-11-29) | Stream typed chunks into the existing message; pass the same AbortController through client/server so Stop cancels upstream work; preserve partial text on truncated streams; distinguish a completed stream from an incomplete one; use backpressure and yield on the client to avoid blocking the main thread. | **ADAPT** protocol/behavioral patterns only. aLandi already has FastAPI + SSE in Gateway; adding a second chat framework would duplicate runtime and state. Check the exact docs/API again before implementation. |
| [Vercel Chat SDK changelog](https://github.com/vercel/chat/blob/main/packages/chat/CHANGELOG.md) (observed package release 4.45.0; fetched 2026-11-29) | Typed stream chunks preserve ordering; separate task/plan/status from user-visible message text; bound markdown parsing/render work for large messages; verify approval receipts server-side and make them single-use. | **INSPIRE.** Do not adopt its Slack/multi-channel runtime. Do not surface or store hidden reasoning chunks; aLandi's safe status projection remains separate from private model reasoning. |
| [LibreChat v0.8.8 changelog](https://www.librechat.ai/changelog/v0.8.8) (2026-09-30) | Steer/queue, interrupt, answer questions and approve tools; visible live activity, tool timing, context usage and optional cost; background-task cards; attachment routing; stronger credential/tenant boundaries; trace viewer. | **INSPIRE / ADAPT selectively.** Queue/steer only after aLandi can guarantee safe boundaries and durable turn state. Cost is shown only when provider reports it. Do not import its full agent stack. |
| [OpenAI Agents JS v0.22.0-alpha.2](https://github.com/openai/openai-agents-js/releases/tag/v0.22.0-alpha.2) (published 2026-11-08; pre-release) | Exact-step steering with stale-step rejection; typed interruption outcomes; bounded root model steps and optional observed-token/estimated-cost budgets; application-owned SessionStore and explicit reconciliation of uncertain tool mutations; trace context and retained response observations. | **DEFER runtime adoption.** This is an alpha and includes a native execution environment/runtime not present in aLandi. **INSPIRE** contract ideas only; its own release notes explicitly limit portability/checkpoint compatibility. |
| [OpenAI Agents — Guardrails and human review](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals) (official docs, fetched 2026-11-29) | Side-effecting tools pause as an interruption; the application approves/rejects and resumes the same serialized run state. Tool guardrails belong at the actual side-effect boundary; timeout/fail-closed handling is explicit. | **ADAPT** for aLandi's future tool/agent approvals. Not needed on plain text-only Direct Chat; a tool role or model request never grants permission. |

**Convergent design findings:** (1) a stream is a turn with a lifecycle, not a string response; (2) cancellation must reach the upstream runtime, not just hide a spinner; (3) partial text remains visible but is explicitly incomplete; (4) retry must reconcile uncertainty before replaying a POST; (5) live status and user-visible answer are separate typed channels; (6) queue/steer/approval require durable state and safe boundaries; (7) context, attachments, permissions and provenance are part of the turn contract; (8) keep the normal chat path direct and low-overhead.

**aLandi-specific evidence:** current main Gateway supports SSE passthrough and has streaming/cancellation tests, while the browser direct path still uses `stream:false` + JSON parsing. This is the first concrete vertical gap to close. See issue #198 and P2.13–P2.21. No model benchmark or target-server verification is implied by these sources.


## 2026-11-30 — owner-supplied HELM agent cockpit reference

- **Source:** repository-local `temp/!doctype html` (main source SHA at review: `fad4d0c9227fa250f7c9eb75985109854225783b`), a 1,552-line standalone HTML/CSS/JS cockpit.
- **Observed structure:** top status ribbon; rail/context/canvas/inspector/control-dock shell; agent registry and profile facets; run console; task topology; tool/model catalogues; memory/context inspector; trace/event journal; governance/policy gates; theme and density tokens; compact lifecycle indicators and responsive panels.
- **Critical evidence boundary:** the reference labels itself `SIM` (synthetic telemetry; local simulation engine). Its agent fleet, provider/model names, prices, quality/latency metrics, tool servers, policy decisions, event traces and run progression are seeded/simulated demo state. They are not evidence of real agent workers or production execution. The source does not establish an external upstream license or dependency provenance; it is owner-supplied within this repository.
- **Verdict: ADAPT.** Reuse the interaction model and visual hierarchy for aLandi's shared agent work surface: global status ribbon/menu, task/event inspector, lifecycle affordances, compact/expanded density and clear separation of overview vs detailed trace. Bind every status, task, timestamp and action to the existing typed Gateway AgentRun observer/journal and owning chat. Preserve direct chat as default and truthful one-worker/concurrency limits.
- **Do not port:** the simulated engine, seeded agent/model/tool catalogue, fabricated metrics/prices, sample policy engine, demo runs/artifacts, mock progress, or implied parallel swarm. Do not add a second execution/event store or external runtime dependency. No hidden reasoning or private prompt/output belongs in status panes.
- **Applied aLandi slice:** global RU/EN AgentRun work menu in `index.md` with real run state, elapsed time, task counts, allowlisted lifecycle events, refresh/cancel and agent-settings entry; regression covers real mocked Gateway state, event/task redaction, locale, Escape and mobile panel bounds. Full agent catalogue, true parallel workers, approvals and cross-tab observer broker remain separate acceptance items.


## 2026-11-30 — HELM agent-work cockpit reference

- **First-party reference:** `temp/!doctype html` at repository main blob `fad4d0c9227fa250f7c9eb75985109854225783b` (1552-line standalone HELM interface prototype).
- **Observed value:** a mature information hierarchy for an agent operations surface — run/fleet framing, status indicators, task lanes, timelines, resource/policy panels, compact cards and progressive disclosure.
- **Observed limitation:** the document contains seeded/demo entities and a local simulation engine. Its agent/model/tool catalogs, state transitions, performance/cost figures, event streams and actions are not evidence of aLandi runtime behavior.
- **Verdict: ADAPT.** Reuse the presentation and information-architecture patterns only. Bind displayed identity, states, task counts, event timestamps and actions to aLandi's existing AgentRun Gateway contract. No HELM demo seed data, synthetic telemetry, new runtime, dependency or permission is imported.


### Browser attachment persistence — P2.16 (2026-11-30)
- **Primary sources:** MDN IndexedDB API (https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) documents structured-clone storage for significant structured data including files/blobs; MDN storage quotas/eviction (https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) documents best-effort eviction, optional navigator.storage.persist(), and QuotaExceededError; MDN File System API (https://developer.mozilla.org/en-US/docs/Web/API/File_System_API) and FileSystemFileHandle (https://developer.mozilla.org/en-US/docs/Web/API/FileSystemFileHandle) document user-granted handles and permission revalidation after reload.
- **Disposition:** Native IndexedDB ADAPT for per-chat staged attachment payloads; do not depend on File System Access API handles for baseline portability. User-selected file bytes stay in the current browser origin; no upload occurs until the user explicitly sends. Existing send-time route/privacy gates remain authoritative.
- **Constraints:** Browser storage is best-effort by default and private-mode storage may be ephemeral; this implementation must not promise backup durability. A storage write failure leaves the attachment in memory and warns that it will not survive page close. No cloud sync, cross-device transfer or persistent arbitrary filesystem path is implied.
- **References:** MDN IndexedDB overview and structured clone; MDN quota/eviction and persistent-storage API; MDN File System API / FileSystemFileHandle permission semantics. Research checked 2026-11-30.


### Attachment lifecycle hardening — P2.16 (2026-11-30)
- **Primary-source refresh:** Exa search and Context.dev search both returned current MDN primary references. [MDN IDBObjectStore.delete()](https://developer.mozilla.org/en-US/docs/Web/API/IDBObjectStore/delete) confirms deletion by primary key or IDBKeyRange; [MDN IDBTransaction](https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction) documents that reads/writes are transaction-bound and transactions auto-commit when no further requests are queued; [MDN IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) confirms structured-clone support for files/blobs; [MDN storage quotas and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) confirms best-effort eviction and QuotaExceededError handling.
- **Implementation boundary:** keep the existing dedicated IndexedDB store and chatId index. On accepted AgentRun, clear that chat's staged payloads and in-memory attachment map; only clear the visible composer when the same chat still owns it. On chat deletion, first persist the chat-list transition; only after success remove its attachment map/restore promise and delete indexed payload records. A failed chat-list write therefore does not destroy attachment data for a chat that remains present. A pending restore is harmless after deletion because its completion guard checks the current chat owner.
- **Failure UX:** collapse repeated quota/unavailable-storage errors into one localized warning per failure streak; a successful write resets the warning guard. Keep attachments usable in memory when IndexedDB fails; do not claim durable persistence.
- **Verdict: ADAPT.** Use the existing native IndexedDB primitives and per-chat index; no second database, cloud sync, filesystem handle, or new dependency. Transaction completion remains the success boundary; delete failures are logged and do not silently claim that data was removed.
- **Verification scope:** RU/EN Chromium regression extends per-chat isolation/reload recovery to deleting one chat, verifying only its indexed records disappear while the other chat's attachment survives reload. This is browser CI evidence only, not native-device or storage-eviction proof.


### Per-file extraction state — P2.16 (2026-11-30)
- **Implementation:** document extraction and local-gateway audio transcription now project a bounded per-attachment state into the composer: processing, ready, or failed. Errors retain the original staged File/Blob and show a localized retry hint; retry is an explicit second send, which re-runs the existing extraction path. The UI never displays upstream response bodies or credentials.
- **Scope and recovery:** processing state is in-memory only, not persisted as a durable job. A reload returns the staged attachment to its neutral state and a user may send again; no background upload/extraction is implied. Multiple files are processed sequentially, so no fabricated parallel progress is shown.
- **Verification:** existing RU document and EN audio failure/redaction Chromium test now asserts the per-file failed state and retained composer behavior. This does not prove successful extraction quality or live Gateway capability; those require an owner Gateway and actual parser/ASR assets.
- **Verdict: ADAPT.** Use a small local status field on existing staged attachment objects; do not add a job database, background worker, external upload provider, or hidden retry loop.


### Chromium durable-turn assertion correction — 2026-11-30
- **Observed:** Quality run 46364686362 on 6c38e7e failed its broad Chromium suite (221 passed, 71 failed, 1 flaky). The durable-turn RU/EN test reported a legacy `/v1/chat/completions` request even though its own connection-probe flow intentionally invokes that endpoint before the user turn.
- **Diagnosis:** the fixture collected every legacy completion call, including the successful aLandi connection probe ("Reply with exactly OK."), then asserted the collection was empty. This did not distinguish probe traffic from the actual user prompt and was a false positive, not evidence of a Direct Chat fallback.
- **Change:** count only legacy completion calls whose last user message equals the durable-turn test prompt. In parallel, attachment-status mutation now updates only the matching chat's stored/in-memory attachment list, avoiding cross-chat mutation if IDs ever collide.
- **Disposition:** ADAPT existing tests/state ownership; no runtime endpoint, provider routing, storage schema, or privacy policy changed.
- **Open evidence:** the other Chromium failures in run 46364686362 still require triage. The fixture correction must pass on a new exact-head run before P2.14 or P2.16 can be marked VERIFIED.


## Agent runtime and UI upstream assessment — 2026-11-30

### AG-UI protocol 1.0
- **Primary sources:** https://docs.ag-ui.com/spec/1.0 ; https://docs.ag-ui.com/spec/1.0/schema ; https://github.com/ag-ui-protocol/ag-ui ; https://github.com/ag-ui-protocol/ag-ui/releases
- **Observed release:** 2026-11-27 release at commit `96caee8`; protocol specification is version 1.0 and defines an ordered stream of typed run, step, message, tool-call, state, activity and subagent events. The repository LICENSE is MIT.
- **Fit:** strong protocol-level fit for aLandi's existing SQLite/WAL event journal and FastAPI/SSE surfaces. It does not prescribe an agent framework or UI and does not grant tool permissions. Existing aLandi events remain the authoritative durable journal; any future adapter must project only allowlisted, non-sensitive operational events and must not expose raw reasoning, prompts, credentials or unreviewed tool arguments.
- **Disposition: INSPIRE.** Do not add a client SDK or framework dependency yet. First implement and test a narrow versioned mapping against the current event contract, including replay, cancellation, unknown-event handling and privacy redaction.

### OpenHands Software Agent SDK
- **Primary sources:** https://github.com/OpenHands/software-agent-sdk ; https://docs.openhands.dev/sdk/arch/overview ; https://docs.openhands.dev/sdk/guides/agent-server/overview
- **Observed license:** MIT. The SDK is modular, but the production Agent Server includes FastAPI/REST/WebSocket services, workspace implementations and command/file APIs; Docker or remote workspaces provide the execution isolation boundary.
- **Fit:** relevant to P1.6/P3 coding execution only after the target host has a reviewed rootless sandbox, scoped filesystem, network policy, resource limits, audit, approval and rollback. It is not a drop-in dependency for the current single-worker, no-shell AgentRun.
- **Disposition: DEFER.** No SDK/server/image/model or dependency copied. Revisit only with the sandbox gate and exact release/tree/dependency/license review.

### Paperclip control plane
- **Primary sources:** https://github.com/paperclipai/paperclip ; https://github.com/paperclipai/paperclip/releases ; https://github.com/paperclipai/paperclip/blob/master/docs/start/architecture.md
- **Observed release:** v2026.1117.0 (2026-11-17); MIT. Current architecture is React/Vite + Node.js 24/Express + PostgreSQL/PGlite with agent adapters, budgets, approvals, activity and task governance.
- **Fit:** governance concepts (approval queue, explicit budgets, adapter boundaries, durable activity) are relevant, but importing the whole application would create a second control plane, database and runtime, conflicting with aLandi's existing FastAPI/SQLite/WAL contracts and static Pages shell.
- **Disposition: INSPIRE.** Reuse selected governance patterns only; do not clone or install the platform.

### Owner-provided HELM cockpit prototype
- **Source:** repository-local `temp/!doctype html` (1552 lines; HELM 2026 standalone cockpit). It has no external script/style URLs, but includes a demo state catalogue, five `Math.random` occurrences, one inline event handler and mock run/ledger/agent data. The UI cannot be treated as a live AgentRun runtime or source of truth.
- **Useful design ideas:** event-first timeline, compact role/model inspector, dependency-aware task graph, trace navigation and visible governance boundaries. aLandi already implements a real subset in the global AgentRun cockpit using Gateway snapshots and the existing event journal.
- **Disposition: INSPIRE for presentation only; REJECT direct runtime transplant.** Do not copy demo data, generated agents, simulated approvals/costs, or standalone localStorage state into the product. Any visual adaptation must bind only to actual typed Gateway events and existing run/task contracts.


## UI design and accessibility source review — 2026-11-30

- **USWDS design tokens:** https://designsystem.digital.gov/design-tokens/ — primary source confirms the value of small, named palettes for typography, spacing, color, line height and measure. **Disposition: INSPIRE.** Consolidate existing root CSS values into semantic tokens; do not import the USWDS Sass/framework into the vanilla root app.
- **USWDS typography:** https://designsystem.digital.gov/components/typography/ — guidance recommends effective 16px body text, generally 45–90 characters per line (66 as a useful long-form target), and treats smaller text as specialized metadata/captions. **Disposition: INSPIRE.** Apply contextually; do not make short controls or metadata follow body-copy rules.
- **W3C WAI-ARIA APG modal dialog pattern:** https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ — modal background must be inert; Tab/Shift+Tab stay inside; Escape closes; focus enters the dialog and returns to the invoker on close. **Disposition: ADAPT as acceptance criteria.** Do not set `aria-modal=true` unless the background is actually blocked.
- **WCAG 2.2 SC 1.4.10 Reflow:** https://www.w3.org/WAI/WCAG22/Understanding/reflow.html — vertical-reading content must reflow at 320 CSS px width without loss of information/functionality or two-dimensional scrolling, except inherently two-dimensional content; the criterion also defines the horizontal-content 256 CSS px height case. **Disposition: ADAPT as a regression gate.**
- These sources are guidance, not permission to add a new design-system dependency. Preserve aLandi's existing 16px editable-field and 44px touch-target baselines; verify the real menus/dialogs at 320px, keyboard-only and assistive-technology environments separately.


## 2026-11-30 — AgentRun SQLite journal invariants
- **Primary sources:** SQLite [Write-Ahead Logging](https://www.sqlite.org/wal.html), [PRAGMA synchronous](https://www.sqlite.org/pragma.html#pragma_synchronous), and [CREATE TRIGGER](https://www.sqlite.org/lang_createtrigger.html).
- **Implementation:** AgentRun requires file-backed WAL mode and sets `synchronous=FULL` for every store connection. Database triggers reject event UPDATE/DELETE and reject INSERT unless `event_seq` is exactly the next sequence for that run. Legacy sequence backfill is completed before immutability triggers are created; the old `event_id` cursor remains supported.
- **Verdict: ADAPT.** Enforce the existing SQLite/WAL contract at the database boundary; no second event store, DB, framework or dependency added.
- **Limits:** this does not add retention/compaction, multi-host coordination, backup/restore orchestration, or exactly-once external side effects. Focused regression and exact-head CI are required before calling the slice VERIFIED.


## 2026-11-30 — P0.8 custom modal background inertness
- **Primary sources:** [W3C ARIA APG — Dialog (Modal) Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) and [MDN — HTML inert global attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert).
- **Finding:** the seven custom `role="dialog" aria-modal="true"` surfaces announced modal semantics, but `aria-modal` alone does not block background interaction. W3C APG requires content outside an active modal to be inert; MDN documents that the native `inert` attribute blocks focus/click and removes the subtree from the accessibility tree.
- **Implementation:** the root app now tracks the top visible modal, applies native `inert` to sibling branches along its ancestor path, preserves pre-existing inert values, and restores them when the modal closes or another modal becomes topmost. A narrowly scoped Playwright regression checks Settings background blocking, blocked programmatic focus, and restoration to the invoking control. No dependency or custom `aria-hidden` mirroring added.
- **Verdict: ADAPT.** Use the native HTML primitive for the existing custom dialog system rather than importing another focus-trap/modal framework.
- **Limits:** the focused test is authored but not yet verified by Chromium CI; stacked-modal and native VoiceOver/TalkBack acceptance remain open.


## Agent instruction and secure engineering references — 2026-11-30

These primary/maintainer sources informed the English instruction rewrite. They are evidence references, not blanket endorsements of every tool or workflow described by third parties.

- **AGENTS.md open format** — https://github.com/agentsmd/agents.md — repository-wide, tool-agnostic Markdown convention. Verdict: INSPIRE for a single canonical root contract with progressive disclosure; do not assume every agent implements identical discovery or precedence.
- **OpenAI Codex instruction discovery** — https://learn.chatgpt.com/docs/agent-configuration/agents-md — official guidance for Codex project instruction discovery. Recheck the live documentation when agent behavior changes. Verdict: PRIMARY-VERIFIED reference for Codex-specific loading behavior.
- **GitHub Copilot repository custom instructions** — https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/add-custom-instructions/add-repository-instructions — official support for `.github/copilot-instructions.md` and repository/path-scoped instructions. Verdict: ADAPT; added a concise repository-wide file that points to AGENTS.md without duplicating the full contract.
- **NIST SP 800-218 SSDF v1.1** — https://csrc.nist.gov/pubs/sp/800/218/final — final secure software development framework. Verdict: INSPIRE for lifecycle-integrated secure development and verification; not treated as a product-specific compliance claim.
- **NIST SP 800-218A** — https://csrc.nist.gov/pubs/sp/800/218/a/final — generative-AI and dual-use foundation-model secure development profile. Verdict: INSPIRE for model/agent-specific risk review.
- **OWASP Top 10 for Agentic Applications 2026** — https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/ — agentic-system risk taxonomy. Verdict: INSPIRE for threat modeling, excessive agency and tool-boundary review; verify the current edition before future integrations.
- **OWASP Top 10 for LLM Applications 2025** — https://genai.owasp.org/llm-top-10/ — prompt injection, sensitive information disclosure and related LLM risks. Verdict: INSPIRE for untrusted-input and data-protection controls.
- **OpenSSF Scorecard** — https://openssf.org/projects/scorecard/ — automated open-source supply-chain signals. Verdict: ADAPT as one optional signal in upstream review, never as a substitute for source/license/security inspection.

Research note: general AGENTS.md writing guidance favors durable, repository-specific, testable rules and progressive disclosure over copying generic advice into a large root prompt. aLandi therefore keeps authority and universal invariants in AGENTS.md, detailed procedures in the playbook, acceptance in the master plan, and evidence in INTEL. The owner communication contract is explicit: owner-facing work remains Russian while repository instructions are English.

## P3/P5 — OpenShell sandbox runtime (reviewed 2026-12-03)

- **Canonical source:** https://github.com/ai-openshell/openshell · official release `v0.1.11` published 2026-12-01 · tag commit `2b03ec2d43c574ebe8df85426ddb7ceb98fc50c2`; GitHub reports `verified=true` · repository code license Apache-2.0. Primary records: [release](https://github.com/ai-openshell/openshell/releases/tag/v0.1.11), [tag commit](https://github.com/ai-openshell/openshell/commit/2b03ec2d43c574ebe8df85426ddb7ceb98fc50c2), [LICENSE](https://github.com/ai-openshell/openshell/blob/main/LICENSE), [installation](https://docs.nvidia.com/openshell/v0.1.11/about/installation), [architecture](https://docs.nvidia.com/openshell/v0.1.11/about/architecture), [security best practices](https://docs.nvidia.com/openshell/v0.1.11/security/best-practices).
- **Security advisory review:** NVIDIA Product Security Bulletin 5929 (2026-11-17) lists CVE-2026-100970 through CVE-2026-100982 for specified 0.0.x versions; it does not provide a complete per-CVE affected-version mapping for all 0.1.x builds. v0.1.11 strengthens SSH host-key verification and fixes an egress EIO regression on kernels older than 6.4. Do not infer blanket immunity from omitted version ranges. Sources: https://github.com/NVIDIA/product-security/blob/main/2026/5929/5929.md and [v0.1.11 release notes](https://github.com/ai-openshell/openshell/releases/tag/v0.1.11).
- **Architecture/defaults:** trusted supervisor and untrusted workload are separate; Linux controls include non-root/no capabilities, Landlock filesystem rules, seccomp-mediated process/network controls and an outer network fence. Egress defaults to deny; credentials are supplied only to policy-approved endpoints. L7 mode defaults to `audit`, which logs but does not block. Production policies need explicit `enforce` plus narrow host, binary, HTTP method and path rules.
- **Host requirements:** Docker Engine 28.0+; or Linux Podman 5.x with cgroups v2, rootless networking and active user socket; or MicroVM with KVM on Linux. Ubuntu 24.04 x86_64 is a staging profile only, not the owner host's verified platform. v0.1.11 splits Docker, Podman and VM compute drivers, so all three are pinned with gateway, supervisor, sandbox and prover.
- **Acquisition — VERIFIED DOWNLOADED, NOT INSTALLED:** `infra/sandbox/openshell-v0.1.11-manifest.yaml` pins eight release assets (Debian package, gateway, sandbox, supervisor, three drivers and policy prover), total **242,771,068 bytes** before archive packaging. Acquisition run `47120279695` on source SHA `48be6d5aa492e98f64843e5e737ff1c1ff2346ac` verified tag commit/signature, exact byte length/SHA-256, Debian package identity/version/architecture and tar listing; resulting Actions artifact `15730610292` has **242,778,222 bytes**, digest `sha256:21a9121a91059cc846c541e3c6973a12b2796ca33b1a20a1c49238f25983f9b0`, expires `2026-12-17T13:52:33Z`. Runtime lock records `VERIFIED_DOWNLOADED_NOT_INSTALLED`; target runtime remains `CANDIDATE_NOT_INSTALLED`.
- **Privacy/runtime boundary:** only public upstream binaries enter a temporary Actions artifact. No private prompt, file, credential, voice or user data. No installation, systemd service, host mutation, sandbox activation or arbitrary command execution is claimed.
- **Verdict: ADAPT / DEFER activation.** Adapt its process/network/filesystem boundary into the existing AgentRun/Coder contract, not a second orchestrator or event store. Keep shell/code disabled until owner-host preflight and deterministic escape, filesystem, network, resource, timeout, cancellation and recovery tests pass. Target host is uninspected; runtime stays `CANDIDATE_NOT_INSTALLED`.

## 2026-12-02 — offline knowledge source acquisition and upstream triage

**Kiwix ZIM catalogue — ADAPT; pinned source inventory IMPLEMENTED, reader/runtime DEFERRED.** Queried the live official Kiwix OPDS catalogue and each selected `.zim.meta4`; pinned filename, snapshot date, exact byte length and SHA-256 in `models/offline-knowledge-packs.manifest.json`. The opt-in inventory contains 22 archives: EN/RU full-text Wikipedia without pictures and mini editions, TH Wikipedia, global and RU Stack Overflow, eight specialised Stack Exchange sites, EN/RU/TH Wikisource, and Gutenberg RU/multilingual/EN. `mini` contains article introduction + infobox; `nopic` contains full text without pictures. The downloader verifies live META4 filename/size/SHA, HTTPS host/redirect allowlist, disk preflight, HTTP Range resume and final SHA before atomic promotion. ZIM remains opaque outside Git with `SOURCE.json`/`SHA256SUMS.local`; no extraction, runtime install, Actions artifact or Pages payload. **Not yet downloaded or searchable.** Sources: https://get.kiwix.org/en/faq/ ; https://get.kiwix.org/en/solutions/catalog/ ; https://download.kiwix.org/zim/ ; OPDS API documentation: https://kiwix.github.io/kiwix-tools/kiwix-serve.html .

**Content rights are per corpus, not inherited from Kiwix.** Wikipedia text carries CC BY-SA/GFDL obligations; Stack Exchange content has per-post CC BY-SA versions and needs author/source attribution; Wikisource rights vary per work; Project Gutenberg is US-based and expressly makes no worldwide public-domain warranty. Preserve source URL and item-level notices; do not treat this as a blanket redistribution license. Project Gutenberg requests automated bulk acquisition use approved mirrors rather than its main web site. Sources: https://www.wikipedia.org/ ; https://stackoverflow.com/help/licensing ; https://www.gutenberg.org/policy/terms_of_use ; https://www.gutenberg.org/policy/license .

**OpenStreetMap and complementary geography — ADAPT as separate source stores, not yet pinned.** OSM data is ODbL and requires visible attribution; derivative databases may trigger share-alike obligations. Proposed independent layers: Natural Earth public-domain geography, GeoNames CC BY 4.0 gazetteer, and filtered Wikidata CC0 entities. Keep each dataset's license namespace and provenance separate; pin a dated region extract and digest before acquisition. Sources: https://www.openstreetmap.org/copyright ; https://osmfoundation.org/wiki/Attribution_Guidelines ; https://www.naturalearthdata.com/ ; https://www.geonames.org/export/ ; https://www.wikidata.org/wiki/Wikidata:Database_download .

**Repair manuals — iFixit bulk reuse REJECTED pending commercial license.** Community material is CC BY-NC-SA 3.0; commercial access requires a separate paid plan, which carries strict retention/deletion and no permanent corpus replication. Use individually licensed manufacturer/public-domain manuals instead; do not index community content under the non-commercial license. Sources: https://about.ifixit.com/Info/Licensing ; https://www.ifixit.com/Info/Terms_of_Use .

**Named upstream triage, 2026-12-02 (repository metadata and primary README/license triage; no code imported in this pass):**
- `google-research/paper-orchestra` — Apache-2.0, Python research-paper workflow; model/search integrations require external provider/API credentials. **INSPIRE** specialist-role and synthesis patterns; no private prompts or second orchestrator. https://github.com/google-research/paper-orchestra
- `google/ax` — Apache-2.0, actively changing Agent Executor orchestration runtime. **DEFER** whole-stack adoption: a second agent control plane conflicts with the existing AgentRun journal and requires a separately proven sandbox. https://github.com/google/ax
- `browser-use/jev-ultrafast` — MIT, active upstream; **INSPIRE / compare only** because the ultrafast capability is now a Browser Use mode, not a reason to maintain a fork. https://github.com/browser-use/jev-ultrafast
- `vercel-labs/agent-browser` — Apache-2.0 Rust browser automation CLI. **DEFER** until aCodingi has an isolated, permissioned browser worker and private-data/egress boundary. https://github.com/vercel-labs/agent-browser
- `cloudflare/security-audit-skill` — MIT Skill for multi-phase security review and machine-readable findings. **INSPIRE / selectively ADAPT** after per-file review; a Skill cannot grant shell/network permissions. https://github.com/cloudflare/security-audit-skill
- `vercel-labs/agent-desktop` — Apache-2.0 computer-use CLI. **DEFER** until owner-controlled desktop host, isolation, capture redaction and explicit per-action approvals exist. https://github.com/vercel-labs/agent-desktop
- `ZhuLinsen/daily_stock_analysis` — MIT market-analysis dashboard with multi-source live finance/news and notification integrations. **DEFER** as optional online domain connector; verify market-data terms, quotas, secrets and user-consented external transfer before use. https://github.com/ZhuLinsen/daily_stock_analysis
- `openzim/zim-tools` — GPL-3.0. **DEFER bundled runtime**; review copyleft and runtime isolation before embedding. ZIM archive data and viewer/runtime licenses remain separate.

**Already represented in this register; do not duplicate:** LifeOS (INSPIRE status/goal evaluation, not personal-data store), herdr (INSPIRE session-status vocabulary; no process-persistence guarantee), Chatterbox (upstream retired in Aug 2026; not selected for P6), Meta/Astryx, pingdotgg/T3 Code, Anthropic Skills, Google Elephant-Goldfish, NVIDIA Auto-Ontology and GoogleChrome Modern Web Guidance. No duplicate applications, databases, runtimes or orchestrators were added.

## 2026-12-03 — Owner expansion: PaperOrchestra and offline corpus due diligence

- **Google Research PaperOrchestra — ADAPT selected research-writing pipeline patterns; no runtime or dataset imported.** Primary source: https://github.com/google-research/paper-orchestra/ . Observed repository commit: `d9bae997e793a015ed38bb1605be9eb58c00284f` (2026-11-15); no release tag was evidenced. Repository code declares Apache-2.0. The pipeline separates outline, literature review, section writing, content refinement/reflection and plotting, producing LaTeX/PDF artifacts and citation maps. It expects Python 3.11/Conda and dependencies including Google/OpenAI SDKs, Semantic Scholar/search access, PDF tooling, OpenCV/Matplotlib and Streamlit. It is not offline by default and can transmit proprietary research notes/experimental logs to model and literature providers. The README explicitly says PaperWritingBench is not included and will be released separately; no dataset license or download artifact was verified. Templates and external papers have independent terms. Human researchers remain accountable for claims and citations. **aLandi verdict:** ADAPT the staged manuscript workflow, evidence/citation map and iterative reviewer pattern into the existing Deep Research/Notebook Studio and AgentRun contracts; do not add a second orchestrator, assume API availability, ingest absent benchmark data, or send private materials externally. Keep provider access explicit and one-request consent-bound. Sources: https://github.com/google-research/paper-orchestra/commits/main ; https://github.com/google-research/paper-orchestra/blob/main/requirements.txt ; https://github.com/google-research/paper-orchestra/blob/main/LICENSE ; https://yiwen-song.github.io/paper_orchestra/ .

- **Owner's named agent/tool set — reconciliation:** LifeOS, herdr, Chatterbox, Google AX, Jev Ultrafast, Astryx, Anthropic Skills, T3 Code, Elephant-Goldfish, Vercel agent-browser/agent-desktop, NVIDIA Auto-ontology, GoogleChrome Modern Web Guidance, Cloudflare security-audit-skill and ZhuLinsen daily_stock_analysis already have source-specific entries in this register. Preserve those existing verdicts; do not duplicate records or transplant whole control planes. In particular, Google AX remains DEFER as a competing Kubernetes/Redis/Agent Substrate control plane; Agent Browser and Agent Desktop remain gated on a real isolated worker/host and approvals; Jev Ultrafast has been folded into Browser Use ultrafast mode; Chatterbox is retired; finance connector remains optional and online with separate market-data terms. The absence of a dataset/model/voice license is not permission.

- **Offline corpus rights and scale — reaffirmed:** Kiwix/ZIM is the packaging/reader direction, but corpus rights remain per item/source. Existing 22-entry ZIM manifest is an acquisition inventory, not a downloaded or searchable knowledge base. Full Wikipedia and Stack Overflow archives are large; do not place corpus archives in Git, Pages or Actions. Stack Exchange licensing is revision-specific: before 2011-04-08 CC BY-SA 2.5; 2011-04-08 to before 2018-05-02 CC BY-SA 3.0; on/after 2018-05-02 CC BY-SA 4.0. Every edit creates a separately licensed revision. Attribution needs author/pseudonym, title if supplied, source URI, exact license version and license URI, plus change notices where applicable. The current Kiwix HTML adapter does not yet split a question page into separately attributed question/answer revisions; Stack Exchange can be previewed only and must not enter RAG. Sources: https://stackoverflow.com/help/licensing ; https://meta.stackexchange.com/questions/347758/creative-commons-licensing-ui-and-data-updates ; https://meta.stackexchange.com/questions/396345/i-want-to-use-content-from-a-stack-overflow-stack-exchange-question-and-answer .

Wikipedia text carries CC BY-SA/GFDL obligations; Wikisource rights vary per work. Gutenberg's official machine-readable catalog and rsync mirrors support controlled acquisition, but its U.S.-focused public-domain status is not a worldwide rights warranty; filter individual works for RU/TH use and preserve notices. OSM planet data is very large and ODbL obligations must remain separate from Natural Earth (public domain), GeoNames (CC BY 4.0) and Wikidata (CC0) layers. Start with a dated regional extract, not the whole planet. Open Repair Alliance publishes repair-event records under CC BY-SA 4.0; these are not step-by-step manuals. iFixit API data cannot be permanently mirrored, replicated or used for AI training under its self-serve terms; use only compliant just-in-time retrieval or obtain a separate written license. Linux Git history is useful offline, but the Git-imported history does not provide commit-by-commit history before the Git era; preserve earlier release archives/patches separately and verify signed tags/checksums. Sources: https://meta.stackexchange.com/questions/419975/the-return-of-the-network-data-dump ; https://www.gutenberg.org/ebooks/offline_catalogs.html ; https://www.gutenberg.org/help/mirroring.html ; https://planet.openstreetmap.org/ ; https://www.openstreetmap.org/copyright ; https://openrepair.org/open-data/downloads/ ; https://www.ifixit.com/Developers/Pricing ; https://www.kernel.org/doc/html/latest/admin-guide/quickly-build-trimmed-linux.html .

- **Evidence boundary:** this review inspected primary-source repositories, licenses, official data/catalog pages and documentation. It did not download or execute third-party code, models, voices or bulk datasets. No private prompt, file, voice sample or credential was sent to research providers. Source review is not integration or offline acceptance; P5.15 remains PARTIAL until acquisition, reader/index integration, item-level attribution and RU/EN/TH network-denied retrieval tests pass.

## 2026-12-03 — Portable self-hosted serving and runtime operations

### Caddy: optional same-origin static UI and Gateway front door

- Primary documentation: https://caddyserver.com/docs/caddyfile/directives/file_server
- Reverse proxy contract: https://caddyserver.com/docs/caddyfile/directives/reverse_proxy
- Linux service operations: https://caddyserver.com/docs/running#linux-service
- License: Apache-2.0, https://github.com/caddyserver/caddy/blob/master/LICENSE
- Verdict: **ADAPT configuration pattern; do not vendor the binary**.

The release pack now carries an optional Caddyfile template. It serves the built static UI from the versioned release directory and proxies only the Gateway API/health paths to 127.0.0.1:8000. Caddy binds to 127.0.0.1:8080; the Gateway remains on loopback. This gives the owner a same-origin deployment option without requiring GitHub Pages at runtime. Caddy is not installed or configured by the pack, and no Tunnel, domain, DNS or public ingress is created. Validate the exact Caddyfile against the selected target Caddy version before enabling it.

### Ollama: preserve the vendor systemd unit and use a drop-in

- Linux service documentation: https://docs.ollama.com/linux
- Environment configuration: https://docs.ollama.com/faq#how-do-i-configure-ollama-server
- License: MIT, https://github.com/ollama/ollama/blob/main/LICENSE
- Verdict: **ADAPT operational rule; no Ollama code copied**.

Use `systemctl edit ollama.service` for host-specific environment overrides such as `OLLAMA_MODELS`; do not replace or patch the vendor unit in place. Keep the model store separate from the Gateway state directory and keep the primary checkpoint owner-supplied. The existing runtime-install guidance already treats Ollama installation and model activation as owner-run, host-specific steps.

### Podman Quadlet: retain as an optional sandbox dependency, not the app control plane

- Quadlet/systemd documentation: https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html
- Auto-update documentation: https://docs.podman.io/en/latest/markdown/podman-auto-update.1.html
- License: Apache-2.0, https://github.com/containers/podman/blob/main/LICENSE
- Verdict: **DEFER full adoption; INSPIRE only where P3 sandbox isolation requires it**.

Quadlet provides a useful declarative systemd integration for rootless containers, but adopting it for the entire Gateway/runtime would add a second deployment/control plane and more host dependencies. Keep the current FastAPI + Ollama + systemd baseline. Revisit Podman only for a measured, isolated execution worker after target-host cgroups v2/rootless support, policy boundaries, image provenance and escape tests are verified.

### Integration boundary

These sources inform deployment configuration only. The public product UI does not expose source names or research provenance. The internal INTEL catalog is excluded from the server release pack. The Caddy template, installer and rollback helper are packaged as files; no server was modified and no service was enabled or started.


## 2026-12-04 — Offline Core mini edition: compact local model and speech stack

This is an internal source/provenance record only. No third-party model, voice, runtime or training dataset was installed or activated by this review. A model-card license does not automatically license its training dataset, runtime code, front end or transitive dependencies.

### Compact local chat model

- **Qwen3.5-0.8B — ADAPT as an optional mini/fallback model candidate; not the primary model.** Official model card revision: `Qwen/Qwen3.5-0.8B@2fc06364715b967f1860aea9cf38778875588b17`; model license Apache-2.0. The card describes a 0.8B multimodal model with 201-language coverage and 256K context, but positions this size for prototyping/development and its benchmark quality is materially below the larger family members. Official Ollama library exposes `qwen3.5:0.8b` (approximately 1.2–1.3 GB including its package components; page digest prefix observed as `6a061203ed02`, not a complete immutable digest). Sources: https://huggingface.co/Qwen/Qwen3.5-0.8B/tree/2fc06364715b967f1860aea9cf38778875588b17 ; https://ollama.com/library/qwen3.5:0.8b .
- **Compatibility gate:** current `models/runtime-stack.lock.json` pins Ollama 0.40.16; official upstream latest at this review is v0.40.19 (2026-11-26). Do not silently advance the runtime or assume a model tag works because the registry lists it. Before mini-edition inclusion, pin the complete Ollama manifest digest and archive SHA, test the exact model/runtime pair, and record cold/warm latency, memory, prompt-following, RU/EN/TH language quality and fallback behavior. Primary runtime sources: https://github.com/ollama/ollama/releases/tag/v0.40.19 ; https://github.com/ollama/ollama/blob/main/LICENSE .
- **Verdict:** candidate only. Keep the owner's larger primary checkpoint separate and do not make 0.8B the default for ordinary chat.

### Thai offline TTS

- **MakHamTTS Paradee — ADAPT candidate for a compact Thai voice.** Model repository revision `pythainlp/MakHamTTS@cd812941e8848bffe0dcc9182720ba7cc8ddd13e` declares Apache-2.0 model weights; it contains a single-speaker INT8 ONNX model listed at approximately 8.07 MB (7.88M parameters), plus a larger optional FastThaiG2P model bundle. Model source: https://huggingface.co/pythainlp/MakHamTTS/tree/cd812941e8848bffe0dcc9182720ba7cc8ddd13e .
- **Separate training-data rights:** `pythainlp/MakHamTTS-dataset@0fe6492125420b6075687f0aded24410d2f16b11` is about 16.1 GB / 94,530 examples / 100 hours and declares CC BY 4.0. The training dataset is not required for inference and must not be included in the mini runtime pack. Preserve attribution if the dataset or derived material is ever redistributed. Source: https://huggingface.co/datasets/pythainlp/MakHamTTS-dataset/tree/0fe6492125420b6075687f0aded24410d2f16b11 .
- **Runtime/source pins:** `wannaphong/MakHamTTS` source commit `237958fb966f46caecd1de423a366be6903e60eb` declares Apache-2.0; AWS `awslabs/FastThaiG2P` commit `c41fa9006869dd3f7b8fc861de16388e89d8ad0c` declares Apache-2.0. Sources: https://github.com/wannaphong/MakHamTTS/tree/237958fb966f46caecd1de423a366be6903e60eb ; https://github.com/awslabs/FastThaiG2P/tree/c41fa9006869dd3f7b8fc861de16388e89d8ad0c .
- **Verdict:** ADAPT after pinning the exact inference path/dependencies and adding Thai tone, punctuation, numeric-reading, cancellation, cold-start and offline golden-audio tests. Prefer the 8 MB single INT8 model; do not download the 16 GB training corpus for runtime use. No files downloaded in this review.

### Multilingual TTS candidate — Pizza TTS

- **Model weights:** `anchpop/pizza-tts@be097773b432d565d3da968c8f760f528813f57d` declares Apache-2.0 model weights and publishes 13 language bundles including English, Russian and Thai, each approximately 32.1 MB, with five ONNX graphs and per-language front ends. Source: https://huggingface.co/anchpop/pizza-tts/tree/be097773b432d565d3da968c8f760f528813f57d .
- **Runtime source:** public source repository `anchpop/lexide@c35deaef754fdd8053de621ac5376a6a5f9679eb` contains a Rust/WASM runtime and browser package, but the repository root has no LICENSE and `tts/runtime/Cargo.toml` / `tts/web/package.json` do not declare a package license. The model notice explicitly licenses the front-end adapters/label rules Apache-2.0, not unambiguously the full TTS runtime. The browser eSpeak adapter is GPL-3.0-or-later; the Thai front-end dictionary is modified Wiktionary content under CC BY-SA 4.0 and requires attribution/share-alike. Sources: https://github.com/anchpop/lexide/tree/c35deaef754fdd8053de621ac5376a6a5f9679eb ; https://huggingface.co/anchpop/pizza-tts/resolve/be097773b432d565d3da968c8f760f528813f57d/frontend-notices.txt .
- **Verdict: DEFER code/runtime reuse.** Model weights can be reconsidered independently only with a separately licensed inference implementation, ONNX I/O contract, per-language parity tests and the full frontend notice chain. Do not copy the unlicensed runtime or bundle the GPL/CC BY-SA components without explicit compatibility and notice handling.

### Existing voice-stack rights and language coverage

- **Piper RU/EN voices — ADAPT as optional offline TTS, with model-card attribution and GPL boundary.** Existing lock pins `piper-tts==1.8.0` at `OHF-Voice/piper1-gpl@639388b6317fc4731e91d53da42aea68fd4166ff` (GPL-3.0-or-later) and the exact retrained voices `ru_RU/dmitri/medium` + `en_US/joe/medium` at `rhasspy/piper-voices@2f358b6a560e3a913ebf509b2f3344f20b367f94`. The official Piper commercial-use list explicitly includes both voices: Dmitri's own dataset is CC0 and its `hifi_tts_92` base carries CC BY 4.0 attribution; Joe's own dataset and `rdh` base are CC0. Always ship each `MODEL_CARD` and the Hi-Fi TTS attribution with Dmitri; never substitute older same-named Lessac-derived checkpoints. Piper makes no blanket grant over voice weights and notes derivative-work questions remain unsettled, so keep the precise provenance chain and owner legal review. The v1.8.0 corresponding source tarball is 24,276,117 bytes, SHA-256 `830588aded347df579c91a32703e0fc2a3685d84f1e3533b14f2de69135d4904`; include it with any distributed wheel to satisfy the GPL source obligation. No approved Thai Piper voice is in the current lock. Sources: https://github.com/OHF-Voice/piper1-gpl/tree/639388b6317fc4731e91d53da42aea68fd4166ff ; https://github.com/OHF-Voice/piper1-gpl/blob/639388b6317fc4731e91d53da42aea68fd4166ff/docs/LICENSING.md ; https://github.com/OHF-Voice/piper1-gpl/blob/639388b6317fc4731e91d53da42aea68fd4166ff/docs/COMMERCIAL_USE.md ; https://huggingface.co/rhasspy/piper-voices/tree/2f358b6a560e3a913ebf509b2f3344f20b367f94 .
- **Whisper.cpp and Silero VAD — retain existing pins.** Whisper.cpp 1.9.5 at `d1be6fde11ac6e0407606b4e42fe72d34add8037` is MIT; the current acquired model is large-v3-turbo Q5_0, not a mini-edition model. Silero VAD ONNX at `066409f3d9db45a30d21dfcbf9147826ffdd7052` is MIT and already pinned; its ONNX Runtime wheel remains target-platform-specific and is not yet installed. Sources: https://github.com/ggerganov/whisper.cpp/tree/d1be6fde11ac6e0407606b4e42fe72d34add8037 ; https://github.com/snakers4/silero-vad/tree/066409f3d9db45a30d21dfcbf9147826ffdd7052 .
- **Other candidates:** CosyVoice3 has an Apache-2.0 code/model path but its official materials describe academic/demo use and do not establish a compact target-host profile; DEFER. `vtts` search results claim a tiny Apache C99 Thai/English runtime, but no authoritative public source repository/revision was located; REJECT pending verifiable provenance. Neither is part of the mini pack.

### Mini-edition integration decision

1. Keep the first mini edition model-neutral and separate from the full server release: a small Ollama-compatible chat model candidate, an ASR model, VAD, and language-specific TTS assets each have their own immutable revision, digest, license and optional/required status.
2. Keep the browser shell, model files, voice files, language dictionaries and SQLite/index state in separate portable directories. No training corpora or model weights enter Git, Pages or the server code pack.
3. Use a minimal FTS5/SQLite first-stage knowledge index; add embeddings/reranking only after a measurable multilingual retrieval evaluation. Do not add a second database/service for the mini edition.
4. The mini edition is **not yet implemented or accepted**: no language pack archive, Settings lifecycle, OPFS/IndexedDB persistence, user-selected external folder reattachment, network-denied startup, RU/EN/TH retrieval/audio golden set or migration test is claimed. Keep P5.16 PARTIAL until these exact acceptance gates pass.



## 2026-12-04 — Offline Core mini chat-model candidate recheck

- Primary source: [Qwen3.5-2B model card](https://huggingface.co/Qwen/Qwen3.5-2B). The model is Apache-2.0. The model card explicitly frames the 2B scale for prototyping, task-specific fine-tuning and research/development; this is not evidence of production-grade local coding or agent quality.
- Runtime distribution source: [Ollama qwen3.5:2b-q4_K_M](https://ollama.com/library/qwen3.5:2b-q4_K_M) lists a 1.9 GB Q4_K_M variant, registry digest prefix `1e2d21a4f03a` and Apache-2.0 licensing.
- Existing staged provenance: Ollama acquisition run #44900155025, artifact #14705687482, archive size 1,945,791,476 bytes, SHA-256 `2ad17fdc30cc372159f369cf3bc63f5ec39a7649492b56cc27ac45bb45b14637`. No new download was started.
- Verdict: **CANDIDATE, NOT APPROVED** for the Ubuntu 24.04 x86_64 CPU-first reference profile. It is the smallest currently staged chat-model candidate in the locked Ollama path, but RU/EN/TH quality, coding/tool-use, latency, RAM and thermal acceptance on the owner host remain unverified. Keep the owner-supplied 4B primary model separate.
- The component inventory is recorded in `models/offline-core-mini.manifest.json`. It deliberately remains non-shippable: whisper-cli/FFmpeg and Tesseract runtime closure are missing; VAD/Tesseract SHA-256 values are not committed; Piper distribution review and OpenShell host acceptance remain open; no single archive or reversible mini-edition installer exists.


## 2026-12-04 — Web Locks API for Direct Chat cross-tab arbitration

- Primary sources: [MDN Web Locks API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API), [MDN LockManager.request()](https://developer.mozilla.org/en-US/docs/Web/API/LockManager/request), [W3C Web Locks API Working Draft](https://www.w3.org/TR/web-locks/).
- Verified contract: Web Locks are scoped to one origin; an exclusive same-name request is queued while another tab/worker holds it; an async callback retains the lock until its promise completes; `ifAvailable: true` invokes the callback with `null` instead of waiting; `navigator.locks.query()` returns a snapshot of held and pending locks. The API requires a secure context.
- Verdict: use one stable per-chat lock name shared by ordinary Direct Chat sends and recovery. Normal sends request with `ifAvailable` and fail closed when another tab owns the chat; recovery waits for the same exclusive lock, then re-reads the persisted turn before status/replay. This prevents duplicate same-origin tab work, but it does not coordinate separate browser profiles/devices and does not replace Gateway-side idempotency or single-active-turn enforcement.
- **2026-12-11 IndexedDB fallback evidence:** when `navigator.locks` is absent, the browser uses the existing `alandi-direct-chat-locks-v1` database and a per-chat lease record. A short overlapping `readwrite` transaction performs read/check/write atomically; a live lease owned by another tab aborts acquisition; owner tokens use `crypto.getRandomValues`; active leases renew and are deleted only by their owner. Recovery waits for the same lease before re-reading server state. If IndexedDB or secure randomness is unavailable, the operation fails closed before creating a duplicate request/replay stream.
- **Additional primary sources (checked 2026-12-11):** [W3C Indexed Database API 3.0 Working Draft, 2025-08-13](https://www.w3.org/TR/IndexedDB-3/) documents transaction scheduling, serialization of overlapping read/write scopes and atomic commit/abort; [MDN IDBTransaction](https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction) and [MDN IDBDatabase.transaction()](https://developer.mozilla.org/en-US/docs/Web/API/IDBDatabase/transaction) document transaction lifecycle, read/write modes and failure behavior. The W3C 3.0 document is explicitly a Working Draft, not a final Recommendation.
- **Regression evidence in repository:** `tests/e2e/alandi-provider.spec.mjs` runs RU/EN two-tab send and recovery cases with Web Locks enabled and with `navigator.locks` disabled, checks the IndexedDB lease while a second tab waits, verifies owner-checked release, exactly one submission/status lookup/replay, zero duplicate prompt POSTs, and fail-closed behavior when IndexedDB is unavailable. These are authored browser regressions; do not mark them VERIFIED until the exact code/test SHA has a successful Chromium run.
- **Verdict: ADAPT** IndexedDB's origin-scoped serialized read/write transaction as a compatibility lock, while retaining server idempotency/single-active-turn enforcement as the authority. This fallback is implemented and regression-covered; it does not coordinate separate browser profiles/devices and does not replace real Safari/device acceptance.


## 2026-12-04 — Graphify deterministic UI Surface extension

- **Pinned tool:** `graphifyy[sql]==0.9.97`, Python 3.13; no model/API extraction is used in the code-only pilot.
- **Primary sources:** [Graphify shrink-guard discussion #4940](https://github.com/Graphify-Labs/graphify/issues/4940), [Graphify export guard implementation](https://github.com/Graphify-Labs/graphify/blob/v8/graphify/export.py), [Graphify cluster-only workflow reference](https://github.com/Graphify-Labs/graphify/blob/v8/graphify/skills/vscode/references/update.md).
- **Finding:** Graphify's overwrite guard deliberately refuses to replace a graph when previously saved semantic nodes disappear from a rebuilt graph. The aLandi pilot adds deterministic `_origin=ui-surface` CSS/DOM/JS nodes after source clustering; a second `cluster-only` rebuild from source does not know those extension nodes, so it would discard the bridge and correctly trip the guard. Do not bypass the shrink guard with force or delete saved nodes.
- **Verdict: ADAPT the workflow boundary, not Graphify internals.** Cluster the source graph once, attach deterministic UI Surface nodes with stable IDs, explicit `UI Surface` community and source provenance, validate node/edge integrity in `scripts/graphify_ui_surface.py --validate-only`, then export/query the augmented graph without a second source-only re-cluster.
- **Exact pilot evidence:** run #47249864095 on source SHA `0e68a28bf4ca3a092cb634a54f92a5b9b0c8e684`, SUCCESS; artifact #15797501492, SHA-256 `0bb09b22c068b25d5f867c86d90014a0007fa10d992e40b226e4a5f28bf7d3fc`. Verified export: 4,099 nodes, 9,398 edges, 1,733 deterministic UI Surface nodes, 0 dangling edges. The succeeding workflow also runs the bridge's Python unittest file with Python 3.13. The code graph is an architecture aid, not a proof of runtime/browser behavior.

## 2026-12-04 — Browser Python Worker and Pyodide runtime pin

- **Implementation:** `index.md` now starts a same-origin ES module Worker on demand; `assets/js/python-worker.mjs` owns Pyodide loading and serial Python execution; `sw.js` includes the Worker script in the public static shell. The pinned online fallback is used only when `navigator.onLine` is not false. The local asset path is `assets/vendor/pyodide/0.29.5/`.
- **Upstream release pin:** Pyodide `0.29.5`, release/tag commit `05804b32e55628ad2269655f3c5a097fb4a966ee`; official GitHub core archive `pyodide-core-0.29.5.tar.bz2`, 5,986,891 bytes, SHA-256 `ab08aafc11a3c9a0fe73825eb2cec78bda9464348dd17414e7ec0132ef3451e8`. The lock is recorded in `models/browser-python-runtime.lock.json`.
- **Primary documentation:** [Pyodide 0.29.5 deployment guide](https://github.com/pyodide/pyodide/blob/0.29.5/docs/usage/downloading-and-deploying.md); [Pyodide 0.29.5 Web Worker guide](https://github.com/pyodide/pyodide/blob/0.29.5/docs/usage/webworker.md); [official v0.29.5 release](https://github.com/pyodide/pyodide/releases/tag/0.29.5); [Pyodide versioning announcement](https://blog.pyodide.org/posts/314-release/).
- **Runtime closure finding:** the 0.29.5 core archive contains `pyodide.asm.js`, `pyodide.asm.wasm`, `pyodide.mjs`, `python_stdlib.zip`, `pyodide-lock.json` and Node/package support files. It is the minimal set needed to start the runtime. It does not include the additional wheel packages of the full distribution. The `pyodide.mjs` loader loads `pyodide.asm.js`; do not rename it to `.mjs`. The Pyodide documentation notes that self-hosting requires correct WASM MIME and CORS headers, and that local core is not the full package closure.
- **Compatibility:** the 0.29.x line targets Python 3.13; the new 314.x version family targets Python 3.14. Do not bump to 314.x merely because it is the latest stable line: test actual supported iOS Safari/mobile browsers and the existing Worker first.
- **License and ship decision:** the Pyodide source root is MPL-2.0, but the release core contains compiled CPython/stdlib and statically linked C/C++ runtime code. The CPython PSF notice and all Emscripten/libc++/system-library notices have not yet been enumerated against the exact binary build. **Verdict: PINNED, NOT DOWNLOADED LOCALLY, NOT SHIPPED.** Do not put the core archive into public pages or a release pack until the full license/NOTICE chain is closed.
- **Security boundary:** a Worker prevents synchronous Python loops from freezing the page UI and can be terminated as a unit. It is not a security sandbox: do not execute untrusted coding-agent output here. Server-side code execution remains behind the approved Gateway isolation boundary.
- **Test status:** focused Playwright scenarios cover local-runtime selection, online fallback, offline no-fallback and main-thread responsiveness; exact-head Chromium execution for commit `64af3c368b220870a2f0898c2cdec97a23e8eb5d` was still running at the time this record was written. This record does not claim real Pyodide/WASM runtime or network-denied browser acceptance.

## 2026-12-04 — Browser personal/shared memory portability adapter

- **Source stores:** root UI `AI_Agent_DB_v87`, version 2, object stores `memory` (private local facts), `sharedMemory` (explicitly shared facts), and `cache` (excluded). The personal/shared adapters call the existing `MemoryDB.getAll({strict:true})` and `SharedMemoryDB.getAll({strict:true})`; no schema migration is performed.
- **Format:** model-neutral portable envelope v1 compatible with `gateway/memory/portable_contract.py`: canonical JSON, a SHA-256 per payload and per bundle, stable prefixed IDs (`private:<id>`, `shared:<id>`), explicit personal scopes, UTC timestamps, strict size/count/type checks.
- **Safety behavior:** export never reads `cache`, localStorage or provider settings. Import is preview-first and applies personal/shared changes in one IndexedDB read-write transaction. Identical existing records are skipped; divergent same-ID entries abort the complete transaction; the importer never overwrites. Local JSON backup is not encrypted and the bilingual UI warns users to keep the file private.
- **Explicit exclusions:** API keys/tokens, provider settings, cache, chats/projects (separate existing formats), notebook DB, coding workspace metadata and filesystem directory handles. Not a full product snapshot or a sync transport.
- **Acceptance:** `tests/e2e/memory-portability.spec.mjs` verifies secret/cache exclusion, bundle validation and round-trip, tamper rejection, conflict detection and all-or-nothing behavior. Exact-head Chromium CI remains the verification authority.

## 2026-12-04 — aNoteBooki notebook copy import

- Existing exportNotebook() JSON can now be imported with the matching importNotebook() API. The importer is copy-only: it allocates a new notebook ID and new item IDs, detaches origin-device project/chat references and forces autoTransfer=false.
- Source-chat turns are validated against the included source-note/file text hashes; evidence offsets and quoted text are checked against the exact source content before import. selectedSourceIds, hash map keys, sourceSelectionKey and evidence sourceId references are remapped to the newly generated local IDs.
- Accepted item types are note, HTTP(S) source reference without embedded credentials, bounded local text/Kiwix source record with recorded SHA metadata, and source-chat turn. Import is atomic across notebook/items/events and never updates/deletes an existing notebook.
- E2E regression verifies a round-trip note + evidence turn, new ID mapping and detached foreign project/chat links. Exact-head Chromium verification pending at the time of this note.
- File contains unencrypted personal text and is not transferred by any connector. Import is a new copy, not an update/merge protocol; repeated import creates another copy. Notebook revision/tombstone lifecycle remains open.

## 2026-12-04 — Coding Workspace metadata-history import

- Coding Workspace export is a bounded metadata/event JSON envelope, not a file backup. A new importMetadata(targetProjectId,bundle) API validates schema, source project identity, monotonic event sequence, known event types and size.
- Import is append-only into an already existing Coding Project. It re-sequences bounded, sanitized source event history and preserves the target project's current local rootHandle/rootLabel. It never imports directory handles, file bytes, editor contents, commands, recovery snapshots or private prompts.
- New workspace_history_imported marker records source project ID and imported event count. The event history remains capped at 500 and is trimmed transactionally.
- E2E extends the scope/handle test: export project A metadata, import into fresh project C, verify no rootLabel/handle crosses, event log is re-sequenced, existing project A/B handles remain scoped, and private prompt attempts are still rejected.
- The owner still must select/authorize a destination folder on each device; this is metadata continuity, not file or runtime portability.

## 2026-12-04 — owner-supplied primary model download procedure

- Canonical model artifact: `HauhauCS/Qwen3.5-4B-Uncensored-HauhauCS-Aggressive` at immutable revision `c09cdbcdb1fefad6d335809d445621b5f5ba0c6e`, file `Qwen3.5-4B-Uncensored-HauhauCS-Aggressive-Q4_K_M.gguf`, 2,707,513,696 bytes, SHA-256 `79e28ecacf84e75b6056cf4059636d435aa9eb67795780f7b7dbc7d32a962741`.
- Added `scripts/download_primary_model.sh`: uses the official Hugging Face CLI `hf download` pinned to the exact revision, verifies exact size/SHA, refuses overwrite of a mismatching existing file, and refuses a destination inside the Git checkout. It is owner-run and is not invoked by the Server Release Pack installer.
- Official CLI source: https://huggingface.co/docs/huggingface_hub/guides/cli — `hf download` supports explicit filenames, immutable `--revision` and `--local-dir`. Verdict: suitable for the owner-only model acquisition step; keep the Gateway's uv.lock environment untouched by using a dedicated temporary download venv.
- The model is a community fine-tune. Its chat template and stop-token behavior must be reviewed against the official Qwen3.5 template before creating an Ollama tag or changing `ALANDI_ALLOWED_MODELS`.


## 2026-12-04 — Model Interaction Runtime (MIR) standards and tooling review

**Repository baseline:** `DorpNay/skills-github-pages` main source SHA `3930595d33a132c494084e281d1caff03418fd74`. The focused technical register is `docs/archive/reference/MODEL_INTERACTION_ARCHITECTURE_AND_IMPROVEMENTS_RU.md`.

### Primary protocol and security sources

| Source | Version/status verified at 2026-12-04 | Finding / aLandi verdict |
|---|---|---|
| [MCP 2026-07-28 specification](https://modelcontextprotocol.io/specification/2026-07-28) and [release notes](https://blog.modelcontextprotocol.io/posts/2026-07-28/) | FINAL | Stateless requests, per-request capability metadata, header-based routing, MRTR, authorization hardening and deprecation policy. ADAPT to tool/context boundary; not an approval system or sandbox. |
| [MCP release tracker](https://plan.modelcontextprotocol.io/releases) | 2026-12-15 listed NOT READY at snapshot | Do not implement a not-yet-final spec as baseline. |
| [A2A 1.0 specification](https://a2a-protocol.org/latest/specification/) | 1.0.0 stable release | Interoperability for independent remote agents/tasks, Agent Cards, streaming and artifacts. DEFER until a genuine external-agent boundary exists. |
| [A2A v1.0 changes](https://a2a-protocol.org/latest/whats-new-v1/) | Published | Proto is normative source; clarified versioning, task semantics, auth and interfaces. |
| [AG-UI lifecycle](https://docs.ag-ui.com/spec/1.0/events/lifecycle) | 1.0 spec | Run lifecycle distinguishes cancelled from failed/succeeded and transport truncation from received cancellation. INSPIRE/ADAPT event mapping; preserve current durable journal. |
| [OpenTelemetry GenAI conventions](https://github.com/open-telemetry/semantic-conventions-genai) | Development | Useful GenAI spans/metrics/token usage vocabulary. Pin snapshot; do not call stable. |
| [OWASP LLM Top 10](https://genai.owasp.org/llm-top-10/) | 2025 edition | Prompt injection, sensitive disclosure, supply chain, poisoning, output handling, excessive agency, prompt leakage, vector weaknesses, misinformation, unbounded consumption. ADOPT threat checklist. |
| [IETF Idempotency-Key draft-09](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/) | Internet-Draft updated 2026-11-21; not an RFC | Reference for POST retry/replay/conflict/expiry semantics; retain explicit draft status. |
| [FastAPI client generation](https://fastapi.tiangolo.com/advanced/generate-clients/) | Official docs | OpenAPI 3.1 can drive generated TypeScript clients. ADAPT one generator, avoid manual schema duplication. |
| [Ollama API](https://github.com/ollama/ollama/blob/main/docs/api.md) | Official API | Native /api/chat, model discovery/show and model digest. Pin exact model identity. |

### Provider API primary documentation

- [OpenAI Responses API](https://platform.openai.com/docs/api-reference/responses) — evaluate as a separate native adapter; do not silently map all semantics to Chat Completions.
- [Anthropic Messages API](https://docs.anthropic.com/en/api/messages) — current repository provider matrix did not show a native adapter; add only for an explicit supported-provider decision.
- [Gemini API](https://ai.google.dev/api) — compare native API against the currently used OpenAI-compatible endpoint before exposing native-only capabilities.
- [Ollama API](https://github.com/ollama/ollama/blob/main/docs/api.md) — local model runtime, chat, embeddings and model metadata.

### Reuse verdicts

- **ADOPT/current:** FastAPI + Pydantic + OpenAPI, Playwright, pytest/httpx, Ollama.
- **ADAPT:** OpenAPI TypeScript generator (Hey API or OpenAPI Generator; choose one after fixture), MCP SDK for concrete tool boundaries, AG-UI event mapping, OpenTelemetry SDK with pinned Development conventions.
- **DEFER:** A2A SDK until external agents exist; LangGraph/Temporal/Restate/Hatchet until a measured orchestration gap.
- **REJECT as wholesale replacement:** LiteLLM Proxy for current route semantics because automatic provider fallback conflicts with per-request consent and private-data isolation. Its routing/budget behavior may be studied selectively.
- **LIMIT/DEPRECATE:** browser BYOK keys in localStorage for stronger privacy posture; the current public static UI cannot provide a server-side secret vault.

### Repository implementation finding

`PROVIDER_SETUP.md` owner update 2026-11-28 identifies an implementation gap: broad saved cross-provider opt-in adds alternate providers to candidates; successful-route toast is too late to constitute consent before transfer. MIR-01 prioritizes replacing it with one-request consent bound to request digest, destination and data scope. No live provider requests or private prompt transfers were made in this research pass.

**Verdict:** use standards as protocol contracts and testable vocabulary, not as a reason to install multiple orchestration frameworks. Preserve the existing Gateway, SQLite journal, Direct Chat and owner privacy invariants.

## 2026-12-04 — GitHub awesome-copilot catalogue review (P0.17 / P3 / P8)

- **Catalogue and source of truth:** [awesome-copilot.github.com](https://awesome-copilot.github.com/) and [github/awesome-copilot](https://github.com/github/awesome-copilot). The catalogue contains community-contributed agents, instructions, Skills, plugins, extensions and Learning Hub material; catalogue membership is not a compatibility or security endorsement.
- **Immutable upstream snapshot:** `github/awesome-copilot@43a11657b19afaa96568f4736a14f80583b8f583`, GitHub API reports a verified commit signature, 2026-12-04T00:49:03Z. Root LICENSE blob `89bc5e962c9944cdb050887062afdaaf89be504a`: MIT, copyright GitHub, Inc. Preserve its notice when redistributing substantial copied portions. No substantial upstream source text or executable code was copied in this review.
- **Security gate:** [GitHub Agent Skills documentation](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills) warns that third-party Skills are not verified and may contain prompt injection, hidden instructions or malicious scripts; inspect/preview and pin a version. `gh skill` is public preview. aLandi does not wholesale-install the Copilot marketplace, trust `allowed-tools`, or run upstream scripts.
- **ADAPT — runtime accessibility:** upstream `agents/accessibility-runtime-tester.agent.md`, blob `ba789a0de55a2c59eda2a52b61c774288c1d9165` (5,021 characters). Adapted its useful runtime-first keyboard/focus/dialog/form/error checks into aLandi-authored `skills/coder/accessibility-runtime/SKILL.md` (3,884 characters; SHA-256 `5662e0566a496aa02e76e09456064989a1da54545a29adc9423d01cce3e48395`). Deliberately omitted upstream GPT-5 model binding and Copilot/VS Code tool list. Coder package/profile v1.1.0 routes it through a fixed eight-ID allowlist; `runtime_capabilities=[]`, `tool_permissions=[]`. Two routing regressions and Lite Gateway Tests on SHA `3930595d33a132c494084e281d1caff03418fd74` passed Python 3.12/3.13/3.14. This is task guidance, not WCAG or screen-reader evidence.
- **INSPIRE — debugging:** upstream `agents/debug.agent.md`, blob `f8b30690c34fda839c50cfe30326b98589af5a80`. Reproduce → isolate → test → minimal fix → re-verify is already represented by `skills/coder/debugging-observability` and `test-first-delivery`; no duplicate import.
- **INSPIRE — browser testing:** upstream `agents/playwright-tester.agent.md`, blob `809af0e3303952d7cdbcef52a87ec659d25bedcd`. Runtime-first browser evidence is useful; Copilot browser tool names are not aLandi APIs. Existing Playwright/Chromium acceptance remains the execution source of truth; no fake tool bridge added.
- **INSPIRE / DEFER — Skill discovery and staging:** upstream `skills/agent-skill-stack/SKILL.md`, blob `e89c861c51f249247ec923e0e8fa69251d3c169e`, plus `scripts/skill_index.py` and `scripts/stage_install.py`, reviewed but not executed. Capability matching, overlap removal, metadata-only discovery and staged preview may help future P3 Skill Factory. Defer a dynamic external registry/installer until inert import, immutable provenance, evaluation, human approval, atomic rollback and permission intersection are implemented. Do not transplant Copilot-specific scripts unchanged.
- **INSPIRE — security:** upstream `instructions/agent-safety.instructions.md`, blob `328053c12488cba6a72a679cc017e396c2100c36`, and `instructions/security-and-owasp.instructions.md`, blob `91d2bc0b473c4feb9811a3c0280b8a44fed5e70f`; relevant principles are already covered by live `AGENTS.md` and `skills/coder/security-boundaries`, so no duplicate policy copy.
- **INSPIRE — test-gap discovery:** upstream `skills/test-gap-audit/SKILL.md` (explicit MIT metadata) separates coverage gaps from general bug/security audits, maps high-risk paths to missing assertions and prioritizes regression cases. Adapt the useful scope→behavior map→normal/failure/recovery cases into existing `test-first-delivery` and acceptance workflow; no registry runtime or copied bundle.
- **INSPIRE — security review:** upstream `skills/security-review/SKILL.md` uses cross-file data-flow tracing, dependency/secrets checks, severity and self-verification. Its auxiliary pattern files and broad auto-audit workflow are not installed. Existing `security-boundaries` and Security Sentinels remain authoritative; findings require concrete evidence.
- **INSPIRE — browser testing:** upstream `skills/webapp-testing/SKILL.md` emphasizes real browser interactions, console/network evidence and deterministic cleanup. Existing Playwright/Chromium suite is retained; generic MCP server/tool references are not aLandi runtime APIs.
- **REJECT — Copilot-only plugins:** `plugins/testing-automation/plugin.json` and `plugins/security-best-practices/plugin.json` depend on Copilot marketplace/extension tool contracts and are not compatible aLandi runtime packages. Their generic workflows are covered by local tests/quality gates; no MCP server, external dependency, model or secret was added.
- **ADAPT — agentic threat lens:** upstream `skills/agent-owasp-compliance/SKILL.md` (OWASP ASI Top 10 2026) was mapped against the existing security-boundaries Skill. Added a concise ten-risk checklist (goal hijack, tool misuse, identity/privilege, supply chain, code execution, memory poisoning, inter-agent replay, cascading failure, approval abuse, rogue-agent response). Explicitly a review lens, not a compliance claim or new runtime gate.
- **INSPIRE — governance patterns:** upstream `skills/agent-governance/SKILL.md` emphasizes restrictive policy composition, scoped tool access, human review and audit trails. Existing aLandi contracts already enforce least privilege and action-bound approval; no duplicate policy engine or model-directed authorization was added.
- **INSPIRE — evaluation harness:** upstream `agents/research-harness-engineer.agent.md` recommends positive controls, null baselines, independent held-out data, baseline reproduction and deliberate breakage. Added the bounded positive/negative guard-fixture rule and baseline/holdout reminder to `test-first-delivery`; broader model benchmark work stays with P5.9.
- **NO CHANGE — supply-chain integrity:** upstream `skills/agent-supply-chain/SKILL.md` describes SHA-256 manifests and provenance. Existing server-pack/model-artifact manifests already provide the required integrity boundary; no parallel manifest format was introduced.
- **DEFER — OpenAPI application scaffolder:** upstream `skills/openapi-to-application-code/SKILL.md` generates a whole application from a spec. MIR-02 needs typed contracts and a generated client for the existing Gateway, not a replacement application scaffold.
- **REJECT — API drift detector:** upstream `skills/api-breaking-change-detector/SKILL.md` is C# controller/DTO-specific and does not fit the Python FastAPI + JavaScript client surface. MIR-02 will use schema/client generation and contract tests instead.
- **NO CHANGE — context map:** upstream `skills/context-map/SKILL.md` provides a generic file/dependency/test inventory. Existing repository-navigation Skill and task-relevant source inspection already cover this without adding a mandatory review pause.
- **REJECT — API architect agent:** upstream `agents/api-architect.agent.md` requires an extra user “generate” gate and Copilot-specific Code Interpreter workflow; it is not aLandi runtime or a suitable owner interaction model.
- **P8 package closure:** inspecting the first release artifact showed that `gateway/agent_runtime/skills.py` shipped without `skills/coder/`. The release pack builder/verifier now includes and validates all eight Skills by exact allowlist, per-file size and hash, with missing/tamper regressions. Exact artifact is run #47283579831 / artifact #15816751513 / source SHA `c446bc69f14b774d221e38c3701a6dd6fffe2c8d` / archive SHA-256 `1d3d0ddf3dc28a6abbc79099bf4748f84fa66e613e4ffff60c0b508d4fa81ee1`.
- **Verdict after both sweeps:** two ADAPT, nine INSPIRE, two DEFER, four REJECT, two NO CHANGE. No upstream agent prompt, Copilot model/tool declaration, plugin package or executable script was installed. Provenance is engineering-only and must not appear in the aLandi product UI. No upstream agent prompt, Copilot model/tool declaration, plugin package or executable script was installed. Provenance is engineering-only and must not appear in the aLandi product UI.


## 2026-12-05 — Model Interaction Runtime: MIR-02 contract + external-source sweep

**Repository baseline:** live main before this research update: `f7bb4898a1bccda6b273db44654dbc33a378a47e`. Research/implementation-handoff document expanded in commit `378316a02cb3567c4a390120a80633101fb2d8ed` and standards matrix refreshed in the following documentation commit. Current Gateway evidence: `gateway/app.py` uses FastAPI 0.165.0 with docs/OpenAPI routes disabled; Direct Chat and AgentRun handlers manually read bounded JSON and perform allowlist validation; `pyproject.toml` does not directly pin Pydantic v2; `jsonschema==4.26.0` is already installed. No canonical checked-in Pydantic request/response schema or generated TypeScript Gateway SDK was found in the current API surface.

### Standards and protocol sources

| Source / current version | Relevant finding | License / maturity | Verdict |
|---|---|---|---|
| [OpenAPI 3.2.1](https://spec.openapis.org/oas/v3.2) (2026-09-10), [3.2 announcement](https://openapis.org/blog/2025/09/23/announcing-openapi-v3-2/) | Latest OAS includes streaming/media and richer tags; 3.1.2 remains a more conservative target for existing FastAPI/Pydantic generator compatibility | Published standard; spec source, not a code dependency | ADOPT OAS 3.1.2 first; test 3.2.1 fixture |
| [JSON Schema 2020-12](https://json-schema.org/specification) | Current dialect; use independent validation against generated schemas | Published standard | ADOPT |
| [FastAPI SDK generation](https://fastapi.tiangolo.com/advanced/generate-clients/) + [Pydantic JSON Schema](https://docs.pydantic.dev/latest/concepts/json_schema/) | Model-based request/response schemas can generate OpenAPI and typed clients; validation and serialization schemas need separate tests | Existing stack | ADOPT; pin Pydantic directly, keep public docs disabled |
| [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) | Standard Problem Details envelope for HTTP errors | Published RFC | ADAPT additively; preserve existing v1 error consumers |
| [RFC 9651](https://www.rfc-editor.org/rfc/rfc9651) + [Idempotency-Key draft-09](https://datatracker.ietf.org/doc/html/draft-ietf-httpapi-idempotency-key-header) | Draft-09 uses Structured Field String syntax, request fingerprint binding and documented expiry; still an Internet-Draft, not an RFC | RFC + IETF draft | ADAPT design only; do not silently change existing unquoted header syntax |
| [MCP 2026-07-28](https://blog.modelcontextprotocol.io/posts/2026-07-28/) + [authorization security considerations](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/basic/authorization/security-considerations.mdx) | Stable stateless core/MRTR/Tasks; OAuth resource/audience binding; token passthrough forbidden | Final protocol revision | ADAPT concrete tool boundary only; no authority/sandbox implied |
| [A2A 1.0](https://a2a-protocol.org/latest/announcing-1.0/) | Stable remote agent task/Agent Card protocol | Stable since 2026-03-12 | DEFER until independent remote-agent boundary |
| [AG-UI 1.0](https://github.com/ag-ui-protocol/ag-ui/discussions/2792) | Frozen versioned event contract backed by JSON Schema and generated SDKs | Stable since 2026-09-17 | ADAPT event mapping only; keep current journal authoritative |
| [OpenTelemetry GenAI conventions](https://github.com/open-telemetry/semantic-conventions-genai) | Current convention source moved out of main semantic-conventions tree; status remains Development; optional content fields can be sensitive | Development, not stable | ADAPT pinned snapshot, explicit allowlist/redaction; no prompt/completion capture |
| [OWASP LLM Top 10 2025](https://genai.owasp.org/llm-top-10/) | Prompt injection, disclosure, supply chain, poisoning, output handling, excessive agency, prompt leakage, vector weaknesses, misinformation and unbounded consumption | OWASP project guidance | ADOPT threat checklist |
| [OWASP API Security Top 10 2023](https://owasp.org/www-project-api-security/) | BOLA/BOPLA, auth, resource exhaustion, SSRF, misconfiguration, inventory and unsafe API consumption | OWASP project guidance | ADOPT for Gateway route and provider endpoint tests |
| [NIST AI 600-1](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence) | GenAI lifecycle risk-management profile; NIST publication page updated 2026-04-08 | Public guidance | ADOPT as governance/evaluation lens |
| [RFC 9700](https://datatracker.ietf.org/doc/rfc9700/), [RFC 8707](https://datatracker.ietf.org/doc/rfc8707/), [RFC 9207](https://datatracker.ietf.org/doc/rfc9207/) | OAuth security BCP, resource indicators, issuer identification | Published RFCs | ADOPT where OAuth/MCP is used |

### Provider API sources

| Provider API source | Finding used in MIR | Verdict |
|---|---|---|
| [OpenAI Responses function calling](https://developers.openai.com/api/docs/guides/function-calling), [streaming](https://developers.openai.com/api/docs/guides/streaming-responses), [event reference](https://developers.openai.com/api/reference/resources/responses/streaming-events) | Typed response lifecycle and tool-call events; application still executes client tools; provider-hosted tools are separate data recipients | ADAPT native adapter only for exact capability gap |
| [Anthropic Messages](https://platform.claude.com/docs/en/api/messages), [tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works), [token count](https://platform.claude.com/docs/en/build-with-claude/token-counting) | Block-based message/tool contract; token counter supports images/PDFs but has exclusions and reports estimates | ADAPT native Messages adapter; exact-model token counts only |
| [Gemini streaming](https://ai.google.dev/gemini-api/docs/streaming), [function calling](https://ai.google.dev/gemini-api/docs/function-calling), [token counting](https://ai.google.dev/gemini-api/docs/tokens) | Typed streaming steps and incremental function-argument deltas; token/capability support differs by model/API family | ADAPT native API family-specific adapter |
| [Ollama API](https://github.com/ollama/ollama/blob/main/docs/api.md), [OpenAPI schema](https://github.com/ollama/ollama/blob/main/docs/openapi.yaml) | Native API and model metadata; OpenAI compatibility does not prove full native feature parity | KEEP; capture digest/template/options |
| [LiteLLM router reliability](https://docs.litellm.ai/docs/router/learn/reliability) | Centralized retry loop, Retry-After, cooldown and model-group fallback semantics; cross-group fallback can switch providers | REJECT as wholesale router replacement; selectively INSPIRE error classification |

### Generator, testing and evaluation candidates

| Upstream | License / runtime / privacy review | Verdict |
|---|---|---|
| [Hey API](https://github.com/hey-api/hey-api) / [openapi-ts](https://heyapi.dev/docs/openapi/typescript/get-started) | MIT; Node.js 22+ codegen; TypeScript SDK/types/Zod plugins | PREFERRED MIR-02 fixture; pin exact release and npm lockfile |
| [OpenAPI Generator](https://github.com/OpenAPITools/openapi-generator) | Apache-2.0; broad generator support | ALTERNATE fixture; choose one generator only |
| [Schemathesis](https://github.com/schemathesis/schemathesis) | MIT; local property-based OpenAPI/GraphQL/gRPC API tests | ADAPT dev-only; fuzz local mock Gateway, never live provider endpoints |
| [Prism](https://github.com/stoplightio/prism) | Apache-2.0; Node-based OpenAPI mock/validation proxy | DEFER; existing httpx MockTransport may already cover initial contract testing |
| [Inspect AI](https://github.com/UKGovernmentBEIS/inspect_ai) | MIT; local eval framework, tool/multi-turn tasks and prebuilt evaluations | SHORTLIST; compare locally before adopting |
| [Promptfoo](https://github.com/promptfoo/promptfoo) / [offline guidance](https://www.promptfoo.dev/docs/faq/) | MIT; local CLI/eval/red-team; docs say offline flags are not a network firewall; upstream states it is now part of OpenAI | SHORTLIST only after telemetry/egress review; no hosted account or external private traces |
| [DeepEval](https://github.com/confident-ai/deepeval) | Apache-2.0; local evaluation framework with optional hosted platform integration | DEFER pending comparative bake-off |
| [Ollama](https://github.com/ollama/ollama) | MIT server code; weights have separate licenses | KEEP |
| [vLLM](https://github.com/vllm-project/vllm) | Apache-2.0; GPU-serving stack with material resource/runtime footprint | DEFER on current 8-GB CPU-first target |
| [llama.cpp](https://github.com/ggml-org/llama.cpp) | MIT; CPU/GPU inference alternative | KEEP as benchmark candidate, not a runtime migration |
| [LiteLLM](https://github.com/BerriAI/litellm) | MIT core; separate enterprise subtree license | REJECT wholesale proxy; fallback behavior conflicts with consent |
| [OWASP HTML5 Security](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html) | Browser localStorage is readable by same-origin JavaScript; not a secret vault | ADOPT privacy warning; Gateway/OS secret boundary remains future owner-controlled work |

### Reuse / implementation conclusion

- MIR-02 should use current FastAPI + explicit Pydantic v2 + existing jsonschema; generate a private OpenAPI 3.1.2 artifact and compare OpenAPI 3.2.1 compatibility.
- Hey API is the preferred TypeScript generator candidate; OpenAPI Generator is the comparison fixture. No generator has yet been selected or installed.
- Schemathesis is a dev-only candidate after a local safe fixture. No new dependency is added by this research update.
- Inspect AI, Promptfoo and DeepEval remain evaluation candidates; no hosted eval/observability service is adopted.
- Keep Direct Chat + AgentRun + SQLite journal; do not add LiteLLM Proxy, LangGraph, Temporal or a second event store.
- Provider documentation proves API semantics, not account entitlement, quota, model access, retention or live quality.
- No source code or model weights were copied; no provider API was called; no private prompt/file/voice/memory data was transferred.

**Evidence level:** SPECIFIED/researched. This is not MIR-02 IMPLEMENTED or VERIFIED. The current Gateway route inventory and exact-head CI/browser gates still require implementation work.

### MIR-02 generator and OpenAPI patch-version freshness — 2026-12-05

| Primary source | Current evidence | Verdict |
|---|---|---|
| [OpenAPI Specification 3.1.2](https://spec.openapis.org/oas/v3.1.2.html) and [version index](https://spec.openapis.org/oas/) | Official 3.1.2 patch release dated 2025-09-19; patch releases clarify/editorially correct the same 3.1 feature set. OAS 3.1 tooling is expected to work across 3.1.x. | **ADOPT 3.1.2** as the declared private OpenAPI document version; retain a separate 3.2.1 compatibility fixture. |
| [@hey-api/openapi-ts 0.99.0](https://www.npmjs.com/package/@hey-api/openapi-ts) and [official TypeScript plugin docs](https://heyapi.dev/docs/openapi/typescript/plugins/typescript) | MIT; Node.js 22+; exact release pin required because project documents itself as initial development. TypeScript plugin emits request, response and component types in `types.gen.ts`; generated types have no runtime/bundle footprint. | **PREFERRED** for private schema-derived TypeScript types only; pin exact version, use types plugin without a generated SDK/runtime, and keep the custom same-origin Fetch/SSE transport. Verify generated diff determinism and compile output before adoption. |
| [OpenAPI Generator 7.28.0](https://github.com/OpenAPITools/openapi-generator/releases) and [typescript-fetch feature matrix](https://openapi-generator.tech/docs/generators/typescript-fetch/) | Apache-2.0; latest stable 7.28.0 dated 2026-11-26. The typescript-fetch generator is marked stable, but its documented feature matrix does not support OAS 3.1 union/oneOf schemas; OpenAPI 3.1 support is still described as beta at project level. | **DEFER / REJECT for MIR-02 contract generation**: the current Gateway contract includes a oneOf SSE frame. Do not flatten the union or silently weaken the schema to satisfy the generator. |

Selection is evidence-based and scoped: Hey API types-only generation is the preferred candidate; its initial-development status means exact pinning and generated-output/TypeScript compile gates are mandatory. The custom Fetch/SSE transport remains handwritten because stream parsing, cancellation and cursor recovery are application-specific. No generator is a production runtime dependency.

### Offline runtime source freshness review — 2026-12-05

| Component / primary source | Upstream state on 2026-12-05 | Existing aLandi pin/state | Verdict |
|---|---|---|---|
| [Ollama releases](https://github.com/ollama/ollama/releases) | Latest stable v0.40.21, published 2026-12-04; MIT. | Support-assets contain Linux AMD64 v0.40.16 archive; lock says `ARCHIVE_DOWNLOADED_NOT_INSTALLED`. | **KEEP PIN / DEFER UPGRADE** until target OS/GPU/driver and the selected Qwen3.5 model pass smoke. The newer release includes llama.cpp and CUDA-WoA changes; no target-host evidence justifies replacing the verified archive now. |
| [whisper.cpp releases](https://github.com/ggml-org/whisper.cpp/releases) | Latest v1.9.6, published 2026-11-23; MIT. | Runtime lock pins v1.9.5; CPU CLI and source archive were built and passed the pinned large-v3-turbo Q5_0 JFK transcription smoke in support-assets run #47528509001 on SHA `6b65c4c531fed416ccc8c48ef57c1a381b277687`. Upload/retention and exact latest-head transfer rebuild remain pending. | **KEEP PIN / DEFER UPGRADE** until deterministic WER/RTF and device tests. A successful CI transcription does not prove target-host installation or audio-input conversion. |
| [Tesseract releases](https://github.com/tesseract-ocr/tesseract/releases), [Leptonica 1.87.0 release](https://github.com/DanBloomberg/leptonica/releases/tag/1.87.0) | Tesseract v5.5.5 published 2026-11-26; Apache-2.0; GitHub verifies the signed tag object `9a4ea5129422277b3bf316e2c29bd57544981aae` → commit `4292f6890aa86ef64eba32090358f40f69dd6d28`. Leptonica 1.87.0 resolves to `13275a278eb55b5746e33f95fbf5a2c8f604b3ab`; official release asset SHA-256 `c73363397f96eb1295602bf44d708a994ad42046c791bf03ea0505d829bdb6a7`; BSD-2-Clause notice. | ENG/RUS/THA traineddata hashes are pinned. `scripts/build_tesseract_runtime.sh` now builds static Tesseract/Leptonica on Ubuntu 24.04 x86_64, captures dynamic codec closure and Debian copyright notices, and smoke-tests generated OCR + malformed input. First CI run #47530031757 compiled Tesseract and Leptonica but failed the low-resolution hand-drawn PGM OCR fixture (the engine returned unrelated glyphs); no runtime artifact was uploaded. The builder now uses a high-resolution Pillow/DejaVuSans PNG fixture and retains upstream GCC stringop-overflow warnings in the build log. Corrected integrated run #47531296634 is pending on code SHA 06c7af7b786d29084f1f0c2d134643459cd1cd4a. | **PIN SECURITY PATCH / BLOCK OCR ACTIVATION** until the builder passes, scanned-PDF/hostile-input corpus is tested and Gateway activation is separately accepted. |
| [ONNX Runtime 1.32.0 PyPI release](https://pypi.org/project/onnxruntime/1.32.0/) and [official install matrix](https://onnxruntime.ai/docs/get-started/with-python) | Latest stable v1.32.0, published 2026-11-13; MIT. PyPI provides `onnxruntime-1.32.0-cp312-cp312-manylinux_2_28_x86_64.whl` (27,780,211 B; SHA-256 `99e1074c4b2197accd5073052a465361be17b89c093b8ffb6e6bd8f986c52df8`). CPU package supports Linux x86_64; selected wheel requires CPython 3.12 and glibc 2.28+. | CI run #47523461297 on source SHA `518e931f81ed57ed62e7bcbff7b1d7aef8c0cad4` resolved the sealed five-wheel closure: ONNX Runtime 1.32.0, flatbuffers 25.12.19, NumPy 2.5.5, packaging 26.4 and protobuf 7.36.2. The offline `pip install --no-index` completed; fail-fast build code verified CPUExecutionProvider and opened the pinned Silero ONNX graph. Runtime/speech artifact #15934945325: 8,637,191,481 B, GitHub digest `04125f455ce7fd2473eec5c3328a8677d8decfc62146959ed241d45749d87621`, expires 2027-03-05 13:09:30 UTC. | **ADAPT / CI-VERIFIED FOR VAD ONLY**: staged wheelhouse is a valid optional CPU runtime for the provisional Ubuntu 24.04 x86_64 / CPython 3.12 profile. It is not installed/activated on the owner host and does not complete P6 audio UX/quality, Whisper CLI or target-host resource acceptance. Final exact-SHA transfer-set rebuild remains pending. |
| [OHF-Voice/piper1-gpl releases](https://github.com/OHF-Voice/piper1-gpl/releases) | Latest v1.9.0, published 2026-12-03; GPL-3.0. Package renamed to `piper_tts`; legacy `piper` imports remain as compatibility aliases with deprecation warnings. | Lock pins piper-tts 1.8.0 and exact RU/EN voice revisions; no approved Thai voice. | **DEFER UPGRADE** until import/API, voice quality, attribution/notices and offline dependency closure are tested. Keep P6 disabled; no blanket voice-weight license is inferred. |

These are source-freshness decisions, not claims of installed/verified runtime. Support-assets are staged artifacts: Ollama is not installed; Whisper CPU CLI has passed a CI transcription smoke but is not installed; Tesseract's builder is implemented but its first CI build is pending; Piper is optional and not activated. The target VPS remains uninspected. Do not upgrade a pinned runtime solely because a newer tag exists; use the stated target-host and quality gates.

### Committed SHA-256 closure for staged VAD and OCR data — 2026-12-05

The exact pinned upstream raw files were fetched from their immutable Git commits, byte lengths and Git blob SHA-1 values matched `models/artifacts.manifest.json`, and SHA-256 was computed over the raw bytes:

| File | Bytes | Git blob SHA-1 | SHA-256 |
|---|---:|---|---|
| Silero VAD `silero_vad_16k_op15.onnx` | 1,289,603 | `625ad8909b1abdba2292f3a9a10db6864fd5d561` | `7ed98ddbad84ccac4cd0aeb3099049280713df825c610a8ed34543318f1b2c49` |
| Tesseract `eng.traineddata` | 4,113,088 | `bbef4675053b5b468cdb477053e28b1c698ba08e` | `7d4322bd2a7749724879683fc3912cb542f19906c83bcc1a52132556427170b2` |
| Tesseract `rus.traineddata` | 3,861,738 | `b146cb2263acbc6383f8e92ea0ce759537687bb8` | `e16e5e036cce1d9ec2b00063cf8b54472625b9e14d893a169e2b0dedeb4df225` |
| Tesseract `tha.traineddata` | 1,072,600 | `ea28de3985668cac00d261c5b91f023ea66e19cd` | `294227cc2d1292b0acb28d61d4115c88252b96d466ca90b417cf4cf0c67bf07c` |

These hashes now live in `models/artifacts.manifest.json`, `models/offline-core-mini.manifest.json` and `models/runtime-stack.lock.json`; the mini-manifest validator cross-checks each file hash against the artifact manifest. The ONNX Runtime CPU wheel is pinned with its PyPI digest; support-pack run #47523461297 passed the offline dependency install and Silero graph CPU session smoke with a sealed five-wheel closure. Whisper CLI now has a successful CPU transcription smoke on SHA `6b65c4c531fed416ccc8c48ef57c1a381b277687`. Tesseract 5.5.5 + Leptonica 1.87.0 are pinned. First CI compiled both libraries but rejected the synthetic PGM fixture; the fixture is now high-resolution Pillow/DejaVuSans PNG and the corrected integrated run #47531220122 is pending. None of these facts proves target-host installation or final exact-SHA transfer acceptance.
## P2 — Direct Chat cross-tab coordination fallback (2026-12-05)

**Acceptance:** P2 continuity / duplicate-send prevention and recovery when the Web Locks API is unavailable.

- **MDN Web Locks API** — https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API ; official Web API documentation. Confirms origin-scoped exclusive locks, async lock lifetime and conditional acquisition. **PRIMARY-VERIFIED; ADAPT:** keep native Web Locks as the preferred path.
- **MDN IndexedDB transaction mode** — https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction/mode ; official documentation. readwrite transactions serialize overlapping writes to the same object-store scope; transactions provide the atomic compare/update primitive needed for a fallback mutex. **PRIMARY-VERIFIED; ADAPT.**
- **MDN Using IndexedDB** — https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB ; official documentation. Use a narrow object-store scope and complete all request scheduling inside the transaction lifecycle. **PRIMARY-VERIFIED; ADAPT.**
- **robertknight/idb-mutex** — https://github.com/robertknight/idb-mutex ; upstream states that IndexedDB transactional guarantees support cross-tab mutual exclusion and that native Web Locks supersede this library for modern browsers. Repository is archived; its license was not established in this review. **INSPIRE only; no code or dependency copied.**
- **OpenViking memory commit lock** — https://github.com/volcengine/OpenViking/blob/2e36ab1847322066cc0f315a5771b1c4fe6e5400/frontend/packages/react/src/modules/console/chat/memory-commit-lock.ts ; exact source commit 2e36ab1847322066cc0f315a5771b1c4fe6e5400; upstream repository declares AGPL-3.0. Its implementation demonstrates an IndexedDB lease with expiry/renewal and an atomic owner/expiry claim immediately before a write. **INSPIRE only; AGPL source is not copied or linked as a runtime dependency.**

**aLandi disposition:** native Web Locks remain first choice. A small in-repo IndexedDB lease fallback is used only when Web Locks are absent; it serializes lease acquisition/update in one readwrite transaction, uses a cryptographically random owner token, renews the lease while work is active, releases only its own lease, waits for the same lock during replay recovery, and fails closed if IndexedDB/secure randomness is unavailable. It does not use localStorage as a mutex. No external data is transmitted by this mechanism.

**Integration:** commit 0d9e1efc31cb553aea23a3f1091964d912d151e7; regression coverage commit 16b88478f2f8b7b239f08f0609cf0db9035328f4. New browser regressions cover duplicate send prevention without Web Locks and fail-closed behavior when IndexedDB is also unavailable. Exact-SHA browser execution remains pending; do not mark VERIFIED until the Quality Sentinels Chromium job passes.

### Offline speech/OCR runtime build and redistribution review — 2026-12-05

| Component / primary source | Verified upstream facts | aLandi integration decision |
|---|---|---|
| [whisper.cpp v1.9.5 source](https://github.com/ggml-org/whisper.cpp/tree/v1.9.5), [official README](https://github.com/ggml-org/whisper.cpp/blob/v1.9.5/README.md), [CLI CMake target](https://github.com/ggml-org/whisper.cpp/blob/v1.9.5/examples/cli/CMakeLists.txt) | MIT. Tag object `v1.9.5` is unsigned, but its exact commit `d1be6fde11ac6e0407606b4e42fe72d34add8037` has a GitHub-verified valid signature. The official CLI target is `whisper-cli`; upstream README explicitly says it currently accepts 16-bit WAV only. Optional `WHISPER_COMMON_FFMPEG` adds FFmpeg libraries to examples; it is not required to build the CLI. | **ADAPT / BUILD IN SUPPORT ASSETS**: pin the exact commit, build CPU-only with generic x86_64 flags and internal static ggml libraries, include source archive + MIT license + dependency/build manifest, and run an actual transcription smoke against the pinned large-v3-turbo Q5_0 model. Keep FFmpeg/ffprobe as a separate input-normalization dependency; do not call ASR complete or enable it until WebM/Opus conversion and Gateway/host acceptance pass. |
| [FFmpeg 9.1 release](https://ffmpeg.org/download.html), [official FFmpeg license guidance](https://ffmpeg.org/legal.html), [libopus 1.6.1](https://opus-codec.org/downloads/) | FFmpeg 9.1 is the latest stable release (2026-11-20); GitHub verifies signed tag object `9d106a4c5a139fac2a62c349817017191217a9d8` → commit `74e4393595cf2b5857f0da925c4e0dd74ea306e5`. Default build is LGPL-2.1-or-later; official guidance recommends no `--enable-gpl`/ `--enable-nonfree`, dynamic linking, exact source and configure documentation. libopus 1.6.1 is BSD-3-Clause; official tarball SHA-256 `6ffcb593207be92584df15b32466ed64bbec99109f007c82205f0194572411a1`. | **IMPLEMENTED / CI PENDING**: `scripts/build_ffmpeg_audio_runtime.sh` and support-pack integration now build ffmpeg/ffprobe with shared FFmpeg libraries, static generic-CPU libopus, file-only protocol, no network/devices/GPL/nonfree, and only WebM/Matroska, Ogg, WAV, MP3, MOV/MP4 and FLAC audio paths. It bundles exact source archives, LGPL/BSD notices, configure/build manifest and shared-library closure; smoke performs WebM→16 kHz mono PCM WAV and pinned JFK→Whisper. Latest package run #47530235471 is pending. Do not ship or activate until CI proves license/configuration and the runtime smoke passes. |
| [Tesseract 5.5.5 source](https://github.com/tesseract-ocr/tesseract/tree/5.5.5), [official build instructions](https://tesseract-ocr.github.io/tessdoc/Compiling-%E2%80%93-GitInstallation.html), [official README](https://github.com/tesseract-ocr/tesseract/blob/5.5.5/README.md), [Leptonica 1.87.0 source/release](https://github.com/DanBloomberg/leptonica/releases/tag/1.87.0) | Apache-2.0; Tesseract requires Leptonica >=1.80 for v5.5.5; selected Leptonica 1.87.0 is BSD-2-Clause. The release tarball digest is pinned. Tesseract tag signature is GitHub-verified. Fast traineddata supports LSTM (`--oem 1`). | **ADAPT / ENGINE-ONLY BUILD**: CMake builds Tesseract and Leptonica static, disables training tools/OpenMP/native tuning/archive/curl, keeps TIFF/PNG/JPEG via a bundled dynamic codec closure, and captures package copyright notices. The new CI smoke renders a high-resolution PNG fixture with Pillow/DejaVuSans, checks ENG/RUS/THA availability and rejects a malformed input without timeout/crash. The first PGM fixture was not reliably recognized; this test-fixture defect is corrected, while OCR remains disabled until the new run passes. This is not a fuzz corpus or scanned-PDF accuracy test; OCR stays disabled pending CI and Gateway acceptance. |

Whisper build status at this checkpoint: the pinned CPU builder and JFK transcription smoke passed in the runtime/speech package step on SHA `6b65c4c531fed416ccc8c48ef57c1a381b277687`; artifact upload was still in progress at last check. Tesseract/Leptonica builder is integrated into the support-pack job; its first build, OCR fixture, language-list and malformed-input checks are pending. A source pin and builder are not a shipped or installed runtime; mini-edition inventory must be updated only after a sealed package manifest and artifact digest are available.

## 2026-12-06 — Free-first static hosting revalidation (primary-source refresh)

**Status: REVALIDATED / NO MIGRATION AUTHORIZED.** Rechecked the current official platform policy and quotas because P8.0 is still an open hosting decision.

- **GitHub Pages — retain for public development/preview only.** GitHub's current Pages limits explicitly prohibit using the free service to run an online business or a site primarily facilitating commercial SaaS. It also cautions against sensitive transactions. Sources: [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [GitHub product terms](https://github.com/github/docs/blob/main/content/site-policy/github-terms/github-terms-for-additional-products-and-features.md).
- **Cloudflare Pages — strongest free static candidate, subject to product-fit review.** Official limits currently list Free: one concurrent build, 500 builds/month, 20,000 files/site, 25 MiB per asset, up to 100 custom domains and 30-day deployment retention (with the 100 most recent deployments retained). Static asset requests are free/unlimited on Free and Paid plans. Pages Functions consume Workers quotas; the current Free Workers limit is 100,000 requests/day and 10 ms CPU per invocation, so don't put long inference, private model execution or heavy Gateway behavior in Functions. Sources: [Pages limits](https://developers.cloudflare.com/pages/platform/limits/), [Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/), [Workers limits](https://developers.cloudflare.com/workers/platform/limits/).
- **Vercel Hobby — reject for commercial aLandi.** Its current terms and plan documentation restrict Hobby to personal/non-commercial use; Pro is the commercial plan and is paid. Sources: [Hobby plan](https://vercel.com/docs/plans/hobby), [Vercel Terms](https://vercel.com/legal/terms), [pricing](https://vercel.com/pricing).
- **Cloudflare Pages vs Workers Static Assets:** static requests are free/unlimited under the Pages Functions pricing page; when a request invokes a Function/Worker, it is metered against Workers limits. Keep static hosting separate from inference/Gateway and avoid accidentally routing all assets through a Worker (run_worker_first).

**Verdict:** keep GitHub Pages workflow and URL unchanged as the existing preview surface. Cloudflare Pages remains the first commercial-static candidate; test a deployment in an owner-controlled preview account only after explicit approval for account/resource setup, and validate custom-domain, headers, service worker, offline shell, route fallback, RU/EN, build time, file count, cache/rollback and Pages↔Gateway CORS. No registration, DNS, deployment, account or billing action was taken. This research does not authorize changing the protected GitHub Pages workflow or settings.


## 2026-12-06 — Transaction-bound consent hardening (P2 / MIR-01)

**Source:** OWASP Cheat Sheet Series, [Transaction Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html), reviewed 2026-12-06; mutable living guidance, no immutable release tag.  
**Type / publisher:** security engineering guidance / OWASP.  
**Relevant findings:** use “What You See Is What You Sign”; bind authorization to significant transaction data; enforce allowed state transitions; invalidate approval when transaction data changes; perform a final authorization check immediately before execution; make credentials unique per operation and short-lived.  
**Application:** aLandi's browser-side route approval remains one-request, short-lived and fail-closed. The SHA-256 destination binding now includes the effective endpoint query string as well as provider, model, origin, path, serialized body and data-scope ID. The confirmation display continues to show the human-readable destination without exposing URL query values. A focused regression mutates the digest after approval and asserts that no alternate-provider POST occurs.  
**Security boundary / limitation:** OWASP recommends server-side enforcement for transaction authorization. A static GitHub Pages client cannot enforce authorization against arbitrary third-party providers; the client-side gate is a defense-in-depth control, not a server-enforced security boundary. Private memory and attachments remain first-party-only.  
**Verdict:** `INSPIRE` — retain the existing aLandi route implementation; adopt the transaction-binding and fail-closed review principles. No upstream code copied, no dependency added, no external user data transmitted.


## P5/P6 — Primary-source revalidation (2026-12-06)

- **FFmpeg 9.1 — ADAPT / LGPL-2.1-or-later only.** Rechecked the upstream [license guidance](https://ffmpeg.org/legal.html): FFmpeg's default is LGPL-2.1-or-later, but enabling GPL components changes the effective license; upstream's checklist also calls for dynamic linking, the exact corresponding source, build/configuration details and notices. Current builder uses dynamically linked FFmpeg libraries, a pinned static BSD-3-Clause libopus, no GPL/nonfree/version3 flags, exact source archives, changes.diff, configure/build logs and dependency notices. Keep the source/configuration and notice bundle attached to every redistributed binary; do not infer license compliance from the banner alone.
- **Tesseract 5.5.5 — PIN SECURITY PATCH / KEEP OCR DISABLED pending acceptance.** Upstream [5.5.5 release notes](https://github.com/tesseract-ocr/tesseract/releases/tag/5.5.5) state that the release fixes nine security advisories and crafted-image/model crashes, loops and timeouts. Retain the signed tag pin and malformed-input timeout/crash smoke; still require scanned-PDF and hostile-input corpus plus target-host acceptance before activation.
- **Piper 1.8.0 + RU/EN voices — ADAPT / OPTIONAL, DISABLED.** Rechecked pinned [Piper licensing guidance](https://github.com/OHF-Voice/piper1-gpl/blob/639388b6317fc4731e91d53da42aea68fd4166ff/docs/LICENSING.md), [commercial-use list](https://github.com/OHF-Voice/piper1-gpl/blob/639388b6317fc4731e91d53da42aea68fd4166ff/docs/COMMERCIAL_USE.md), and the exact [Dmitri](https://huggingface.co/rhasspy/piper-voices/blob/2f358b6a560e3a913ebf509b2f3344f20b367f94/ru/ru_RU/dmitri/medium/MODEL_CARD) / [Joe](https://huggingface.co/rhasspy/piper-voices/blob/2f358b6a560e3a913ebf509b2f3344f20b367f94/en/en_US/joe/medium/MODEL_CARD) cards. Engine is GPL-3.0-or-later and its matching source tarball is included. Dmitri's own dataset is CC0 but its hifi_tts_92 base carries CC BY 4.0 attribution to Hi-Fi TTS Reader 92/Cori Samuel; Joe's dataset and rdh base are CC0. The upstream explicitly makes no blanket grant over voice weights and leaves derivative-work questions unresolved. Preserve both cards and attribution; keep TTS disabled pending owner legal review and P6 quality/host acceptance.
- **Packaging verdict:** the support pack now validates source-run identity, current manifest/lock snapshots and every non-Ollama file before assembly. This narrows stale-cache risk but does not prove a complete Offline Core dependency closure or installation.


## Fresh P5/P6 offline-runtime source recheck — 2026-12-07

This is a primary-source refresh for the compact Offline Core / local voice runtime decision. No upstream code, binary, model weight or dataset was downloaded, installed or copied.

- **llama.cpp v1.1.1** — https://github.com/ggml-org/llama.cpp ; release https://github.com/ggml-org/llama.cpp/releases/tag/v1.1.1 ; tag resolves to commit `1579b02545274244eb159d204218d8dfab37baf0`. The official repository LICENSE is MIT. Official build/server docs describe CPU CMake builds, platform backends, OpenAI-compatible chat/completions/embeddings routes and an explicit server `--offline` mode. The release tag is an unsigned annotated tag. **Verdict: DEFER** as a possible local inference runtime; do not add a second server beside Ollama until exact target-hardware profiling, API parity, install/rollback, full transitive license/security review and a clear measurable advantage are established.

- **whisper.cpp v1.9.6** — https://github.com/ggml-org/whisper.cpp ; release https://github.com/ggml-org/whisper.cpp/releases/tag/v1.9.6 ; tag resolves to commit `96ec4d9823e9d0211944172da35f9f29134af990`. The official repository LICENSE is MIT. Official model documentation lists small multilingual model artifacts (tiny 75 MiB, base 142 MiB) and their published SHA-1 identifiers; those identifiers are not substitutes for independently verified SHA-256. Model/weight terms remain separate from the code license. **Verdict: DEFER** pending current target-platform build, verified SHA-256 acquisition, exact model/weight terms, RU/EN/TH accuracy and resource/latency evaluation. Existing aLandi Whisper 1.9.5 staging is not silently upgraded by this research.

- **sherpa-onnx v2.0.3** — https://github.com/k2-fsa/sherpa-onnx ; release https://github.com/k2-fsa/sherpa-onnx/releases/tag/v2.0.3 ; tag resolves to commit `38016c6e0622e90bf417c35e8b47e0eb805af417`. The official code LICENSE is Apache-2.0. Upstream documentation describes fully local ASR, streaming ASR, VAD and multiple TTS model families across desktop/mobile/embedded targets. Release notes explicitly correct the PocketTTS model card to CC-BY-4.0; this demonstrates why model terms must be reviewed individually and must not be inferred from the engine license. **Verdict: DEFER** as a possible consolidated P6 engine; per-model terms, complete native dependency closure, package footprint, target-hardware performance and quality remain unverified.

**Evidence boundary:** official repository pages, release metadata/tag targets, code LICENSE files and relevant build/server/model docs were inspected. No security-advisory/CVE audit, full-tree dependency audit, binary checksum verification, isolated runtime trial, owner-hardware benchmark or aLandi integration was performed. Evidence level: PRIMARY-VERIFIED for the cited repository/release/license/docs metadata only; not TECHNICALLY-REVIEWED, TRIALED, INTEGRATED or VERIFIED.

## 2026-12-08 — From-scratch model training candidate (P3.12–P3.16)

- **Canonical source:** Andrej Karpathy, [karpathy/nanochat](https://github.com/karpathy/nanochat), default branch `master`, reviewed commit `92d63d4e8bb4df75c3b71618f31ddde2378b2bcd` (2026-07-03; GitHub reports the commit as unsigned). Repository metadata at review: 61,171 stars, 8,593 forks, 2,520 KB repository size; public and not archived. Full recursive tree inspected: 62 entries across `nanochat/`, `scripts/`, `runs/`, `tasks/`, `tests/` and `dev/`.
- **Purpose / fit:** minimal experimental harness for a GPT-style model trained from random initialization, including tokenizer training, dataset preparation, next-token pretraining, SFT, evaluation and CLI inference/chat. It is a materially closer fit to the owner's explicit from-scratch requirement than a fine-tuning-only UI.
- **License:** root `LICENSE` is MIT, copyright Andrej Karpathy 2025. This does not grant rights to datasets, model weights, third-party dependencies or generated artifacts; those require independent review and provenance.
- **Runtime pin reviewed:** `pyproject.toml` declares Python >=3.10, PyTorch ==2.9.1, NumPy, PyArrow, RustBPE, tiktoken, psutil, filelock, kernels and Weights & Biases. CPU and GPU extras use separate PyTorch indexes; the lockfile is present. No dependency lock was imported into aLandi.
- **Compute/data constraints:** upstream's reference `runs/speedrun.sh` targets a blank 8×H100 node and describes an approximately 1.5-hour run; README gives an indicative ~$48 at its stated GPU price, not an aLandi quote. The script downloads dataset shards (roughly 800 MB for its initial eight shards and then a larger pretraining set), runs tokenizer → pretraining → evaluation → SFT → chat. README notes CPU/MPS can run substantially smaller models, with weak capability. Owner hardware is unknown; no paid compute or model/data download was authorized or performed.
- **Security/privacy review boundary:** no code was executed. The upstream speedrun script installs `uv` through a remote `curl | sh` path when absent, fetches training data, and supports W&B; do not reuse that script unchanged. W&B defaults to a dummy/no-logging mode in the README workflow, but all external egress must remain disabled unless separately approved. Dataset source/terms, full transitive dependency advisories, script behavior, model-output licensing and full runtime isolation still require review before copying or execution.
- **Integration verdict update (2026-12-08):** **DEFER the upstream package as pinned; ADAPT only after dependency/security remediation.** Adapt the model/training recipes behind an optional, isolated aServi-side Training Worker and versioned Training Studio API. Reuse the existing Gateway as control plane; do not put PyTorch/training code in GitHub Pages, the inference worker, or the ordinary Direct Chat path. Keep training packages optional and separately installed; allow only registered code/config recipes, owner-selected datasets, bounded compute/storage, durable run events, cancellation, resume, checkpoint integrity, held-out eval and rollback. Do not import upstream bootstrap, telemetry, data auto-download or cloud orchestration unchanged.
- **Alternatives:** [pytorch/torchtitan](https://github.com/pytorch/torchtitan), reviewed as a secondary primary-source candidate (BSD-3-Clause; ~6.1k stars at review), is a distributed PyTorch pretraining/post-training platform with a much broader scale/operational footprint; verdict **DEFER** until owner hardware and multi-GPU need are proven. [rasbt/LLMs-from-scratch](https://github.com/rasbt/LLMs-from-scratch) is a widely used educational reference (108k stars at review) for step-by-step implementation; verdict **INSPIRE**, not the production training worker.
- **Evidence level:** PRIMARY-VERIFIED for repository identity, reviewed commit, root license, tree, README, `pyproject.toml` and reference launch script; NOT TECHNICALLY-REVIEWED for complete dependency/security/data-license closure; NOT TRIALED; NOT INTEGRATED; NOT VERIFIED in aLandi.
- **Rollback / kill criteria:** keep the optional worker and package disabled by default; remove the isolated training package and its registry entries without affecting inference/Gateway chat. Stop integration if resource budgets, offline closure, dataset provenance, security review, checkpoint validation or held-out evaluation cannot be demonstrated.

### 2026-12-08 security and dataset provenance delta

- **Current upstream state:** `master` still resolves to `92d63d4e8bb4df75c3b71618f31ddde2378b2bcd` (2026-07-03), 53 blobs in its recursive tree. `pyproject.toml` still pins `torch==2.9.1`; `uv.lock` contains 99 distinct package names. This is not a recent upstream refresh.
- **Blocking PyTorch advisory:** GitHub Security Advisory [GHSA-63cw-57p8-fm3p / CVE-2026-24747](https://github.com/pytorch/pytorch/security/advisories/GHSA-63cw-57p8-fm3p) rates High (CVSS 8.8), affects PyTorch <=2.9.1, and lists >=2.10.0 as patched. The issue is malicious checkpoint deserialization even with `weights_only=True`. nanochat `checkpoint_manager.py` uses `torch.load` without an explicit safe `weights_only` setting (lines 63, 68, 192); `tokenizer.py` uses Python `pickle.load` (line 67). Never load user-supplied/untrusted checkpoints or tokenizer pickles in the Gateway. Pinning 2.9.1 is not acceptable for the worker. A separate PyTorch advisory [GHSA-v32g-mr63-3j83](https://github.com/pytorch/pytorch/security/advisories/GHSA-v32g-mr63-3j83), published 2026-11-10, affects >=2.14.0 and is fixed in 2.15.0; it does not affect upstream's 2.9.1 pin.
- **External egress / code-execution surfaces found:** `nanochat/dataset.py` downloads ClimbMix shards from Hugging Face using `requests`; `common.py` has URL-based download helpers for evaluation assets; `runs/speedrun.sh` and `runs/runcpu.sh` install `uv` via remote `curl | sh`; `base_train.py`, `chat_sft.py` and `chat_rl.py` import W&B and can transmit telemetry if configured; `execution.py` launches a subprocess to execute model-generated Python (not a Gateway-grade isolation boundary). These scripts/modules must not be exposed as-is.
- **Checkpoint/data serialization risk:** `torch.load` default pickle behavior and `pickle.load` make untrusted checkpoint/tokenizer ingestion unsafe. Worker must accept only locally generated, manifest-pinned artifacts, verify SHA-256 and provenance, run in a dedicated least-privilege environment, and never deserialize artifacts supplied by chat users. Prefer safetensors for model weights and JSON/vocab merges for tokenizer metadata where compatible.
- **Dataset provenance:** [karpathy/climbmix-400b-shuffle](https://huggingface.co/datasets/karpathy/climbmix-400b-shuffle) advertises MIT, approximately 600 GB, and identifies itself as a globally shuffled redistribution of NVIDIA Nemotron-ClimbMix; source paper [CLIMB](https://arxiv.org/abs/2504.13161). MIT metadata on the redistribution does not establish every underlying source work's rights; preserve upstream provenance and dataset card. [karpathy/fineweb-edu-100b-shuffle](https://huggingface.co/datasets/karpathy/fineweb-edu-100b-shuffle) advertises ODC-By 1.0 and approximately 171 GB. No dataset was downloaded. Dataset rights, attribution and downstream model terms must be accepted per dataset/project.
- **Decision for aLandi:** do not import upstream `runs/` scripts, `execution.py`, dataset auto-download, W&B, `torch.load`/pickle untrusted-import paths or remote installer bootstrap. Keep training packages out of Gateway's inference environment. Adapt tokenizer/pretraining/SFT/evaluation recipes into a separate opt-in Training Worker with patched PyTorch, local-only dataset manifests, explicit egress policy, signed/pinned code+dependency lock, bounded resources, checkpoint integrity, held-out eval and cancellation. No worker or training runtime has been installed or executed.
- **Verification boundary:** source tree, selected Python files, project metadata, lock package-name inventory, root MIT license and primary dataset cards inspected. Complete transitive advisory audit, wheel hash verification, runtime sandbox review, patched-PyTorch compatibility test and real hardware benchmark remain outstanding. Candidate is **DEFER** until those pass.

### 2026-12-08 — training framework and model-installer supply-chain recheck

- **From-scratch candidate remains nanochat:** [karpathy/nanochat](https://github.com/karpathy/nanochat) is MIT, about 61.2k stars; default-branch HEAD remains `92d63d4e8bb4df75c3b71618f31ddde2378b2bcd` (2026-07-03). Its small, hackable path explicitly covers tokenizer training, random-init GPT pretraining, SFT, evaluation and inference. It is the best fit for the *true from-scratch* acceptance, but its pinned PyTorch 2.9.1 and unsafe checkpoint/tokenizer serialization remain a hard integration blocker. Verdict: **DEFER unchanged upstream; ADAPT only in a separate patched worker**.
- **Scale-up alternative:** [pytorch/torchtitan](https://github.com/pytorch/torchtitan) BSD-3-Clause, HEAD `bd507bd0e267931513b84ed04440a98f17a2b78d` (2026-12-08), ~6.1k stars. It covers pretraining/SFT/LoRA/RL and distributed parallelism; current docs recommend a recent PyTorch nightly, making it a poor first worker for a small owner VPS and increasing reproducibility/compatibility work. Verdict: **DEFER** until measured multi-GPU demand.
- **Post-training components:** [Hugging Face TRL](https://github.com/huggingface/trl) Apache-2.0, HEAD `08a90f58cfe41ce78f85055b7414c82f57d5574a` (~19.9k stars), and [PEFT](https://github.com/huggingface/peft) Apache-2.0, HEAD `3e1a11d18af6784fa3fbf27654c66c0a2ca85c6c` (~22k stars), are actively maintained. TRL provides SFT/DPO/GRPO post-training; PEFT supplies adapter primitives. Neither replaces random-init pretraining. Verdict: **ADAPT as optional worker components** after a pinned, patched dependency closure and dataset license gate.
- **Broad recipe/UI alternatives:** [LLaMA-Factory](https://github.com/hiyouga/LlamaFactory) Apache-2.0, HEAD `29db0cef3c14160ed4e36fb26dfca8a476f9b7ad` (~76.4k stars), advertises pretraining, SFT, LoRA/QLoRA and preference/RL recipes; its large UI/runtime surface is not a good direct embed into the Pages client. Verdict: **INSPIRE / selectively ADAPT recipes**, not vendor its full UI or serving plane. [Axolotl](https://github.com/axolotl-ai-cloud/axolotl) Apache-2.0, HEAD `1c0160a521faf2fb726f6edf9fec2f1bb0b168f4` (~12.8k stars), requires PyTorch >=2.13 per current docs and supports SFT/LoRA/QLoRA/preference methods; telemetry is opt-out and enabled by default (`AXOLOTL_DO_NOT_TRACK=1` disables it). Verdict: **DEFER** until telemetry is disabled by default in the isolated worker and dependency/security review passes. [Unsloth](https://github.com/unslothai/unsloth) main HEAD `251414942d2e6ade52a484f4ad24f88a5294fdb4` (~82.3k stars); core is Apache-2.0, while optional Studio components have AGPL-3.0 terms. Verdict: **ADAPT selected acceleration only** after component-level license, dependency and backend review; do not import Studio.
- **Primary research evidence:** Exa and Context.dev searches on 2026-12-08; GitHub repository metadata and exact HEAD APIs for all candidates. Official project READMEs/docs and advisory records were used as primary-source leads. This is a candidate comparison, not a complete transitive dependency audit, runtime trial or benchmark. No code, weights, datasets, GPU compute or telemetry were executed/transferred.
- **Ollama installer review:** `scripts/install_ollama_registry_model.py` previously checked `package_root.is_symlink()` only *after* `resolve()`, making the symlink test ineffective, and did not reject symlinked parent directories below the explicit `OLLAMA_MODELS` root. Its new validation pins the raw registry manifest SHA-256, config and every layer descriptor to `models/manifest-ollama-registry.json`, rejects symlinked package and destination path components, and caps metadata/manifest JSON sizes. This protects the install step from mutable package metadata and destination path redirection. It still does not restart Ollama, activate a runtime, or run inference.


### 2026-12-08 — release-tag and dependency-constraint matrix (immutable releases)

- **TRL v1.19.0** — official release 2026-11-25; immutable tag target commit 39c749ed9ce139c594b4e8540fecd0b3cbcf19c9 (tag object unsigned). Apache-2.0. Tagged pyproject declares Python >=3.11, torch>=2.6.0, transformers>=4.56.2, accelerate>=1.12.0; optional PEFT >=0.18 and bitsandbytes >=0.45.2. Package classifier still says Development Status :: 2 - Pre-Alpha; do not infer production maturity from release number. Sources: [release](https://github.com/huggingface/trl/releases/tag/v1.19.0), [tag commit](https://github.com/huggingface/trl/commit/39c749ed9ce139c594b4e8540fecd0b3cbcf19c9), [pyproject](https://raw.githubusercontent.com/huggingface/trl/v1.19.0/pyproject.toml). Verdict: **ADAPT as first optional post-training recipe candidate**, only after a pinned model/hardware lock and smoke test.
- **PEFT v0.22.0** — official release 2026-11-19; immutable tag target commit 0ea6d9656692aacf3f2e996cb156bcdfeaa63963 (tag object unsigned); GitHub repository metadata reports Apache-2.0. Release adds PaCA and Astra LoRA initialization; adapter save/merge/unload semantics require regression tests. Sources: [release](https://github.com/huggingface/peft/releases/tag/v0.22.0), [tag commit](https://github.com/huggingface/peft/commit/0ea6d9656692aacf3f2e996cb156bcdfeaa63963). Verdict: **ADAPT with TRL** as a separately locked optional adapter component; no installed compatibility pair has been proven.
- **Axolotl v0.21.1** — official release 2026-10-27; immutable commit 240c1b22e0556b54f90f282fae7621ba91f15b9b; repository metadata reports Apache-2.0. Tagged pyproject requires Python >=3.12 and pins torch>=2.13.0,<2.15.0, peft==0.21.2, transformers==5.20.1, accelerate==1.15.0, datasets==5.0.1, trl==1.14.1; W&B and Gradio are also in the base dependency list. This is a materially different stack from TRL 1.19 / PEFT 0.22; do not combine them in one environment. Release warns that some newer checkpoint formats are not backwards resumable. Sources: [release](https://github.com/axolotl-ai-cloud/axolotl/releases/tag/v0.21.1), [tag commit](https://github.com/axolotl-ai-cloud/axolotl/commit/240c1b22e0556b54f90f282fae7621ba91f15b9b), [pyproject](https://raw.githubusercontent.com/axolotl-ai-cloud/axolotl/v0.21.1/pyproject.toml). Verdict: **DEFER** pending telemetry-off defaults, pinned dependency bake-off and checkpoint rollback tests.
- **Unsloth v0.1.930-beta** — official beta release 2026-12-07; immutable commit ec40a4b5e8fc43cf3ea0fcabebb7b8ab6c2b4291; core Apache-2.0, optional Studio components have separate AGPL-3.0 terms (see component license inventory above). Tagged pyproject supports Python >=3.9,<3.15 but caps Transformers at <=5.18.0 and TRL at <=1.19.0, with platform/CUDA-specific Torch and xFormers extras. This excludes the TRL 1.19 Inkling-2-Mini example requiring Transformers >=5.24.0; it is not a universal incompatibility claim for all recipes. Sources: [release](https://github.com/unslothai/unsloth/releases/tag/v0.1.930-beta), [tag commit](https://github.com/unslothai/unsloth/commit/ec40a4b5e8fc43cf3ea0fcabebb7b8ab6c2b4291), [pyproject](https://raw.githubusercontent.com/unslothai/unsloth/v0.1.930-beta/pyproject.toml). Verdict: **DEFER** until exact GPU/OS/backend and optional-component licenses are selected; do not import Studio.
- **TorchTitan v0.4.0** — official release 2026-10-28; immutable commit 45e33cd413b64cb37a7840cfd3c9765d3c639ae1; BSD-3-Clause. Release aligns with PyTorch 2.15 and expands distributed/MoE training. Scale and distributed-runtime footprint are unnecessary without measured multi-GPU demand. Sources: [release](https://github.com/pytorch/torchtitan/releases/tag/v0.4.0), [tag commit](https://github.com/pytorch/torchtitan/commit/45e33cd413b64cb37a7840cfd3c9765d3c639ae1), [pyproject](https://raw.githubusercontent.com/pytorch/torchtitan/v0.4.0/pyproject.toml). Verdict: **DEFER** until multi-GPU owner hardware is demonstrated.
- **LlamaFactory v0.9.5** — official immutable release 2026-05-30; tag commit 7af909522a951e3ad9f022ea6f88b6755257eaa5 has GitHub-verified signature; Apache-2.0; Python >=3.11. Tagged pyproject pins a distinct range: torch>=2.4.0, transformers>=4.55.0,<=5.6.0, accelerate>=1.3.0,<=1.11.0, peft>=0.18.0,<=0.18.1, trl>=0.18.0,<=0.24.0 and gradio<=5.50.0. Release adds Qwen3.5/3.6, Gemma 4 and Transformers v5 support. This broad recipe/UI stack is not dependency-compatible with the proposed TRL 1.19 / PEFT 0.22 pair. Sources: [release](https://github.com/hiyouga/LlamaFactory/releases/tag/v0.9.5), [verified release page](https://github.com/hiyouga/LlamaFactory/releases), [tag commit](https://github.com/hiyouga/LlamaFactory/commit/7af909522a951e3ad9f022ea6f88b6755257eaa5), [pyproject](https://raw.githubusercontent.com/hiyouga/LlamaFactory/v0.9.5/pyproject.toml). Verdict: **INSPIRE / selectively ADAPT recipes**, not its UI/runtime or dependency environment.
- **Compatibility decision:** keep true from-scratch pretraining separate (nanochat remains DEFER until its PyTorch 2.9.1 and serialization issues are remediated). For post-training, TRL + PEFT is the first modular candidate to trial; do not combine Axolotl's pinned TRL/PEFT versions, LlamaFactory's caps or Unsloth's beta stack into that environment. No framework was installed, no model/dataset was downloaded, no GPU compute was used and no benchmark is claimed. Exact target workstation/GPU, OS, CUDA and base-model choice remain prerequisites for the final lock.
- **Evidence boundary:** primary-source release metadata, immutable tag targets, repository license metadata and tagged pyproject files were inspected on 2026-12-08. TRL and PEFT tag signatures report unsigned; LlamaFactory v0.9.5 tag is GitHub-verified. This is compatibility triage, not a complete transitive advisory audit, install, runtime trial or hardware benchmark.


### 2026-12-08 — release-tag and dependency-constraint matrix (immutable releases)

- **TRL v1.19.0** — official release 2026-11-25; immutable tag target commit 39c749ed9ce139c594b4e8540fecd0b3cbcf19c9 (tag object unsigned). Apache-2.0. Tagged pyproject.toml declares Python >=3.11, torch>=2.6.0, transformers>=4.56.2, accelerate>=1.12.0; optional PEFT >=0.18 and bitsandbytes >=0.45.2. Package classifier still says Development Status :: 2 - Pre-Alpha; do not infer production maturity from release number. Sources: [release](https://github.com/huggingface/trl/releases/tag/v1.19.0), [tag commit](https://github.com/huggingface/trl/commit/39c749ed9ce139c594b4e8540fecd0b3cbcf19c9), [pyproject](https://raw.githubusercontent.com/huggingface/trl/v1.19.0/pyproject.toml). Verdict: **ADAPT as first optional post-training recipe candidate**, only after a pinned model/hardware lock and smoke test.
- **PEFT v0.22.0** — official release 2026-11-19; immutable tag target commit 0ea6d9656692aacf3f2e996cb156bcdfeaa63963 (tag object unsigned); GitHub repository metadata reports Apache-2.0. Release adds PaCA and Astra LoRA initialization; adapter save/merge/unload semantics require regression tests. Sources: [release](https://github.com/huggingface/peft/releases/tag/v0.22.0), [tag commit](https://github.com/huggingface/peft/commit/0ea6d9656692aacf3f2e996cb156bcdfeaa63963). Verdict: **ADAPT with TRL** as a separately locked optional adapter component; no installed compatibility pair has been proven.
- **Axolotl v0.21.1** — official release 2026-10-27; immutable commit 240c1b22e0556b54f90f282fae7621ba91f15b9b; repository metadata reports Apache-2.0. Tagged pyproject requires Python >=3.12 and pins torch>=2.13.0,<2.15.0, peft==0.21.2, transformers==5.20.1, accelerate==1.15.0, datasets==5.0.1, trl==1.14.1; W&B and Gradio are also in the base dependency list. This is a materially different stack from TRL 1.19 / PEFT 0.22; do not combine them in one environment. Release warns that some newer checkpoint formats are not backwards resumable. Sources: [release](https://github.com/axolotl-ai-cloud/axolotl/releases/tag/v0.21.1), [tag commit](https://github.com/axolotl-ai-cloud/axolotl/commit/240c1b22e0556b54f90f282fae7621ba91f15b9b), [pyproject](https://raw.githubusercontent.com/axolotl-ai-cloud/axolotl/v0.21.1/pyproject.toml). Verdict: **DEFER** pending telemetry-off defaults, pinned dependency bake-off and checkpoint rollback tests.
- **Unsloth v0.1.930-beta** — official beta release 2026-12-07; immutable commit ec40a4b5e8fc43cf3ea0fcabebb7b8ab6c2b4291; core Apache-2.0, optional Studio components have separate AGPL-3.0 terms (see component license inventory above). Tagged pyproject supports Python >=3.9,<3.15 but caps Transformers at <=5.18.0 and TRL at <=1.19.0, with platform/CUDA-specific Torch and xFormers extras. This excludes the TRL 1.19 Inkling-2-Mini example requiring Transformers >=5.24.0; it is not a universal incompatibility claim for all recipes. Sources: [release](https://github.com/unslothai/unsloth/releases/tag/v0.1.930-beta), [tag commit](https://github.com/unslothai/unsloth/commit/ec40a4b5e8fc43cf3ea0fcabebb7b8ab6c2b4291), [pyproject](https://raw.githubusercontent.com/unslothai/unsloth/v0.1.930-beta/pyproject.toml). Verdict: **DEFER** until exact GPU/OS/backend and optional-component licenses are selected; do not import Studio.
- **TorchTitan v0.4.0** — official release 2026-10-28; immutable commit 45e33cd413b64cb37a7840cfd3c9765d3c639ae1; BSD-3-Clause. Release aligns with PyTorch 2.15 and expands distributed/MoE training. Scale and distributed-runtime footprint are unnecessary without measured multi-GPU demand. Sources: [release](https://github.com/pytorch/torchtitan/releases/tag/v0.4.0), [tag commit](https://github.com/pytorch/torchtitan/commit/45e33cd413b64cb37a7840cfd3c9765d3c639ae1), [pyproject](https://raw.githubusercontent.com/pytorch/torchtitan/v0.4.0/pyproject.toml). Verdict: **DEFER** until multi-GPU owner hardware is demonstrated.
- **LlamaFactory v0.9.5** — official immutable release 2026-05-30; tag commit 7af909522a951e3ad9f022ea6f88b6755257eaa5 has GitHub-verified signature; Apache-2.0; Python >=3.11. Tagged pyproject pins a distinct range: torch>=2.4.0, transformers>=4.55.0,<=5.6.0, accelerate>=1.3.0,<=1.11.0, peft>=0.18.0,<=0.18.1, trl>=0.18.0,<=0.24.0 and gradio<=5.50.0. Release adds Qwen3.5/3.6, Gemma 4 and Transformers v5 support. This broad recipe/UI stack is not dependency-compatible with the proposed TRL 1.19 / PEFT 0.22 pair. Sources: [release](https://github.com/hiyouga/LlamaFactory/releases/tag/v0.9.5), [release index](https://github.com/hiyouga/LlamaFactory/releases), [tag commit](https://github.com/hiyouga/LlamaFactory/commit/7af909522a951e3ad9f022ea6f88b6755257eaa5), [pyproject](https://raw.githubusercontent.com/hiyouga/LlamaFactory/v0.9.5/pyproject.toml). Verdict: **INSPIRE / selectively ADAPT recipes**, not its UI/runtime or dependency environment.
- **Compatibility decision:** keep true from-scratch pretraining separate (nanochat remains DEFER until its PyTorch 2.9.1 and serialization issues are remediated). For post-training, TRL + PEFT is the first modular candidate to trial; do not combine Axolotl's pinned TRL/PEFT versions, LlamaFactory's caps or Unsloth's beta stack into that environment. No framework was installed, no model/dataset was downloaded, no GPU compute was used and no benchmark is claimed. Exact target workstation/GPU, OS, CUDA and base-model choice remain prerequisites for the final lock.
- **Evidence boundary:** primary-source release metadata, immutable tag targets, repository license metadata and tagged pyproject files were inspected on 2026-12-08. TRL and PEFT tag signatures report unsigned; LlamaFactory v0.9.5 tag is GitHub-verified. This is compatibility triage, not a complete transitive advisory audit, install, runtime trial or hardware benchmark.


### 2026-12-08 — Ollama registry model-signature capability review (P5.6)

- **Ollama current manifest contract — PRIMARY-VERIFIED:** inspected manifest/manifest.go at immutable main commit 07bf76bd3dc4d6d28f7bbabeb1aa1391b42f0721. The current Manifest JSON contract exposes schema version, media type, config, layers, optional runner/format and manifest-list children; it has no signature field or signature-verification policy. Source: [Ollama manifest.go at reviewed commit](https://github.com/ollama/ollama/blob/07bf76bd3dc4d6d28f7bbabeb1aa1391b42f0721/manifest/manifest.go).
- **Upstream signature proposals — PRIMARY-VERIFIED:** Ollama PR [#11526](https://github.com/ollama/ollama/pull/11526) remains open (not merged; last updated 2025-07-30) and proposes optional signature metadata only; its description explicitly leaves cryptographic verification/business logic as future work. PR [#11573](https://github.com/ollama/ollama/pull/11573) remains a draft as of 2026-12-08. Neither is a supported release contract; do not treat either as available in current Ollama.
- **Notary Project OCI signature model — PRIMARY-VERIFIED:** reviewed notaryproject/specifications main at commit d4b62b949228911bd5e62da4f5f8dd38682d293a, including the [signature specification](https://github.com/notaryproject/specifications/blob/d4b62b949228911bd5e62da4f5f8dd38682d293a/specs/signature-specification.md), [signing/verification workflow](https://github.com/notaryproject/specifications/blob/d4b62b949228911bd5e62da4f5f8dd38682d293a/specs/signing-and-verification-workflow.md) and [trust store/policy](https://github.com/notaryproject/specifications/blob/d4b62b949228911bd5e62da4f5f8dd38682d293a/specs/trust-store-trust-policy.md). OCI signatures are separate referrer artifacts and verification requires a configured trust store/policy and digest binding; this is not equivalent to merely adding a signature JSON field.
- **aLandi verdict:** keep the existing immutable local registry-manifest SHA-256 pin plus per-blob digest/size verification as the current integrity control. **DEFER upstream signature enforcement** until Ollama ships a supported signed-manifest/referrers contract or a separately reviewed registry-compatible verifier and trust-root provisioning path. Do not invent an oms-v1.0 format, accept unsigned artifacts as verified, or add a trust key without owner-controlled provisioning. No signature tool, private key, model artifact or registry credential was installed/downloaded.
- **Evidence level / status:** PRIMARY-VERIFIED source review only; no technical trial and no signature verification claim. Revisit when Ollama upstream merges/releases a complete verifier or the selected registry proves OCI Referrers API compatibility.


## 2026-12-09 — HTML/EPUB text extraction standards and runtime provenance

- **Python standard library v3.14.10 — ADAPT.** Immutable CPython commit b703b2c5e704341d61e367b9b940b77ed11dded0, PSF-2.0 (LICENSE blob 20cf39097c68baa17cc566b64e76d34ebf034044). Source blobs: Lib/html/parser.py fbe0d3665e073ccfd20c51bb01129d1a51ed5004, Lib/zipfile/__init__.py b80000b8ef55eb3a09e3e36fdc38daf25637df42, Lib/xml/etree/ElementTree.py b33005ad7f7dee32c72b1a34165d1a898b8cfc2c. Use only standard-library parsers; output text, never render or execute source HTML. No third-party parser or package installed.
- **W3C EPUB 3.3 / EPUB Reading Systems 3.3 — ADAPT subset, not full reader.** EPUB 3.3 (https://www.w3.org/TR/epub-33/) and EPUB Reading Systems 3.3 (https://www.w3.org/TR/epub-rs-33/) define OCF ZIP structure, first uncompressed mimetype, META-INF/container.xml, package document, manifest and spine reading order. Implementation uses the package's direct XHTML/HTML spine entries with bounded archive metadata and root-contained path resolution; it does not render content or resolve external URLs, fallback chains, SVG or media. The standards distinguish a container processor from a full reading system; this implementation is only a bounded text extractor. Verdict — ADAPT.
- **Python HTMLParser docs (3.14.10) — ADAPT:** official API documentation (https://docs.python.org/3.14/library/html.parser.html). Parser accepts malformed HTML; this is not an HTML sanitizer. aLandi omits active-content element text and returns plain text only. No browser DOM or JavaScript execution.

## 2026-12-09 — P5.7 Workbox and hosting migration evaluation

- **GoogleChrome/workbox v7.4.1 — immutable commit 62b9d8ba8eb3c1a2ab8aac9d84c90cda7865d6a3; MIT; signed commit, unsigned annotated tag object.** workbox-build@7.4.1 declares Node >=20.0.0. PrecacheController defaults fallbackToNetwork=true; strict offline behavior requires explicitly disabling network fallback and preserving aLandi's own cache-generation/privacy rules. Sources: [release](https://github.com/GoogleChrome/workbox/releases/tag/v7.4.1), [commit](https://github.com/GoogleChrome/workbox/commit/62b9d8ba8eb3c1a2ab8aac9d84c90cda7865d6a3), [LICENSE](https://github.com/GoogleChrome/workbox/blob/62b9d8ba8eb3c1a2ab8aac9d84c90cda7865d6a3/LICENSE), [workbox-build package manifest](https://github.com/GoogleChrome/workbox/blob/62b9d8ba8eb3c1a2ab8aac9d84c90cda7865d6a3/packages/workbox-build/package.json), [PrecacheController](https://github.com/GoogleChrome/workbox/blob/62b9d8ba8eb3c1a2ab8aac9d84c90cda7865d6a3/packages/workbox-precaching/src/PrecacheController.ts).
- **Security finding — OPEN upstream issue #3599:** the v7.4.1 workbox-build dependency range cannot select the patched glob major for GHSA-3g3m-2fjr-6pw4; an indirect EJS/Jake/filelist path also resolves minimatch below 11.0.1 (GHSA-g3hv-75wg-m249). The issue also reports an unresolved deepmerge advisory GHSA-gcqx-w48m-w2h4 through @rollup/plugin-node-resolve. These are build-tool dependency findings, not evidence that the deployed service worker is exploitable; nevertheless they make an unqualified adoption inappropriate. Source: [Workbox issue #3599](https://github.com/GoogleChrome/workbox/issues/3599), [glob advisory](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [minimatch advisory](https://github.com/advisories/GHSA-g3hv-75wg-m249), [deepmerge advisory](https://github.com/advisories/GHSA-gcqx-w48m-w2h4).
- **Verdict:** Workbox InjectManifest = **DEFER** until a released dependency tree is clean and a reproducible build proves the custom worker's auth/API bypass, cache-generation retention and strict offline semantics. GenerateSW = **REJECT for current architecture** because replacing the authored worker risks those policies. No Workbox dependency, generated worker or upstream source was installed/copied.
- **Cloudflare Workers Static Assets / Jekyll migration — DEFER hosting migration.** Current official guidance documents GitHub Pages-to-Workers migration, Jekyll build configuration and Workers static asset deployment. This would change deployment/control plane and is not required to complete current P5.7 acceptance. No DNS, GitHub Pages workflow, Cloudflare account, deployment, paid resource or production setting was changed. Sources: [GitHub Pages to Workers migration](https://developers.cloudflare.com/workers/static-assets/migration-guides/github-pages-to-workers/), [Pages to Workers migration](https://developers.cloudflare.com/pages/migrate-to-workers/), [Jekyll deployment guide](https://developers.cloudflare.com/pages/framework-guides/deploy-a-jekyll-site/).


## 2026-12-09 — P1.5 Ace editor integration

- **ajaxorg/ace-builds 1.45.2 — immutable upstream packaging commit c9ea63c0a0a436fbb477c918d6736644f77cab9; BSD-3-Clause.** The package manifest declares no runtime dependencies. Vendored only the minified no-conflict editor core, CSS, local language-tools extension, 15 syntax modes (JavaScript, TypeScript, Python, JSON, HTML, CSS, Markdown, YAML, shell, SQL, Go, Rust, XML, TOML and text), and one dark theme. Exact upstream file blob SHAs are retained in Git history; upstream LICENSE is copied with the assets. Sources: [upstream package commit](https://github.com/ajaxorg/ace-builds/commit/c9ea63c0a0a436fbb477c918d6736644f77cab9), [package manifest](https://github.com/ajaxorg/ace-builds/blob/c9ea63c0a0a436fbb477c918d6736644f77cab9/package.json), [LICENSE](https://github.com/ajaxorg/ace-builds/blob/c9ea63c0a0a436fbb477c918d6736644f77cab9/LICENSE), [CHANGELOG](https://github.com/ajaxorg/ace-builds/blob/c9ea63c0a0a436fbb477c918d6736644f77cab9/CHANGELOG.md).
- **Security/provenance:** upstream 1.45.0 changelog records fix V-001 security vulnerability (commit 62d5ffd); 1.45.1 fixes soft-keyboard deletion dispatch (cf883e3); 1.45.2 is the pinned package. Core loader uses XHR/script injection for module loading, so the workspace explicitly pins base/mode/theme/worker paths to same-origin vendored assets. All workers are disabled; no language server, code execution, external network request, telemetry, CDN or runtime dependency is added. No user file contents leave the browser.
- **Verdict: ADAPT.** Keep the existing textarea as an accessible fallback; Ace adds syntax-aware editing and local word completion only. Advanced LSP, diagnostics, project-wide symbols, debugging and test execution remain separate P1.5/P1.6 work.


## 2026-12-11 — LibreChat as a chat/agent UI reference (reference-only)

- **Primary source:** https://github.com/LibreChat-AI/LibreChat (official repository README reviewed 2026-12-11); https://github.com/LibreChat-AI/LibreChat/blob/main/LICENSE (official MIT license reviewed 2026-12-11).
- **What was checked:** the README documents a mature chat surface with agent controls, Skills, MCP/tool discovery and approvals, subagents, web search and code artifacts. The repository LICENSE is MIT.
- **Verdict:** useful as a *visual/interaction benchmark only*: progressive disclosure, clear separation of chat composer vs. agent/skill/integration catalogs, explicit approvals and task progress. Do not transplant the application or its runtime into aLandi. No source code, assets or private data were copied or transferred.
- **Compatibility/security boundary:** aLandi remains a static GitHub Pages client with private aServi/FastAPI runtime. LibreChat's application/runtime, authentication, storage and integration contracts are not a drop-in fit; any reuse would require a separate dependency, license-attribution, threat-model, data-flow, offline and integration review. The current UI changes use first-party aLandi markup/CSS/JS only.


## 2026-12-11 — Owner visual target and WCAG 2.2 interaction review (P0.35.12 / P0.35.14)

- **Owner-supplied visual sources:** `temp/IMG_6353.png` (aLandi emblem) and `temp/E9826B35-4FF2-4FA8-B94D-AF0044F0672D.png` (approved target workspace screenshot) in this repository. `temp/IMG_6354.png` is superseded and is not the target. The root image `6494A7A1-BC69-4859-B89E-54DBA4D622BA.png` is reused by blob identity at `assets/brand/alandi-emblem.png`; no third-party asset or private source was copied. The screenshot is treated as a visual/layout target, not permission to replace the product's direct-chat-first information architecture or invent dashboard activity.
- **W3C primary accessibility references (reviewed 2026-12-11):** WCAG 2.2 SC 2.5.8 target size minimum (24×24 CSS px, with spacing/equivalent exceptions): https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum ; WCAG 2.2 recommendation and full criteria: https://www.w3.org/TR/wcag/ ; WAI-ARIA APG disclosure pattern (keyboard Enter/Space and aria-expanded): https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/ ; WAI-ARIA landmarks guidance: https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/.
- **Implementation verdict: ADAPT.** Persistent desktop rail and responsive off-canvas mobile navigation reuse existing aLandi action handlers; the new shortcuts open existing Agents/Research/Skills/Source/Integrations/Settings surfaces. Target sizing and visible focus are preserved/enhanced; reduced-motion preference is respected. No third-party UI framework or runtime was added.
- **Evidence boundary:** markup/CSS and a deterministic Playwright regression are committed; browser acceptance remains pending until the exact commit's Actions/browser run completes. W3C guidance is a design constraint, not a claim of WCAG conformance.


## 2026-12-11 — P5/P6 upstream refresh: compact chat, multilingual ASR and VAD

This is a source/provenance review only. No model weights, voice assets, runtime packages or datasets were downloaded, installed or activated. No runtime pin or model manifest was changed.

### Qwen3.5-0.8B — retain as optional mini/fallback candidate, not primary

- **Primary source:** [official Qwen model card](https://huggingface.co/Qwen/Qwen3.5-0.8B) and [Hugging Face model metadata](https://huggingface.co/api/models/Qwen/Qwen3.5-0.8B), reviewed 2026-12-11. Immutable model revision remains `2fc06364715b967f1860aea9cf38778875588b17`; metadata declares Apache-2.0, 0.8B parameters and the `Qwen3_5ForConditionalGeneration` architecture.
- The current card describes a vision-language model with native 262,144-token context and 201 languages/dialects. It explicitly positions the 0.8B scale for prototyping, task-specific fine-tuning and research/development—not as evidence of production-grade general chat or coding. The published benchmark table is materially below larger family members; in thinking mode the card warns this model can enter generation loops and recommends streaming so abnormal generation can be interrupted. Non-thinking mode is the default.
- **Verdict: ADAPT / candidate only.** Keep it as a possible low-resource optional fallback after a pinned Ollama/runtime pair, full artifact digest, RU/EN/TH task evaluation, memory/latency and failure-stop measurements. Do not make it the default or infer quality from context length/language coverage. The existing 2026-12-04 candidate record and pin remain unchanged.

### Qwen3-ASR-0.6B — multilingual P6 candidate; too large to assume mini-edition fit

- **Primary sources:** [official Qwen model card](https://huggingface.co/Qwen/Qwen3-ASR-0.6B), [model metadata](https://huggingface.co/api/models/Qwen/Qwen3-ASR-0.6B), and [official Qwen3-ASR repository](https://github.com/QwenLM/Qwen3-ASR), reviewed 2026-12-11. Immutable model revision: `5eb144179a02acc5e5ba31e748d22b0cf3e303b0`; model metadata declares Apache-2.0. The repository declares Apache-2.0.
- The published model metadata reports 938,008,576 BF16 parameters and 1,876,091,704 bytes of stored artifacts (about 1.88 GB before runtime/dependencies). The model card lists offline and streaming inference and includes Russian and Thai among 30 listed languages, plus 22 Chinese dialects. The upstream quickstart uses the `qwen-asr` Python package with Transformers; vLLM is an optional backend and FlashAttention is a hardware-dependent acceleration path.
- **Verdict: DEFER for Offline Core packaging; ADAPT candidate for P6 evaluation.** The artifact is not a tiny speech dependency. Do not add it to the compact mini pack until target-device RAM/PSS, CPU/GPU compatibility, cold/warm latency, RU/EN/TH WER/CER, streaming/cancellation and complete offline dependency closure are measured. Do not conflate repository code license with model/data rights beyond the model card's declared terms.

### Silero VAD v6.3 — upstream improvement found; keep current runtime pin pending exact model-rights review

- **Primary sources:** [official v6.3 release](https://github.com/snakers4/silero-vad/releases/tag/v6.3), [immutable tag commit](https://github.com/snakers4/silero-vad/tree/63d4a2a7bfce8cd9bb39ed8fa0afcb5236d73e01), [root LICENSE](https://github.com/snakers4/silero-vad/blob/63d4a2a7bfce8cd9bb39ed8fa0afcb5236d73e01/LICENSE), and [maintainer answer on ONNX model licensing](https://github.com/snakers4/silero-vad/discussions/817), reviewed 2026-12-11. Release v6.3 was published 2026-11-23 at commit `63d4a2a7bfce8cd9bb39ed8fa0afcb5236d73e01`.
- Release notes describe improved detection of short pauses, better long-audio context retention, near-zero median end-of-speech delay and fewer non-speech false positives. The API and filenames are described as drop-in compatible, but v6.3 is slightly stricter at the same threshold; thresholds must be re-evaluated. The repository code license is MIT.
- **License boundary:** maintainer `snakers4` answered “MIT” for the v6.2.3 ONNX model in Discussion #817. v6.3 re-exports/updates model files; that answer does not unambiguously establish the exact v6.3 ONNX artifact's license or digest. Do not infer model-weight rights from the repository root LICENSE.
- **Verdict: DEFER upgrade.** Keep the currently pinned, previously reviewed VAD artifact. Before upgrading, verify the exact v6.3 model-file SHA-256 and obtain/locate explicit rights confirmation for that exact revision; then rerun threshold, pause, endpointing, long-audio and target-runtime regressions. No model file or runtime pin was changed.

**Evidence level:** PRIMARY-VERIFIED for the cited model cards, metadata, release and maintainer response; not technically trialed in aLandi. No model was integrated or verified in the target runtime. These records do not close P5 or P6 acceptance.


## 2026-12-11 — User-selected chat export directory (P2.11)

- **Primary references reviewed:** [MDN showDirectoryPicker](https://developer.mozilla.org/en-US/docs/Web/API/Window/showDirectoryPicker), [MDN queryPermission](https://developer.mozilla.org/en-US/docs/Web/API/FileSystemHandle/queryPermission), [MDN requestPermission](https://developer.mozilla.org/en-US/docs/Web/API/FileSystemHandle/requestPermission), [MDN createWritable](https://developer.mozilla.org/en-US/docs/Web/API/FileSystemFileHandle/createWritable), [WICG File System Access draft](https://wicg.github.io/file-system-access/) (Draft Community Group Report dated 2025-10-10; not a W3C Standard), and [Chrome for Developers File System Access guide](https://developer.chrome.com/docs/capabilities/web-apis/file-system-access) (published 2024-08-19). Exa: three targeted search angles; six primary pages fetched in full on 2026-12-11.
- **Relevant constraints:** directory picking requires HTTPS/secure context and transient user activation; mode readwrite is explicit. Permission states are granted, prompt or denied; permission requests require user activation. createWritable() commits changes when the stream is closed and its default starts a replacement file empty. Browser support remains limited on some platforms.
- **Implementation verdict: ADAPT as a progressive enhancement.** aLandi requests the directory from a direct user action, checks queryPermission({mode:"readwrite"}) before every write, closes the writer before reporting success, uses timestamped names to avoid same-day collisions, and lets the app drop its in-memory handle. It deliberately does not call requestPermission() after asynchronous work; when permission is no longer granted, the user reselects the folder from the picker. The handle is session-only; ordinary browser download remains the fallback.
- **Security/privacy:** no path enumeration, shell access, background filesystem access, cross-session persistence or external transfer is claimed. No dependency, source code or artwork was imported; references only. The app-level revoke drops its handle; browser-origin grants remain manageable in browser site settings.


## 2026-12-11 — P5/P6 mini-edition ASR alternatives: Whisper and Thai Vosk

### Whisper multilingual small — ADAPT candidate for mini ASR, not yet approved

- **Primary sources:** [OpenAI Whisper small model card](https://huggingface.co/openai/whisper-small/tree/973afd24965f72e36ca33b3055d56a652f456b4d), [model metadata](https://huggingface.co/api/models/openai/whisper-small), [original Whisper paper](https://proceedings.mlr.press/v202/radford23a/radford23a.pdf), [whisper.cpp v1.9.6 release](https://github.com/ggml-org/whisper.cpp/releases/tag/v1.9.6), [immutable v1.9.6 source commit](https://github.com/ggml-org/whisper.cpp/tree/96ec4d9823e9d0211944172da35f9f29134af990), and [quantized model repository](https://huggingface.co/ggerganov/whisper.cpp/tree/5359861c739e955e79d9a303bcbc70fb988958b1), reviewed 2026-12-11.
- OpenAI's multilingual `whisper-small` card revision `973afd24965f72e36ca33b3055d56a652f456b4d` declares Apache-2.0, 244M parameters and language tags including Russian and Thai. The 2023 paper's Common Voice 9 table reports WER 18.1% Thai / 15.0% Russian for Whisper small; base reports 32.1% / 28.8%, tiny 55.9% / 40.6%. These are published full-model benchmark values on that dataset, not aLandi target-device results and not measurements of quantized variants. The model card warns that accuracy varies substantially by language and that hallucinated/repetitive output is possible.
- **Pinned compact artifact candidate:** `ggerganov/whisper.cpp@5359861c739e955e79d9a303bcbc70fb988958b1` contains `ggml-small-q5_1.bin`, 190,085,487 bytes; Hugging Face LFS SHA-256 `ae85e4a935d7a567bd102fe55afc16bb595bdb618e11b2fc7591bc08120411bb`, Xet hash `f4a8c6ba84184c3af18f9f63ca9f777e27d39858c1435d27b8b9239092c16c15`. The model repository metadata declares MIT and its file scan reported no AV issues. The same repository's `base-q5_1` file is 59,707,625 bytes with LFS SHA-256 `422f1ae452ade6f30a004d7e5c6a43195e4433bc370bf23fac9cc591f01a8898`; it is smaller but the upstream paper's base model has materially worse RU/TH WER.
- **License/runtime boundary:** the original OpenAI model card declares Apache-2.0 while the converted-weight repository declares MIT; preserve both source notices and review the conversion/redistribution chain rather than assuming the runtime's license governs the weights. whisper.cpp v1.9.6 code is MIT at commit `96ec4d9823e9d0211944172da35f9f29134af990`; its release tag is unsigned. aLandi's existing runtime lock remains on whisper.cpp 1.9.5; no runtime upgrade is proposed by this review.
- **Verdict: ADAPT / candidate only.** The 181 MiB small Q5_1 artifact is a plausible multilingual mini-ASR candidate and substantially smaller than Qwen3-ASR-0.6B's ~1.88 GB payload. Keep it optional and default-off until exact target CPU PSS/RAM, cold/warm latency, RU/EN/TH WER/CER on a permissioned golden set, noise/accent quality, streaming/cancellation and offline dependency closure are measured. Do not assume full-precision paper scores transfer to Q5_1.

### Thai Vosk model — DEFER / do not package

- **Official catalogue:** https://alphacephei.com/vosk/models (reviewed 2026-12-11). The catalogue lists small packs for many languages but no Thai Vosk model; typical small packs are described as ~50 MB and ~300 MB runtime memory. The listed Russian small pack is 45 MB / Apache-2.0, but does not solve Thai coverage.
- **Third-party research candidate:** https://github.com/vistec-AI/commonvoice-th/tree/b8ce60db0b1b6c7223c74173c22107b5040a1dcc and https://github.com/vistec-AI/commonvoice-th/releases/tag/vosk-v1 . Repository main revision reviewed: `b8ce60db0b1b6c7223c74173c22107b5040a1dcc` (the source has no LICENSE/NOTICE). Release `vosk-v1` (2021-09-27) publishes `model.zip`, 87,778,080 bytes; GitHub metadata provides no asset digest and marks the release mutable. README-reported tdnn-chain-online WER/CER is 29.02% / 14.64% on dev, 9.71% / 3.12% on test and 23.04% / 7.57% on test-unique; these are upstream-specific sets, not comparable to aLandi's future golden set.
- The recipe uses Common Voice 7.0, Kaldi and Docker; the README says GPU is required for the tdnn-chain training path and its inference example expects 16 kHz mono audio. The archive has no declared model-weight license, immutable checksum or reproducible source-to-artifact provenance.
- **Verdict: DEFER.** Do not download, execute or redistribute until explicit model rights, immutable provenance/digest and current RU/EN/TH evaluation are available.
- **Evidence level:** PRIMARY-VERIFIED for model cards, paper, source release/tag and metadata; not technically trialed in aLandi. No model was downloaded, extracted, installed or activated.


## 2026-12-11 — P2 Direct Chat budget arithmetic and P8 workflow pin audit

### P2 durable context manifest

- **Implementation:** exact-SHA commit `7265531fb79a0d2ae0f9996c36a567d9114e63aa` adds a Pydantic model validator to `DirectChatContextManifestV1`. It rejects `outputReserveTokens > contextWindowTokens` and rejects `inputBudgetTokens > contextWindowTokens - outputReserveTokens`. Regression cases cover both boundaries in `gateway/tests/test_contracts.py`.
- **Verification:** Lite Gateway Tests run [#48695721791](https://github.com/DorpNay/skills-github-pages/actions/runs/48695721791) passed all Python 3.12/3.13/3.14 contract/security jobs and OpenAPI-to-TypeScript generation on the exact commit. Graphify [#48695721806](https://github.com/DorpNay/skills-github-pages/actions/runs/48695721806) and Server Release Pack [#48695721739](https://github.com/DorpNay/skills-github-pages/actions/runs/48695721739) also passed on the same SHA.
- **Limit:** this proves arithmetic consistency, not provider-tokenizer accuracy, multimodal token accounting or live-model acceptance.

### P8 immutable GitHub Actions references

- **Audit scope:** all 21 tracked files under `.github/workflows/` on the same source revision were inspected. Every `uses:` action or reusable-workflow reference found was pinned to a full 40-character hexadecimal commit SHA; no branch/tag-only reference was found.
- **Enforcement evidence:** the repository already runs `scripts/check-action-pinning.mjs` from the Quality Sentinel integrity job and the Server Release Pack workflow. The Server Release Pack completed successfully on exact SHA `7265531fb79a0d2ae0f9996c36a567d9114e63aa`; this is repository-level immutable-reference enforcement, not a substitute for periodic upstream provenance review.
- **Ruleset limitation:** live ruleset `28710692` is active but contains only `copilot_code_review` and `deletion` rules. It does not require PR review/status checks or block force pushes. Classic branch-protection read returned 403. Repository governance remains BLOCKED pending owner-authorized settings work; no settings were changed.


## 2026-12-11 — MIRACL / NoMIRACL public multilingual retrieval evidence

### MIRACL testA — external human-labelled retrieval benchmark

- **Primary sources:** [MIRACL project homepage](https://project-miracl.github.io/), [topics/qrels dataset card](https://huggingface.co/datasets/miracl/miracl), [passage corpus card](https://huggingface.co/datasets/miracl/miracl-corpus), [canonical repository](https://github.com/project-miracl/miracl), [MIRACL paper](https://aclanthology.org/2023.tacl-1.63/). Reviewed 2026-12-11.
- The project reports testA counts: English 734 queries / 5,617 judgments; Russian 911 / 8,777; Thai 992 / 10,432. The dataset card says queries are generated by native speakers and relevance is labelled by them; negative passages are also human-annotated. Passage IDs use \`X#Y\` (Wikipedia page ID and passage index).
- The dataset cards declare Apache-2.0. **Separate content-rights boundary:** passage text is extracted from Wikipedia dumps; Wikipedia text is generally CC BY-SA 4.0 and GFDL, with article-level imported-content exceptions/notices. Preserve page attribution and do not infer that the HF dataset-card license supersedes the underlying article terms.
- **Verdict: ADAPT as a public retrieval benchmark, not as the aLandi domain golden set.** A deterministic 50-query-per-language sample can exercise the existing offline FTS5/RRF evaluator against human relevance labels. It does not prove private-project retrieval quality, generated-answer citation correctness, scope leakage behavior or target-host performance. Keep exports local; do not commit passage text. Add a separate owner-approved, de-identified aLandi-domain set before product-quality claims.
- No benchmark data was downloaded or added to the repository during this review.

### NoMIRACL — complementary RAG context relevance / answerability benchmark

- **Primary source:** [official NoMIRACL dataset card](https://huggingface.co/datasets/miracl/nomiracl), reviewed 2026-12-11. It supplies human-annotated relevant and non-relevant passage subsets for 18 languages and focuses on whether retrieved contexts are relevant/answerable, rather than only ranking retrieval candidates.
- **Verdict: DEFER integration.** It may complement MIRACL for context relevance / abstention testing, but it is not a drop-in replacement for passage-ranking qrels. Inspect exact split counts, per-language fields and content rights before adding another importer or fixture. No dependency or data download added.

## 2026-12-16 — Landing navigation and disclosure UX
- **Source:** W3C WAI WCAG 2.2 Technique C39 (prefers-reduced-motion), https://www.w3.org/WAI/WCAG22/Techniques/css/C39
- **Source:** Skyline Design System, Vertical Navigation, https://skyline.benevity.org/components/application/vertical-navigation/
- **Source:** Eufemia Sidebar Menu, https://eufemia.dnb.no/web/patterns-and-extensions/sidebar-menu/
- **Decision:** Reuse native disclosure/accordion semantics for collapsed navigation and project settings; retain keyboard operation and focus-visible states; disable non-essential motion for prefers-reduced-motion. Use the project's existing Tiffany tokens and emblem rather than introducing a second brand system.
- **Reuse verdict:** INSPIRE. No third-party UI framework imported; implementation remains static HTML/CSS/JS and existing Tailwind setup.
- **Applied:** Commit 9f9676618a10befb41b530419549305b33d69331 adds shared Tiffany card/control styling, Workspace and project/chat sidebar polish, separate create/settings modal styling, responsive form controls and a subtle animated highlight with reduced-motion handling. Follow-up patch moves the project summary under Project Context; Chat Context remains chat-only. Source controls remain a collapsed disclosure inside project settings.
## 2026-12-16 — Landing UI references
- W3C WAI WCAG 2.2 C39 reduced motion: https://www.w3.org/WAI/WCAG22/Techniques/css/C39
- Skyline vertical navigation: https://skyline.benevity.org/components/application/vertical-navigation/
- Eufemia sidebar menu and keyboard behavior: https://eufemia.dnb.no/web/patterns-and-extensions/sidebar-menu/
- Tailwind theme variables: https://tailwindcss.com/docs/theme
- Verdict: INSPIRE only; no external framework added. Existing Tiffany tokens and aLandi emblem retained.

## 2026-12-16 — Browser voice fallback and quick model control
- **MDN Web Speech API:** https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API
- **MDN SpeechRecognition:** https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition — Limited availability; browser may use a server-side recognition service. Do not describe this fallback as local or offline.
- **MDN SpeechSynthesisUtterance:** https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance — widely available browser/OS speech output.
- **Decision:** Keep Gateway ASR/TTS as the private/local path. Add browser SpeechRecognition as an explicitly browser-managed dictation fallback and SpeechSynthesis as an OS/browser read-aloud fallback; never imply browser dictation is on-device.
- **Applied in current Landing increment:** quick model selector bound to existing provider catalogue and persistent model setting; AgentRun no longer occupies a primary composer slot; remove disabled unimplemented Web Page item; browser dictation and TTS fallback with visible status and stop; reduced-motion and Tiffany styling retained.
- **Reference assets:** `temp/IMG_6353.png` is the existing emblem source; `temp/IMG_6354.png`, `temp/E9826B35-4FF2-4FA8-B94D-AF0044F0672D.png` and `temp/!doctype html` were reviewed as visual references only. Their layout hierarchy/spacing may inform polish; unrelated mock features are not imported.



### Explicit service-worker update lifecycle — Stage 1 E1.5

- **Primary source:** [MDN — Using Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers), [ServiceWorkerRegistration.updatefound](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerRegistration/updatefound_event), [ServiceWorker.postMessage](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorker/postMessage) and [ServiceWorkerGlobalScope.skipWaiting()](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerGlobalScope/skipWaiting). Reviewed 2026-12-21.
- **Decision / ADAPT:** do not call `skipWaiting()` during install or registration. Detect an installed waiting worker only when an existing page is controlled; show a compact RU/EN prompt; send `ALANDI_APPLY_UPDATE` only after an explicit user click; reload once on `controllerchange`. Keep current and previous shell caches for recovery.
- **Implementation:** `assets/js/offline-shell.js` and `sw.js`; one explicit update action, no forced reload during active work. Regression in `tests/e2e/offline-shell.spec.mjs` asserts waiting state remains active until the owner clicks Update.
- **Acceptance boundary:** browser automation verifies the lifecycle in Chromium. This is not iOS Safari acceptance and does not claim offline availability before the shell cache is complete.

## Browser portability / ZIP research — 2026-12-16

- Evaluated `fflate` (MIT, dependency-free) through Exa, Firecrawl Developer Search and Context7. It offers worker-backed async ZIP/unzip APIs that avoid blocking the main thread for larger archives; the upstream README recommends async APIs for browser payloads above roughly 100 kB. Sources: https://github.com/101arrowz/fflate and https://e18e.dev/docs/replacements/jszip/.
- Evaluated the File System Access API through MDN and Chrome Developers. Directory/file handles are serializable and can be persisted in IndexedDB, enabling remembered folders with permission re-checks. Source: https://developer.chrome.com/docs/capabilities/web-apis/file-system-access and https://developer.mozilla.org/en-US/docs/Web/API/File_System_API.
- Verdict: do not add `fflate` yet. aLandi already has `assets/js/portable-archive.mjs`, explicit archive limits and an integrity sentinel. Replacing the archive engine now adds migration risk without a demonstrated gap. Keep File System Access API as progressive enhancement and retain ZIP/file-picker fallback for browsers without directory picker support. Verify actual iOS Safari behavior before claiming folder access.

- **iOS/Safari compatibility clarification:** `showDirectoryPicker()` is still unsupported in Safari and Safari on iOS according to MDN compatibility data / Can I use as checked 2026-12-16. Safari's Origin Private File System / `FileSystemDirectoryHandle` support is a different API surface and does not grant access to a user-selected external folder. Keep the current capability check and ZIP fallback; do not describe OPFS as a user-visible aLandi directory. Sources: https://developer.mozilla.org/en-US/docs/Web/API/Window/showDirectoryPicker, https://caniuse.com/mdn-api_window_showdirectorypicker, https://webkit.org/blog/12257/the-file-system-access-api-with-origin-private-file-system/.


## Browser storage resilience — 2026-12-16

- Added user-initiated `navigator.storage.persist()` (never on page load) plus `persisted()` and approximate `estimate()` display. The interface explicitly states persistent storage is not a backup and recommends regular export when permission is denied.
- Rationale: browser storage is best-effort by default; `persist()` can reduce automatic eviction but may be denied. `estimate()` is approximate and writes may still fail with `QuotaExceededError`. Sources: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria, https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist, https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/estimate, https://web.dev/articles/persistent-storage.


## 2026-12-19 — Provider shortlist and credential boundary

- **OpenRouter:** https://openrouter.ai/blog/insights/model-routing/ — unified endpoint, model/provider routing and documented provider failover. Current reviewed description reports 400+ models across 70+ providers. Chosen as the first visible provider candidate because one API surface exposes several inference routes and provider fallback.
- **Kilo AI Gateway:** https://kilo.ai/docs/gateway/models-and-providers — unified OpenAI-compatible API and a public `GET /api/v1/models` catalogue endpoint; https://kilo.ai/docs/gateway/authentication — inference uses a Bearer API key except anonymous free-model access, and OAuth 2.1 is available for third-party apps.
- **Google AI Studio:** https://aistudio.google.com/docs/get-started — Gemini API requests require an owner-created API key; managed routing therefore belongs behind aServi/Gateway, not in the static client.
- **Anthropic Claude API:** https://platform.claude.com/docs/en/api/overview — direct first-party API selected as the optional sixth provider, exposed as BYOK in the proposed six-provider shortlist.
- **Proposed visible roster:** OpenRouter, Kilo, Groq, Google AI Studio (four server-managed credentials), Hugging Face and Anthropic (two BYOK). Exact API adapter/capability tests for each provider are still required before implementation.
- **Credential boundary:** no API keys copied from public repositories or embedded in GitHub Pages. Server-managed credentials must be owner-configured in the private Gateway/server environment; BYOK secrets remain user-controlled and excluded from profiles/exports.
- **Reuse verdict:** INSPIRE/API integration only. No upstream code or dependencies copied in this review; provider routing remains SPECIFIED, not IMPLEMENTED/VERIFIED.


## 2026-12-19 — Unified design / anti-slop / browser QA / voice shortlist

**Scope:** Stage 1 design consistency, quality and voice evaluation. Findings below are discovery-level unless noted; exact commits and transitive dependency trees still need pinning before code reuse.

### Design and skills
- **Impeccable** — https://github.com/pbakaus/impeccable — Apache-2.0. Strong candidate for the primary design critique/audit vocabulary, anti-pattern checks and rendered-browser verification. Verdict: ADOPT principles; adapt workflow to the existing static Pages stack. Sources: https://github.com/pbakaus/impeccable/blob/main/README.md ; https://github.com/pbakaus/impeccable/blob/main/package.json.
- **Anthropic Agent Skills / frontend-design** — https://github.com/anthropics/skills/tree/main/skills/frontend-design — Apache-2.0 for the frontend-design skill group; the repository contains other skill groups with distinct licensing, so verify per folder. Portable SKILL.md + scoped references is the useful packaging pattern. Verdict: ADAPT. Sources: https://github.com/anthropics/skills ; https://github.com/anthropics/skills/blob/main/README.md.
- **Taste Skill** — https://github.com/Leonxlnx/taste-skill — MIT. Art direction, reference images, deliberate design decisions and real browser checks. Verdict: INSPIRE; do not add its whole install/toolchain. Source: https://github.com/Leonxlnx/taste-skill/blob/main/README.md.
- **Hallmark** — https://github.com/Nutlope/hallmark — anti-AI-slop design skill with theme/macrostructure choices, browser gates and fresh-context review. MIT, confirmed by the repository's LICENSE link. Preserve copyright and notices; this research entry does not itself import code. Verdict: INSPIRE pending exact license/source pin. Source: https://github.com/Nutlope/hallmark.
- **hardikpandya/stop-slop** — https://github.com/hardikpandya/stop-slop — MIT. Phrase and structural anti-pattern checks for prose. Verdict: ADAPT a small editorial checklist, not a universal banned-word list. Source: https://github.com/hardikpandya/stop-slop.
- **antislop-sampler** — https://github.com/sam-paech/antislop-sampler — Apache-2.0. Phrase-aware sampling/backtracking needs access to raw logits and incremental completion generation; not compatible as a generic layer for most hosted chat-completions APIs. Research code, not assumed production-ready. Verdict: DEFER to local inference evaluation. Sources: https://github.com/sam-paech/antislop-sampler ; https://github.com/sam-paech/antislop-sampler/blob/main/README.md.
- **awesome-design-md** — https://github.com/VoltAgent/awesome-design-md — MIT. Useful collection of brand-derived DESIGN.md documents; use as pattern research only, never copy protected identity/assets or treat extracted values as an endorsed design system. Verdict: INSPIRE. Source: https://github.com/VoltAgent/awesome-design-md.
- **OpenUI** — https://github.com/wandb/openui — Apache-2.0. Prompt-driven live UI prototyping and component conversion. Verdict: INSPIRE for prototypes; not a new Landing runtime dependency. Source: https://github.com/wandb/openui.
- **Magnitude browser-agent** — https://github.com/magnitudedev/browser-agent — Apache-2.0. Vision-first browser navigation/actions and visual assertions; requires a capable visually grounded model and adds browser-agent runtime weight. Verdict: DEFER as Stage 2 agent; borrow QA ideas only. Sources: https://github.com/magnitudedev/browser-agent ; https://github.com/magnitudedev/browser-agent/blob/main/package.json.

### Voice
- **Breeze TTS 2** — https://github.com/breezeblue-ai/breeze-tts and https://huggingface.co/BreezeBlue/Breeze-TTS-2. Inference code is Apache-2.0, but model weights, derivatives and self-hosted outputs are under a separate research/non-commercial license. Published inference expects Linux + Python + CUDA and approximately 7.7 GiB VRAM eager (12 GB GPU recommended); no Hugging Face Inference Provider deployment was shown at review. Verdict: RESEARCH ONLY for self-hosted weights; do not package for commercial aLandi. Hosted API is a separate commercial path subject to its own current ToS/privacy review. Sources: https://github.com/breezeblue-ai/breeze-tts ; https://huggingface.co/BreezeBlue/Breeze-TTS-2.

### Ambiguous names
- **ORCA / Orca** and **Strata** resolve to multiple unrelated repositories/products. Do not guess which one the owner intended or adopt a similarly named project. Request canonical URLs only if either becomes a concrete implementation candidate. One surfaced ORCA candidate is a Django design system; another is a Wasm graphical runtime. A surfaced Strata candidate is a Rust native presentation engine, not a drop-in Pages design system. Sources: https://pypi.org/project/orca-design-system/ ; https://github.com/orca-app/orca ; https://github.com/strataui/strata.

### Unified decision
- aLandi keeps its Tiffany identity and current static Pages stack. Adopt Impeccable + Anthropic frontend-design as the primary design-method references; use Taste/Hallmark for art direction and anti-pattern inspiration; use stop-slop for editorial quality; keep Antislop sampler conditional on local-logits inference; OpenUI is prototype-only; Magnitude is Stage 2; Breeze TTS 2 weights are not cleared for commercial self-hosting.
- Repository root LICENSE currently states MIT. No project-wide relicensing was performed. Treat Apache-2.0 as a preferred license for new reusable dependencies, but preserve each upstream license and notices; a root license change needs a separate owner decision.


## 2026-12-19 — Provider Hub server contract and credential isolation

**Decision source:** active Stage 1 roster in `docs/ALANDI_MASTER_PLAN_RU.md`: OpenRouter, Kilo, Groq and Google AI Studio use server-managed credentials; Hugging Face and Anthropic are BYOK. The roster is not interchangeable with the older experimental provider selector.

### Upstream API evidence
- **OpenRouter** — https://openrouter.ai/docs/api-reference/overview ; OpenAI-compatible API root `https://openrouter.ai/api/v1`, with a model catalogue and chat-completions interface. Use the fixed root only; do not accept user-controlled upstream URLs.
- **Kilo AI Gateway** — https://kilo.ai/docs/gateway/models-and-providers ; https://kilo.ai/docs/gateway/authentication ; OpenAI-compatible API root `https://ai-gateway.kilo.ai/api/v1`. Its model catalogue can be listed publicly; inference is separately authorized with a Bearer key except for documented anonymous free routes. aLandi still requires its own Gateway token for the local proxy API.
- **Groq** — https://console.groq.com/docs/openai ; OpenAI-compatible root `https://api.groq.com/openai/v1`.
- **Google AI Studio / Gemini** — https://ai.google.dev/gemini-api/docs/openai ; OpenAI-compatible root `https://generativelanguage.googleapis.com/v1beta/openai`. Server-side key only.
- **Hugging Face Inference Providers** — https://huggingface.co/docs/inference-providers/index ; https://huggingface.co/docs/inference-providers/hub-api ; BYOK OpenAI-compatible root `https://router.huggingface.co/v1`, token needs the Inference Providers permission; `GET /models` exposes model metadata.
- **Anthropic Claude** — https://docs.anthropic.com/en/api/messages ; native `POST /v1/messages` request/response and streaming events differ from OpenAI chat completions. The aLandi BYOK card remains disabled until a tested Messages API adapter handles text, tool-use, tool-results, streaming and error normalization.

### aLandi implementation status
- **INTEGRATED:** `gateway/providers.py` contains a fixed allowlist for OpenRouter, Kilo, Groq and Gemini; `gateway/app.py` exposes authenticated `GET /v1/providers`, `GET /v1/providers/{id}/models`, and `POST /v1/providers/{id}/chat/completions`. The proxy validates the live model catalogue before completion, caps catalogue response size, bounds concurrency, forwards SSE, sanitizes upstream errors, and never returns upstream keys.
- **INTEGRATED:** managed provider keys are read only from `ALANDI_PROVIDER_OPENROUTER_API_KEY`, `ALANDI_PROVIDER_KILO_API_KEY`, `ALANDI_PROVIDER_GROQ_API_KEY`, and `ALANDI_PROVIDER_GEMINI_API_KEY` on the Gateway host. Kilo's public catalogue is separated from its inference credential.
- **INTEGRATED:** Landing now shows four managed cards, a working Hugging Face BYOK card, and a visibly disabled Anthropic BYOK card pending its native adapter. Managed cards route through the server registry and never expose provider credentials to the browser.
- **INTEGRATED:** legacy BYOK and Gateway auth keys are migrated from persistent localStorage into tab-scoped sessionStorage; they are not written to profile/export. The Gateway base URL remains non-secret persistent configuration. The OAuth public client ID for the legacy Pollinations flow is not a secret.
- **VERIFICATION BOUNDARY:** Gateway tests and Server Release Pack passed on the Gateway implementation SHA before the latest Landing UI changes. Exact-SHA browser verification of the Provider Hub, the key-migration scenario, and all menu regressions is still pending. No live provider key, paid inference call, VPS secret, or deployment was used.
- **Verdict:** ADAPT upstream APIs; no upstream SDK/runtime imported. The backend proxy is implemented; the Provider Hub remains PARTIAL until Anthropic BYOK, full Connect/Disconnect UX, live provider capability refresh, and exact-SHA browser acceptance are complete.

### Stage 1 online search — keyless Tavily fallback (2026-12-19)

- Official Tavily keyless documentation: https://tavilyai.mintlify.app/documentation/keyless — direct POST /search accepts X-Tavily-Access-Mode: keyless, no API key; Search/Extract only, shared rate limits. Keyed requests use the existing Bearer path.
- Official JavaScript SDK: https://github.com/tavily-ai/tavily-js — MIT, keyless Search/Extract available. Not added as a dependency: the existing Gateway already uses httpx, so the documented REST contract is smaller and avoids bundling an SDK into GitHub Pages.
- Stage 1 adapter order: private configured SearXNG first; otherwise Tavily keyless (default on, no API key); user-controlled per-chat Internet remains the browser-side gate. If private SearXNG is configured but fails, the Gateway fails closed rather than silently sending the query to Tavily.
- Search requests contain only the model-generated search query and bounded search parameters, not the chat transcript. Tavily keyless is rate-limited; ALANDI_TAVILY_KEYLESS_ENABLED=false disables the external fallback. Search results are normalized, bounded, HTTPS-only and no-store.
- No third-party source code was copied; integration follows the published HTTP contract. No package or license inventory change is required.

### Qwen3.5/Ollama thinking API note (2026-12-19)

- Official Ollama thinking docs: https://docs.ollama.com/capabilities/thinking — thinking models return separate thinking/final-answer fields; top-level think=false disables thinking where supported.
- ARM64 smoke now uses /api/chat with top-level think=false and validates message.content. Qwen3.5 /api/generate has a documented/confirmed asymmetry where reasoning can consume the generation budget and leave response empty; do not treat that as an architecture/model failure. See https://github.com/ollama/ollama/issues/14793.
- The application chat contract continues to expose only the final answer to the user; effort selection is explicitly mapped to the model's supported Ollama reasoning control.


## P0 / E1.11 — Tavily keyless search (primary source review)
- **Source:** [Tavily — Try Tavily Without an API Key](https://docs.tavily.com/documentation/keyless) · official Tavily documentation; API Search endpoint: https://docs.tavily.com/documentation/api-reference/endpoint/search.
- **Reviewed:** 2026-12-19. **Evidence:** PRIMARY-VERIFIED for request contract and published keyless constraints; no independent privacy/retention assurance inferred.
- **Contract verified:** POST `https://api.tavily.com/search`, header `X-Tavily-Access-Mode: keyless`, standard Search JSON schema; keyless Search/Extract are free but rate-limited and require no account/API key. A keyed Authorization header uses account limits instead. Search supports basic/advanced depth; advanced trades latency/credits for higher relevance.
- **aLandi verdict:** ADAPT through the authenticated owner Gateway only; do not call Tavily directly from the public Pages client for the aServi route. Gateway keeps the keyless header server-side, bounds result count, maps provider responses to a stable schema, and returns controlled 503 on keyless rate limiting. Private SearXNG remains preferred when configured.
- **Privacy/product disclosure:** the search query is sent to Tavily when keyless fallback is active. The UI states this provider/fallback and shared rate-limit behavior; Internet Off suppresses web tools. Do not describe this path as private/local or unlimited.
- **Code provenance:** no upstream implementation code copied; protocol adapted from official API documentation. Existing first-party client/Gateway implementation remains authoritative.
- **Related acceptance:** E1.11; Gateway contract tests and browser E2E. Search-source rendering now escapes untrusted Markdown labels and preserves balanced parentheses in valid source URLs.
- **Status:** PRIMARY-VERIFIED + ADAPTED; integration acceptance remains pending until exact-SHA browser run and owner Gateway live request pass.

## Stage 1 File Library and binary artifact delivery — 2026-12-20

**Acceptance:** E1.21 (unified local attachment + project-source/artifact surface); E1.22–E1.24 portability boundary.

- **MDN — Using IndexedDB** — https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB ; reviewed 2026-12-20. Primary browser API guidance for transactional reads/writes, event-driven transaction completion, and browser-shutdown/quota failure boundaries. **ADAPT:** retain the existing native IndexedDB v1 attachments store; no new database library or schema migration.
- **MDN — Access-Control-Expose-Headers** — https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Expose-Headers ; reviewed 2026-12-20. Confirms that Content-Disposition is not in the default CORS response-header safelist and must be explicitly exposed for browser Response.headers access. **ADAPT:** add only Content-Disposition to the Gateway CORS exposed-header allowlist; no wildcard.
- **RFC 6266 — Content-Disposition** — https://www.rfc-editor.org/rfc/rfc6266 ; reviewed 2026-12-20. Normative HTTP download filename parameter syntax (filename and filename*). **ADAPT:** prefer UTF-8 filename*, support quoted/legacy filename, then fall back to trusted project metadata; sanitize path separators/control characters.
- **Discourse binary download helper** — https://github.com/discourse/discourse/blob/9aaae9967e584f5d693254512ccb83c26f88a808/frontend/discourse/app/lib/download-blob.js ; reviewed 2026-12-20. Firecrawl developer index surfaced a robust filename parser, bounded Blob download and delayed object-URL revocation. Repository is GPL-2.0. **INSPIRE only:** no source code copied and no dependency added; use the general delayed-revocation and bounded-download ideas under aLandi's existing limits.
- **Architecture decision:** one File Library view now presents browser-local chat attachments separately from project-scoped aServi sources and their original/derived artifacts. Remote rows are scoped to a project, require the existing authenticated Gateway bridge, support download/delete, and clearly state that remote bytes are not part of the local ZIP. Existing Project Settings remains the ingestion/processing workflow. No arbitrary URL fetch, credential exposure, new dependency, Cloudflare resource or paid service was introduced.
- **Implementation:** commits fbcb7253feb02170c49c87bae79ad7545d3e548b, 228b310118483c5b7e1fe8e645b752597d323aee, d97b09c8853c6edad7f907f6a9d2348bd7a5107d, dc265227ed6c89e4a7e9d55e88013bc7d53b5086, 293277849f135d3459d4b2dc9624e6d37385d17b, f79a7f1c569ca69a0541159008a1176d698dd0ba.
- **Verification boundary:** Gateway tests, Search Browser Regression, ARM64 model/Gateway smoke, Graphify, Pages and Server Release Pack passed on dc265227e; the latest f79a7f1 exact-SHA Quality/Chromium acceptance is pending. No iOS Safari, owner-host Gateway, or physical-device acceptance is claimed.


## Stage 1 primary-source refresh — 2026-12-20

Focused source refresh for the active Landing Core implementation. These are primary references checked for the exact choices below; no third-party application code or runtime was copied by this documentation update.

### GCP first Gateway host (E1.28–E1.30)

- **Google Cloud Free Trial** — https://docs.cloud.google.com/free/docs/free-cloud-features and https://cloud.google.com/signup-faqs. PRIMARY-VERIFIED 2026-12-20. Current terms describe a $300 Welcome credit for 90 days for eligible new customers; no usage billing during the Free Trial, with eligibility/payment-method checks. If the credit is exhausted or the trial ends without upgrade, associated resources stop. This is not a 30-day-only plan and not a permanent free VM. aLandi's 30-day initial evaluation is an owner usage plan inside that 90-day window.
- **Compute Engine E2 machine family** — https://docs.cloud.google.com/compute/docs/general-purpose-machines. PRIMARY-VERIFIED 2026-12-20. e2-standard-4 is 4 vCPU / 16 GB RAM; disk and network are separate cost dimensions. **ADAPT:** use as the selected first Gateway host, CPU-only; measure actual model latency/RAM on the VM before claiming capacity.
- **Create Linux VM** — https://docs.cloud.google.com/compute/docs/create-linux-vm-instance and https://docs.cloud.google.com/compute/docs/connect/standard-ssh. PRIMARY-VERIFIED 2026-12-20. Official flow supports Ubuntu 24.04 LTS and IAP-based SSH. **ADAPT:** keep public ingress closed except IAP SSH; Cloudflare Tunnel is outbound-only to loopback Caddy; do not expose Gateway/Ollama/search ports.
- **No deployment evidence:** the Free Trial is not activated and no VM/project/billing resource was created by this work. Region and domain remain owner choices.

### Selected local model and Ollama runtime (E1.6–E1.9)

- **Ollama model tag** — https://ollama.com/huihui_ai/qwen3.5-abliterated:4B. PRIMARY-VERIFIED 2026-12-20. Exact tag resolves to Qwen3.5 abliterated, 4.54B parameters, Q4_K_M, about 3.3 GB, Apache-2.0; registry page provides the exact pull and API tag.
- **Hugging Face model card** — https://huggingface.co/huihui-ai/Huihui-Qwen3.5-4B-abliterated. PRIMARY-VERIFIED 2026-12-20. The card describes the fine-tune/abliteration and explicitly warns that safety filtering is substantially reduced and outputs may be sensitive; it does not offer default safety guarantees. Preserve the owner-selected model but run it only behind the authenticated private Gateway, not as anonymous public inference.
- **Ollama context/runtime** — https://docs.ollama.com/faq, https://docs.ollama.com/context-length, https://docs.ollama.com/api/chat. PRIMARY-VERIFIED 2026-12-20. Context length consumes additional memory; systemd environment supports OLLAMA_CONTEXT_LENGTH, OLLAMA_NUM_PARALLEL and OLLAMA_MAX_LOADED_MODELS. **ADAPT:** initial 4096 context, one parallel request and one loaded model on the 16-GB CPU VM; benchmark before increasing. The 2B model is sequential fallback only.

### Browser persistence, directory and voice boundaries (E1.21–E1.27)

- **IndexedDB transactions** — https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB and https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction/abort_event. PRIMARY-VERIFIED 2026-12-20. Transaction abort/rollback can occur on I/O and quota failures; treat transaction completion/abort as the persistence outcome, not merely request success.
- **File System Access API** — https://developer.mozilla.org/en-US/docs/Web/API/Window/showDirectoryPicker and https://developer.mozilla.org/en-US/docs/Web/API/File_System_API. PRIMARY-VERIFIED 2026-12-20. Directory picker is limited-availability and secure-context-only. **ADAPT:** explicit permission path on supported Chromium; ZIP download/import remains the fallback, particularly on iOS.
- **Web Speech API** — https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API, https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition and https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis. PRIMARY-VERIFIED 2026-12-20. SpeechRecognition is limited availability and some browsers use remote recognition by default; SpeechSynthesis is broadly available but depends on device voices. Do not claim offline/on-device dictation unless the exact browser supports and is configured for it.

**Evidence discipline:** PRIMARY-VERIFIED means the official upstream page was inspected. It does not mean the selected runtime is installed or the aLandi integration passed target-host acceptance. Current implementation and exact-SHA status remain in NOW.md / ACCEPTANCE.md.

## Stage 1 portability implementation refresh — 2026-12-20

- **MDN — IDBTransaction** — https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction ; reviewed 2026-12-20. Transactions are active in the task that creates them and in request success/error handlers; with no outstanding requests they commit automatically. I/O failures and quota exhaustion can abort a transaction. **ADAPT:** treat transaction completion/abort as the persistence result; keep import idempotent and never report restored bytes before the write transaction completes.
- **MDN — Using IndexedDB** — https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB ; reviewed 2026-12-20. The recommended lifecycle is open → transaction → request → wait for the appropriate completion event. **ADAPT:** keep local attachment metadata and Blob bytes in IndexedDB; archive metadata alone must not imply bytes were preserved.
- **MDN — showDirectoryPicker()** — https://developer.mozilla.org/en-US/docs/Web/API/Window/showDirectoryPicker ; reviewed 2026-12-20. The API is limited-availability, secure-context-only, and requires transient user activation. **ADAPT:** invoke it directly from the owner click; never silently request folder access on load; preserve ZIP download/import fallback for unsupported browsers and iOS.
- **Implementation decision:** the local directory format is now version 2 with chronological YYYY/MM folders and stable-ID paths for chats, projects, local attachments, export manifests and backup snapshots. Stable root aliases remain for compatibility. ZIP import accepts v1 and v2 manifests/indexes and validates both legacy and chronological attachment paths; remote Gateway Project Sources remain in the online project library and are not silently copied into local ZIPs.

## 2026-12-20 — Stage 1 responsive geometry, portable Project Sources and owner tunnel constraints

### P0 — Responsive floating menus and 320 CSS px reflow
- **PRIMARY-VERIFIED sources:** [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/); [Understanding SC 1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html); [MDN: Layout and the containing block](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Display/Containing_block); [MDN: transform](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform); [Floating UI: shift middleware](https://floating-ui.com/docs/shift).
- **Relevant constraints:** Reflow is tested at 320 CSS px; fixed-position descendants may use an ancestor's padding box as their containing block when that ancestor establishes one through transform/filter/perspective/contain/will-change. Floating UI shift is a mature option for collision avoidance; it is not automatically required for a small, dependency-free menu.
- **Verdict: ADAPT.** Keep the compact in-house menu implementation; explicitly account for transformed containing blocks and layout/visual viewport boundaries. Do not add Floating UI dependency unless more floating surfaces justify the bundle/runtime cost. Keep root smoke's 320px and narrow-header assertions; automated pass is not WCAG certification or iOS VoiceOver acceptance.
- **Integration:** index.md menu/header changes in commits 878d1be and later follow-ups. Status remains **INTEGRATED / exact-SHA acceptance pending** until the current Quality and Chromium runs are green.

### P5 — Portable remote Project Source bytes
- **PRIMARY-VERIFIED API contract:** the existing aServi Gateway Project Sources catalog and artifact download route in gateway/app.py and gateway/rag/lazy_graph_rag.py; artifact IDs are content-addressed sha256:<hex>, artifact files are limited to 32 MiB, and Gateway validates SHA-256 on storage and retrieval.
- **Verdict: ADAPT.** Reuse the existing authenticated Project Sources list/download API; do not create a second upload protocol or embed Gateway credentials in archives. Explicit local export copies available original/derived artifact bytes into chronological Library/YYYY/MM/project-sources/ paths, writes a stable artifact index and rechecks SHA-256 client-side. ZIP import restores validated bytes as local-only File Library copies; it does not silently re-upload them to a Gateway. Archive caps remain 32 MiB/file, 64 MiB total and 2,048 entries; excess/unavailable items are reported as skipped.
- **Integration:** assets/js/local-directory.js, index.md, and tests/e2e/local-directory.spec.mjs; implementation commits 2c41f9c, fd988e5, 6880ca1, 02b5051, 7f82503, 116da51 (exact final acceptance pending).

### P6 — Browser voice honesty
- **PRIMARY-VERIFIED sources:** [MDN Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API); [MDN SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition); [MDN on-device recognition guidance](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API).
- **Verdict: ADAPT.** Browser SpeechRecognition remains an explicitly browser-managed fallback and must not be described as local/offline; on-device processing is only available where the browser exposes and provisions processLocally and language packs. Gateway ASR/TTS remains the private/local path; real hardware acceptance is owner-gated.

### P8 — Gateway ingress / Tunnel
- **PRIMARY-VERIFIED source:** [Cloudflare Tunnel official documentation](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/).
- **Relevant constraint:** cloudflared initiates outbound connections from the origin; the owner can keep application ports closed to inbound traffic. A public hostname still requires the owner's domain/zone and DNS choice.
- **Verdict: ADAPT / OWNER-GATED.** Keep Cloudflare Tunnel as the documented optional ingress path. No account changes, tunnel creation, DNS updates or production exposure were performed.

- **File System Access user-activation recheck — 2026-12-21:** [MDN showDirectoryPicker](https://developer.mozilla.org/en-US/docs/Web/API/Window/showDirectoryPicker) explicitly requires a secure context and transient user activation; [MDN User activation](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/User_activation) lists directory/open/save pickers among transient-activation APIs; [Chrome for Developers File System Access](https://developer.chrome.com/docs/capabilities/web-apis/file-system-access) demonstrates invoking the picker directly inside a click handler. **Implementation consequence:** do not await a lazy module import after the user click and then attempt the picker/download. Preload the local-directory module when Settings opens; if a file action is invoked before preload completes, report readiness and require a fresh explicit click. This is implemented in `index.md` and covered by `tests/e2e/local-directory.spec.mjs`. iOS/unsupported browsers retain the ZIP/file-picker fallback.

## 2026-12-22 — Fast delivery, long-horizon continuity and product speed targets

This update informs the engineering cadence and Stage 1 UX targets. It is guidance for choosing and validating implementation work, not evidence that aLandi currently meets the targets.

- **OpenAI — Long-running work (ChatGPT Learn):** https://learn.chatgpt.com/docs/long-running-work — reviewed 2026-12-22. Recommends clear outcomes, constraints and completion criteria for multi-step work; keep related work in one project/chat and use separate chats for independent work while avoiding shared write access to the same connected source. **ADAPT:** bounded task slices, explicit done criteria, durable handoff and single-writer boundaries. Platform-specific Persistent/Goal controls are optional and must never be assumed available.
- **OpenAI — Using Goals in Codex:** https://developers.openai.com/cookbook/examples/codex/using_goals_in_codex — published 2026-05-09, reviewed 2026-12-22. A persistent goal includes the outcome, completion condition, success checks and constraints; durable external state and real tool feedback sustain long tasks. **ADAPT:** preserve repository checkpoints and one exact next action rather than relying on a very large prompt or hidden chat state.
- **GitHub — Workflow concurrency:** https://docs.github.com/en/actions/concepts/workflows-and-actions/concurrency and https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency — reviewed 2026-12-22. Concurrency groups can serialize or supersede pending jobs; only one pending run may remain by default in a group unless queueing is configured. **ADAPT:** do not spawn duplicate release/check runs blindly; understand group semantics and keep implementation moving while unrelated jobs run.
- **Google Search Central — Core Web Vitals:** https://developers.google.com/search/docs/appearance/core-web-vitals — reviewed 2026-12-22 (page indicates last update 2025-12-10). Good field experience targets at the 75th percentile are LCP ≤ 2.5 s, INP < 200 ms and CLS < 0.1. **ADAPT:** use these as Stage 1 user-experience goals; measure real field/lab evidence separately and do not substitute Lighthouse score for user journey quality.

**Decision:** keep the 95/5 implementation bias; start sessions from NOW + the execution map; order the critical path as root speed → Direct Chat/search → scoped context/projects → File Library/portability; run voice and bounded-worker completion as independent secondary streams; perform consolidated exact-SHA acceptance after the implementation pass. No new runtime, dependency, provider, paid service or external resource is introduced by this process change.

### 2026-12-24 — Browser storage quota failures in portable transfer

**Scope:** E1.17, E1.20, E1.23–E1.24; `assets/js/local-directory.js` and `tests/e2e/local-directory.spec.mjs`.

**Existing implementation reused:** IndexedDB/local attachment stores, bounded v1/v2 ZIP import, existing `withBusy()` transfer boundary and RU/EN status copy. No storage framework or dependency added.

**Primary source:** MDN, [Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) and [QuotaExceededError](https://developer.mozilla.org/en-US/docs/Web/API/QuotaExceededError). Browser quota policy is implementation-specific; IndexedDB/Cache/OPFS writes can fail with `QuotaExceededError`. `navigator.storage.estimate()` is an estimate, not an exact free-space guarantee. A transfer must not silently delete user data to recover space.

**Decision — INSPIRE / native browser API:** detect the standard quota exception and show a RU/EN recovery message that explicitly warns a restore may be partial, states that aLandi did not auto-delete data, and tells the owner to inspect/export a backup and free space before retry. Preserve existing error detail for non-quota failures. No automatic cleanup, eviction, persistence request or storage migration.

**Implementation:** `e8a7f80d9726b696b6cf8a41c3aa060c6d2fa360`; focused regression contract added in `452114870ee685e0ea4dc12218bb7f060fd3f4a2`. **IMPLEMENTED / NOT YET VERIFIED**; do not claim browser test pass until the focused regression is run on a final Stage 1 implementation SHA. Rollback: revert the two commits.

### 2026-12-24 — Fail-closed loading for selected chat Skills

**Scope:** E1.12; `assets/js/app.js`, `skills/*.txt`, `tests/e2e/app.spec.mjs`.

**Existing implementation reused:** per-chat `skillPreset`, repository-hosted skill text, native `fetch()` with the current turn's `AbortSignal`, existing draft recovery and localized toast. The six selectable built-in skill files exist in `skills/`; custom profiles remain bounded prompt additions. No connector, provider or package added.

**Primary sources:** MDN [Response.ok](https://developer.mozilla.org/en-US/docs/Web/API/Response/ok) — HTTP 4xx/5xx responses must be checked explicitly; [Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) — failed HTTP status does not itself reject `fetch()`; [AbortSignal](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal) — explicit cancellation rejects with `AbortError`.

**Decision — INSPIRE / native Fetch API:** a selected skill is part of the user's requested execution profile. A non-2xx or network failure must not silently send the turn without that profile. Fail closed, preserve the draft and selected project/attachments, show a localized warning, and do not call the model. Preserve AbortError as normal cancellation. Automatic/direct turns that do not request a skill remain lightweight.

**Implementation:** commit `5c7259e3ec09924ec6575a6c727f3ddcfbb19d58`; focused regression contract `4cc2ab9cf916b2ea4675d4ac12710d07e172e46d`. **IMPLEMENTED / NOT VERIFIED**; test intentionally not run until the Stage 1 implementation pass is complete. Rollback: revert these commits.


**Follow-up correction:** Quality run `51612480454` exposed the localized copy object failing to parse: the quota-message insertion had omitted the comma after `entryLimit` in both RU/EN maps. The resulting module import left `window.AlandiLocalDirectory` undefined in two smoke paths. Corrected both separators in commit `440dd56257a8c9858fbc81d9cdb585e0997599cf`. This is a confirmed root cause and code fix, **NOT YET VERIFIED by a rerun**.

### 2026-12-24 — RU/EN accessible names for core actions

**Scope:** E1.3; `assets/js/app.js`, `tests/e2e/app.spec.mjs`.

**Existing implementation reused:** central `applyUiLanguage()`, existing `UI_TEXT`, and per-component localized update functions. A small set of static core controls had hard-coded Russian accessible names after the language changed; no new i18n framework added.

**Primary source:** W3C WAI [Providing Accessible Names and Descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/) and [WCAG 2.2 SC 2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html). Accessible names should identify the control; where visible text labels exist, the programmatic name should contain/match that visible label.

**Decision — ADAPT / existing locale pipeline:** update the sidebar close, project-settings close, project-memory add, composer send/stop and next-request-context names whenever RU/EN changes. Keep the add-memory visible label and accessible name synchronized. Focused locale regression contract added; no broad browser run.

**Implementation:** `743b78947c5bb27746269c57bfe74ddaab645da0`; regression `f9bc656d558e531faa09b7343ea0641147768b8b`. **IMPLEMENTED / NOT VERIFIED** pending the consolidated acceptance pass. Rollback: revert both commits.

### 2026-12-24 — Persistent-storage control: reuse existing implementation

**Scope:** E1.24; `assets/js/app.js`, `index.md`.

**Existing implementation confirmed:** the visible Protect local data action is wired to `requestLocalStorageProtection()`. It checks `navigator.storage.persisted()`, requests `navigator.storage.persist()` only from the user's click, and reports `navigator.storage.estimate()` as approximate usage/quota. Do not add a duplicate button or request persistence on page load.

**Primary sources:** MDN [StorageManager.persist()](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist), [StorageManager.persisted()](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persisted), [Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). Browser decisions vary; persistent storage is not a backup and users can still clear site data. Usage/quota values are estimates.

**Decision — REUSE / no new code:** keep the existing explicit user-gesture flow, truthful granted/denied/unsupported state and backup disclaimer. E1.24 remains PARTIAL until iOS ZIP/file-picker and actual browser acceptance are complete.


**Core chat-state follow-up:** `safeSet()` now distinguishes `QuotaExceededError`/code 22 and warns that unsaved changes may not survive reload, with an explicit export/free-space recovery instruction. Implemented in `a8dd8d25e83b1628638cc2865ec6a4d91d79adb0`; no automatic cleanup. NOT VERIFIED until the final focused storage regression.

### 2026-12-24 — Browser half-duplex voice fallback

**Scope:** E1.27; `assets/js/app.js`, `index.md`, `tests/e2e/app.spec.mjs`.

**Primary sources:** MDN [SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) documents limited browser availability and notes that some browsers send audio to a server-based recognition service by default; [SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis) documents the browser/OS synthesis interface and its broad availability.

**Decision — ADAPT / existing Web Speech APIs:** retain local Gateway ASR/TTS as preferred. If Gateway reports audio transcription/speech unavailable, use browser SpeechRecognition with `continuous=false` and SpeechSynthesis for one-turn-at-a-time listen → Gateway answer → speak → listen. This is an optional browser fallback, not an offline/on-device claim. It is allowed only when this chat's Internet mode is On; switching Internet Off stops the browser recognizer. Display a disclosure that browser recognition may be browser-managed/remote. If unsupported, fail honestly and retain separate dictation/read-aloud controls.

**Implementation:** `762391abb2b9c1a9895aa1bbd7308becb98542c6` plus per-chat Internet gate `b061a52e11f026b2c09af89b579bf35f2bbae46a`. Regression contracts for half-duplex flow and Internet-Off refusal are in `bdaf72e54393174a50107d946de41dc0355479c8` and `40f6b3402474ca9b49bf3f37a461f6aa96cb86f9`. **IMPLEMENTED / NOT VERIFIED**; no browser suite run in this implementation pass. Rollback: revert these app/test commits.


**Skill-panel localization follow-up:** goal/output selects, custom skill fields (now explicitly labelled), custom options and the apply button now use the existing RU/EN locale pipeline. Added a concise disclosure separating model-callable tools from per-chat prompt Skills and stating the Internet gate / bounded Gateway delegation. Implementation commit `3ba67300d6248d3404548bb58c42874190004000`; focused locale contract `ea11e9b07b291ab8dedd02b8700c2db221bd83b7`. **IMPLEMENTED / NOT VERIFIED**; no browser suite run.


## UI menu and disclosure refinement — 2026-12-25

**Primary sources refreshed through Exa and Context.dev:**
- Chrome for Developers, [Build a popup menu](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/menu), published 2026-12-01. Native invoker/popover/focusgroup contracts; use the menu keyboard model only for true composite menus, not ordinary navigation. Optional motion is short opacity/translate, not scale/spring.
- Chrome for Developers, [Responsive Site Navigation](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/navbar), published 2026-11-24. One semantic navigation tree, viewport-bounded popovers and button-driven nested disclosure.
- W3C WAI-ARIA APG, [Disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/). Enter/Space activation, truthful `aria-expanded`, optional `aria-controls`.
- W3C WAI-ARIA APG, [Dialog (Modal) pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). Modal content owns focus; background is inert and visually obscured.

**Decision — INSPIRE / ADAPT:** preserve the current vanilla client, provider route contracts and disclosure markup. Reuse the existing two-way route slider and provider-card language for Functions → Research/Agents choices; strengthen primary/nested settings hierarchy, focus states, viewport bounds and overlay stacking. Replace spring/scale press effects with short state transitions and opacity/translate-only menu entry. Do not import a UI framework or mass-migrate unrelated disclosures to native popovers. No new runtime dependency.

**Implementation target:** `index.md`, `assets/js/app.js`, focused provider/search E2E. Status remains IMPLEMENTED until exact-SHA browser acceptance; live owner Gateway and native-device checks are separate.


### Additional design-system sources — 2026-12-25
- [Impeccable](https://github.com/pbakaus/impeccable) README and command model: `critique`/`audit`/`harden` separate usability, accessibility/responsive, and robustness work. **ADAPT** the deterministic review dimensions; do not install the CLI or hooks into the runtime because they add project tooling without a measurable user-facing benefit in this vanilla app.
- [Anthropic frontend-design skill](https://github.com/anthropics/skills/tree/main/skills/frontend-design): intentional visual identity, typography hierarchy, restrained motion, responsive behavior and avoiding generic template/card-kit output. **ADAPT**: preserve aLandi's existing dark/Tiffany identity, use cards only for actual choices, keep copy short, and do not flatten all content into cards.


### 2026-12-25 — Landing menu, hierarchy and compact header polish

**Scope:** E1.2 responsive header/settings/menu interaction; no new UI framework or runtime dependency.

**Primary-source review (INSPIRE / native platform):**
- W3C WAI-ARIA APG, [Disclosure Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) — disclosure controls expose expanded/collapsed state and predictable keyboard activation.
- W3C WAI-ARIA APG, [Dialog (Modal) Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) — modal content is the active interaction surface; obscured background must not remain interactive.
- MDN, [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API) and [popover global attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/popover) — browser top-layer behavior is a reference for future overlays; not adopted because existing native disclosures and modal contracts are already integrated.
- Material Design 3, [Navigation drawers](https://m3.material.io/components/navigation-drawer/guidelines) — use one coherent navigation surface and adapt it to available width rather than stacking competing navigation controls.

**Decision:** INSPIRE. Keep existing native HTML disclosures, the two-way aServi/model-provider switch and Tiffany tokens. Make stacking order explicit (scrim < trigger < active panel), remove decorative card translation/bounce, and make top-level settings disclosures typographically stronger than nested provider subsections. Compact language/theme controls while retaining 44px coarse-pointer width/height. No third-party UI dependency added.

**Implementation:** final CSS overrides in `index.md`; focused hierarchy/segmented-switch assertions in E2E. IMPLEMENTED; exact-head browser verification pending.


**Provider Hub completion detail (2026-12-25):** The existing Provider Hub now surfaces every route already present in the provider registry as a selectable card: Gateway-managed OpenRouter/Kilo/Groq/Gemini, direct model routes (Kilo/Gemini/Groq/OpenRouter/NVIDIA/Cloudflare), Pollinations PKCE/App Key, Hugging Face, xAI and custom OpenAI-compatible API. Direct-card status explicitly says key/configuration is present but not verified; no false green connection state. Existing aServi remains a separate mutually exclusive mode. This is UI exposure of existing routes, not new provider accounts or a new BYOK lifecycle.


**Task-scoped source pass for this slice (2026-12-25):** consulted the curated Modern Web Guidance v1.0.1 entries from this catalogue and fetched the live primary guides:
- [Build a popup menu](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/menu) — a true ARIA menu promises arrow-key/focus behavior; don't add `role=menu` to ordinary button groups. Keep one open path, restore focus correctly, Escape closes nested levels.
- [Viewport-Aware Dropdowns](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-atoms/viewport-aware-dropdowns) — button groups in popovers are not ARIA menus; CSS Anchor Positioning is progressive enhancement and needs a fallback.
- [Maximize content and reduce noise](https://developer.chrome.com/docs/modern-web-guidance/guides/user-experience/content-first-noise-reduction) — move secondary actions out of persistent bars, keep bars compact, avoid unsolicited overlays, and prefer native popover for new secondary surfaces.
- [WAI-ARIA APG Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) and [Modal Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) — Enter/Space and expanded state for disclosures; modal background must be inert, focus contained and restored.

**Ruling:** INSPIRE, not wholesale COPY. Existing aLandi menus are native `details/summary` disclosures with established delegated actions, custom outside-dismiss scrim and current browser fallbacks. Keep that contract; do not add `role=menubar`/ `role=menu` without implementing the full keyboard model, and do not mass-migrate to Popover/Anchor Positioning in this polish pass. Fix current z-order and remove unnecessary motion without introducing a new overlay primitive. The browser-top-layer Popover API remains a candidate for a future per-surface migration with explicit keyboard/focus tests.


**Cloudflare connector review (2026-12-25):** queried official Cloudflare documentation for Pages, Workers, Python runtime and resource limits. **DEFER** moving the aLandi Gateway runtime to Workers: the existing Gateway is a long-running Python service with optional local Ollama/model access, while Workers are request/event-oriented edge execution with bounded CPU and memory. Keep GitHub Pages as the current static frontend target and the self-hosted Python Gateway as the inference/control plane. No DNS, Tunnel, Worker, account, billing or production resource was created or changed.


## 2026-12-25 — OmniRoute resilience patterns and six-provider integration (owner override)

**Question:** extract useful upstream behavior from the external-source catalogue and apply it to the existing aLandi static Pages + Python Gateway architecture, without introducing a second Gateway or leaking server credentials.

### Upstream/version and license
- **OmniRoute:** https://github.com/cheaper-inference/OmniRoute — MIT. Requested development branch: `release/v3.8.57`; research found the branch still mirrors published `v3.8.56` plus a version/changelog bump. Use published `v3.8.56` as the reproducible behavior reference, and track `release/v3.8.57` only as development. Key docs: [architecture](https://github.com/cheaper-inference/OmniRoute/blob/main/docs/architecture/ARCHITECTURE.md), [resilience guide](https://github.com/cheaper-inference/OmniRoute/blob/release/v3.8.54/docs/architecture/RESILIENCE_GUIDE.md), [provider failover](https://github.com/cheaper-inference/OmniRoute/blob/release/v3.8.56/docs/OMNIROUTE_PROVIDER_FAILOVER.md), [API reference](https://github.com/cheaper-inference/OmniRoute/blob/release/v3.8.56/docs/reference/API_REFERENCE.md), [environment/secrets](https://github.com/cheaper-inference/OmniRoute/blob/release/v3.8.56/docs/reference/ENVIRONMENT.md).
- **License verdict:** MIT permits adapting code/patterns with license and notice retention. No OmniRoute runtime/dependency or copied code was introduced in this slice. Its TypeScript/Node implementation is not a direct fit for aLandi's Python Gateway; adapt the contracts and state machine, not the runtime.
- **Official API references:** [OpenRouter catalog](https://openrouter.ai/docs/api_reference/models), [limits](https://openrouter.ai/docs/api_reference/limits), [provider routing](https://openrouter.ai/docs/guides/routing/provider-selection); [Kilo models/providers](https://kilo.ai/docs/gateway/models-and-providers), [auth](https://kilo.ai/docs/gateway/authentication), [API reference](https://kilo.ai/docs/gateway/api-reference); [Groq API](https://console.groq.com/docs/api-reference), [rate limits](https://console.groq.com/docs/rate-limits); [Gemini API](https://aistudio.google.com/api-reference), [rate limits](https://aistudio.google.com/docs/rate-limits), [errors](https://aistudio.google.com/docs/api-errors); [Hugging Face Messages API](https://huggingface.co/docs/inference-providers/guides/messages-api); [Anthropic API](https://platform.claude.com/docs/en/api/overview), [rate limits](https://platform.claude.com/docs/en/api/rate-limits), [errors](https://platform.claude.com/docs/en/api/errors).

### Patterns worth adapting
1. **Provider account as a stateful connection:** provider, auth type, status, expiry, last safe error, rate-limited-until, and provider-specific metadata. Never expose credential bytes to the browser.
2. **Three independent health scopes:** provider circuit breaker, account/connection cooldown, and model-specific lockout. One invalid model must not disable an account; one account 401 must not open a provider-wide circuit.
3. **Typed failure classification:** retry only transient network/timeout/408/5xx; distinguish authentication/permission (401/403), rate limit (429), exhausted credits/payment (402), invalid request (400), unavailable model (404), and unknown errors. Honor provider `Retry-After` and quota headers.
4. **Streaming boundary:** provider failover is only safe before the first response byte. Parse provider-specific SSE error events (OpenRouter/Gemini/Anthropic can emit errors after HTTP 200); never replay a partially streamed response to another provider.
5. **Catalog as a local bounded projection:** cache normalized model metadata, filter by exact model/capability/route state, and keep catalog membership distinct from actual inference entitlement/success.
6. **OAuth refresh:** persist access/refresh tokens only for official supported flows; refresh proactively and after an eligible auth-expiry response. Preserve a non-rotating refresh token if the provider omits a replacement; `invalid_grant` means reauthorization, not infinite retry.
7. **Observability:** record request ID, provider/account/model, status, latency/TTFT, retry/fallback count, breaker/cooldown state; redact keys and request bodies by default. Payload capture must be explicit opt-in because prompts may contain private data.

### aLandi-specific decisions and conflicts
- **ADAPT:** provider catalog/status, bounded same-route retry, `Retry-After`, typed provider errors, model availability filtering, safe connection state and pre-stream failure boundaries.
- **DO NOT ADAPT silently:** OmniRoute's automatic cross-provider failover. aLandi's owner contract in [PROVIDER_SETUP.md](PROVIDER_SETUP.md) and the Master Plan requires per-failure user consent before another provider receives any request. Keep personal memory first-party-only and attachments/context blocked until the exact destination and data scope are approved.
- **Managed roster:** OpenRouter, Kilo, Groq and Google AI Studio/Gemini use the existing Python Gateway and server-only environment keys. Kilo's public model list can be read without an inference key; inference still needs its own configured credential.
- **BYOK roster:** Hugging Face and Anthropic use tab-scoped session credentials, never persistent profile/backup export. Anthropic uses Messages API semantics and named SSE events; do not treat it as an OpenAI-compatible wire adapter.
- **Catalog status is not Connected:** a successful `/models` response proves catalog availability only. Green Connected requires a successful real inference smoke/request.
- **No silent account automation:** no scraping keys, account creation, CAPTCHA bypass, billing-limit bypass or third-party OAuth without explicit authorization. Auto-refresh only exists for a provider's supported, user-authorized token flow.

### Provider-specific compatibility notes
- OpenRouter: OpenAI-compatible chat; catalog can filter modalities, supported parameters, price, context and endpoints. OpenRouter may already route/fail over internally; avoid multiplying retries. Some mid-stream failures arrive as SSE events.
- Kilo: OpenAI-compatible Gateway; public `/api/v1/models`; Bearer key for inference; OAuth 2.1 requires a separate client/redirect/consent integration. Distinguish 402/422/429/502/503.
- Groq: OpenAI-compatible API; rate limits are organization-scoped and headers/Retry-After are more authoritative than local token estimates.
- Gemini: OpenAI-compatible v1beta route is used by the current Gateway; rate limits are project-level and spend exhaustion can return 429 independently of RPM/TPM. Streaming errors may follow HTTP 200.
- Hugging Face: Inference Providers Messages API supports provider suffixes such as `:fastest` and `:cheapest`; preserve exact callable model ID and required `max_tokens`.
- Anthropic: Messages API requires `anthropic-version`; honor `x-should-retry` and `retry-after`, but spend-cap 429 without Retry-After is not retryable. Streaming uses named SSE events.

### Implementation mapping
- Existing files: `gateway/providers.py`, `gateway/app.py`, `gateway/tests/test_app.py`, `index.md`, `tests/e2e/app.spec.mjs`, `tests/e2e/alandi-provider.spec.mjs`, `PROVIDER_SETUP.md`.
- Current code already has fixed allowlisted managed upstreams, server-only credentials, bounded catalog normalization, live model validation before completion, streaming pass-through, and UI consent gate. This research does not justify adding a second provider service or new dependency.
- Remaining gaps to implement/verify: robust same-route transient retry (with cancellation), pass-through safe Retry-After on managed 429, catalog refresh/cache policy that still permits explicit refresh, provider-specific health/connection statuses, and exact-SHA browser tests. Real credential refresh/inference and owner-host installation remain owner-gated.
- **Reuse verdict:** ADAPT resilience contracts; INSPIRE account/circuit model for future hardening; DEFER multi-account OAuth/key rotation database until owner provides supported account flows and secure storage. Do not claim OmniRoute features exist in aLandi until each path is implemented and tested.


### Source extraction refinement — 2026-12-25

Full-page reads were performed for the pinned OmniRoute failover/environment/resilience documents and current official Kilo, Groq, Gemini and Anthropic docs. The following details refine the adaptation decision above:

- OmniRoute's documented model is **three separate scopes**, not one global breaker: provider-level breaker for 408/500/502/503/504; per-connection cooldown for a failing API key/account; model lockout for a model-specific unavailable route. Keep 401/403 and most 429 out of the provider-wide breaker. A model-specific 404 should not disable the account. Its breaker uses closed/open/half-open states and lazy bounded probes; key cooldown can use exponential backoff/jitter.
- OmniRoute's default cross-provider failover allows several provider attempts and treats quota/credit exhaustion differently from transient 429. This is **not adopted** as automatic behavior in aLandi: explicit per-failure owner consent overrides upstream default behavior.
- Google Gemini documents **402 payment_required** when prepay credits are exhausted and says not to retry until credits are added. Gateway now preserves safe 402 status and sanitizes the body as a payment/credit failure; browser retry classification excludes it.
- Anthropic distinguishes normal rate-limit 429 with Retry-After from enforced spend-limit 429 with error.details.error_code=enforced_spend_limit_reached and no Retry-After; the latter cannot be fixed by retry. The browser adapter now honors x-should-retry/Retry-After and avoids spend-limit retry loops.
- Groq publishes retry-after on 429 and rate-limit headers for request/token windows; account-level thresholds mean local per-model estimates are advisory.
- HTTPX manual async streaming requires explicit Response.aclose(); aread() consumes the full response, while aiter_bytes(chunk_size=...) permits bounded inspection. Gateway error classification reads at most 8 KiB of an upstream error body, then closes the response, and never returns raw provider error text or credentials.
- **Current implementation changes:** browser same-route retry is limited to one pre-stream attempt for network/transient 408/5xx and eligible short Retry-After; cancellation interrupts delay. Gateway preserves sanitized 401/402/403/429 and safe Retry-After. No mid-stream replay or implicit provider switch.
- **Remaining:** model/account/provider health state machine and durable cooldowns are still not implemented; don't imply OmniRoute-equivalent account rotation or OAuth refresh exists. Those require real owner credentials, official provider authorization flows, durable secret storage and separate acceptance.


### Pinned upstream source inspection — OmniRoute commit 087002f37f5edf0a84eef261e2973ace728c3aca

The live GitHub source was inspected at the current release/v3.8.57 branch commit, not just its prose docs. Exact reusable reference points:

- src/shared/utils/circuitBreaker.ts — CLOSED/DEGRADED/OPEN/HALF_OPEN; failure-kind thresholds; adaptive cooldown; local abort/stream-lifecycle errors excluded from provider health.
- open-sse/services/accountFallback.ts — typed upstream error classification, distinct provider/connection/model scopes, Retry-After/quota parsing and route fallback.
- open-sse/handlers/chatCore/keyHealth.ts — per-key health persisted with merge semantics, without overwriting sibling key state or request-local credentials.
- src/lib/resilience/cooldownManager.ts — explicit terminal vs transient states; terminal credentials/credits are not cleared as if they were a temporary cooldown.
- src/lib/monitoring/providerHealthMatrix.ts — separate provider, connection and model health; catalog/model availability is not collapsed into one Boolean.
- open-sse/services/tokenRefresh.ts and open-sse/services/tokenRefresh/casGuard.ts — serialized refresh, hashed rotation deduplication, compare-and-swap protection against late writes and refresh-token family invalidation. This complexity is not safe to approximate with a generic refresh loop.

**aLandi reuse decision:** the small pieces now implemented (same-route retry, sanitized typed HTTP statuses, quota detection, safe Retry-After and abort-aware waits) are the appropriate Stage 1 subset. Do not port the upstream Node/SQLite runtime or its multi-account accountFallback into the Python Gateway. A future durable health state machine should use typed failure scopes and terminal-vs-transient semantics; it must explicitly exclude caller aborts, local transport lifecycle faults and model-only overload from provider-wide health. OAuth refresh must be provider-specific, serialized and protected against stale token writes; otherwise defer it.


### Request-scoped Internet Off enforcement — 2026-12-25

- **ADAPT** a deny-by-default capability policy at both client dispatch and Gateway entry points. The browser sends `X-aLandi-Internet: on` only when the explicit search tools are present for the current request; missing/invalid/off is treated as Off. Gateway strips web tool definitions and provider-native `web_search_options` from local and managed-provider inference payloads, preserves the bounded local `delegate_agent_task`, and preserves historical tool-call/result messages as context rather than confusing them with permission. The direct `/v1/search/web` route returns 403 before outbound I/O unless the same request header is explicitly `on`. Header is in CORS allowlist.
- Browser guard rejects model-generated search calls not advertised for the current request. This prevents a hallucinated `tool_call` from invoking Tavily, public-source search or webpage fetch when Off.
- **Boundary:** this setting means web/search/fetch tool egress is Off; it does not mean zero network traffic because the chosen remote model inference and managed-provider model catalog may still use the network. A hard network isolation mode needs OS/container egress policy and must reject remote inference rather than silently switch providers.
- **COPY/ADAPT references:** OpenAI Chat Completions tool-choice contract https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create/ ; official web-search guide https://developers.openai.com/api/docs/guides/tools-web-search ; Open WebUI's server-side search tool registry https://github.com/open-webui/open-webui/blob/main/backend/open_webui/utils/tools.py and retrieval endpoint https://github.com/open-webui/open-webui/blob/883f1dda/backend/open_webui/routers/retrieval.py ; HTTPX MockTransport https://www.python-httpx.org/advanced/transports/ . Reuse the boundary/pattern, not the frameworks.
- **Cloudflare DEFER:** official docs show Python Durable Objects and up to 20-minute graceful runtime update draining (2026-10-12), but the current Python Gateway uses local Ollama, filesystem-backed encrypted payloads and a long-lived host process. Moving it to Workers/DO would add a second runtime, storage/egress design and lifecycle without removing the need for local model host; keep Pages + self-hosted Gateway for Stage 1. Sources: https://developers.cloudflare.com/changelog/post/2025-05-14-python-worker-durable-object/ and https://developers.cloudflare.com/changelog/post/2026-10-12-longer-runtime-update-grace-period/ .

 
## P0 UI / interaction source refresh — 2026-12-25

**Scope:** compact responsive controls, modal/overlay behavior, popovers and row menus, reduced motion, keyboard/touch interaction. The inspected implementation is Jekyll + vanilla HTML/CSS/ES modules; no React runtime is present.

- **W3C WAI-ARIA APG — Modal Dialog Pattern:** https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ . A modal must make background content inert and visually obscured, keep the tab sequence inside, move focus into the dialog, close on Escape and normally restore focus to its invoker. **ADAPT:** preserve the existing aLandi modal/inert manager; keep the overlay and panel in a consistent top-layer order; add interaction regressions. No APG source code copied.
- **Chrome Modern Web Guidance — Dialog (2026-11-24):** https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/dialog . Native `<dialog>.showModal()` provides top-layer placement, inert background, focus containment and Escape handling. **INSPIRE / DEFER migration:** aLandi already has custom modal lifecycle and nested overlays; replacing it wholesale before iOS/Safari acceptance risks breaking the current project/chat focus-return contract. Re-evaluate native dialog after cross-browser acceptance.
- **Chrome Modern Web Guidance — Popup Menu (2026-12-01):** https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/menu . Distinguishes navigation lists from composite application menus; recommends deliberate arrow-key/focus behavior, viewport-aware anchor positioning and brief opacity/translate transitions. **ADAPT:** keep aLandi's existing portaled details panels for compatibility, but enforce a single visible panel, scroll bounds, click-through correctness, focus restoration and no off-screen clipping. **DEFER:** CSS anchor positioning/focusgroup migration until Safari/iOS matrix is verified. No code copied.
- **MDN — Popover API:** https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using . Native popovers provide light-dismiss and improve focus order when associated with an invoker. **INSPIRE / DEFER:** use as a future progressive enhancement; do not replace the working custom menu contract without cross-browser regression evidence.
- **Chrome accessibility guidance:** https://developer.chrome.com/docs/modern-web-guidance/guides/accessibility/accessibility . Overlay content must not be a descendant of an inert ancestor; focus must not remain in background content. **ADAPT:** retain portal-to-body behavior for row menus and verify the panel is above the scrim.
- **Cloudflare Pages headers:** https://developers.cloudflare.com/pages/configuration/headers/ . `_headers` can set cache policy for static assets, but the connected Cloudflare account has no Pages project, Workers, zones or Tunnels; current delivery remains GitHub Pages. **DEFER:** no Cloudflare hosting migration or account mutation.
- **Base44 frontend guidance:** Vite/React/TanStack/Expo-oriented frontend conventions. **REJECT as runtime adoption:** a second React app would duplicate the existing Jekyll/vanilla runtime and increase first-paint/deployment complexity. No Base44 app or dependency created.
- **Context7 Playwright documentation:** https://playwright.dev/docs/ . Use real locator interactions and viewport assertions for the regression suite; no new runtime dependency is added beyond the repository's already pinned CI Playwright version.

**Implementation disposition:** ADAPT behavior, not a component library. No external JS/CSS package, icon set, font or runtime was copied. The first code correction in PR #218 makes the compact header preference stack explicitly vertical (matching the existing 24px control contract), overrides the stale `z-index:96!important` base rule for both portaled project/chat menus with a scrollable `z-index:121!important` panel, keeps settings controls pointer-actionable, and enforces 44×44 composer controls at narrow widths. Regression tests are added in `tests/e2e/stage1-interaction-regression.spec.mjs`; they are not VERIFIED until the exact PR/main SHA completes Chromium.

## Landing Core performance and first-screen refresh — 2026-12-26

- **ADAPT — Chrome Modern Web Guidance: Performance / Critical Rendering Path:** https://developer.chrome.com/docs/modern-web-guidance/guides/performance/performance . The initial Direct Chat label and prompt now exist in root HTML instead of waiting for the full application module. The modulepreload priority is demoted so it does not compete unnecessarily with initial rendering; the existing ES module still loads normally.
- **ADAPT — Chrome Modern Web Guidance: Content-first / noise reduction:** https://developer.chrome.com/docs/modern-web-guidance/guides/user-experience/content-first-noise-reduction . At mobile widths, the empty-chat welcome keeps the hero and Direct Chat prompt, while secondary quick actions, feature explanations and project/network cards are hidden until the user opens their related sections. The goal is one useful first screen, not a vertically scrolling promotional homepage.
- **ADAPT — web.dev LCP / CLS:** https://web.dev/articles/optimize-lcp and https://web.dev/articles/optimize-cls . Critical content is present in the HTML response; predictable compact dimensions replace a JS-only empty root. Re-measure lab LCP/CLS on the final SHA; the older 6.46s/0.309 lab snapshot is not current acceptance evidence.
- **ADAPT — Chrome popup menus and dialog guidance:** https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/menu and https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/dialog . Keep the existing custom menu/dialog contract, use clear active states, brief opacity/translate-only transitions and bounded scroll surfaces. **DEFER** a wholesale native popover/focusgroup/CSS-anchor migration until Safari/iOS keyboard/focus acceptance exists.
- **ADAPT — Chrome natural interactions:** https://developer.chrome.com/docs/modern-web-guidance/guides/user-experience/natural-interactions . Preserve high-contrast `:focus-visible` outlines and distinguish hover/press/focus without gratuitous glow/scale effects.

## Motion and interaction cleanup — 2026-12-26
- ADAPT — Impeccable + Anthropic frontend-design interaction critique: remove generic Tiffany bloom from every button hover and the moving border-gradient on project Create/Save; these effects did not communicate application state. Retain high-contrast focus-visible, the selected/pressed state, reduced-motion handling and short purposeful menu transitions.
- KEEP: checking/connected/error dots in Provider Hub and AgentRun status pulses because they communicate real live states; the three-mode toolbar, provider-mode transition and project/chat portal layering keep their distinct interaction semantics.
- KEEP: no standalone iCodingi shortcut in Workspace; the three-way mode rail remains the primary mode switch. Regression in tests/e2e/landing.spec.mjs asserts the Workspace does not contain .coding-workspace-link.


## Pinned server runtime bundle — 2026-12-26
- COPY — Official Ollama Linux archive and service model: https://docs.ollama.com/linux and https://github.com/ollama/ollama/blob/main/docs/linux.md. The server runtime bundle uses the pinned Linux AMD64 archive from the repository artifact manifest, not a mutable install script at deployment time. The owner runbook extracts the archive, creates a loopback-only systemd service and sets one loaded model/one parallel request.
- COPY — Official Ollama model/API contracts: https://docs.ollama.com/api and https://docs.ollama.com/faq. Model registry blobs are content-addressed; selected 4B/2B packages are acquired from the exact registry manifest and every referenced layer is checked before atomic publication. Installed model store is verified again against the same manifest.
- ADAPT — Separate the small source/config release from the large runtime payload. Source artifact remains ~2.55 MB; companion x86_64 runtime artifact includes Ollama 0.40.16 plus the 4B primary and 2B sequential fallback (~6.81 GB). Both are SHA-bound to one commit and must be downloaded from the same successful run.
- ADAPT — Keep the 2B fallback installed but sequential; ALANDI_HELPER_MODEL remains blank until the helper route passes a dedicated live smoke. Do not load 4B and 2B concurrently on the reference host.
- DEFER — Python 3.12 interpreter, Docker Engine/Compose, Caddy/cloudflared binaries, secrets and live databases remain explicit host/owner provisioning. The Stage 1 runtime artifact now includes the hash-locked Python wheelhouse and preloaded SearXNG/Valkey OCI archive; these are installed/loaded locally without package-index or registry access. ASR/TTS/OCR assets remain separate optional Offline Core support packages; their presence does not enable the features automatically.
- REJECT — Do not include Bonsai/OpenShell experimental Stage 2 candidates in Stage 1/Offline Core support-assets hard gates. Missing Stage 2 artifacts must not block the Landing Core server bundle.

## Direct Chat quality contract and Ollama reasoning control — 2026-12-27

- **ADAPT — MIR-01/MIR-09:** the evidence-first bilingual Core System Prompt is assembled as a first-party system instruction before user preferences, selected project instructions, explicit request context and bounded memory. It requires direct answers, latest-user-language matching, factual honesty, uncertainty disclosure, retrieved-source-only citations, tool/search permission compliance, untrusted retrieval handling and chat/project/personal scope separation. User-editable prompt is additive preferences, not replacement policy. Research/skill overrides preserve the core contract.
- **COPY — Ollama v0.40.16 OpenAI compatibility:** `reasoning_effort` is a supported Chat Completions field; it maps to native Qwen3.5 thinking via model metadata. Fast uses `none` and Thorough uses `high`; do not send the native `think` extension on the OpenAI-compatible endpoint. Official sources: https://docs.ollama.com/api/openai-compatibility and https://github.com/ollama/ollama/blob/v0.40.16/openai/openai.go .
- **ADAPT — FastAPI streaming:** preserve async generator cancellation and close the upstream HTTPX stream when the client disconnects; do not conflate transport interruption with a successful completion. Official references: https://fastapi.tiangolo.com/advanced/custom-response/ and https://fastapi.tiangolo.com/reference/request/ .
- **ADAPT — Cloudflare Tunnel:** outbound tunnel to loopback Caddy; keep Ollama and Gateway origin ports private. No Cloudflare account resource was created. Official reference: https://developers.cloudflare.com/tunnel/ .
- **Evaluation limitation:** six-layer evals remain deterministic fixtures; the new local model gate is seven targeted contract cases, not a broad human benchmark. The pinned 4B primary passed arithmetic, RU response, factual restraint, multi-turn recall, Thorough reasoning and tool-call; the 2B helper passed its actual JSON-schema route and secret filtering on x86_64. The 4B model also passed native ARM64 inference. Broad held-out RU/EN/TH quality and owner-host TTFT/p95 remain OPEN.

- **COPY — Docker immutable image identity and air-gap loading:** https://docs.docker.com/reference/cli/docker/image/pull and https://docs.docker.com/reference/compose-file/container-spec/#pull_policy. Both SearXNG and Valkey runtime OCI images are pulled by immutable registry digest, saved in one OCI archive, and checked after load against image IDs + RepoDigests. Compose uses `pull_policy: never`; a missing local image must fail rather than silently reach a registry.
- **COPY — pip repeatable installs / wheelhouse:** https://pip.pypa.io/en/stable/topics/repeatable-installs/ and https://pip.pypa.io/en/stable/topics/secure-installs/. Runtime Python wheels are acquired against the locked dependency export with hashes and transferred as a platform-specific wheelhouse; owner install uses local-only `--no-index --find-links`. The artifact SHA and SOURCE metadata cover the full package. Host Python interpreter remains an explicit platform prerequisite.

- **ADAPT — Astral uv offline wheelhouse semantics:** a PyPI-generated `uv.lock` stores exact remote wheel URLs, so `uv sync --offline --find-links` does not guarantee it will use a copied flat wheelhouse. The server artifact uses `uv export --locked --no-dev --no-emit-project` to generate exact pinned/hash-bearing requirements, downloads binary wheels only, then proves `uv pip sync --offline --no-index --find-links --require-hashes` in a clean venv. Owner runbook repeats the same local-only install against `/opt/alandi/venv/bin/python`. Sources: https://docs.astral.sh/uv/reference/cli/#uv-pip-sync, https://github.com/astral-sh/uv/blob/main/crates/uv-pip-commands/src/sync.rs, https://github.com/astral-sh/uv/blob/main/crates/uv-lock/src/lock/mod.rs.


## Direct Chat model-quality gate and runtime revalidation — 2026-12-27

- **ADAPT — Ollama OpenAI compatibility:** official `/v1/chat/completions` supports streaming, tools, `reasoning_effort`, `reasoning.effort`, and `stream_options.include_usage`; model-specific thinking values/defaults are described by `/api/show`. Keep the existing OpenAI-compatible Gateway contract and use `reasoning_effort` for Fast/Thorough; do not assume a provider-agnostic fixed effort vocabulary. Sources: https://docs.ollama.com/api/openai-compatibility, https://docs.ollama.com/api-reference/show-model-details, https://docs.ollama.com/capabilities/thinking.
- **KEEP — stream completion integrity:** browser `readChatCompletionStream` requires the terminal `[DONE]` marker and reports `stream_incomplete` instead of accepting an HTTP-200 truncated stream. Gateway upstream forwarding closes the HTTPX response and releases its inference semaphore in `finally`; cancellation propagates. No new streaming framework is justified. Sources: https://github.com/ollama/ollama/blob/v0.40.16/openai/openai.go, https://fastapi.tiangolo.com/advanced/custom-response/, https://fastapi.tiangolo.com/tutorial/server-sent-events/.
- **VERIFIED — real model evaluation:** authenticated Gateway golden set passed 7/7 on x86_64 in run `52083102306`, SHA `f83470109fab587f4df3f182b44eafa9b7adcff6`: five 4B primary cases, one bounded `delegate_agent_task` call, and the 2B JSON-schema project-memory helper with synthetic secret filtering. ARM64 4B inference passed in the same run. Gateway tests passed Python 3.12/3.13/3.14 in run `52083102316`; Search/source attribution Chromium passed in run `52083102323`.
- **ADAPT — capacity and cancellation:** keep the reference host at one loaded model, one parallel inference slot and a bounded 4096-token context until hardware-specific measurements justify changing them. Retry must remain bounded and before streamed bytes are committed; client cancellation is not a retry signal. Sources: https://docs.ollama.com/faq, https://docs.ollama.com/context-length, https://docs.ollama.com/api/errors.
- **COPY — Cloudflare Tunnel owner handoff:** install `cloudflared` as a system service using the owner-created tunnel token; keep the token out of Git, logs and chat, and route only to loopback Caddy. Source: https://developers.cloudflare.com/tunnel/features/locally-managed-tunnels/as-a-service/linux/.

- **ADAPT — native Ollama helper thinking:** the 2B project-memory helper calls native `/api/chat`, not the OpenAI-compatible endpoint. Qwen3.5 thinking consumed the helper's 512-token structured-output budget and produced an invalid candidate response. The helper now explicitly sends `think: false`; the regression asserts this native-only field, while Direct Chat continues to use `reasoning_effort=none/high`. Keep the native `think` extension scoped to the helper route. Source: https://docs.ollama.com/capabilities/thinking and https://docs.ollama.com/api/chat.
- **ADAPT — reasoning output budget:** Ollama's `max_tokens` / `max_completion_tokens` includes reasoning tokens. The Thorough golden probe therefore allocates 512 tokens instead of the too-small 64-token Fast budget; the user-facing Direct Chat does not impose this test-only cap. Source: https://docs.ollama.com/api/openai-compatibility.

## UI ergonomics, attachments and browser QA — 2026-12-31

- **ADOPT — W3C WCAG 2.2 Reflow (SC 1.4.10):** preserve all primary chat controls and readable content at a 320 CSS-pixel viewport without two-dimensional page scrolling. The root app keeps a compact single-screen mobile Direct Chat surface; this is a layout acceptance criterion, not permission to hide essential functionality. Source: https://www.w3.org/WAI/WCAG22/Understanding/reflow.html
- **ADAPT — Floating UI shift/overflow strategy:** retain the existing dependency-free viewport-aware portal positioner for project/chat menus. It already computes available space above/below and clamps to the visual viewport; use collision-aware positioning principles without adding `@floating-ui/dom` to the static Pages runtime. Source: https://floating-ui.com/docs/shift
- **ADOPT — web.dev CLS diagnosis:** investigate layout-shift entries and their unstable elements before changing dimensions or reserving space. The previously recorded CLS 0.315 / `#chatBox` result belongs to the older 2026-12-31 pre-UI-fix SHA and is not evidence about the current revision. Re-measure once after the implementation batch; do not patch `#chatBox` speculatively. Source: https://web.dev/articles/cls
- **DEFER — Lightpanda as a default CI gate; retain optional manual smoke:** its official 2026-10-02 release reports broad WPT coverage but explicitly does not render/paint pages and has intentional CSS/layout/SVG gaps. The current 390×844 sidebar-state smoke remained unreliable even after pinning the current npm package and Node 22. Keep the job opt-in only; it is not a dependable mobile-layout replacement. **Retain one final Chromium visual/layout gate** for clock overlap, responsive geometry, real CSS rendering and screenshot review. Sources: https://lightpanda.io/blog/posts/lightpanda-1-0 and https://lightpanda.io/docs/core-concepts/what-is-lightpanda
- **ADAPT — unified native attachment picker:** one paperclip now opens the single `textAttachmentInput` directly. Existing `handleTextAttachment` classifies image/video, audio, supported documents, readable text and unsupported formats, so the extra media-vs-file chooser and duplicate input were unnecessary. No new dependency.
- **ADAPT — modal layer hygiene:** before opening Settings, Functions/Research/Agents or project dialogs, close transient composer/toolbar/row popovers so a high-z-index scrim cannot cover the dialog controls. Preserve the existing portal positioning and keyboard/focus paths.
- **ADAPT — Workspace navigation:** remove the redundant sidebar link into the browser-local coding workspace; retain the three-way aLandi/aCodingi/aNoteBooki mode selector unchanged. The browser workspace remains a separate browser-local utility, not a Stage 1 coding sandbox.
- **REJECT — visual browser replacement:** Lightpanda is not a Chromium visual substitute. No new browser engine or runtime dependency is added to Landing Core.

## 2026-12-31 — Direct Chat accuracy and Stage 1 handoff reconciliation

- **ADAPT — non-layout live status:** `#searchStatus` was a hidden flex sibling before the composer; revealing it could resize `#chatBox` on fresh-profile startup. It now lives inside `#composerFooter` as an absolute overlay above the composer, so status changes do not participate in flex sizing. A mobile regression asserts that showing the status leaves the chat rectangle unchanged. Lighthouse's per-run diagnostic remains the final confirmation; the intermittent cold-profile CLS was not considered fixed before that result.


- **ADOPT — bounded deterministic calculator for Direct Chat:** a small recursive-descent parser accepts only numeric literals, `pi`, `e`, parentheses and `+ - * / % ^`, plus one `=`/`==` comparison between numeric expressions; common Unicode multiplication/division/minus symbols are normalized. It caps expression length and token count, rejects code/unknown syntax, division by zero and unsafe numeric ranges, and never uses `eval`. The tool is attached only when the latest user message expresses arithmetic intent and only on known tool-capable routes (aServi, Managed routes and Anthropic); unknown-capability Hugging Face/Custom routes do not receive it. The Gateway allowlist treats `calculate` as a local no-Internet tool, so Internet Off preserves it. Ordinary text-only aServi turns retain the durable-turn path; calculator/search tool turns use the existing streaming completion path because durable-turn v1 remains text-only, while Stop/Retry continue to work.
- **ADAPT — Core Prompt and Thorough behavior:** when `calculate` is available, the bilingual evidence-first prompt requires it for non-trivial/exact arithmetic. If unavailable, the model must show the formula and state the limitation rather than invent precision. The exact-prompt model eval now requires real `calculate` tool calls, mirrors the app's bounded 4-round / 3-calls-per-round / 8-total tool budget, executes each expression independently, then validates the final answer. A prior one-round eval harness incorrectly treated an intermediate second tool call as an empty final answer; the updated harness now follows the app loop. This addresses the observed Qwen 3.5 4B Thorough error `55688` for `123 × 456`; do not call the new behavior verified until the fresh model/Gateway run passes.
- **SUPERSEDE — old Thorough probe budget:** the earlier 512-token Thorough test cap is obsolete. The current eval gives Thorough 2048 output tokens and accepts locale thousands separators without relaxing the exact numeric assertion.
- **SUPERSEDE — 2B role:** `huihui_ai/qwen3.5-abliterated:2B` is the structured project-memory helper, not a sequential primary-model fallback. Both it and the 4B primary are packaged in the matching Server Runtime Pack.
- **DEFER — Lightpanda default CI:** after package/setup and mobile sidebar-state failures, keep Lightpanda optional/manual only. It is non-visual and not a reliable substitute for Chromium's single final responsive/layout gate.
- **OWNER HANDOFF:** VM, DNS, Tunnel, secrets and live Gateway installation are owner-controlled. Assistant prepares the SHA-bound source/runtime pair and step-by-step runbook; it does not inspect or mutate the owner's host/accounts.

### 2026-12-31 — Landing storage protection status (E1.24)

**Correction to initial inspection:** the root Landing button was already wired through the delegated `requestLocalStorageProtection()` handler in `assets/js/landing-app.js`. The initial search missed that handler; the temporary second listener added to `assets/js/local-directory.js` was removed. The final change improves the existing handler rather than creating a second owner.

**Primary sources reviewed:**
- MDN Storage quotas and eviction criteria: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- MDN StorageManager.persist(): https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist
- WebKit storage policy: https://webkit.org/blog/14403/updates-to-storage-policy/

**Decision: ADAPT / native platform.** Keep the existing explicit-click flow. Request persistent mode independently of `estimate()` availability, re-read `persisted()` after the request, show approximate quota usage with 80%/95% warnings, and state clearly that persistent mode is not a backup. No automatic permission prompt, dependency, framework or storage backend was added. Browser heuristics and approximate quota reporting mean this is risk reduction, not a durability guarantee.

**Implementation:** `assets/js/landing-app.js` commit `6117f5037365bc964a29088f93672cfade294806`; duplicate listener removal `61f3244081e5efd5f6a67b7ccf6884e9a8405047`. Focused E2E coverage authored in `tests/e2e/local-directory.spec.mjs` commits `86da4befa7ed4233ff7eb9bc6dfdbbb4bfa8c8f7` and `d986374be2180b0f1848e467ed7527dbd693d562`; not executed.

### 2026-12-31 — Same-origin chat/project tab reconciliation (E1.19/E1.20)

**Gap found:** the existing IndexedDB Direct Chat lease prevented duplicate concurrent turns, but Landing did not reconcile the chat/project snapshots written by another tab.

**Primary source:** MDN Window.storage event semantics: https://developer.mozilla.org/en-US/docs/Web/API/Window/storage_event (the event is delivered to other same-origin documents, not the document that performed the write).

**Decision: ADAPT native StorageEvent; no library.** Reconcile chat records by `updatedAt`, preserve this tab's selected chat and in-progress composer draft, keep local-only chats instead of propagating a remote deletion, and keep the list newest-first. If the same active chat changes during a stream, retain the local stream and preserve the other tab's version as a separate conflict copy with a new ID and cleared stale run/context metadata. Reconcile project records by `updatedAt`; retain local-only projects to avoid orphaning chats. Cross-tab deletions are deliberately non-destructive and may be restored while another tab remains open; this is same-origin browser continuity, not multi-user sync.

**Implementation:** chat reconciliation `d9714a310508d2124da8940ac8ca9f13b76fa9f2`, event-loop fix `df529d1d8df4de6089d21c17e27c4e8b155e4d27`, local-only preservation `89ee6caa920ed38cba5a8b40fd397c6b6d2d44d6`, newest-first ordering `8a6ae8c3885f884f2d40f36c063df03c3cc2da0c`; project reconciliation `5624d3fcaddb1776fff61d83be8a25b6a51a117b`. Regressions authored in `tests/e2e/landing.spec.mjs`: chat/draft `95dc8fb77b6e868226f4ca3cb10e0c4d0335832c`, project `f5be34acf97ebc7129de63d6abc06ef9567fcf73`. Not executed.

### 2026-12-31 — Selected Project Sources in Direct Chat and AgentRun (E1.13/E1.16)

**Gap found:** project source files could be indexed and managed by the Gateway, but the root Direct Chat and bounded AgentRun context did not retrieve relevant chunks from explicitly selected projects.

**Decision: ADAPT the existing Gateway SQLite FTS5 + lexical concept graph.** Reuse the existing authenticated `POST /v1/rag/retrieve` endpoint; do not add a vector database, embedding service, external provider or dependency. Retrieval is capability-gated, scoped to the active project plus at most five explicitly selected projects, and bounded to two chunks per project with a five-second retrieval timeout. Results are distributed across project scopes before the eight-excerpt cap. Direct Chat includes at most six excerpts and only when the selected route is the aLandi Gateway, avoiding a new cross-provider data transfer. Excerpts are appended as untrusted reference data with a system trust boundary; the context manifest records project scope, inclusion reason and digest. AgentRun receives bounded `project_document` sources with document/chunk/page/offset/hash provenance. Internet Off remains independent: this is private project retrieval through the configured Gateway, not web search. The worker itself remains without tools, web, filesystem or network.

**Provenance improvement:** RAG `source_record` now exposes an optional sanitized basename `display_name` derived from `original_name`/`derived_name`; paths and non-printable characters are removed. Direct Chat and AgentRun cite the filename together with document ID, chunk ID, page and SHA-256.

**Implementation:** AgentRun context `e045c1ff0a45d19ef62eb77495999760ec87196b`; Direct Chat retrieval `ec18ae72326512b81f5fe952dafd450b4e70f51c`; balanced multi-project retrieval `bd1beb8bec2a72276e77a805c5df1b120742dd72`; Gateway display name `314d43bbdb14f8e669ee44c5a23da7a7886b804c` and sanitizer `df557a1997e411452a09423cafe788d4c64605c3`; API documentation `18064d1c8ea56d1c40995f0ff52ae7dc37059b55`. Tests authored but not executed: AgentRun context `0c9bfa480ca4744266879abbd1da545b153dfd5b`, Direct Chat context `70b5cff0da982b911a43c9d1ce1e2e4feb72946e`, source filename assertion `bfca548fcf8ba8481947740a7f66d771df6de928`, Gateway filename sanitization `3e9128aa96289bc58f5ac17395acd6b8158b769d`.


## 2026-12-31 — Web Speech local-pack preference and bounded half-duplex playback

- **PRIMARY sources:** [MDN SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition) (Limited availability; browser may use a server-based recognition service); [MDN SpeechRecognition.processLocally](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/processLocally); [MDN SpeechRecognition.available()](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/available_static); [MDN Using the Web Speech API — on-device recognition](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API#on-device_speech_recognition); [MDN SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis).
- **Observed platform contract:** `processLocally` defaults false; local processing requires a browser that implements the property and an installed language pack. `available()` distinguishes available/downloadable/downloading/unavailable; automatic installation would trigger a large, device-specific download and is intentionally not performed by Landing. SpeechSynthesis is widely available but voice inventory and language quality are device-dependent.
- **Decision — ADAPT / native Web Speech:** keep Gateway ASR/TTS as the preferred Stage 1 path. On the optional Internet-On browser half-duplex fallback, request local processing only when the browser exposes `available()` + `processLocally` and reports the selected language pack already installed. Otherwise use the browser recognition service only with the existing explicit warning and status; no silent local/privacy claim and no auto-install. Browser voice playback is chunked at sentence/word boundaries to avoid truncating long responses, language voice is selected from RU/EN/TH response script where possible, and pagehide aborts recognition/cancels synthesis.
- **No new dependency/runtime:** browser APIs are reused directly; no package, provider, worker or model download was added.
- **Implementation commits:** `437f849fc121e850c37bbe0f66a35d1bceaf313d` (local-pack preference), `e70e99fbf26e17ed97501a7761bb5227a7961001` (status copy), `9ff04dfeb12b06a9418172c93661bf17c37ca04d` (long-response chunking), `2236358f77dcd9b8772ef6cd2b83136643dbc25c` (pagehide cleanup/language selection), `b16be5d7235871ec13716dcb6a661958720553ff` and `57e4f94133ebd3dba4a48b0d2113a230332fcc16` (focused E2E contracts).
- **Status:** IMPLEMENTED; E2E authored, NOT VERIFIED until the consolidated exact-SHA Stage 1 acceptance and physical device/browser matrix.

- **Bounded recovery:** voice-conversation empty/oversized recordings and Gateway ASR/server/timeouts now have at most one automatic retry; a second consecutive failure stops the loop instead of leaving an unattended microphone cycle. Focused regression authored in `tests/e2e/audio-transcription.spec.mjs` (`96f33c70672ded9f4f17bcdc3d7c055214e34e0a`). Status IMPLEMENTED / NOT VERIFIED.

- **Long-response TTS:** Gateway `/v1/audio/speech` remains capped at 5,000 characters per request. Landing now chunks longer half-duplex answers into sequential requests (4,800 code points), preserves the full response and only reopens the microphone after the final chunk; browser TTS uses the same sentence/word-boundary principle. Regression authored in `tests/e2e/audio-transcription.spec.mjs` (`f3f679e13fe8176f392c4ae0a12a4762815c8e9d`). No TTS request/runtime behavior was changed; no new dependency.

- **RU/EN Piper voice selection — ADAPT:** runtime lock pins `ru_RU-dmitri-medium` (RU) and `en_US-joe-medium` (EN), with exact upstream revision and model-card/attribution obligations; Thai has no approved Piper voice in the current lock. Updated `.env.example` to RU-first default + RU/EN allowlist while keeping `ALANDI_AUDIO_SPEECH_ENABLED=false`. Landing auto-selects the approved voice matching response script, preserves explicit manual choice, and falls back to browser/OS TTS when no approved local voice matches. Focused regression authored in `tests/e2e/audio-transcription.spec.mjs` (`2ded2913ccc7a7b58e32907e9bb8e8db61fa7df8`, `9f461571a5da59f33f68ce97929bad979f04259f`, `bdaa95aa9106212a94beb77657b81d3aa90e7460`). No new model weights installed and TTS remains owner-opt-in.


## 2026-12-31 — Landing UI source review (9 repositories, 3 tracks)

- **Ergonomics / Impeccable — INSPIRE:** https://github.com/pbakaus/impeccable. README + Apache-2.0 LICENSE inspected. Applied critique against generic feature grids, duplicate actions and overlong hero copy. No skill installer or runtime dependency.
- **Ergonomics / Taste Skill 2.6 — INSPIRE:** https://github.com/Leonxlnx/taste-skill. README + MIT LICENSE inspected. Applied task-first hierarchy and retained aLandi's own mark/surfaces rather than importing a generic theme or images. No assets copied.
- **Ergonomics / Astryx — ADAPT:** https://github.com/meta/astryx. README + MIT LICENSE inspected. React 19 + StyleX beta makes its runtime incompatible with this vanilla static app; adapted semantic control relationships, keyboard focus and accessible names only.
- **Motion / Anime.js 5.1.0 — DEFER runtime / INSPIRE:** https://github.com/juliangarnier/anime. package.json confirms 5.1.0 and MIT LICENSE. Native CSS remains the preferred implementation for short state transitions; existing View Transitions API remains progressive enhancement. No engine installed.
- **Motion / Magic UI — INSPIRE:** https://github.com/magicuidesign/magicui. README + MIT LICENSE inspected; monorepo uses pnpm 11 and React/Tailwind component runtime. Adapted restraint and state feedback; no React components or dependencies copied.
- **Visual / Hallmark — INSPIRE:** https://github.com/Nutlope/hallmark. README + MIT LICENSE inspected. Applied its accessibility Floor (contrast/focus/reduced motion), task-centered page structure and anti-slop critique. No agent skill installed.
- **Engineering / Playwright — ADAPT:** https://github.com/microsoft/playwright. README + Apache-2.0 LICENSE inspected; project remains on its pinned Playwright 1.64.1. Added web-first assertions; no version bump or test execution in this pass.
- **Engineering / Modern Web Guidance 1.0.5 — INSPIRE / DEFER installer:** https://github.com/GoogleChrome/modern-web-guidance. README + Apache-2.0 LICENSE + package.json inspected. Requires Node >=22 for CLI and installs agent guidance; copied no package, adapted native DOM, focus and responsive principles.
- **Engineering / web-vitals 6.2.3 — INSPIRE / DEFER runtime:** https://github.com/GoogleChrome/web-vitals. README + Apache-2.0 LICENSE + package.json inspected. Kept LCP/INP/CLS as acceptance targets; no external telemetry endpoint, SDK or user-data egress added.

No upstream runtime code was copied, no new runtime dependency or provider was added, and no external account was inspected. Source decisions are ADAPT / INSPIRE / DEFER as above.
