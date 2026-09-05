# Scientific Invariants & Validation Reference

This document serves as the immutable reference for physical invariants, dimensional consistency, and numerical boundaries across all educational simulations authored in this harness.

---

## 1. Fundamental Conservation Invariants

### 1.1 Conservation of Mechanical Energy (Conservative Systems)
$$E_{\text{total}} = E_{\text{kinetic}} + E_{\text{potential}} = \text{constant}$$
- In vacuum gravity fields, un-damped harmonic oscillators, or celestial orbits without tidal dissipation, mechanical energy must be conserved.
- **Allowed Numerical Drift**: Relative drift $\frac{|E(t) - E(0)|}{E(0)} < 0.2\%$ over 10 characteristic oscillation periods when using Velocity-Verlet or RK4 with appropriate $\Delta t$.

### 1.2 Conservation of Linear Momentum
$$\sum \vec{P} = \text{constant} \quad (\text{when } \sum \vec{F}_{\text{ext}} = 0)$$
- In closed collisions or multi-body systems without external net forces, the vector sum of linear momenta must be conserved within $0.1\%$.

### 1.3 Conservation of Angular Momentum
$$\vec{L} = \vec{r} \times \vec{p} = \text{constant} \quad (\text{for central force fields } \vec{F} \parallel \vec{r})$$
- In central gravitational or electrostatic fields, torque $\vec{\tau} = \vec{r} \times \vec{F} = 0$. Angular momentum must remain constant within $0.05\%$.

### 1.4 Conservation of Radiant Flux (Fresnel Optics)
$$R + T = 1.0 \quad (\text{lossless dielectrics})$$
- At optical interfaces without absorption, reflectance $R$ plus transmittance $T$ must sum identically to $1.0$ across all angles of incidence $[0^\circ, 90^\circ)$.

---

## 2. Dimensional Consistency (SI Dimensions)

Every variable in `science.yaml` must define its base dimensional powers:
$$[Q] = [M]^a [L]^b [T]^c [I]^d [\Theta]^e [N]^f [J]^g$$

Common derived physical dimensions:
- **Velocity**: $[L][T]^{-1}$
- **Acceleration**: $[L][T]^{-2}$
- **Force**: $[M][L][T]^{-2}$
- **Energy / Work**: $[M][L]^2 [T]^{-2}$
- **Power**: $[M][L]^2 [T]^{-3}$
- **Pressure**: $[M][L]^{-1}[T]^{-2}$
- **Frequency**: $[T]^{-1}$

Equations must be dimensionally homogeneous. Adding quantities of differing dimensions is a fatal `BLOCKER`.

---

## 3. Monotonicity Protocols

When a simulation models an unambiguous single-variable physical relation:
- **Orbital Period vs Semi-Major Axis**: $T \propto a^{3/2} \implies \frac{\partial T}{\partial a} > 0$ (strictly increasing).
- **Projectile Max Height vs Angle**: $\frac{\partial H}{\partial \theta} > 0$ for $\theta \in [0^\circ, 90^\circ]$.
- **Ohm's Law**: $I = V/R \implies \frac{\partial I}{\partial V} > 0$ and $\frac{\partial I}{\partial R} < 0$.

Automated tests in Gate G1/G3 will take finite derivative samples across the variable domain to verify that the monotonicity sign never flips due to numerical instability or formula errors.
