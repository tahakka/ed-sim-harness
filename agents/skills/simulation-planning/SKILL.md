---
name: simulation-planning
description: Synthesizes teacher interview findings and materials into brief.yaml and scaffolds canonical specifications.
---

# Simulation Planning Skill

Use this skill to convert informal teacher ideas and notes into canonical specifications conforming to `@simharness/schemas`.

## Process
1. Execute `simharness plan <name>` to generate initial `brief.yaml`.
2. Validate that `brief.yaml` conforms to `BriefSchema`.
3. Scaffold initial canonical specifications:
   - `simulation.yaml`
   - `science.yaml`
   - `pedagogy.yaml`
   - `interaction.yaml`
   - `visual.yaml`
   - `validation.yaml`
4. Run `simharness validate` to check initial schema conformity.
