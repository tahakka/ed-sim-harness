import { describe, it, expect } from "vitest";
import {
  Vector2D,
  Vector3D,
  rk4Step,
  velocityVerlet2D,
  StandardDimensions,
  multiplyDimensions,
  areDimensionsEqual,
  formatQuantity,
  HistoryManager
} from "../index.js";

describe("@simharness/core", () => {
  it("computes 2D and 3D vector operations correctly", () => {
    const v1 = new Vector2D(3, 4);
    expect(v1.mag()).toBe(5);
    const v2 = v1.normalize();
    expect(v2.mag()).toBeCloseTo(1, 6);

    const u = new Vector3D(1, 0, 0);
    const v = new Vector3D(0, 1, 0);
    const cross = u.cross(v);
    expect(cross.x).toBe(0);
    expect(cross.y).toBe(0);
    expect(cross.z).toBe(1);
  });

  it("integrates exponential decay dy/dt = -y via RK4 accurately", () => {
    let y = [1.0]; // y(0) = 1
    const dt = 0.1;
    let t = 0;
    const derivative = (_t: number, state: readonly number[]) => [-(state[0] ?? 0)];

    for (let step = 0; step < 10; step++) {
      y = rk4Step(t, y, dt, derivative);
      t += dt;
    }

    // Analytical solution y(1.0) = e^(-1) ≈ 0.3678794
    const analytical = Math.exp(-1.0);
    expect(y[0]).toBeCloseTo(analytical, 5);
  });

  it("conserves mechanical energy in simple harmonic oscillator via Velocity-Verlet", () => {
    // SHO: a = -k/m * x. With m=1, k=1 -> a = -x
    const k = 1.0;
    const m = 1.0;
    let state = {
      pos: new Vector2D(1, 0), // x(0) = 1
      vel: new Vector2D(0, 0), // v(0) = 0
      accel: new Vector2D(-1, 0)
    };

    const initialEnergy = 0.5 * k * state.pos.magSq() + 0.5 * m * state.vel.magSq();
    const dt = 0.05;
    const getAccel = (pos: Vector2D) => new Vector2D(-pos.x * (k / m), 0);

    for (let step = 0; step < 200; step++) {
      state = velocityVerlet2D(state, dt, step * dt, getAccel);
    }

    const finalEnergy = 0.5 * k * state.pos.magSq() + 0.5 * m * state.vel.magSq();
    // Energy drift should be very small (< 0.1%)
    const relativeDrift = Math.abs(finalEnergy - initialEnergy) / initialEnergy;
    expect(relativeDrift).toBeLessThan(0.001);
  });

  it("verifies dimensional arithmetic: Force x Length = Energy", () => {
    // [Force] * [Length] = [Energy] -> [M L T^-2] * [L] = [M L^2 T^-2]
    const workDimensions = multiplyDimensions(StandardDimensions.Force, StandardDimensions.Length);
    expect(areDimensionsEqual(workDimensions, StandardDimensions.Energy)).toBe(true);
  });

  it("formats quantities with SI prefixes and symbols", () => {
    expect(formatQuantity(1500, "m", { usePrefix: true })).toBe("1.50 km");
    expect(formatQuantity(0.0025, "s", { usePrefix: true })).toBe("2.50 ms");
    expect(formatQuantity(42.5, "N")).toBe("42.50 N");
  });

  it("records and restores state in HistoryManager", () => {
    const history = new HistoryManager<{ x: number }>(50);
    history.record(0.0, { x: 0 });
    history.record(1.0, { x: 10 });
    history.record(2.0, { x: 20 });

    const stateAt1 = history.getStateAt(1.0);
    expect(stateAt1?.x).toBe(10);

    const stateAtMid = history.getStateAt(0.6);
    expect(stateAtMid?.x).toBe(10); // Closest to 1.0
  });
});
