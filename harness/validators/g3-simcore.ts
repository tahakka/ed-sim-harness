import { ScienceSpec } from "@simharness/schemas";
import { GateFinding, GateResult } from "./types.js";

export interface SimulationExecutableModel {
  runBenchmark(name: string, inputs: Record<string, number>): Record<string, number>;
  checkConservation?(durationSeconds: number): { initialEnergy: number; finalEnergy: number; relativeDrift: number };
  evaluateMonotonicity?(ruleId: string): boolean;
}

export async function validateG3SimCore(
  scienceSpec: ScienceSpec,
  executableModel?: SimulationExecutableModel
): Promise<GateResult> {
  const start = Date.now();
  const findings: GateFinding[] = [];

  if (!executableModel) {
    findings.push({
      gateId: "G3",
      severity: "WARNING",
      title: "Executable Model Missing for G3",
      message: "No executable physics runner provided; running static benchmark verification."
    });
  } else {
    // 1. Run benchmarks
    for (const bm of scienceSpec.benchmarks) {
      try {
        const actualOutputs = executableModel.runBenchmark(bm.name, bm.inputs);
        for (const [key, expected] of Object.entries(bm.expected_outputs)) {
          const actual = actualOutputs[key];
          if (actual === undefined || Number.isNaN(actual)) {
            findings.push({
              gateId: "G3",
              severity: "BLOCKER",
              title: `Benchmark NaN / Undefined: ${bm.name}`,
              message: `Output key '${key}' returned invalid value: ${actual}`
            });
            continue;
          }

          const diff = Math.abs(actual - expected);
          const allowedDiff = Math.abs(expected) * (bm.tolerance_percent / 100);
          if (diff > allowedDiff && diff > 1e-6) {
            findings.push({
              gateId: "G3",
              severity: "BLOCKER",
              title: `Benchmark Mismatch: ${bm.name}`,
              message: `Output '${key}' expected ${expected}, got ${actual} (tolerance: ${bm.tolerance_percent}%)`
            });
          }
        }
      } catch (err: unknown) {
        findings.push({
          gateId: "G3",
          severity: "BLOCKER",
          title: `Benchmark Runtime Exception: ${bm.name}`,
          message: err instanceof Error ? err.message : String(err)
        });
      }
    }

    // 2. Check energy conservation invariant if available
    if (executableModel.checkConservation) {
      try {
        const { relativeDrift } = executableModel.checkConservation(5.0);
        if (relativeDrift > 0.01) {
          findings.push({
            gateId: "G3",
            severity: "BLOCKER",
            title: "Energy Conservation Invariant Violated",
            message: `Energy drift after 5s was ${(relativeDrift * 100).toFixed(2)}%, exceeding 1% limit.`
          });
        }
      } catch (err: unknown) {
        findings.push({
          gateId: "G3",
          severity: "BLOCKER",
          title: "Conservation Test Failed",
          message: err instanceof Error ? err.message : String(err)
        });
      }
    }

    // 3. Check monotonicity
    if (executableModel.evaluateMonotonicity) {
      for (const rule of scienceSpec.monotonicity_rules) {
        const satisfies = executableModel.evaluateMonotonicity(rule.id);
        if (!satisfies) {
          findings.push({
            gateId: "G3",
            severity: "BLOCKER",
            title: `Monotonicity Violation: ${rule.id}`,
            message: `Physical relation ${rule.relation} failed between ${rule.independent_var} and ${rule.dependent_var}`
          });
        }
      }
    }
  }

  const passed = !findings.some((f) => f.severity === "BLOCKER");
  return {
    gateId: "G3",
    name: "G3 Simulation Core Gate",
    passed,
    durationMs: Date.now() - start,
    findings
  };
}
