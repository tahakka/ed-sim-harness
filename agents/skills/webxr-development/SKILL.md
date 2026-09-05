---
name: webxr-development
description: Guides the implementation of 3D and WebXR simulations using Three.js and @simharness/xr with 90 FPS frame budgets.
---

# WebXR Development Skill

Use this skill when developing 3D spatial simulations targeted for VR headsets or mobile/desktop 2D fallback.

## Implementation Guidelines
1. Use `XRSessionManager` from `@simharness/xr` to handle Immersive VR and 2D OrbitControls fallback seamlessly.
2. Use `XRProfiler` to enforce $\le 11.1\text{ms}$ frame time budget (target 90 FPS).
3. Keep draw calls $\le 100$ and polygon triangle budget $\le 50,000$.
4. Provide 6-DoF spatial grabbing via `SpatialController` with intuitive raycasting or direct hand interaction.
5. Provide floating or wrist-anchored 3D HUD panels for minimal controls.
6. Verify performance with `simharness performance --xr`.
