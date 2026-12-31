# aLandi Design System — единая концепция

**Статус:** DESIGN DIRECTION / adopted principles; not a pixel-perfect clone of any upstream project.  
**Дата:** 2026-12-19  
**Scope:** Stage 1 Landing Core first. Stage 2 tools may inform future work but must not delay release.

## 1. Product identity

aLandi keeps its own Tiffany visual identity, existing emblem, product language and compact chat-first information architecture. External references inform craft and implementation methods, not wholesale branding, page structure or component copying.

The interface should feel like a calm, precise personal workspace:
- chat and the current task are the visual center;
- Projects and Chats remain more important than secondary Workspace panels;
- controls are compact, consistent and discoverable;
- visual personality comes from typography, spacing, contrast, material, hierarchy and a few deliberate moments, not decoration on every element;
- desktop and mobile are designed as first-class layouts, not one squeezed into the other.

## 2. Design principles to apply

1. **One coherent system.** All colors, type scales, spacing, radii, shadows, borders, motion and focus states use shared tokens. No one-off magic values when a token or component rule exists.
2. **Art direction before component assembly.** Decide the page's purpose, hierarchy, density and visual character before adding cards or sections. Use reference boards only when they clarify a real design decision.
3. **One screen, one dominant job.** Remove redundant headings, empty frames, generic hero patterns and unnecessary panels. Do not add visual elements merely to make a page look busy.
4. **Product-specific, not template-shaped.** aLandi is a chat/workspace product, not a marketing landing-page template. Preserve the existing chat-first information architecture.
5. **Real interactions only.** Every control has a real action, an explicit Planned state, or is removed. Never use success-looking UI for an unimplemented capability.
6. **Readable and accessible by default.** Contrast, keyboard access, visible focus, semantic controls, touch targets, reduced motion, zoom and narrow viewport behavior are part of the design, not later polish.
7. **Motion has a job.** Use subtle transitions for state change and orientation. No perpetual animation that competes with reading, no layout shifts, and no motion when reduced motion is requested.
8. **Natural product language.** Short, concrete labels. No generic AI filler, fake precision, unsupported claims, or repetitive marketing copy.
9. **Verify rendered output.** Review actual desktop and mobile browser renders, including interaction states; screenshots and DOM assertions complement each other.
10. **Bounded polish.** Do one broad review, fix the material issues together, then one confirmation pass. Avoid endless aesthetic iteration.

## 3. Source-to-practice mapping

| Source | Reusable contribution | aLandi verdict |
|---|---|---|
| Impeccable (Apache-2.0) | Design vocabulary, critique/audit, anti-pattern checks, accessibility and rendered-browser verification | ADOPT as the primary design review method; adapt commands/checks to current static Pages stack |
| Anthropic `frontend-design` skill (Apache-2.0) | Distinct art direction, explicit design intent, production-grade UI guidance | ADAPT as design brief and implementation checklist |
| Taste Skill (MIT) | Art direction, reference images, deliberate visual direction, real browser check | INSPIRE; use selected workflow principles, not its full installer/toolchain |
| Hallmark (MIT, verify exact revision before copying) | Theme variation, macrostructure choice, anti-slop gates, real-browser lint and fresh-context review | INSPIRE; adapt the gates to aLandi product UI |
| hardikpandya/stop-slop (MIT) | Detect formulaic wording, structural clichés and low-information copy | ADAPT for UX copy and assistant prose |
| antislop-sampler (Apache-2.0) | Phrase-aware backtracking at token sampling time | DEFER for model-serving paths that expose raw logits/completions; not a generic postprocessor for hosted chat APIs |
| Anthropic Agent Skills | Portable `SKILL.md` packages, metadata, scoped workflows and progressive references | ADOPT the portable skill packaging pattern where useful |
| awesome-design-md (MIT) | Curated design-system documents, tokens and usage rules as plain Markdown | INSPIRE; extract general interaction/typography patterns, never copy brand identity |
| OpenUI (Apache-2.0) | Prompt-driven UI prototyping and converting concepts into components | INSPIRE for prototyping only; not a runtime dependency for Landing Core |
| Magnitude browser-agent (Apache-2.0) | Vision-first browser interaction and visual assertions | DEFER as an agent runtime; consider selected browser QA patterns later, Stage 2 |
| Breeze TTS 2 | Expressive voice design, direction, cloning and streaming inference | RESEARCH ONLY for self-hosted weights: model weights/derivatives/outputs are non-commercial; code license does not override weight license |
| Orca / Strata | Names currently ambiguous across unrelated projects | HOLD until exact canonical URLs/repositories are confirmed |

## 4. Implementation guardrails

- Keep the current HTML/CSS/JS + GitHub Pages delivery path for Stage 1. Do not introduce React, a design framework, OpenUI runtime, a new browser engine or a new component stack just to improve aesthetics.
- Keep current Tiffany tokens and component patterns; consolidate duplication only where it improves consistency without destabilizing the release.
- Treat MIT and Apache-2.0 as preferred upstream licenses for reusable code, subject to exact-file/license/NOTICE and dependency review. The repository's current root LICENSE is MIT; this document does not relicense the project. Any root license change requires a separate explicit owner decision and contributor-rights review.
- Do not copy extracted proprietary brand assets, logos, font files, screenshots, or distinctive trade dress from DESIGN.md collections. Use them only to understand general patterns.
- Do not install whole upstream skills or their dependencies into the runtime by default. Extract the smallest useful rules into repository-owned docs/tests.
- Never run unreviewed installers, hooks, scripts, telemetry, or external model downloads as part of research.

## 5. Voice decision boundary

Breeze TTS 2 has a capable expressive voice-design direction, but the open model weights are governed by a separate research/non-commercial license. Its published inference path expects Linux, Python 3.10+, CUDA and roughly 12 GB VRAM for eager use (more for the fast path). That is not a practical Pages/browser runtime and is not cleared for commercial self-hosting.

For Stage 1, keep the existing browser speech fallbacks and Gateway voice contract. Breeze TTS 2 may be evaluated as a non-commercial research candidate or via its hosted service only after checking current terms, privacy, latency, cost and data handling. Do not package the weights or imply they are Apache-2.0.

## 6. Design acceptance checklist

- [ ] Existing aLandi identity and chat-first hierarchy remain intact.
- [ ] One token system governs color, typography, spacing, surfaces, motion and focus.
- [ ] Desktop and mobile layouts have intentional hierarchy and no accidental overflow/overlap.
- [ ] Keyboard, focus, contrast, touch targets and reduced-motion behavior are verified.
- [ ] Controls are functional or clearly Planned; no decorative fake capability.
- [ ] Copy is specific, concise and free of repetitive AI clichés.
- [ ] Browser screenshots and interaction checks cover normal, hover/focus, open/closed, loading/error and narrow viewport states.
- [ ] One bounded correction pass completed; no unbounded visual polish loop.

## 7. Evidence status

This document is a design direction, not evidence that the listed upstream projects have been integrated. Upstream entries in `INTEL.md` record discovery and preliminary license/fit findings. No new dependency, skill installer, TTS model or browser-agent runtime is added by this document.


## 8. Micro-interaction policy — adopted 2026-12-19

The supplied interaction catalogue is a source of patterns, not a checklist to implement wholesale. The adopted rule is **quiet by default, tactile on direct manipulation, and explicit on state change**.

### Implemented in the Landing Core
- **Toggle squash / tap-pill glide:** short spring-like press feedback and a very subtle selected-state emphasis on existing controls. The transform does not change layout geometry.
- **Origin-aware menus:** toolbar menus receive a click-relative transform origin and a restrained scale/opacity entrance. Native details semantics and keyboard activation remain the source of truth.
- **Pulse-to-confirm:** a single short success pulse on a real connected status transition. No perpetual green breathing animation and no animation used as a substitute for status text.
- **Accessible close targets:** close actions have at least 44 × 44 CSS-pixel hit areas.
- **Theme wipe:** View Transitions API is a progressive enhancement for the header theme switch. The normal theme change remains the fallback; the transition is skipped when motion is disabled or reduced.

### Deliberately deferred or rejected
- **Hold-to-confirm:** do not replace native confirmation with a pointer-only hold gesture. It is harder to discover and can exclude keyboard, switch and assistive-technology users. Revisit only as an optional redundant gesture with keyboard-equivalent semantics and cancellation tests.
- **Toast stack:** the existing single #toast is consumed by many workflows and E2E checks and exposes assertive/polite live-region semantics. Do not change its contract until operation IDs, acknowledgement and recovery states are designed. A queue must never hide an error behind a newer success.
- **Skeleton handoff / expand focus:** avoid View Transitions around streamed assistant output or large content replacement. It can obscure incremental updates, disturb scroll anchoring and create unnecessary visual movement.
- **Rubber-band JS, magnetic hover, velocity tilt, drag lift and swipe actions:** retain native scrolling and existing keyboard-operable menus. Add these only when a real drag/swipe interaction exists and has a non-gesture alternative.
- **Mask reveal, staged entrance, text decode and odometer:** not part of the core chat interaction language; no measurable usability gain for the current product.
- **Scroll-driven animation and content-visibility:** defer until browser support and actual long-list performance are measured. Do not add containment to chat rows without scroll/focus regression evidence.
- **Collapse-delete:** preserve the existing confirmation and focus-restoration behavior; do not animate an item away before the underlying operation has succeeded.

### Acceptance constraints
- Every motion effect is non-essential and has a static fallback.
- prefers-reduced-motion, the in-app Motion = Off setting, and existing Auto behavior suppress the new effects.
- Motion must not affect chat scroll anchoring, streaming, focus restoration, touch hit areas, or accessible status text.
- Verify the rendered effect in Chromium and a real iOS Safari pass before calling the design acceptance complete.


## 2026-12-31 — 18-point Landing UI finish (IMPLEMENTED; tests not run)

### 1. Эргономика и управление — 6 решений
1. **Одна главная задача:** Direct Chat остаётся единственным доминирующим действием; удалены дублирующие быстрые действия. Источник: [Impeccable](https://github.com/pbakaus/impeccable) — critique against generic/overloaded layouts.
2. **Без мёртвых/пустых панелей:** удалены inert static shortcuts и повторяющаяся карточка «Быстрые действия»; остаются только реальные недавние проекты и честный browser-network статус. Источник: [Taste Skill](https://github.com/Leonxlnx/taste-skill) — art direction from the actual product job, not a generic feature grid.
3. **Короткий первый экран:** приветствие сведено к «С чего начнём?» / “What shall we do?”; декоративные feature cards удалены; высота hero сокращена с 480 до 360 px (mobile 300 px). Источники: Impeccable + Taste Skill.
4. **Связанные управляющие элементы:** composer, attachment, voice и settings triggers получили явные `aria-controls`; settings trigger сообщает `aria-haspopup="dialog"`. Источник: [Astryx](https://github.com/meta/astryx) — semantic component contracts (адаптировано без React/StyleX).
5. **Иконка без потери доступности:** «Новый чат» стал 44×44 icon-only control с `aria-label` и `title`. Источники: Astryx + Impeccable.
6. **Клавиатура и touch:** расширен `:focus-visible` на `select`, `summary`, ссылки и role-buttons; composer icon targets — минимум 44×44; добавлен `touch-action: manipulation`. Источник: Astryx; без блокировки zoom/paste.

### 2. Анимации и визуальный стиль — 6 решений
7. **Без лишнего animation engine:** сравнен Anime.js 5.1.0; для коротких UI transitions оставлен CSS, существующий View Transitions API — progressive enhancement. Источник: [Anime.js](https://github.com/juliangarnier/anime), MIT; runtime dependency не добавлялась.
8. **Композиция вместо спецэффектов:** сохранены брендовые поверхности/градиенты aLandi, убраны повторные marketing cards; новые состояния не используют layout animation. Источник: [Magic UI](https://github.com/magicuidesign/magicui), MIT; React/Tailwind runtime не переносился.
9. **Нет бесконечного pulse на активной точке агента:** статус остаётся видимым статически; состояние не зависит от анимации. Источник: Magic UI — motion as state feedback, адаптировано нативным CSS.
10. **Прерываемость и compositor-friendly свойства:** новые/существующие microinteractions ограничены цветом, opacity и transform; `transition: all` не добавлялся. Источник: Anime.js / native CSS-WAAPI comparison.
11. **Явный Motion=Reduce:** пользовательская настройка теперь сокращает все CSS animations/transitions, даже если OS разрешает движение. Источник: [Hallmark](https://github.com/Nutlope/hallmark) — accessibility Floor.
12. **Motion=Auto/Off честны:** Auto следует системному `prefers-reduced-motion`; Off отключает анимацию/переходы и smooth scrolling. Источник: Hallmark — reduced-motion release gate.

### 3. UI-инженерия и совокупная система — 6 решений
13. **Static/hydrated parity:** initial HTML и JS welcome renderer теперь используют одинаковую краткую иерархию и доступную icon-only кнопку. Источник: [Playwright](https://github.com/microsoft/playwright) — browser-observable contract.
14. **Гонка browser connectivity:** `updateWelcomeNetworkStatus` больше не обращается к необязательным/ещё не созданным узлам; DOM обновляется через null-safe references. Источник: [GoogleChrome Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) — resilient native DOM patterns.
15. **Удаление лишнего DOM:** удалены `makeAction`, duplicate quick-actions builder, feature-card builder и лишние network timestamp/disclaimer nodes; сеть явно маркируется как browser-only hint, не Gateway health. Источник: Modern Web Guidance.
16. **Первый экран и CWV:** сокращены DOM и высота welcome hero; не добавлялись runtime analytics, сторонние шрифты или тяжёлые пакеты. Источник: [web-vitals](https://github.com/GoogleChrome/web-vitals) — LCP/INP/CLS budgets, без отправки пользовательской телеметрии.
17. **Регрессии на семантику и поведение:** добавлены Playwright web-first tests для chat-first welcome, `aria-controls`, доступного имени и 44px targets. Источник: Playwright; не запускались.
18. **Регрессии motion:** добавлены Playwright tests для явного Reduce и OS Reduce в Auto; финальные p75 CWV остаются release acceptance, а не неподтверждённым обещанием. Источник: web-vitals + Playwright; не запускались.

### Upstream review — 9 репозиториев / 3 направления
| Направление | Репозитории и лицензии | Решение |
|---|---|---|
| Эргономика | [Impeccable](https://github.com/pbakaus/impeccable) — Apache-2.0; [Taste Skill](https://github.com/Leonxlnx/taste-skill) — MIT; [Astryx](https://github.com/meta/astryx) — MIT | INSPIRE/ADAPT; Astryx построен на React 19 + StyleX (beta), поэтому runtime не переносится. |
| Motion / visual | [Anime.js](https://github.com/juliangarnier/anime) v5.1.0 — MIT; [Magic UI](https://github.com/magicuidesign/magicui) — MIT; [Hallmark](https://github.com/Nutlope/hallmark) — MIT | INSPIRE/ADAPT; Anime.js/Magic UI не добавлены в runtime: нативный CSS и имеющийся View Transitions проще и быстрее. |
| Инженерия | [Playwright](https://github.com/microsoft/playwright) — Apache-2.0; [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) v1.0.5 — Apache-2.0; [web-vitals](https://github.com/GoogleChrome/web-vitals) v6.2.3 — Apache-2.0 | ADAPT; Playwright остаётся pinned; Modern Web Guidance не устанавливается (Node 22+ CLI/agent skill не нужен); web-vitals используется как критерий CWV, не как внешний telemetry SDK. |

**Итог:** 18/18 UI-улучшений IMPLEMENTED в исходниках; 4 новых Playwright regressions AUTHORED / NOT RUN. Это не означает VERIFIED и не закрывает остальные Stage 1 или owner/device acceptance gates. Код upstream не копировался; лицензии и README проверены; новые runtime dependencies = 0.
