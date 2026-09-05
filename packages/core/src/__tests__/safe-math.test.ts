import { describe, it, expect, vi } from "vitest";
import {
  safeDivide,
  safeSqrt,
  safeInverseSquare,
  safeClamp,
  isFiniteNumber,
  sanitizeNumber,
  checkStateIntegrity,
  SimulationLoop
} from "../index.js";

describe("safe-math & simulation watchdog", () => {
  it("safely handles division by zero and near-zero values", () => {
    expect(safeDivide(10, 2)).toBe(5);
    expect(safeDivide(10, 0)).toBe(0);
    expect(safeDivide(10, 1e-15, -1)).toBe(-1);
    expect(safeDivide(NaN, 5)).toBe(0);
    expect(safeDivide(5, Infinity)).toBe(0);
  });

  it("safely handles square root of negative numbers and NaNs", () => {
    expect(safeSqrt(16)).toBe(4);
    expect(safeSqrt(-4)).toBe(0);
    expect(safeSqrt(-4, -99)).toBe(-99);
    expect(safeSqrt(NaN)).toBe(0);
  });

  it("applies Plummer softening to prevent inverse-square singularities", () => {
    // r = 0 should NOT be Infinity
    const atZero = safeInverseSquare(0, 1e-3);
    expect(Number.isFinite(atZero)).toBe(true);
    expect(atZero).toBe(1 / (1e-3 * 1e-3));

    // Normal distance should match 1/r^2 closely
    const atTen = safeInverseSquare(10, 1e-4);
    expect(atTen).toBeCloseTo(0.01, 4);
  });

  it("safely clamps values and guards against NaN bounds", () => {
    expect(safeClamp(5, 0, 10)).toBe(5);
    expect(safeClamp(-5, 0, 10)).toBe(0);
    expect(safeClamp(15, 0, 10)).toBe(10);
    expect(safeClamp(NaN, 0, 10)).toBe(0);
  });

  it("checks physical state integrity and detects NaNs", () => {
    const validState = { x: 10, y: 20, vx: -1.5, vy: 0.8 };
    const integrity1 = checkStateIntegrity(validState);
    expect(integrity1.isValid).toBe(true);
    expect(integrity1.invalidKeys).toHaveLength(0);

    const corruptedState = { x: 10, y: NaN, vx: Infinity, name: "projectile" };
    const integrity2 = checkStateIntegrity(corruptedState);
    expect(integrity2.isValid).toBe(false);
    expect(integrity2.invalidKeys).toEqual(["y", "vx"]);
  });

  it("catches errors in SimulationLoop without crashing or throwing", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const onErrorMock = vi.fn();

    let updates = 0;
    const loop = new SimulationLoop(
      () => {
        updates++;
        if (updates >= 2) {
          throw new Error("Simulated singularity divergence");
        }
      },
      () => {},
      {
        autoPauseOnError: true,
        onError: onErrorMock
      }
    );

    loop.stepOnce(0.016);
    expect(updates).toBe(1);
    expect(loop.getLastError()).toBeNull();

    // Second step will throw inside onUpdate
    loop.stepOnce(0.016);
    expect(updates).toBe(2);
    expect(loop.getLastError()).not.toBeNull();
    expect(loop.getLastError()?.message).toBe("Simulated singularity divergence");
    expect(onErrorMock).toHaveBeenCalledTimes(1);

    errorSpy.mockRestore();
  });
});
