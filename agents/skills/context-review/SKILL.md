---
name: context-review
description: Resolves conflicts between teacher materials and scientific consensus, strictly adhering to the authority hierarchy.
---

# Context Review Skill

Use this skill to audit ingested course packs and detect unscientific claims or pedagogical simplifications.

## Authority Order
1. `approved_teacher_decisions` (Signed overrides in `.project/decisions.yaml`)
2. `curriculum_scope_authority` (State/National curriculum standards)
3. `teacher_materials` (Lesson plans, slides, lab guides)
4. `validated_scientific_references` (`knowledge/scientific-invariants.md`)
5. `harness_defaults` (`harness.yaml`)
6. `llm_general_knowledge`

## Resolution Guidelines
- Scientific laws cannot be violated silently by teacher notes.
- If a teacher specifies a pedagogical simplification (e.g. $g = 10\text{ m/s}^2$ or $n_{\text{air}} = 1.0$), log it as an **Accepted Decision** using `simharness decision add`.
- Run `simharness context inspect` to verify that all conflicts have documented resolutions.
