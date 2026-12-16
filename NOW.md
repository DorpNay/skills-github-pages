# aLandi — NOW / live checkpoint

- **Current direction (owner, 2026-12-11): RADICAL LANDING DELIVERY.** Stage 1 Landing Core is the only dominant priority. Stage 1 ends with a successful, usable root GitHub Pages application centred on the main chat plus a prepared owner-server release package and short first-run guide. Stage 2 contains deep/advanced capabilities.
- **Documentation reset base:** 820cf9333187d2060999d0550f2e1c86aca18eb1 (Pages build/deploy #48711035265 and Server Release Pack #48711036444 succeeded on this exact SHA). The two-stage plan commit is documentation-only; do not treat it as feature implementation.
- **Latest functional UI checkpoint before plan reset:** f20fcd360c4360469a341e8e84a7ffe962d04e62. Known P0/P1 browser issues received fixes; Quality/Chromium on the integrated exact functional state still needs confirmation.
- **Earlier verified Gateway slice:** 3e8c91acf3810f151be6cd06759c3f0ee95a450b; Lite Gateway #48707376847, Graphify #48707376845 and Server Release Pack #48707376838 passed. This proves importer/evaluator code and synthetic regressions, not MIRACL or owner-domain retrieval quality.
- **Open PRs at plan reset:** 0.
- **Open issues at plan reset:** #198 Direct Chat, #197 Offline Core/portability, #111 first deployment/release gates. Map them to Stage 1 or Stage 2 in the two-stage plan.
- **Stage 1 work order:** main chat end-to-end; primary/secondary models; Fast/Thorough + Internet on/off + online search; chat/project memory/context; chat-native agent; files/projects/export; dictation/read-aloud/voice; ergonomic UI and Pages; SHA-bound owner-server package.
- **Agent UX:** no separate AgentRun launch button in the main user flow. Trigger a bounded worker from explicit owner request or justified model decision; return status/results to the originating chat. Full coding agent may move to Stage 2, where it becomes first priority.
- **Stage 2:** full coding sandbox first, then Offline Core, advanced orchestration/research/RAG/Source Vault, Notebook Studio, advanced voice/audio, training and provider expansion. Do not let these delay Stage 1.
- **Local data target:** user-selected aLandi folder with Chats/, Projects/, Library/, Exports/, Backups/ and reserved Offline-Core/; desktop directory permission where available, ZIP/file-picker fallback on iOS.
- **Security direction:** not a standalone workstream for personal deployment. Keep practical credential/data hygiene; a genuine sandbox is mandatory before agent code execution.
- **Pages facts:** root app is the Pages entry; Pages is frontend only. A successful Pages build does not prove Gateway/Ollama/server operation.
- **Owner setup target:** prepare exact server bundle, locked dependencies, config template, service files, health smoke, backup/rollback and concise 1–3 step owner procedure. Do not invent commands before installer implementation and target platform are known.
- **Archived plans:** prior P0–P8 master plan and old V1/V2 landing documents are preserved under docs/archive/; they do not set current priorities.
- **Canonical active plan:** docs/ALANDI_MASTER_PLAN_RU.md.
- **ChatGPT Project instruction source:** docs/ALANDI_CHATGPT_PROJECT_INSTRUCTIONS_RU.md.
- **Engineering contract:** root AGENTS.md v7.0.
- **Reporting:** owner updates in Russian with WHERE / WHAT / CHECKS / OPEN / NEXT.

## Latest implementation checkpoint — 2026-12-16

- `main` includes `9f9676618a10befb41b530419549305b33d69331`: Tiffany design-system pass for sidebar cards, Workspace disclosure, project create/settings dialogs, header/emblem treatment, keyboard focus and reduced-motion handling.
- Follow-up in progress: move project summary exclusively into Project Context; keep Chat Context chat-only; keep project sources as a collapsed disclosure inside project settings. Focused E2E coverage added; full Pages/quality status must be read from Actions on the resulting SHA.
- External UI references reviewed: W3C WAI WCAG 2.2 C39; Skyline Vertical Navigation; Eufemia Sidebar Menu. INSPIRE only; no extra framework introduced.

## Latest UI work — 2026-12-16

- `9f9676618a10befb41b530419549305b33d69331`: shared Tiffany styling for project/chat cards, collapsed Workspace, project dialogs, header/emblem, responsive inputs and reduced-motion.
- `f9ee29559c4aa53b6324b3468c93ba605d3fabfd`: Project Context and Chat Context summary separation.
- Follow-up in current commit: project sources moved to a collapsed disclosure in project profile settings; focused browser tests cover separation, mode switching and Notebook sidebar removal.
- Pages build passed on `9f9676618a10befb41b530419549305b33d69331`; post-follow-up Pages/Quality/Server Release Pack pending.

## Latest Landing integration increment — 2026-12-16

- Working from confirmed baseline `8f8fba69a3a834271489c9a50a93094a5c0faedc` (Pages + Server Release Pack successful).
- Implemented in current increment: live chat model selector sourced from the existing provider catalogue; AgentRun moved out of primary composer controls; removed disabled Web Page placeholder; added browser-managed SpeechRecognition dictation and browser/OS SpeechSynthesis fallback while preserving Gateway-local ASR/TTS path; corrected duplicate/stale project-context E2E assertions.
- Focused regression tests added for model persistence, dictation draft editing, browser TTS fallback and composer controls. CI must confirm on the resulting SHA.
- Browser dictation is explicitly not represented as local/offline: browser engines may send audio to a remote recognition service. Gateway ASR remains the privacy-preserving configured route.

## Next

1. Consolidate the Stage 1 main-chat path (models, streaming, context, Fast/Thorough, Internet on/off and real online search) before advancing deep features.


## Regression fixes — 2026-12-16

- Quality run `49837576183` on `7572f58c5ca6855d8b219bca7785b47f1e204266`: Jekyll build, security, context and integrity sentinels passed; root smoke failed on two stale/incorrect assertions; Chromium run was still in progress at diagnosis.
- Root smoke failure 1: sidebar cards use gradient backgrounds, so computed `backgroundColor` is transparent for both. The test inspected the wrong CSS property. The project section now also has a subtle Tiffany-tinted gradient, and the test compares actual `backgroundImage` values.
- Root smoke failure 2: language switching updated select options but did not refresh the open function panel's dynamic title/description/disclosure copy. Added `refreshOpenFunctionPanelLanguage` to update the currently open panel without closing it or resetting disclosure state.
- These fixes are implemented in the next commit; they are not VERIFIED until a new root smoke and Chromium run passes.

- Latest fix commit: `729c4384c70520d21467f3475178e4e17d47539c` updates the active function panel's title, description and disclosure text on RU/EN changes without closing it; gives Projects a distinct Tiffany gradient and corrects the sidebar test to inspect `backgroundImage`. Commit `6c8c363beb47a4852966f47e19169dedb19cd89c` strengthens the locale regression to verify RU → EN → RU round-trip while preserving an expanded disclosure.
- Additional E1.22 browser coverage added in the current increment: test directory creation writes the expected Chats/Projects/Library/Exports/Backups/Offline-Core structure and a no-picker browser downloads a portable ZIP instead. Awaiting CI verification on the current SHA.

- Added an explicit Direct Chat Stop regression: a controllable SSE stream emits partial text, the user clicks Stop, the test verifies the AbortSignal is set, partial output remains visible, Retry is available and the composer returns to idle. This complements the existing incomplete-stream and cross-tab duplicate-turn tests.

- Implemented opt-in browser persistent-storage protection in Settings → Transfer. The action requests `navigator.storage.persist()` only after an explicit click, checks `persisted()`, shows approximate `estimate()` usage/quota, and warns that persistence is not a backup. Added two E2E tests for grant/deny paths; pending CI.

- Follow-up coverage: E2E suite now contains 245 top-level scenarios. Added cases for already-persisted storage (do not re-request) and unsupported Storage API (do not claim protection). Latest implementation commit `a496d75c9521e279712dd5d6ad777abcb1e64fa1`; test expansion commit `9745e85dfcf57c763def090b72bfdb424d12d81c`. Verification is pending on the current SHA.


## Portable workspace import integrity — 2026-12-16

- Implemented preflight conflict detection for workspace restore: an existing project/chat ID with different content now aborts before any project/chat/memory mutation. Exact duplicate IDs are safely skipped.
- Import completion now reports identical existing chat/project records skipped, rather than silently hiding duplicate behavior.
- Added a browser regression for identical re-import, project-ID conflict, chat-ID conflict and unchanged local data after rejected imports.
- Status: IMPLEMENTED; awaiting exact-HEAD Quality/Chromium verification. Current baseline before this increment: `baf9932e94469a3a04fa2e4cf51cd057b8dd0722`.


- Follow-up hardening: duplicate comparison canonicalizes JSON-compatible records first, so optional in-memory undefined fields do not break restore preflight. Browser assertion uses explicit awaited results.
- Current E2E source contains 252 top-level scenarios after the portable-import conflict and local-library regressions; count is source inventory, not pass count.


## Local attachment library — 2026-12-16

- Added a collapsed Local Attachment Library inside Settings → Transfer. It inventories chat-scoped attachments already stored in IndexedDB and shows name, kind, size, saved date and owning chat.
- File bytes remain local; available Blob/data-URL originals can be downloaded individually. Metadata-only/unsupported entries are shown without pretending bytes are recoverable.
- The workspace backup privacy notice now explicitly points to the library for separate local attachment downloads. Remote Project Sources and attachment bytes remain excluded from the portable workspace ZIP.
- Added a browser regression that seeds a stored document attachment, checks its metadata listing and verifies the downloaded bytes.
- Status: IMPLEMENTED; exact-HEAD browser verification pending. This is the local chat-attachment slice of E1.21, not yet the full source/processed-artifact library.


- Portable export now writes `Library/attachments-index.json` with chat-scoped attachment IDs, names, MIME types, sizes and saved dates. It explicitly marks `bytesIncluded: false`; the ZIP does not claim to back up file contents. The library E2E now checks the index as well as individual download.


## Portable attachment bytes round-trip — 2026-12-16

- Workspace ZIP now includes available local attachment Blob/data-URL bytes under `Library/attachments/<chat>/<id>/<name>`, bounded by 32 MiB per file and 64 MiB total.
- Attachment index records archive paths and whether bytes are included. Unsupported/missing/over-limit file bytes remain explicitly marked unavailable.
- ZIP import validates the index, restricts paths to the attachment library, verifies declared size, and restores valid file Blobs to matching chat-scoped IndexedDB records after the workspace import succeeds.
- Extended the browser regression to export a seeded attachment, remove its local record, import the ZIP, and verify the original bytes are restored.
- Status: IMPLEMENTED; exact-HEAD Quality/Chromium verification pending.
