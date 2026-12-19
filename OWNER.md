# aLandi — owner-only actions

Этот список содержит только действия, которые требуют выбора или доступа владельца. Разработка готовит пакет и инструкции, но не выполняет эти действия без отдельного прямого разрешения.

## Before first server run

- [ ] Выбрать целевую ОС, архитектуру и хост; проверить CPU/RAM/disk и наличие GPU, если нужен локальный inference.
- [ ] Выбрать основной маршрут: локальный Ollama с конкретной установленной моделью или внешний OpenAI-compatible provider.
- [ ] Если используется локальная модель — отдельно установить runtime и веса после проверки лицензии, размера и ресурсов. Server Release Pack их не содержит.
- [ ] Скачать artifact Server Release Pack, чей `SOURCE.json` совпадает с точным release SHA; выполнить `sha256sum -c SHA256SUMS` и `server_pack.py verify`.
- [ ] Сохранить backup текущих конфигурации и данных, выполнить installer dry-run и preflight; только после этого владелец решает, применять ли установку.
- [ ] Создать `ALANDI_API_KEY` локально на хосте и заполнить `/etc/alandi-gateway.env`. Не отправлять ключи в Git, issue или чат.
- [ ] Настроить точный `ALANDI_CORS_ORIGINS` для опубликованного Pages/custom origin и ограниченный `ALANDI_ALLOWED_MODELS`.
- [ ] Вручную включить выбранные сервисы, проверить `/livez` и `/readyz`, затем выполнить authenticated model completion.
- [ ] Открыть опубликованный Pages-клиент и проверить реальный чат через этот Gateway; mock provider в CI не заменяет этот шаг.

## Optional capabilities

- [ ] Включать SearXNG только при наличии реально работающего endpoint; иначе оставить `ALANDI_SEARXNG_ENABLED=false`.
- [ ] Включать локальные ASR/TTS только после установки runtime и подтверждения capabilities; проверить cancel/error/reconnect и реальный half-duplex цикл.
- [ ] Проверить browser dictation/SpeechSynthesis на целевых устройствах. Браузерные API зависят от ОС/браузера и могут использовать системную обработку.
- [ ] Проверить iOS Safari IndexedDB quota/eviction и ZIP/file-picker import/export; не рассчитывать на постоянный доступ к папке.

## Network and release decisions

- [ ] Отдельно выбрать домен/TLS/reverse proxy/Tunnel/firewall схему и выполнить DNS/host changes только после отдельного решения владельца.
- [ ] Проверить backup/rollback procedure на целевом хосте до обновления существующей установки.
- [ ] Подтвердить published revision и сохранить ссылки на live Gateway/model smoke.

## Explicitly not an owner action for Stage 1

Полноценный coding agent переносится в **E2.1**. Он не включается до реализации настоящей изолированной sandbox с ограничениями файлов, процессов, сети и ресурсов. Offline Core и advanced multi-agent также остаются Stage 2.
