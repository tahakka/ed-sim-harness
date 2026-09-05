import { describe, it, expect } from "vitest";
import { LayoutManager } from "../layout/layout-manager.js";

describe("@simharness/ui", () => {
  it("computes viewport phenomenon area ratio and validates 70% constraint", () => {
    const manager = new LayoutManager(0.70);

    // Case 1: 1920x1080 screen with 1920x800 phenomenon (area = 1,536,000 / 2,073,600 = 74.07%) -> COMPLIANT
    const metrics1 = manager.calculateMetrics(1920, 1080, 1920, 800);
    expect(metrics1.areaRatio).toBeGreaterThanOrEqual(0.70);
    expect(metrics1.isCompliant).toBe(true);

    // Case 2: 1920x1080 screen with large panel squeezing phenomenon to 1000x600 (area = 600,000 / 2,073,600 = 28.9%) -> NON-COMPLIANT
    const metrics2 = manager.calculateMetrics(1920, 1080, 1000, 600);
    expect(metrics2.areaRatio).toBeLessThan(0.70);
    expect(metrics2.isCompliant).toBe(false);
  });

  it("handles student vs teacher mode toggling cleanly", () => {
    const manager = new LayoutManager();
    expect(manager.getMode()).toBe("student");

    manager.toggleMode();
    expect(manager.getMode()).toBe("teacher");

    manager.toggleMode();
    expect(manager.getMode()).toBe("student");
  });
});
