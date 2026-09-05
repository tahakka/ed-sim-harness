# Pedagogical Principles & Guided Inquiry Standards

This document establishes the cognitive and pedagogical guidelines enforced by Gate G2 for all educational simulations.

---

## 1. Cognitive Load Theory & Progressive Disclosure

Simulations exist to make invisible phenomena intuitive, not to overwhelm students with cockpit-style interfaces.

1. **Split-Attention Effect**: Do not separate controls far from the physical object they manipulate. If changing launch angle, prefer a draggable barrel handle on the cannon over an isolated slider across the screen.
2. **Three-Layer Architecture**:
   - **Layer 1 (Immediate)**: Maximum 4–5 primary variables (Play/Pause/Step, Primary Independent Variable).
   - **Layer 2 (Contextual)**: Emerges on direct interaction with a physical entity (e.g. clicking a pendulum displays length and velocity vector).
   - **Layer 3 (Experiment Drawer)**: Hidden by default. Contains real-time graphs, secondary environment parameters (air density, friction coefficient), and presets.
3. **Redundancy Principle**: Avoid simultaneous redundant text and audio explanations that compete for working memory.

---

## 2. Active Discovery vs. Passive Observation

- **The Phenomenon is the Teacher**: The default state should immediately invite interaction. A student should be able to press play, drag an object, and observe cause and effect within 5 seconds of loading.
- **Misconception Traps**: Identify common student misconceptions (e.g., "heavy objects fall faster in vacuum", "Total internal reflection happens when entering glass from air") and provide targeted, non-punitive feedback that exposes the contradiction when triggered.

---

## 3. Scaffolding Progression

1. **Stage 1: Observation & Baseline**: Student manipulates one variable in isolation under idealized conditions (e.g. vacuum).
2. **Stage 2: Perturbation**: Introducing realistic secondary effects (e.g. quadratic atmospheric drag or friction).
3. **Stage 3: Generalization & Synthesis**: Comparing data via graphs in the drawer, deriving mathematical invariants empirically.
