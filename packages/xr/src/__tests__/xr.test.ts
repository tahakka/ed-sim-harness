import { describe, it, expect } from "vitest";
import { XRSessionManager, XRProfiler, SpatialController } from "../index.js";
import { Vector3D } from "@simharness/core";

describe("@simharness/xr", () => {
  it("initializes session manager with fallback 2D mode", () => {
    const manager = new XRSessionManager();
    const state = manager.getState();
    expect(state.type).toBe("fallback-2d");
    expect(state.isActive).toBe(false);
  });

  it("calculates 90 FPS frame budget compliance in profiler", () => {
    const profiler = new XRProfiler(true); // WebXR mode
    profiler.beginFrame(0);
    profiler.beginFrame(11.0); // 11.0 ms elapsed -> ~90.9 FPS

    const metrics = profiler.getMetrics(25, 12000);
    expect(metrics.fps).toBeGreaterThanOrEqual(90);
    expect(metrics.isBudgetCompliant).toBe(true);
  });

  it("handles 6-DoF spatial grabbing of 3D targets", () => {
    const controller = new SpatialController();
    let movedPos: Vector3D | null = null;

    controller.registerTarget({
      id: "planet",
      position: new Vector3D(0, 1, -2),
      radius: 0.5,
      onGrabMove: (newPos) => {
        movedPos = newPos;
      }
    });

    // Move controller close to target and grab
    controller.updatePosition(0, 1, -2);
    controller.triggerGrab(true);
    expect(controller.isGrabbing).toBe(true);

    // Move controller by delta
    controller.updatePosition(0, 1.2, -2);
    expect(movedPos?.y).toBeCloseTo(1.2, 5);
  });
});
