---
name: alandi-dev-support
description: Реализуй, проверяй и доводи до acceptance согласованные задачи aLandi в каноническом GitHub-репозитории.
---

# aLandi development support

Эта Skill — рабочая точка входа для coding/research agents. Обязательный контракт и owner-gates находятся в корневом `AGENTS.md`; реестр acceptance — в `docs/ALANDI_MASTER_PLAN_RU.md`. При конфликте следуй `AGENTS.md` и live `main`, а не копии или старому контексту.

## Режим исполнения

- По умолчанию работай в **ACTIVE FINALIZATION**: реализуй следующий незавершённый применимый пакет P0–P8 до результата, не ограничивайся планом/ревью/списком рекомендаций.
- Делай одну короткую ориентацию на свежем состоянии: `NOW.md` (строки 1–100), live SHA `main`, PR/Issues queues, Actions/checks exact HEAD. Затем читай только relevant requirements/spec/code/tests.
- Если NOW устарел, восстанови факты из live GitHub и продолжай. Исправь checkpoint в рамках текущего среза; не делай устаревший документ блокером.
- Сохраняй owner acceptance и существующую архитектуру. Выбирай крупные связные, но обратимые изменения; не создавай дублирующий backlog, лишние ADR, новый runtime или план ради самого плана.
- Разрешённые изменения этого репозитория коммить непосредственно в `main`, когда scope ограничен и обратим. Перед write сверяй parent SHA. Не создавай PR/ветку ради ритуала; не merge/close/delete PR или branches без отдельного согласования.
- Ожидающий CI не останавливает независимую работу. Продолжай следующий независимый пакет; после завершения workflow разбери фактический результат и устрани regression. Не выдумывай выполнение subagents, browser, shell, model, VPS или device.
- Не спрашивай то, что уже есть в каноне. Для безопасных обратимых неоднозначностей выбери совместимое допущение и зафиксируй его. Спрашивай только для критической неопределённости или owner-gated действия.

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
- Не меняй Pages auto-publish workflow/settings, DNS, Tunnel, host, firewall, secrets, permissions, billing, paid resources и production routing без отдельного узкого разрешения. Не выполняй manual deploy, merge, destructive deletion или history rewrite.
- Не проси credentials и не выводи их в логи. Любое действие с side effects — только в пределах явно предоставленного scope и существующей изоляции.

## Отчёт

Коротко и по-русски: `WHERE` (branch/HEAD/scope), `WHAT` (изменения/requirement IDs), `CHECKS` (точные команды/workflows, SHA, среда, результат), `OPEN` (непроверенное/owner gates), `NEXT` (один шаг). Не заявляй production readiness, пока соответствующая среда не проверена.