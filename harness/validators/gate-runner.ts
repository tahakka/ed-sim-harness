import { validateG0Requirements } from "./g0-requirements.js";
import { validateG1Science } from "./g1-science.js";
import { validateG2Pedagogy } from "./g2-pedagogy.js";
import { validateG3SimCore, SimulationExecutableModel } from "./g3-simcore.js";
import { validateG4Interaction } from "./g4-interaction.js";
import { validateG5Visual } from "./g5-visual.js";
import { validateG6Performance, PerformanceMetricsInput } from "./g6-performance.js";
import { generateReleaseCertification, formatReleaseReportMarkdown } from "./g7-release.js";
import { GateResult, ReleaseCertification } from "./types.js";
import { ScienceSpec } from "@simharness/schemas";

export interface ProjectSpecsPayload {
  simulationSpec?: unknown;
  scienceSpec?: unknown;
  pedagogySpec?: unknown;
  interactionSpec?: unknown;
  visualSpec?: unknown;
  executableModel?: SimulationExecutableModel;
  performanceMetrics?: PerformanceMetricsInput;
  teacherOverrides?: Array<{ approved_by: string; rationale: string; date: string; decision_id?: string }>;
}

export async function runAllGates(specs: ProjectSpecsPayload): Promise<ReleaseCertification> {
  const results: GateResult[] = [];

  // G0
  if (specs.simulationSpec) {
    results.push(await validateG0Requirements(specs.simulationSpec));
  }

  // G1
  if (specs.scienceSpec) {
    results.push(await validateG1Science(specs.scienceSpec));
  }

  // G2
  if (specs.pedagogySpec) {
    results.push(await validateG2Pedagogy(specs.pedagogySpec));
  }

  // G3
  if (specs.scienceSpec) {
    results.push(await validateG3SimCore(specs.scienceSpec as ScienceSpec, specs.executableModel));
  }

  // G4
  if (specs.interactionSpec) {
    results.push(await validateG4Interaction(specs.interactionSpec));
  }

  // G5
  if (specs.visualSpec) {
    results.push(await validateG5Visual(specs.visualSpec));
  }

  // G6
  if (specs.performanceMetrics) {
    results.push(await validateG6Performance(specs.performanceMetrics));
  }

  // G7
  return generateReleaseCertification(results, specs.teacherOverrides);
}

export * from "./types.js";
export * from "./g0-requirements.js";
export * from "./g1-science.js";
export * from "./g2-pedagogy.js";
export * from "./g3-simcore.js";
export * from "./g4-interaction.js";
export * from "./g5-visual.js";
export * from "./g6-performance.js";
export * from "./g7-release.js";
