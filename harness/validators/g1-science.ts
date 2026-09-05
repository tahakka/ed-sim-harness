import { ScienceSpecSchema } from "@simharness/schemas";
import { GateFinding, GateResult } from "./types.js";

export async function validateG1Science(scienceData: unknown): Promise<GateResult> {
  const start = Date.now();
  const findings: GateFinding[] = [];

  const parseResult = ScienceSpecSchema.safeParse(scienceData);
  if (!parseResult.success) {
    for (const issue of parseResult.error.issues) {
      findings.push({
        gateId: "G1",
        severity: "BLOCKER",
        title: "Science Schema Error",
        message: `${issue.path.join(".")}: ${issue.message}`,
        file: "science.yaml"
      });
    }
  } else {
    const spec = parseResult.data;

    // 1. Invariants check
    if (spec.invariants.length === 0) {
      findings.push({
        gateId: "G1",
        severity: "WARNING",
        title: "No Invariants Declared",
        message: "Consider declaring physical conservation laws (energy, momentum, charge) to ensure testability.",
        file: "science.yaml"
      });
    }

    // 2. Benchmarks check
    if (spec.benchmarks.length === 0) {
      findings.push({
        gateId: "G1",
        severity: "BLOCKER",
        title: "Missing Analytical Benchmarks",
        message: "At least one benchmark case with inputs and expected analytical outputs is required.",
        file: "science.yaml"
      });
    }

    // 3. Monotonicity check
    const varIds = new Set(spec.variables.map((v) => v.id));
    for (const rule of spec.monotonicity_rules) {
      if (!varIds.has(rule.independent_var)) {
        findings.push({
          gateId: "G1",
          severity: "BLOCKER",
          title: "Invalid Monotonicity Independent Variable",
          message: `Variable '${rule.independent_var}' referenced in monotonicity rule not found in variables list.`,
          file: "science.yaml"
        });
      }
    }

    // 4. Numerical Timestep check
    if (spec.numerical_method.dt_seconds > 0.1 || spec.numerical_method.dt_seconds <= 0) {
      findings.push({
        gateId: "G1",
        severity: "BLOCKER",
        title: "Invalid Timestep dt",
        message: `Timestep dt (${spec.numerical_method.dt_seconds}s) is unstable. Must be between 0.001s and 0.1s.`,
        file: "science.yaml"
      });
    }
  }

  const passed = !findings.some((f) => f.severity === "BLOCKER");
  return {
    gateId: "G1",
    name: "G1 Scientific Model Gate",
    passed,
    durationMs: Date.now() - start,
    findings
  };
}
