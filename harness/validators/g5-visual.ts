import { VisualSpecSchema } from "@simharness/schemas";
import { GateFinding, GateResult } from "./types.js";

export async function validateG5Visual(visualData: unknown): Promise<GateResult> {
  const start = Date.now();
  const findings: GateFinding[] = [];

  const parseResult = VisualSpecSchema.safeParse(visualData);
  if (!parseResult.success) {
    for (const issue of parseResult.error.issues) {
      findings.push({
        gateId: "G5",
        severity: "BLOCKER",
        title: "Visual Schema Error",
        message: `${issue.path.join(".")}: ${issue.message}`,
        file: "visual.yaml"
      });
    }
  } else {
    const spec = parseResult.data;

    // 1. Phenomenon area check
    if (spec.viewport_budget.min_phenomenon_area_percent < 70) {
      findings.push({
        gateId: "G5",
        severity: "BLOCKER",
        title: "Phenomenon Viewport Below 70%",
        message: `Configured phenomenon area (${spec.viewport_budget.min_phenomenon_area_percent}%) violates the >= 70% rule.`,
        file: "visual.yaml"
      });
    }

    // 2. Persistent panels check
    if (spec.viewport_budget.max_persistent_panels > 1) {
      findings.push({
        gateId: "G5",
        severity: "BLOCKER",
        title: "Too Many Persistent Panels",
        message: `Persistent panels (${spec.viewport_budget.max_persistent_panels}) exceed the maximum limit of 1.`,
        file: "visual.yaml"
      });
    }

    // 3. Visual vector fidelity
    for (const vec of spec.visual_vectors) {
      if (vec.pixels_per_unit <= 0) {
        findings.push({
          gateId: "G5",
          severity: "BLOCKER",
          title: "Invalid Vector Visual Scale",
          message: `Vector '${vec.physical_quantity}' scale must be positive, got ${vec.pixels_per_unit}`,
          file: "visual.yaml"
        });
      }
    }
  }

  const passed = !findings.some((f) => f.severity === "BLOCKER");
  return {
    gateId: "G5",
    name: "G5 Visual & Accessibility Gate",
    passed,
    durationMs: Date.now() - start,
    findings
  };
}
