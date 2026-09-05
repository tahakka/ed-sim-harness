---
name: html5-development
description: Guides the implementation of deterministic HTML5 2D Canvas and SVG simulations using @simharness/core and @simharness/ui.
---

# HTML5 Development Skill

Use this skill when developing or refactoring 2D Canvas or SVG simulation code.

## Implementation Pattern
1. Import `ProgressiveDisclosureUI`, `TimelineToolbar`, `AccessibleSlider` from `@simharness/ui`.
2. Import `SimulationLoop`, `Vector2D`, `rk4Step` / `velocityVerlet2D` from `@simharness/core`.
3. Import `SVGPlot` from `@simharness/graph` for drawer charts.
4. Separate the physical calculation model (`physics.ts`) completely from DOM/canvas rendering (`main.ts`).
5. Guarantee high-DPI scaling (`window.devicePixelRatio`).
6. Enforce that the phenomenon viewport occupies $\ge 70\%$ of screen space.
7. Verify with `simharness validate` and `simharness test science`.
