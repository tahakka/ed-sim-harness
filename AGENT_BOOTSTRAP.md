# AGENT BOOTSTRAP — How to Work in This Repository

Welcome, Agent. Follow this exact workflow when starting or resuming work in this repository.

---

## Step 1: Recover Repository State

Do NOT rely on prompt history. Inspect the persistent state on disk:
1. View `.project/project.yaml` — identify active simulation, subject, and grade level.
2. View `.project/current-work.yaml` — identify current phase, blockers, and in-progress tasks.
3. View `.project/decisions.yaml` — review all accepted decisions and constraints.
4. Run `pnpm simharness status` (or `tsx tools/cli/src/bin.ts status`).
5. Run `pnpm simharness doctor` to verify environment and schema health.

---

## Step 2: Validate Canonical Specs

Before changing any code:
1. Locate specs in `projects/<active-project>/specs/` (or `examples/golden/<example>/specs/`).
2. Run validation gates:
   ```bash
   pnpm simharness validate
   ```
3. If gates fail, fix specification inconsistencies before touching renderer or implementation code.

---

## Step 3: Implement & Test

1. Use `@simharness/core` for numerical integration, SI units, and physics state loops.
2. Use `@simharness/ui` for the 3-layer progressive disclosure interface.
3. Use `@simharness/graph` for SVG graphing in the experiment drawer.
4. Use `@simharness/xr` for 3D/WebXR simulations.
5. Run unit & science tests:
   ```bash
   pnpm simharness test science
   ```
6. Run browser & UI tests:
   ```bash
   pnpm simharness test browser
   pnpm simharness audit ui
   ```

---

## Step 4: Record Decisions & Check Gates

1. Record any design decisions in `.project/decisions.yaml` or via:
   ```bash
   pnpm simharness decision add
   ```
2. Update `.project/current-work.yaml` with completed steps.
3. Run the full release gate:
   ```bash
   pnpm simharness release
   ```
