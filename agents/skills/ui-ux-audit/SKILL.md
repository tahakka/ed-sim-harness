---
name: ui-ux-audit
description: Audits simulation interfaces for 70% viewport area, max 5 persistent controls, max 1 panel, and WCAG AA contrast.
---

# UI/UX Audit Skill

Use this skill to perform automated and visual audits of product interfaces and layouts.

## Audit Criteria
1. **Viewport Ratio**: Does the phenomenon occupy $\ge 70\%$ across 1920x1080, 1366x768, and 390x844 viewports?
2. **Persistent Controls**: Are there $\le 5$ persistent controls visible simultaneously?
3. **Panels**: Is there at most 1 persistent docked toolbar panel?
4. **Contrast**: Do text labels and buttons meet $\ge 4.5:1$ contrast ratio?
5. **Direct Manipulation**: Is there at least one physical entity manipulable via direct pointer interaction?
6. Run `simharness audit ui` and `simharness test browser`.
