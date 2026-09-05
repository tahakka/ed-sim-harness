# Teacher Simulation Harness

> **Autonomous Simulation Authoring & Verification Platform**  
> HTML5 Canvas + SVG + WebXR (Three.js) • Rigorous Science • Progressive Disclosure UI • Release Gate Governance

The **Teacher Simulation Harness** is a stateful authoring and validation platform designed to discipline autonomous coding agents. It prevents common agent failure modes (unstable numerical physics, cluttered cockpit UIs, unscientific simplifications, and forgotten project context) by enforcing canonical specifications, automated validation gates (G0–G7), persistent project memory, and shared runtime packages.

---

## 🤖 For AI Coding Agents (Start Here!)

If you are an AI coding agent (Antigravity, Claude, Cursor, Copilot, etc.) opening this repository:

1. **Read Rules of Engagement**: Inspect [AGENT_POLICY.md](file:///d:/workspace/SCORM/SimHarness/AGENT_POLICY.md).
2. **Execute Bootstrap Protocol**: Follow the 4-step workflow in [AGENT_BOOTSTRAP.md](file:///d:/workspace/SCORM/SimHarness/AGENT_BOOTSTRAP.md).
3. **Recover Repository State**:
   ```bash
   pnpm simharness status
   ```
   Inspect `.project/current-work.yaml` and `.project/decisions.yaml`. Do not rely on chat history.
4. **Never Write Renderer Code Without Specs**: Locate or create specifications in `projects/<name>/specs/` (`simulation.yaml`, `science.yaml`, `pedagogy.yaml`, `interaction.yaml`, `visual.yaml`, `validation.yaml`) and validate them with `pnpm simharness validate`.

---

## 🚀 Quick Start for Teachers & Developers

### 1. Installation
```bash
# Install dependencies across all workspace packages
pnpm install
```

### 2. Check Repository Status & Run Health Diagnostics
```bash
# Display repository state, active project, and task memory
pnpm simharness status

# Perform comprehensive environment, schema, and dependency diagnostics
pnpm simharness doctor
```

### 3. Scaffold a New Simulation
```bash
# Create a new simulation from starter templates:
# Templates available: html5-2d-canvas, html5-svg, webxr-three
pnpm simharness new my-pendulum --template html5-2d-canvas
```

### 4. Run the Validation Gates (G0 through G7)
```bash
pnpm simharness validate [project-name]
```

### 5. Run the Test Suites
```bash
# Run all scientific invariant, benchmark, and math tests
pnpm simharness test science

# Run all Playwright browser, UI area (>= 70%), and layout tests
pnpm simharness test browser
```

### 6. Audit UI/UX & Dependencies
```bash
# Verify >= 70% phenomenon area, <= 5 controls, <= 1 persistent panel
pnpm simharness audit ui

# Audit runtime packages against native-first dependency policies
pnpm simharness deps inspect
```

### 7. Compile Release Certification Report
```bash
pnpm simharness release [project-name]
```

---

## 🏛️ Repository Architecture

```text
teacher-simulation-harness/
├─ README.md                            # Main portal & quickstart
├─ AGENT_POLICY.md                      # Core rules & constraints for AI agents
├─ AGENT_BOOTSTRAP.md                   # Agent step-by-step onboarding protocol
├─ harness.yaml                         # Global tolerances, authority order & UI rules
├─ .cursorrules                         # Auto-generated adapter for Cursor IDE
├─ CLAUDE.md                            # Auto-generated adapter for Claude Code
├─ .project/                            # Stateful project memory (tracked in Git)
│  ├─ project.yaml                      # Active simulation & platform metadata
│  ├─ preferences.yaml                  # Visual, pedagogical, and testing settings
│  ├─ decisions.yaml                    # Registry of Hard, Preferred, Open decisions & signed overrides
│  ├─ current-work.yaml                 # Live task & phase tracker
│  └─ adr/                              # Formal Architecture Decision Records
├─ harness/
│  ├─ schemas/                          # Zod schemas: brief, simulation, science, pedagogy, etc.
│  └─ validators/                       # Automated Gates G0–G7 & gate-runner
├─ packages/
│  ├─ core/                             # RK4, Velocity-Verlet, Euler, SI units/dimensions, loop, history
│  ├─ ui/                               # 3-layer progressive disclosure, accessible slider, timeline
│  ├─ graph/                            # Zero-dependency SVG scientific charting
│  └─ xr/                               # WebXR session manager, 90 FPS profiler, spatial controller
├─ design-system/                       # CSS tokens, layout heuristics (>= 70% viewport), colorblind palettes
├─ templates/
│  ├─ html5-2d-canvas/                  # Starter template for mechanical/particle physics
│  ├─ html5-svg/                        # Starter template for optics/waves/diagrams
│  └─ webxr-three/                      # Starter template for 3D/WebXR spatial mechanics
├─ examples/golden/
│  ├─ 01-projectile-motion/             # HTML5 2D Canvas + RK4 drag + drawer energy graph
│  ├─ 02-snells-law-refraction/         # HTML5 SVG + Snell's law + TIR + Fresnel reflection
│  └─ 03-gravitational-orbits/          # WebXR 3D + Kepler's laws + Velocity-Verlet symplectic integrator
├─ course-packs/
│  ├─ engine/                           # Multi-format normalizer & Authority Resolver
│  └─ physics-optics-refraction/        # Sample pack with curriculum standards & context.yaml
├─ tools/
│  ├─ cli/                              # Full simharness CLI binary & 16 command implementations
│  └─ adapters/                         # Exporters for .cursorrules and CLAUDE.md
├─ knowledge/
│  ├─ scientific-invariants.md          # Conservation laws, dimensional consistency, monotonicity
│  ├─ pedagogy-principles.md            # Cognitive load, progressive disclosure, misconceptions
│  └─ ui-heuristics.md                  # The 70% rule, control limits, WCAG AA accessibility
└─ agents/skills/                       # 13 agent skills with SKILL.md definitions
```

---

## 🚦 The 8 Validation Gates (G0 – G7)

Release is **gate-driven**, not based on an agent saying “done”.

| Gate | Focus | What It Verifies |
| :--- | :--- | :--- |
| **G0** | Requirements | `simulation.yaml` completeness, learning objectives count, target audience. |
| **G1** | Scientific Model | SI units, dimensional consistency, analytical benchmarks, conservation invariants, monotonicity rules. |
| **G2** | Pedagogy | Cognitive load ($\le 5$ persistent controls), progressive disclosure, misconception interventions, student vs teacher views. |
| **G3** | Simulation Core | Headless execution of physics model, numerical convergence, energy drift $< 0.2\%$, benchmark accuracy. |
| **G4** | Interaction | Direct manipulation bindings, keyboard focus order (`Space`, `R`, `D`), touch action ergonomics. |
| **G5** | Visual & A11y | Phenomenon area $\ge 70\%$ at all viewports, persistent panels $\le 1$, WCAG AA contrast, physical vector scale fidelity. |
| **G6** | Performance & XR | 60 FPS for HTML5 ($\le 16.6\text{ms}$), 90 FPS for WebXR ($\le 11.1\text{ms}$), draw calls $\le 100$, memory leak stability. |
| **G7** | Release Audit | Full gate aggregation, zero unhandled blockers, signed teacher overrides recorded in `release-report.html`. |

---

## 🛠️ Canonical CLI Commands (`simharness`)

```bash
# State & Scaffolding
simharness status                       # Display repository state, phase, and decisions
simharness doctor                       # Comprehensive health & schema diagnostics with actionable fixes
simharness new <name> --template <type> # Scaffold project from templates
simharness plan <name>                  # Synthesize teacher interview into brief.yaml

# Context & Course Packs
simharness context add <file>           # Ingest raw course material into active pack
simharness context inspect              # Inspect sources, authority levels, and normalized entities
simharness context build --task <task>  # Generate targeted context snippet for coding agents

# Decisions & Overrides
simharness decision list                # List all Hard, Preferred, and Open decisions
simharness decision add <title> [opts]  # Record an accepted decision or signed teacher override

# Validation & Testing
simharness validate [name]              # Execute Gates G0–G7 on simulation specs
simharness test science                 # Run numerical benchmarks and conservation tests
simharness test browser                 # Run Playwright browser and layout tests
simharness visual capture [name]        # Capture baseline screenshots across viewports
simharness audit ui [name]              # Audit >=70% phenomenon area, <=5 controls, <=1 panel
simharness deps inspect [name]          # Audit dependencies against allowable policies
simharness asset inspect <file>         # Inspect 3D models, textures, audio budgets
simharness performance [--xr]           # Measure frame rate (60 FPS / 90 FPS)
simharness release [name]               # Compile final G7 release certification
```

---

## ⚖️ Authority Hierarchy for Conflict Resolution

When teacher notes, curricula, or general LLM knowledge conflict, the harness strictly enforces:

1. **Approved Teacher Decisions** (`.project/decisions.yaml` — signed with explicit rationale)
2. **Official Curriculum / Scope Authority** (State / National Standards)
3. **Teacher Material** (Lesson plans, lecture slides, lab manuals)
4. **Validated Scientific References** (`knowledge/scientific-invariants.md`)
5. **Harness Defaults** (`harness.yaml`)
6. **LLM General Knowledge**

> [!NOTE]
> Informal teacher notes can never silently violate physical or scientific laws. Pedagogical simplifications (e.g. rounding $g = 10\text{ m/s}^2$ or $n_{\text{air}} = 1.0$) must be formally recorded as an accepted decision with rationale.
