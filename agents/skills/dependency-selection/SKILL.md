---
name: dependency-selection
description: Enforces the native browser API first policy and audits package.json dependencies against harness.yaml policies.
---

# Dependency Selection Skill

Use this skill whenever proposing a new library or before adding dependencies to `package.json`.

## Rules of Engagement
1. **Always Prefer Native Browser APIs**:
   - 2D graphics: Canvas 2D or SVG.
   - Vector math: `@simharness/core`.
   - UI controls: Native DOM + CSS Custom Properties via `@simharness/ui`.
   - Scientific charts: `@simharness/graph`.
   - Spatial 3D / XR: Three.js via `@simharness/xr`.
2. **Never Add Heavy UI Frameworks**: React, Vue, Angular, jQuery, or heavy UI component libraries are forbidden in runtime simulation bundles.
3. **Execution**: Run `simharness deps inspect` before committing any dependency changes.
