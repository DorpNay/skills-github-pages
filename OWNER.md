# aLandi — owner-only actions

Этот список содержит только действия, которые требуют выбора или доступа владельца. Разработка готовит пакет и инструкции, но не выполняет эти действия без отдельного прямого разрешения.

## Current Stage 1 target (owner decisions, 2026-12-20)

- **Gateway host:** Google Cloud Compute Engine e2-standard-4, Ubuntu 24.04 LTS x86_64, 4 vCPU / 16 GB RAM. Initial 30-day evaluation inside the official $300 / 90-day Free Trial. The trial has **not** been activated and no VM has been created. Region remains owner choice after price/availability review. Hostinger KVM4 is superseded.
- **Primary model:** huihui_ai/qwen3.5-abliterated:4B (Q4_K_M, Apache-2.0); begin at 4096 context and one inference at a time. The 2B model is an optional sequential fallback, not a concurrent helper. No model is installed on the owner host.
- **Optional cloud route:** one OpenRouter key, stored only in Gateway environment as ALANDI_PROVIDER_OPENROUTER_API_KEY, with a $10 usage limit and no auto top-up. No other provider account is required for the first launch.
- **Domain/Cloudflare:** no domain purchase, DNS change, Tunnel token or public deployment has been performed. A stable named Tunnel requires an owner-controlled domain.
- **Safety/availability boundary:** abliterated model has reduced safety filtering; use only behind the authenticated private Gateway. CPU performance and device voice acceptance are still unverified.

## Before first server run

- [x] Целевая платформа зафиксирована: Google Cloud Compute Engine e2-standard-4, Ubuntu 24.04 LTS x86_64, 4 vCPU / 16 GB RAM; 100 GB pd-balanced из runbook. Не создавать VM автоматически: регион, eligibility и фактическую стоимость нужно проверить перед активацией trial.
- [ ] Подтвердить основной маршрут для первого smoke: локальный Ollama с выбранной моделью; OpenRouter — optional managed fallback через Gateway. Дополнительные provider keys не требуются для первого запуска.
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
