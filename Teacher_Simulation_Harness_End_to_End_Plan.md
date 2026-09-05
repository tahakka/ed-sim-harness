# Teacher Simulation Harness — End-to-End Plan

> HTML5 + JavaScript simulations • Lightweight WebXR/VR/MR • Coding-agent first

## Executive thesis

This repository should be a **simulation authoring harness**, not a collection of prompts or demos. Its job is to discipline coding agents through canonical specifications, executable validation, persistent project decisions, shared runtime packages, design rules and release gates.

Core principles:

- Agent stateless; repository stateful.
- Spec before code.
- Scientific model, pedagogy and renderer are separate layers.
- Source material is context, not automatically truth.
- Controls may exist without being permanently visible.
- Phenomenon first; panels second.
- Direct manipulation before extra sliders where appropriate.
- Native browser APIs / shared repo packages before new dependencies.
- Release is gate-driven, not based on an agent saying “done”.

## High-level flow

```text
Teacher idea / optional materials
        ↓
Plan / grill-me interview
        ↓
brief.yaml
        ↓
Context ingestion + normalization
        ↓
Canonical simulation spec
        ↓
Science / pedagogy / interaction validation
        ↓
Stack & dependency advisor
        ↓
Implementation
        ↓
HTML5 or WebXR renderer
        ↓
Science + browser + UI + a11y + performance + XR tests
        ↓
Agent review skills
        ↓
Teacher review / override
        ↓
Static build + release report
```

## Repository layout

```text
teacher-simulation-harness/
├─ AGENT_POLICY.md
├─ AGENT_BOOTSTRAP.md
├─ harness.yaml
├─ .project/
│  ├─ project.yaml
│  ├─ preferences.yaml
│  ├─ decisions.yaml
│  ├─ current-work.yaml
│  └─ adr/
├─ agents/skills/
├─ harness/schemas/
├─ harness/validators/
├─ tools/
├─ packages/
├─ design-system/
├─ templates/
├─ examples/golden/
├─ knowledge/
├─ course-packs/
└─ projects/
```

## Key skills

`teacher-interview`, `simulation-planning`, `context-ingestion`, `context-review`, `scientific-modeling`, `pedagogy-review`, `interaction-design`, `dependency-selection`, `html5-development`, `webxr-development`, `ui-ux-audit`, `performance-audit`, `release-review`.

## Key CLI tools

```bash
simharness new
simharness plan
simharness context add <file>
simharness context inspect
simharness context build --task <task>
simharness decision list
simharness decision add
simharness context
simharness validate
simharness test science
simharness test browser
simharness visual capture
simharness audit ui
simharness deps inspect
simharness asset inspect <file>
simharness performance
simharness release
```

## Persistent project memory

`.project/` stores accepted decisions, preferences, unresolved issues and current phase. It must not become a chain-of-thought or chat-log store.

Decisions are classified as:

- **Hard/accepted** — cannot change silently.
- **Preferred** — agent may propose an override with rationale.
- **Open** — agent should evaluate and recommend.

## Optional Course / Topic Context Packs

Raw PDF/DOCX/MD/TXT/YAML/CSV inputs are normalized to Markdown + YAML metadata. A `context.yaml` manifest declares type, authority, purpose and provenance. Context is transformed into canonical `science.yaml`, `pedagogy.yaml` and `interaction.yaml` before implementation.

Suggested authority order:

1. Explicit approved teacher decisions
2. Official curriculum / scope authority
3. Teacher material
4. Validated scientific references
5. Harness defaults
6. LLM general knowledge

Scientific claims are still validated; teacher notes cannot silently override scientific truth.

## Canonical simulation spec

- `simulation.yaml`
- `science.yaml`
- `pedagogy.yaml`
- `interaction.yaml`
- `visual.yaml`
- `validation.yaml`

## Scientific validation

Executable tests should include benchmark values, units, dimensional consistency, boundaries, monotonicity, invariants and visual representation consistency.

## UI/UX rules

Use three layers:

1. **Immediate controls** — 1–4 primary controls.
2. **Contextual controls** — appear when an object or measurement is selected.
3. **Experiment drawer** — graphs, secondary variables, measurement tools and presets.

Teacher/advanced/debug information is separate from the student default view.

Heuristics:

- simulation/phenomenon area target ≥ ~70%
- persistent controls ideally ≤ 5
- persistent panels ideally 0–1
- graph hidden by default when not the primary learning objective
- direct manipulation preferred when physically natural

## Default technology choices

- TypeScript + Vite
- Native DOM/CSS first
- SVG first for diagrams, vectors and graphs
- Canvas for dense/high-frequency drawing
- Three.js + WebXR for 3D/XR
- Rapier optional for rigid-body behavior, not the scientific source of truth
- Playwright for browser/e2e/screenshot QA
- Static-first deployment

## Validation gates

- G0 Requirements
- G1 Scientific Model
- G2 Pedagogy
- G3 Simulation Core
- G4 Interaction
- G5 Visual & Accessibility
- G6 Performance / XR
- G7 Release

Findings use `BLOCKER`, `WARNING`, `INFO`. Teacher overrides are stored with rationale and remain visible in release reports.

## Recommended build roadmap

### Phase 0 — Foundation
Repo structure, policies, project memory, schemas, CLI skeleton.

### Phase 1 — HTML5 MVP
Core skills, sim-core/sim-ui/sim-graph, science/browser/UI validators, Playwright, 2–3 golden simulations, release gates.

### Phase 2 — Context Packs
MD/YAML first; then PDF/DOCX normalization, provenance, conflict handling, course-pack inheritance.

### Phase 3 — WebXR
Three/WebXR shared packages, fallback input, XR validators, asset pipeline, 1–2 golden XR simulations.

### Phase 4 — Advanced QA
Representation validation, stronger UI complexity heuristics, context conflict suggestions, multiple coding-agent adapters.

## Recommended first implementation order

1. Repo skeleton and TypeScript/Vite workspace.
2. Agent policy/bootstrap.
3. `.project` memory schemas.
4. Simulation/science/pedagogy/interaction schemas.
5. CLI skeleton.
6. Interview/planning skills.
7. Scientific validators.
8. Deterministic sim-core and units.
9. Shared UI/design-system primitives.
10. First HTML5 golden simulation.
11. Playwright + screenshot + UI lint.
12. Dependency inspector and decision registry.
13. Context Pack ingestion.
14. Two more golden examples.
15. WebXR path.

## Definition of Done for Harness v1

A new coding agent session must be able to recover project decisions and progress from the repo alone, scaffold and build a simulation through validated specs, prove core scientific behavior with executable tests, maintain a clean student UI through progressive disclosure, generate a readable release report, and complete the path without requiring SaaS infrastructure.
