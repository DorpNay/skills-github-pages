# aLandi — owner-only actions

Этот список содержит только действия, которые требуют выбора или доступа владельца. Разработка готовит пакет и инструкции, но не выполняет эти действия без отдельного прямого разрешения.

## Current Stage 1 target (owner-controlled setup, refreshed 2026-12-31)

- **Gateway host:** Google Cloud Compute Engine e2-standard-4, Ubuntu 24.04 LTS x86_64, 4 vCPU / 16 GB RAM, 100 GB `pd-balanced`, CPU-only. Region, current trial eligibility and pricing are owner decisions to verify before provisioning. Hostinger KVM4 is superseded. Current VM/trial state is owner-managed and is not inspected by ChatGPT.
- **Primary model:** `huihui_ai/qwen3.5-abliterated:4B` (Q4_K_M, Apache-2.0); begin at 4096 context and one inference at a time. The pinned `huihui_ai/qwen3.5-abliterated:2B` is the small structured project-memory helper. Both model assets are bundled in the matching Server Runtime Pack; the owner installs them on the chosen host. Host installation status is owner-managed and not inspected by ChatGPT.
- **Optional Provider Hub routes:** four Managed routes (OpenRouter, Kilo, Groq, Google AI Studio) use server-held Gateway keys; two BYOK routes (Hugging Face, Anthropic) use a key in the current browser tab; Custom accepts an optional OpenAI-compatible endpoint. Managed keys are `ALANDI_PROVIDER_OPENROUTER_API_KEY`, `ALANDI_PROVIDER_KILO_API_KEY`, `ALANDI_PROVIDER_GROQ_API_KEY`, and `ALANDI_PROVIDER_GEMINI_API_KEY`. Leave unused keys blank. None is required for the first local aServi launch.
- **Domain/Cloudflare:** domain, DNS, Tunnel token and public exposure are owner-controlled. A stable named Tunnel requires an owner-controlled domain. ChatGPT prepares instructions but does not inspect account inventories or create/modify these resources.
- **Safety/availability boundary:** abliterated model has reduced safety filtering; use only behind the authenticated private Gateway. CPU performance and device voice acceptance are still unverified.

## Before first server run

- [x] Целевая платформа зафиксирована: Google Cloud Compute Engine e2-standard-4, Ubuntu 24.04 LTS x86_64, 4 vCPU / 16 GB RAM; 100 GB pd-balanced из runbook. Не создавать VM автоматически: регион, eligibility и фактическую стоимость нужно проверить перед активацией trial.
- [ ] Подтвердить основной маршрут для первого smoke: локальный Ollama с выбранной моделью. Внешние маршруты Provider Hub (4 Managed + 2 BYOK + Custom) настраиваются отдельно и не требуются для первого локального smoke.
- [ ] Скачать source и runtime artifacts из одного успешного Server Release Pack run. Runtime artifact содержит pinned Ollama, 4B primary, 2B helper, locked Python wheelhouse и preloaded SearXNG/Valkey OCI images; source artifact содержит код/конфигурацию. Проверить совпадение полного SHA, `SOURCE.json` и `SHA256SUMS`.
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
