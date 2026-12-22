# aLandi — Stage 1 Execution Map

**Назначение:** единая короткая карта, чтобы начинать рабочую сессию без повторного чтения всего репозитория и архивов.  
**Область:** только текущий Stage 1 — Landing Core.  
**Важно:** это навигационный индекс, а не второй backlog. Требования и acceptance IDs находятся только в [ALANDI_MASTER_PLAN_RU.md](ALANDI_MASTER_PLAN_RU.md); текущий статус — в [NOW.md](../NOW.md), факты проверок — в [ACCEPTANCE.md](../ACCEPTANCE.md).

## Как продолжать работу

1. Прочитать [NOW.md](../NOW.md) и этот файл.
2. Взять первый незавершённый **implementation** пункт в очереди ниже. Если код уже есть, но осталась только широкая проверка, отложить её до общего финального прохода.
3. Открыть только соответствующий раздел master plan и указанные ниже entry points/tests. Не перечитывать P0–P8/V1/V2 целиком.
4. Проверять [INTEL.md](../INTEL.md) только по конкретному внешнему компоненту, который может ускорить текущую реализацию. Не проводить общий повторный обзор.
5. После завершения среза обновить NOW: что реально реализовано и какой следующий пункт. Не ждать широких тестов, чтобы перейти к следующему независимому срезу.

## Очерёдность реализации Stage 1

| Порядок | Acceptance IDs | Рабочий результат | Основные точки входа |
|---|---|---|---|
| 1. Root experience | E1.1–E1.5 | Целостный root GitHub Pages, responsive layout, визуальная иерархия, RU-first + ключевые EN поверхности, честные Planned states, скорость и восстановление после обновления. | `index.md`, `assets/js/app.js`, `assets/css/`, `sw.js`, `docs/ALANDI_DESIGN_SYSTEM_RU.md`; `tests/e2e/landing.spec.mjs`, `tests/e2e/theme-contrast.spec.mjs` |
| 2. Direct Chat, models, tools and search | E1.6–E1.12 | Один надёжный чатовый путь через основной aLandi Gateway: streaming/stop/retry/history, независимые Fast/Thorough и Internet On/Off, реальный online search, минимальные вызываемые tools/Skills. Сторонние providers/BYOK/catalog lifecycle исключены из Stage 1 release gate решением владельца от 2026-12-21. | `assets/js/app.js`, `gateway/app.py`, `gateway/providers.py`, `gateway/routing.py`, `gateway/contracts/`; `tests/e2e/app.spec.mjs`, `tests/e2e/alandi-provider.spec.mjs`, `tests/e2e/context-budget.spec.mjs`, `gateway/tests/test_app.py` |
| 3. Chat-native bounded worker | E1.13–E1.15 | Делегация из текущего чата, ограниченный worker, реальные статусы/cancel/reconnect и результат в том же transcript. Полноценный coding agent с произвольным исполнением — E2.1. | `gateway/agent_runtime/`, `gateway/contracts/agent_runtime_v1.py`, `assets/js/app.js`, `tests/e2e/agent-chat-delegation.spec.mjs`, `gateway/tests/test_agent_run_worker.py` |
| 4. Context, memory, projects and chat continuity | E1.16–E1.20 | Автоматический контекст с изоляцией user/project/chat; память и CRUD; проектные инструкции; восстановление чатов/проектов без смешивания scopes. | `gateway/memory/`, `gateway/agent_runtime/context.py`, `assets/js/app.js`, `tests/e2e/privacy-memory.spec.mjs`, `tests/e2e/memory-portability.spec.mjs`, `tests/e2e/context-budget.spec.mjs` |
| 5. File Library and portability | E1.21–E1.24 | Единая локальная/проектная File Library, вложения, стабильные IDs, chronological directory/ZIP export-import, desktop folder permission и честный iOS/file-picker fallback. | `assets/js/local-directory.js`, `assets/js/portable-archive.mjs`, `gateway/app.py`, `gateway/contracts/`; `tests/e2e/local-directory.spec.mjs`, `tests/e2e/document-attachments.spec.mjs`, `tests/portable-archive.test.mjs` |
| 6. Practical voice | E1.25–E1.27 | Dictation с редактированием, read-aloud/stop и практичный half-duplex voice path только при реальной ASR/TTS capability. Full duplex/AEC/barge-in не блокирует Stage 1. | `assets/js/app.js`, `gateway/voice/`, `gateway/tests/test_audio_speech.py`, `gateway/tests/test_audio_transcription.py`, `tests/e2e/audio-transcription.spec.mjs` |
| 7. Owner handoff and release | E1.28–E1.30 | Актуальный SHA-bound server pack, короткий first-run guide и единый финальный acceptance/release pass. Host, DNS, secrets, billing и production deployment остаются owner-gated. | `.github/workflows/server-release-pack.yml`, `gateway/`, `docs/OWNER_QUICKSTART_RU.md`, `docs/OWNER_DEPLOYMENT_RUNBOOK_RU.md`, `OWNER.md`, `ACCEPTANCE.md` |

## Приоритет незакрытых implementation gaps

Сверяться с актуальными статусами в NOW/ACCEPTANCE, не копировать их сюда. По текущему evidence ledger первыми кандидатами на реализацию/интеграцию остаются:

1. Закрыть оставшиеся root UX и language-surface gaps (E1.1–E1.5): полный русский основной путь, ключевые English surfaces, финальная инвентаризация Planned/disabled controls и responsive/performance fixes, если они требуют кода.
2. Закрыть exact-SHA проверки E1.10–E1.12: live Gateway/search smoke остаётся owner-gated; публичные Stage 1 Skills строго ограничены `research` и `multimodal`, private task/coder-паки проверяются как 404. Third-party Provider Hub lifecycle (E1.7) deferred по прямому решению владельца.
3. Соединить end-to-end scoped context, memory и project/chat continuity (E1.16–E1.20), устраняя реальные пробелы интеграции, а не переписывая уже работающие модули.
4. Выполнить consolidated exact-SHA browser gate E1.13–E1.27: AgentRun reconnect/cancel, File Library/ZIP/import-export и half-duplex voice уже имеют целевые E2E; remaining gaps — clean-profile integration, storage/device и iOS Safari owner acceptance, а не переписывание существующих модулей.
5. Подготовить финальные owner handoff материалы и обновить SHA-bound pack после последнего runtime change (E1.28–E1.29).

**Не превращать owner-gated или verification-only пункты в бесконечный coding backlog.** Live model/Gateway credentials, host install, physical mic/iOS device checks и consolidated E1.30 acceptance выполняются на финальном этапе и/или владельцем.

## Что не должно попасть в Stage 1 critical path

- Full coding agent with genuine isolated sandbox — E2.1, первый приоритет Stage 2.
- Offline Core — отдельный standalone/offline продукт Stage 2. Папка `Offline-Core/` в Landing только зарезервирована.
- Advanced multi-agent orchestration, deep RAG/Source Vault, Notebook Studio, model training, full-duplex voice and full Thai UI/ASR/TTS.
- Полная RU/EN/TH локализация не является Stage 1 требованием: сейчас Russian-first + English in key/common surfaces; архитектура остаётся расширяемой на Thai.

## Источники истины

- Требования/IDs: [двухэтапный мастер-план](ALANDI_MASTER_PLAN_RU.md).
- Состояние/следующее действие: [NOW](../NOW.md).
- Доказательства: [ACCEPTANCE](../ACCEPTANCE.md).
- Внешние источники/reuse: [INTEL](../INTEL.md).
- Owner-only actions: [OWNER](../OWNER.md).
- Исторические P0–P8/V1/V2 материалы: [archive](archive/) — открывать только относящийся к текущему коду фрагмент.
