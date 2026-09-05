# ADR-0001: Harness Architecture, Canonical Specs, and Runtime Strategy

- **Status**: Accepted
- **Date**: 2026-09-05
- **Deciders**: Teacher Simulation Harness Team

## Context

Educational science simulations frequently suffer from agent degradation when coding agents:
1. Re-invent numerical integrators poorly (e.g. Euler with massive energy drift).
2. Clutter student screens with dozens of controls and tiny phenomenon viewports.
3. Silently override scientific physics when teacher notes or LLM intuitions conflict with reality.
4. Leave no persistent trace of decisions between chat sessions.

## Decision

1. **Stateful Monorepo**: Establish `.project/` as the immutable source of project memory across agent turns.
2. **Canonical Specifications**: Separate simulation definitions into `simulation.yaml`, `science.yaml`, `pedagogy.yaml`, `interaction.yaml`, `visual.yaml`, and `validation.yaml`.
3. **Automated Validation Gates (G0–G7)**: Enforce release criteria strictly via code, not agent declarations.
4. **Three-Layer UI**: Direct student focus to phenomena, keeping auxiliary graphs and parameters in an experiment drawer.
5. **Shared Packages**: Provide zero-dependency `@simharness/core`, `@simharness/ui`, `@simharness/graph`, and `@simharness/xr`.

## Consequences

- All agents must read and respect `.project/` on bootstrap.
- New simulations must pass G0 through G7 to be eligible for production release.
- Simulations load fast, run deterministically, and work cleanly on standard school hardware.
