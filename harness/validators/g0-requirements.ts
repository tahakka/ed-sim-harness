import { SimulationSpecSchema } from "@simharness/schemas";
import { GateFinding, GateResult } from "./types.js";

export async function validateG0Requirements(specData: unknown): Promise<GateResult> {
  const start = Date.now();
  const findings: GateFinding[] = [];

  const parseResult = SimulationSpecSchema.safeParse(specData);
  if (!parseResult.success) {
    for (const issue of parseResult.error.issues) {
      findings.push({
        gateId: "G0",
        severity: "BLOCKER",
        title: "Specification Schema Error",
        message: `${issue.path.join(".")}: ${issue.message}`,
        file: "simulation.yaml"
      });
    }
  } else {
    const spec = parseResult.data;
    if (spec.learning_objectives.length < 1) {
      findings.push({
        gateId: "G0",
        severity: "BLOCKER",
        title: "Missing Learning Objectives",
        message: "Simulation must define at least one explicit learning objective",
        file: "simulation.yaml"
      });
    }
    if (spec.description.length < 20) {
      findings.push({
        gateId: "G0",
        severity: "WARNING",
        title: "Description Brief",
        message: "Simulation description should provide comprehensive context for students",
        file: "simulation.yaml"
      });
    }
  }

  const passed = !findings.some((f) => f.severity === "BLOCKER");
  return {
    gateId: "G0",
    name: "G0 Requirements Gate",
    passed,
    durationMs: Date.now() - start,
    findings
  };
}
