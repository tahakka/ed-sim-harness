import { describe, it, expect } from "vitest";
import { runDoctor } from "../commands/doctor.js";

describe("simharness doctor", () => {
  it("runs full diagnostic audit and reports zero blocker failures in healthy repo", async () => {
    const report = await runDoctor();
    expect(report.totalChecks).toBeGreaterThan(30);
    expect(report.failCount).toBe(0);
    expect(report.passed).toBe(true);

    const categories = new Set(report.items.map((i) => i.category));
    expect(categories.has("Toolchain")).toBe(true);
    expect(categories.has("Governance")).toBe(true);
    expect(categories.has("Memory")).toBe(true);
    expect(categories.has("Golden Specs")).toBe(true);
    expect(categories.has("Packages")).toBe(true);
  });
});
