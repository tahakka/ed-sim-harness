# CLAUDE.md — Instructions for Claude Code in Teacher Simulation Harness

# AGENT POLICY — Rules of Engagement

> **CRITICAL RULE**: The coding agent is stateless; this repository is stateful. Never rely on chat memory across sessions. All progress, decisions, and constraints MUST be stored in the repository.

---

## 1. Core Principles

1. **Spec Before Code**: Never write or edit simulation implementation code without an approved canonical specification (`simulation.yaml`, `science.yaml`, `pedagogy.yaml`, `interaction.yaml`, `visual.yaml`, `validation.yaml`).
2. **Three-Layer Separation**:
   - **Scientific Layer**: Differential equations, conservation laws, dimensional analysis, SI units. Completely independent of DOM/graphics.
   - **Pedagogical Layer**: Learning goals, progressive disclosure, misconceptions, scaffolding, student vs teacher views.
   - **Renderer Layer**: HTML5 Canvas, SVG, or WebXR/Three.js visual representations.
3. **Source Material is Context, Not Truth**:
   - Raw teacher notes, slides, or textbook excerpts are contextual inputs.
   - Scientific truth overrides informal teacher notes (e.g. if teacher notes say "heavier balls fall noticeably faster", this conflict must be flagged; scientific laws cannot be silently violated).
   - In case of pedagogical simplifications (e.g., $g = 10\text{ m/s}^2$), record this explicitly as an **Accepted Decision** in `.project/decisions.yaml`.
4. **Authority Hierarchy**:
   1. Explicit approved teacher decisions (`.project/decisions.yaml`)
   2. Official curriculum / scope authority
   3. Teacher material
   4. Validated scientific references (`knowledge/scientific-invariants.md`)
   5. Harness defaults (`harness.yaml`)
   6. LLM general knowledge
5. **UI & Direct Manipulation Rules**:
   - **$\ge 70\%$ Phenomenon Area**: The simulation view must take at least 70% of the viewport at all times.
   - **$\le 5$ Persistent Controls**: No cluttered control panels.
   - **$\le 1$ Persistent Panel**: Default view must be minimal.
   - **Graphs Hidden by Default**: Real-time graphs belong in the Layer 3 Experiment Drawer unless the graph itself is the primary phenomenon.
   - **Direct Manipulation First**: If a parameter can naturally be manipulated in physical space (e.g. dragging a pendulum bob, rotating a cannon barrel, moving an optical medium boundary), provide direct manipulation before adding a slider.
   - **Student vs Teacher Separation**: Student view is clutter-free. Teacher/debug controls are isolated behind `?mode=teacher` or a dedicated teacher key.
6. **Dependency Discipline**:
   - Always prefer Native Browser APIs (DOM, Canvas, SVG, WebXR, Web Audio, Pointer Events) and shared `@simharness/*` packages before proposing external dependencies.
   - Run `simharness deps inspect` before adding any `npm` package.
7. **Release is Gate-Driven**:
   - An agent cannot declare a simulation "done". Release is certified only when all gates (G0 through G7) pass via `simharness release`.

---

## 2. Decision Registry Protocol

When faced with ambiguity or design choices:
1. Inspect `.project/decisions.yaml`.
2. If a decision is **Hard (accepted)**: You MUST NOT alter or contradict it.
3. If a decision is **Preferred**: You may propose an alternative with clear rationale, but do not overwrite silently.
4. If a decision is **Open**: Evaluate scientific, pedagogical, and performance trade-offs, then recommend an option.
5. Record new decisions using `simharness decision add`.


## Quick Commands
- Status: `pnpm simharness status`
- Validate: `pnpm simharness validate`
- Test Science: `pnpm simharness test science`
- Release Audit: `pnpm simharness release`