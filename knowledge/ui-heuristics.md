# UI/UX Heuristics & Accessibility Standards

This document specifies the concrete layout and accessibility heuristics evaluated automatically by Gate G4 and G5.

---

## 1. The 70% Phenomenon Viewport Rule

The core simulation canvas must occupy **at least 70% of the visible viewport area** across all standard resolutions:
- Desktop: $1920 \times 1080$
- Tablet / Laptop: $1366 \times 768$
- Mobile Portrait: $390 \times 844$

Any persistent sidebar or footer panel that shrinks the phenomenon below 70% is a fatal `BLOCKER`. Secondary panels must be placed in a slide-out drawer or overlay.

---

## 2. Control & Panel Limits

- **Persistent Controls**: $\le 5$ (ideally 1–4).
- **Persistent Panels**: $\le 1$ (the immediate docked toolbar).
- **Real-time Graphs**: Must be hidden inside the Layer 3 Drawer by default unless the graph *is* the primary phenomenon under study (e.g. oscilloscope / wave Fourier analysis).

---

## 3. Direct Manipulation Priority

Direct touch/pointer manipulation of simulated objects is strictly preferred over adding supplementary UI sliders:
- Draggable objects must show `cursor: grab` and change to `cursor: grabbing` on pointerdown.
- Touch interactions must disable default browser gesture interference with `touch-action: none`.
- Hit testing must provide generous touch padding ($\ge 24\text{px}$ radius).

---

## 4. Accessibility & Inclusive Design (WCAG 2.1 AA)

- **Contrast**: Text and active UI icons must satisfy $\ge 4.5:1$ contrast ratio against backgrounds.
- **Colorblind Safety**: Important physical states must never be differentiated by color alone. Use dashed line styles, badges, and colorblind-safe palettes (Blue / Amber / Emerald).
- **Keyboard Navigation**:
  - `Space`: Toggle Play/Pause.
  - `R`: Reset simulation to initial conditions.
  - `D`: Toggle Experiment Drawer.
  - Arrow keys: Increment/decrement focused slider values.
  - All interactive elements must show high-visibility focus rings.
