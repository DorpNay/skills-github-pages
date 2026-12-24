# aLandi

> **LANDING IS THE PROJECT.** Текущая цель — закончить Этап 1: полноценный, удобный и опубликованный Landing Core с главным чатом. Глубокие расширения вынесены во второй этап.

## Открыть приложение

- **[Открыть aLandi на GitHub Pages](https://dorpnay.github.io/skills-github-pages/)** — корневое приложение и основной пользовательский интерфейс.
- Репозиторий: [DorpNay/skills-github-pages](https://github.com/DorpNay/skills-github-pages).
- GitHub Pages публикует frontend. Для реального общения с моделями нужен настроенный серверный маршрут или выбранный provider.

## Два этапа разработки

### Этап 1 — Landing Core (сейчас)

Главный чат с основной и небольшими моделями; streaming/stop/retry; Fast/Thorough; Internet on/off; реальный online search; чат- и проектная память; chat-native agent; проекты и файлы; локальный экспорт/импорт; диктовка и произношение текста; русскоязычный интерфейс с английским в основных местах; архитектура языков текста и голоса предусматривает RU/EN/TH; готовый пакет для простого owner-server setup.

### Этап 2 — Deep aLandi (после Landing)

Полноценный coding agent с изолированной песочницей (первый приоритет этапа), отдельный Offline Core mini-edition, расширенная мультиагентность и research, полный Source Vault/RAG/конвертеры, Notebook Studio, расширенные voice/audio, обучение моделей и дополнительные provider-интеграции.

## Активные документы

- [NOW.md](NOW.md) — текущее состояние и следующий шаг.
- [Единый двухэтапный мастер-план](docs/ALANDI_MASTER_PLAN_RU.md) — единственный активный список требований и приёмки.
- [ChatGPT Project Instructions (English)](docs/ALANDI_CHATGPT_PROJECT_INSTRUCTIONS_EN.md) — текст для Project Instructions / Sources; диалог с владельцем ведётся на русском.
- [AGENTS.md](AGENTS.md) — инженерный контракт.
- [AGENTS.md](AGENTS.md) — обязательный инженерный контракт и способ исполнения; требования Stage 1/2 — в [едином мастер-плане](docs/ALANDI_MASTER_PLAN_RU.md).
- [Краткий запуск владельца](docs/OWNER_QUICKSTART_RU.md) и [подробный runbook](docs/OWNER_DEPLOYMENT_RUNBOOK_RU.md) — подготовка первого запуска.
- [INTEL.md](INTEL.md) — внешние компоненты, provenance, лицензии и reuse verdicts.

## Правила

- Сначала Landing Core, потом расширенные функции.
- Основной диалог — центральный путь; агент работает внутри чата.
- Будущие возможности можно обозначать как Planned, не симулируя работу.
- Не путать SPECIFIED / IMPLEMENTED / VERIFIED / BLOCKED.
- Исторические P0–P8 и V1/V2-материалы находятся в [docs/archive/](docs/archive/) и остаются контекстом для связанных направлений: использовать прежние решения и исследования, но расставлять текущие приоритеты по последним указаниям владельца и двухэтапному плану.
- Landing Core (GitHub Pages) не является Offline Core: локальные файлы и ZIP-переносимость Landing не означают автономную/offline редакцию.
