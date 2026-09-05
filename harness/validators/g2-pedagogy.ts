import { PedagogySpecSchema } from "@simharness/schemas";
import { GateFinding, GateResult } from "./types.js";

export async function validateG2Pedagogy(pedagogyData: unknown): Promise<GateResult> {
  const start = Date.now();
  const findings: GateFinding[] = [];

  const parseResult = PedagogySpecSchema.safeParse(pedagogyData);
  if (!parseResult.success) {
    for (const issue of parseResult.error.issues) {
      findings.push({
        gateId: "G2",
        severity: "BLOCKER",
        title: "Pedagogy Schema Error",
        message: `${issue.path.join(".")}: ${issue.message}`,
        file: "pedagogy.yaml"
      });
    }
  } else {
    const spec = parseResult.data;

    if (spec.default_student_view.max_visible_controls > 5) {
      findings.push({
        gateId: "G2",
        severity: "BLOCKER",
        title: "Cognitive Load Violation",
        message: `Persistent controls count (${spec.default_student_view.max_visible_controls}) exceeds limit of 5. Move secondary controls to drawer.`,
        file: "pedagogy.yaml"
      });
    }

    if (spec.misconceptions.length === 0) {
      findings.push({
        gateId: "G2",
        severity: "WARNING",
        title: "No Misconceptions Documented",
        message: "Identifying student misconceptions helps guide targeted interactive feedback.",
        file: "pedagogy.yaml"
      });
    }
  }

  const passed = !findings.some((f) => f.severity === "BLOCKER");
  return {
    gateId: "G2",
    name: "G2 Pedagogy Gate",
    passed,
    durationMs: Date.now() - start,
    findings
  };
}
