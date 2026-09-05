import { describe, it, expect } from "vitest";
import { runAllGates, formatReleaseReportMarkdown } from "../index.js";

describe("Gate Runner & Validators", () => {
  it("passes G0-G5 for compliant specifications and benchmarks", async () => {
    const cert = await runAllGates({
      simulationSpec: {
        id: "sim-test-01",
        title: "Test Simulation",
        subject: "physics",
        topic: "Kinematics",
        target_grade_level: "Grade 11",
        renderer: "html5_canvas",
        description: "A comprehensive test simulation explaining projectile motion under gravity.",
        learning_objectives: ["Understand parabolic paths"],
        status: "in_development"
      },
      scienceSpec: {
        domain: "mechanics",
        governing_equations: [
          { id: "eq1", name: "Kinematics", latex: "x = vt", description: "Linear distance" }
        ],
        variables: [
          { id: "v", name: "Speed", symbol: "v", unit: "m/s", type: "independent", default_value: 10, description: "Speed" },
          { id: "t", name: "Time", symbol: "t", unit: "s", type: "independent", default_value: 2, description: "Time" },
          { id: "x", name: "Distance", symbol: "x", unit: "m", type: "dependent", default_value: 20, description: "Distance" }
        ],
        invariants: [
          { id: "inv1", name: "Test Invariant", type: "conservation_energy", expression: "E=const", tolerance_percent: 0.5 }
        ],
        benchmarks: [
          {
            id: "bm1",
            name: "Simple Travel",
            inputs: { v: 10, t: 2 },
            expected_outputs: { x: 20 },
            tolerance_percent: 1.0
          }
        ],
        monotonicity_rules: [
          { id: "mono1", independent_var: "v", dependent_var: "x", relation: "strictly_increasing" }
        ],
        numerical_method: {
          integrator: "analytical",
          dt_seconds: 0.016
        }
      },
      pedagogySpec: {
        target_audience: { grade_level: "Grade 11" },
        default_student_view: { max_visible_controls: 3, show_graph_default: false },
        misconceptions: [
          { id: "m1", misconception: "Speed is constant always", trigger_condition: "a != 0", intervention_text: "Acceleration changes velocity" }
        ]
      },
      interactionSpec: {
        layer1_immediate_controls: [
          { id: "c1", label: "Speed", type: "slider", binds_to: "v", order: 1 }
        ],
        direct_manipulation: [
          { entity_id: "car", interaction_type: "drag_2d", affects_variable: "x" }
        ]
      },
      visualSpec: {
        viewport_budget: { min_phenomenon_area_percent: 75, max_persistent_panels: 1 },
        color_system: { primary_token: "#2563eb", surface_token: "#fff", canvas_background: "#f0f0f0" },
        coordinate_system: {
          origin: "bottom_left",
          x_axis: { label: "Distance", unit: "m", positive_direction: "right" },
          y_axis: { label: "Height", unit: "m", positive_direction: "up" }
        }
      },
      executableModel: {
        runBenchmark: (_name, inputs) => ({ x: (inputs.v ?? 0) * (inputs.t ?? 0) }),
        checkConservation: () => ({ initialEnergy: 100, finalEnergy: 100, relativeDrift: 0 }),
        evaluateMonotonicity: () => true
      }
    });

    expect(cert.overallPassed).toBe(true);
    expect(cert.blockerCount).toBe(0);

    const report = formatReleaseReportMarkdown(cert);
    expect(report).toContain("✅ PASSED RELEASE AUDIT");
  });
});
