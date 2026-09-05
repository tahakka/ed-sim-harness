---
name: release-review
description: Executes full Gate G7 release audit, verifies blocker resolution, aggregates signed teacher overrides, and emits release reports.
---

# Release Review Skill

Use this skill when completing a simulation project and certifying it for production deployment.

## Release Gate Protocol
1. Execute full verification suite:
   ```bash
   simharness release [project-name]
   ```
2. Verify that **Zero Blockers** exist across gates G0 through G6:
   - G0: Requirements & Learning Objectives
   - G1: Scientific Model & Monotonicity
   - G2: Pedagogy & Progressive Disclosure
   - G3: Simulation Core Execution
   - G4: Interaction & Keyboard Access
   - G5: Visual Area ($\ge 70\%$) & WCAG AA Contrast
   - G6: Performance (60 FPS / 90 FPS)
3. Ensure all warnings have documented teacher overrides with explicit rationale.
4. Verify that `dist/release-report.json` and `dist/release-report.md` are generated.
