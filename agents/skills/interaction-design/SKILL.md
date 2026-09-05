---
name: interaction-design
description: Designs direct manipulation handles, accessible sliders, and 3-layer UI structure conforming to interaction.yaml.
---

# Interaction Design Skill

Use this skill when designing pointer interactions, touch gestures, and progressive disclosure UI containers.

## Design Architecture
1. **Layer 1: Immediate Controls**
   - Compact toolbar docked to bottom or top of viewport.
   - Max 4–5 controls (e.g. Play/Pause/Step, Primary Independent Variable slider, Reset).
2. **Layer 2: Contextual Controls**
   - Attached to the entity or measurement tool.
   - Appears only on selection/hover.
3. **Layer 3: Experiment Drawer**
   - Slide-out side drawer for secondary parameters, SVG plots, and measurement tools.
4. **Direct Manipulation**:
   - Provide direct dragging or rotation of on-screen elements before adding an external slider.
   - Attach `DirectManipulator` with generous touch hit radius ($\ge 24\text{px}$).
5. **Keyboard Accessibility**:
   - Map `Space` for Play/Pause, `R` for Reset, `D` for Drawer, and Arrow keys for slider adjustment.
