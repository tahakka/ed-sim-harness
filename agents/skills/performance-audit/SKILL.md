---
name: performance-audit
description: Measures frame rate budgets (60 FPS DOM / 90 FPS WebXR), memory allocation stability, and asset bundle sizes.
---

# Performance Audit Skill

Use this skill to inspect simulation framerates, memory growth, and asset footprints.

## Performance Thresholds
- **HTML5 Canvas / SVG**: Steady 60 FPS, max frame time $\le 16.6\text{ms}$.
- **WebXR**: Steady 90 FPS, max frame time $\le 11.1\text{ms}$.
- **Memory**: Heap allocation delta must plateau after initial warm-up (zero unbounded leak in history buffers).
- **Bundle Size**: Total runtime bundle $< 500\text{KB}$ (gzip).
- Run `simharness performance` and `simharness asset inspect <file>`.
