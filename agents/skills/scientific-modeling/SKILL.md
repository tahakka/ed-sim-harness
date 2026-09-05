---
name: scientific-modeling
description: Formulates differential equations, SI variables, dimensional analysis, conservation invariants, and analytical benchmarks into science.yaml.
---

# Scientific Modeling Skill

Use this skill when designing or validating the physics, chemical, or mathematical core of a simulation.

## Core Rules
1. Every physical quantity must have an SI unit and dimensional signature (M, L, T, I, Theta, N, J).
2. Declare governing equations in LaTeX.
3. Identify at least one conservation invariant:
   - Energy ($E = \text{const}$)
   - Linear or Angular Momentum ($P = \text{const}, L = \text{const}$)
   - Radiant Flux ($R + T = 1.0$)
4. Formulate analytical benchmark cases with expected outputs and strict error tolerances ($< 0.5\%$).
5. Define monotonicity rules (verifying that derivative signs match physical reality).
6. Select appropriate numerical integrator (`rk4`, `velocity_verlet`, `symplectic_euler`, `analytical`).
7. Run `simharness test science` to verify.
