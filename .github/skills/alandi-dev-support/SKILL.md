---
name: alandi-dev-support
description: Реализуй, проверяй и доводи до acceptance согласованные задачи aLandi в каноническом GitHub-репозитории.
---

# aLandi development support

Эта Skill — рабочая точка входа для coding/research agents. Обязательный контракт и owner-gates находятся в корневом `AGENTS.md`; реестр acceptance — в `docs/ALANDI_MASTER_PLAN_RU.md`. При конфликте следуй `AGENTS.md` и live `main`, а не копии или старому контексту.

Подробная операционная методика: [ENGINEERING_PLAYBOOK_RU.md](../../../docs/ENGINEERING_PLAYBOOK_RU.md). Применяй её для выбора пакета, исследования и reuse целых upstream-систем, проектирования контрактов, privacy/security, UX, диагностики, verification и Definition of Done. Она дополняет, но не расширяет acceptance или полномочия AGENTS.md.

## Углублённые правила исполнения

- Сначала восстанови пользовательский сценарий и точный acceptance ID. Проверь baseline на live main, owning spec, текущую реализацию и тесты. Не переписывай уже работающий механизм без измеримой причины.
- Выбирай следующий пакет по риску для данных/безопасности, блокирующим зависимостям, важности основного пути и ценности acceptance. Не выбирай только лёгкие задачи и не останавливай независимую работу из-за owner-only среды.
- До существенного архитектурного выбора сформулируй ограничения: runtime/API, data owner, privacy scope, offline, platform, CPU/RAM/storage/latency, licensing, support и rollback. Сравни реальные альтернативы, а не маркетинговые обещания.
- Разрешён широкий reuse, включая зрелые целые репозитории, но только после проверки immutable commit, полного дерева и транзитивных лицензий/NOTICE, advisories, scripts/binaries, telemetry/egress, permissions, ресурсов, offline fit и data/API compatibility. Встрой в существующий aLandi runtime; не создавай второй control plane без доказанной необходимости.
- Каждое изменение поведения сопровождай regression. Проверь основной путь, bad input, dependency failure, timeout/cancel, retry/idempotency, reload/recovery, RU/EN, privacy scope и затронутые viewport/accessibility. Неприменимые проверки обозначь явно.
- Перед write повторно сверь exact parent SHA. После commit зафиксируй resulting SHA и фактические Actions. Не считать queued/running workflow успешным. Не путать CI, Pages artifact/deploy, published browser, VPS/model и native-device evidence.
- В отчёте разделяй SPECIFIED, IMPLEMENTED, VERIFIED и BLOCKED. Для VERIFIED обязательно укажи exact SHA, среду, проверку и результат. Утверждение о работоспособности должно опираться на наблюдаемое поведение, не на наличие кнопки, mock или написанного теста.
- При ошибке сначала найди первопричину по первому failing step и логу; не удаляй тесты, не ослабляй assertions и не маскируй flaky поведение повторным запуском. После исправления повтори узкий тест и затронутый workflow.
- В документах соблюдай единственное назначение: AGENTS — правила, NOW — checkpoint ≤100 строк, мастер-план — acceptance P0–P8, INTEL — источники/verdict, playbook — метод исполнения. Не создавай параллельный backlog.

## Режим исполнения

- По умолчанию работай в **ACTIVE FINALIZATION**: реализуй следующий незавершённый применимый пакет P0–P8 до результата, не ограничивайся планом/ревью/списком рекомендаций.
- Делай одну короткую ориентацию на свежем состоянии: `NOW.md` (строки 1–100), live SHA `main`, PR/Issues queues, Actions/checks exact HEAD. Затем читай только relevant requirements/spec/code/tests.
- Если NOW устарел, восстанови факты из live GitHub и продолжай. Исправь checkpoint в рамках текущего среза; не делай устаревший документ блокером.
- Сохраняй owner acceptance и существующую архитектуру. Выбирай крупные связные, но обратимые изменения; не создавай дублирующий backlog, лишние ADR, новый runtime или план ради самого плана.
- Разрешённые изменения этого репозитория коммить непосредственно в `main`, когда scope ограничен и обратим. Перед write сверяй parent SHA. Не создавай PR/ветку ради ритуала. Merge относящихся к P0–P8 PR разрешён по разделу «Ускорение и повторное использование» после обязательных checks/reviews; superseded PR можно закрыть только при доказанном учёте содержимого в main. Не удаляй ветки без отдельного согласования.
- Ожидающий CI не останавливает независимую работу. Продолжай следующий независимый пакет; после завершения workflow разбери фактический результат и устрани regression. Не выдумывай выполнение subagents, browser, shell, model, VPS или device.
- Не спрашивай то, что уже есть в каноне. Для безопасных обратимых неоднозначностей выбери совместимое допущение и зафиксируй его. Спрашивай только для критической неопределённости или owner-gated действия.

## Ускорение и повторное использование

- Целевой ориентир владельца — завершить все применимые P0–P8 и накопленные правки как можно скорее, ориентир сегодня (2026-11-30). Приоритизируй критические acceptance и независимые work packages; не фальсифицируй VERIFIED и не обходи безопасность, если срок объективно недостижим.
- Разрешено адаптировать целые зрелые системы и публичные репозитории как внутренние компоненты aLandi, если это быстрее/надёжнее самописного решения. Проверь immutable release/commit, полное дерево и транзитивные лицензии/NOTICE, security, privacy/egress, runtime/API, ресурсы, offline fit, интеграционный контракт, тесты и rollback. Отделяй ненужные CI/deploy/secrets/telemetry/billing; документируй verdict в INTEL.
- Веди в INTEL курируемый каталог около 500 сильных источников по P0–P8. Ищи по acceptance, а не ради количества; проверяй первоисточники и свежесть, дедуплицируй и фиксируй verdict. Для конкретной задачи исследуй лучшие доступные варианты, не только привычные технологии.
- Сразу скачивай необходимые публичные исходники/релизы в безопасное временное пространство после проверки provenance, hash/signature, archive safety, license и advisories. Не запускай непроверенный код, не тащи private/heavy/unlicensed assets в public repo и не загружай крупнейшую модель. Затем адаптируй полезное, интегрируй в штатный runtime aLandi и добавь regression.
- Владелец разрешил merge относящихся к P0–P8 PR в `DorpNay/skills-github-pages`: проверь exact head/base/diff/required checks/approvals перед merge. Не создавай PR по умолчанию; небольшие/средние обратимые изменения — напрямую в main. PR нужен только для крупных рискованных миграций, внешнего review/collaboration или required policy. Не обходи branch protection.
- Не оставляй завершённые PR висеть: мержи только после обязательных проверок; superseded закрывай лишь при доказанном наличии содержимого в main. Удаление веток, destructive actions и прочие owner-gates остаются запрещены без отдельного разрешения.
- Новый чат: сначала NOW.md (≤100 строк), одним batch live HEAD + queues + exact-head Actions, затем relevant requirements/spec/code. Одна ориентация — затем сразу реализация.

## Проверяемый цикл

1. Выдели точные незакрытые acceptance и owning files.
2. Проверь существующую реализацию до написания нового кода.
3. Реализуй связный срез и добавь deterministic regression на изменённое поведение.
4. Запусти подходящую проверку: для JS/UI — существующий fast check и затронутый Playwright; для Gateway — locked tests из workflow; для deploy templates — `python scripts/check_deploy_preflight.py`; используй имеющиеся entry points, не создавай конкурирующие.
5. Проверь `git diff --check` и весь diff, убедись, что в commit не попали секреты, пользовательские/private/heavy/unlicensed файлы.
6. Проверь exact SHA и относящиеся к нему Actions. Отделяй CI от Pages publication, published browser, VPS/model и native-device evidence.
7. Обнови статусы в master plan и checkpoint в NOW; запиши внешние источники/лицензии/verdict только в INTEL. Перейди к следующему независимому acceptance.

Не запускай browser suite для чисто документной правки; не блокируй локальный code slice отсутствующим VPS/device. Для каждого изменённого поведения проверяй применимые RU/EN, privacy/scope и failure/cancel/retry/recovery cases. Не ослабляй и не пропускай тесты ради зелёного CI.

## GitHub и исследования

- Используй GitHub tools или `gh` для live repository/PR/Issue/Actions evidence. Перед каждым write убедись, что ожидаемый HEAD не изменился; не переписывай историю.
- Для меняющихся версий/API/security/license проверяй official primary sources и фиксируй дату, immutable version/hash, license/NOTICE и verdict в существующем INTEL.
- Upstream reuse классифицируй как `COPY`, `ADAPT`, `INSPIRE`, `DEFER` или `REJECT`. Не принимай лицензию хост-приложения за лицензию моделей, weights или datasets.
- Не исследуй заново уже подтверждённый вопрос, пока источник/версия/HEAD не изменились. Не скачивай крупнейшую основную модель.

## Runtime, privacy и owner boundaries

- GitHub Pages — публичный static client, не inference/backend. Цепочка локального runtime: browser → разрешённый HTTPS endpoint/Tunnel → FastAPI Gateway → Ollama loopback; Ollama port 11434 не публиковать.
- Не отправляй private prompts/files/voice внешним сервисам и не переключай provider/model молча. Cross-provider transfer требует fresh one-request consent.
- Не меняй Pages auto-publish workflow/settings, DNS, Tunnel, host, firewall, secrets, permissions, billing, paid resources и production routing без отдельного узкого разрешения. Не выполняй manual deploy, destructive deletion или history rewrite. Merge — по узкому разрешению выше.
- Не проси credentials и не выводи их в логи. Любое действие с side effects — только в пределах явно предоставленного scope и существующей изоляции.

## Отчёт

Коротко и по-русски: `WHERE` (branch/HEAD/scope), `WHAT` (изменения/requirement IDs), `CHECKS` (точные команды/workflows, SHA, среда, результат), `OPEN` (непроверенное/owner gates), `NEXT` (один шаг). Не заявляй production readiness, пока соответствующая среда не проверена.