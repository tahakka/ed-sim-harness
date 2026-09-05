---
name: pedagogy-review
description: Reviews cognitive load, ensures 3-layer progressive disclosure, verifies misconception interventions, and enforces student vs teacher mode separation.
---

# Pedagogy Review Skill

Use this skill to audit `pedagogy.yaml` and ensure that the simulation conforms to educational science best practices.

## Inspection Checklist
1. **Control Budget**: Does the student default view have $\le 5$ persistent controls?
2. **Graph Placement**: Are graphs hidden by default in the Layer 3 Drawer unless the graph is the primary phenomenon?
3. **Misconceptions**: Are common misconceptions explicitly addressed with actionable hints/interventions?
4. **Scaffolding**: Are there at least 2 distinct exploration stages (baseline inquiry $\rightarrow$ secondary perturbation)?
5. **Teacher Separation**: Are teacher overrides, debug displays, and invariant drift meters separated into Teacher Mode (`?mode=teacher` or `Alt+T`)?
