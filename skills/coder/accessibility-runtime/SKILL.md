---
name: accessibility-runtime
description: Validate real UI flows with keyboard-first browser checks, focus management, accessible forms and evidence-backed WCAG review.
---

## Purpose

Test accessibility as users experience the running product. Static markup inspection, an automated score or an axe scan is useful evidence, but none alone proves that a complete interaction works with a keyboard or assistive technology.

## Workflow

1. **Define the critical flow.** Record the user goal, initial state, expected outcome, relevant UI modes and language. Prefer one high-value path over an unfocused page-wide audit.
2. **Use the real browser surface.** Run the built application with the available deterministic browser runner. Exercise the visible interface before inferring behavior from selectors or DOM structure. Pin the exact revision, base path, viewport, browser and locale.
3. **Navigate without a pointer.** Use Tab, Shift+Tab, Enter, Space, Escape and the expected arrow-key pattern for menus, tabs, listboxes and comboboxes. Confirm that every essential action is reachable, the order is logical, and focus is visible and never lost.
4. **Verify focus lifecycle.** Check initial focus, modal/drawer focus containment, Escape behavior, focus restoration to the invoking control, and focus after navigation, filtering, async updates and errors. Do not mistake a visually open overlay for a working keyboard dialog.
5. **Verify names, roles and states.** Controls need useful accessible names and correct semantic roles. Confirm expanded, collapsed, selected, pressed, disabled and invalid states update with the actual UI. Prefer native controls and patterns where practical.
6. **Verify forms and feedback.** Instructions must be available before input; validation messages must identify the affected field and explain recovery. Confirm status updates and errors are announced when appropriate without sending every token or repeated layout update to a live region.
7. **Cover localization and responsive states.** Repeat critical paths in RU and EN where copy or direction changes. Include narrow widths and enlarged text; long translations must wrap or truncate without hiding controls, labels, errors or focus. Preserve minimum touch targets and keyboard operation.
8. **Use automated audits as a supplement.** Run the project's available accessibility checks and inspect the relevant DOM only after exercising the flow. Investigate findings; do not turn a raw scanner count into a compliance claim.
9. **Report evidence and limits.** For each issue capture the flow, revision/environment, steps, expected and actual behavior, severity, relevant WCAG principle/criterion, and likely owner. Redact cookies, tokens, private prompts and user data from screenshots, traces and logs.

## Severity

- **Critical:** a core task cannot be completed with keyboard or assistive support.
- **High:** focus is trapped/lost, an important control is unreachable, or errors/context are hidden.
- **Medium:** the task remains possible but has material friction or misleading state.
- **Low:** a localized usability or clarity defect with a safe workaround.

## Guardrails

- Keep the existing focus indicator, semantic behavior, reduced-motion support and touch-target contract; never hide an accessibility defect by weakening an assertion.
- Do not claim screen-reader, speech-input, native-device or formal WCAG conformance from a browser-only test. Mark each surface NOT RUN until it is actually exercised in the named environment.
- Do not guess announcements or assistive-technology behavior. Separate observed results from likely behavior.
- Do not upload authenticated browser traces or unredacted diagnostic artifacts.
- This Skill is task guidance only. It grants no tools, filesystem access, credentials, network access, sandbox or permission to alter external systems.
