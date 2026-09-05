import { describe, it, expect } from "vitest";
import {
  BriefSchema,
  SimulationSpecSchema,
  ScienceSpecSchema,
  PedagogySpecSchema,
  InteractionSpecSchema,
  VisualSpecSchema,
  ValidationSpecSchema,
  ContextPackManifestSchema,
  ProjectDecisionsSchema
} from "../index.js";

describe("Canonical Schemas Validation", () => {
  it("validates a complete brief", () => {
    const validBrief = {
      id: "brief-projectile-01",
      title: "Projectile Motion with Air Resistance",
      subject: "physics",
      topic: "Kinematics and Aerodynamics",
      target_grade_level: "High School (Grades 11-12)",
      teacher_idea: "Students often believe heavier objects fly further or air resistance is negligible.",
      core_phenomenon: "Trajectory of a launched cannonball with varying launch angle and air resistance.",
      primary_learning_goal: "Understand how launch angle and quadratic drag affect maximum range and trajectory symmetry.",
      student_misconceptions: ["Gravity acts forward during motion", "Optimal launch angle is always 45 degrees regardless of air drag"],
      suggested_renderer: "html5_canvas"
    };

    const parsed = BriefSchema.parse(validBrief);
    expect(parsed.id).toBe("brief-projectile-01");
    expect(parsed.suggested_renderer).toBe("html5_canvas");
  });

  it("validates simulation and science specs with invariants and monotonicity", () => {
    const science = {
      domain: "classical_mechanics",
      governing_equations: [
        {
          id: "eq-drag",
          name: "Quadratic Drag",
          latex: "F_d = \\frac{1}{2} C_d \\rho A v^2",
          description: "Aerodynamic resistance opposing velocity vector"
        }
      ],
      variables: [
        {
          id: "v0",
          name: "Initial Velocity",
          symbol: "v_0",
          unit: "m/s",
          type: "independent",
          default_value: 20,
          min: 1,
          max: 100,
          description: "Muzzle launch speed"
        }
      ],
      invariants: [
        {
          id: "inv-energy-vacuum",
          name: "Energy Conservation in Vacuum",
          type: "conservation_energy",
          expression: "E_k + E_p = const",
          tolerance_percent: 0.1
        }
      ],
      monotonicity_rules: [
        {
          id: "mono-range-v0",
          independent_var: "v0",
          dependent_var: "range",
          relation: "strictly_increasing"
        }
      ],
      numerical_method: {
        integrator: "rk4",
        dt_seconds: 0.01
      }
    };

    const parsedScience = ScienceSpecSchema.parse(science);
    expect(parsedScience.numerical_method.integrator).toBe("rk4");
    expect(parsedScience.monotonicity_rules[0]?.relation).toBe("strictly_increasing");
  });

  it("enforces UI heuristics in visual and interaction schemas", () => {
    const visual = {
      viewport_budget: {
        min_phenomenon_area_percent: 70,
        max_persistent_panels: 1
      },
      color_system: {
        primary_token: "#2563eb",
        surface_token: "#ffffff",
        canvas_background: "#f8fafc"
      },
      coordinate_system: {
        origin: "bottom_left",
        x_axis: { label: "Distance", unit: "m", positive_direction: "right" },
        y_axis: { label: "Height", unit: "m", positive_direction: "up" }
      }
    };

    const parsedVisual = VisualSpecSchema.parse(visual);
    expect(parsedVisual.viewport_budget.min_phenomenon_area_percent).toBeGreaterThanOrEqual(70);

    const interaction = {
      layer1_immediate_controls: [
        { id: "angle", label: "Angle", type: "slider", binds_to: "theta", order: 1 },
        { id: "fire", label: "Fire", type: "button", binds_to: "launch", order: 2 },
        { id: "reset", label: "Reset", type: "button", binds_to: "reset", order: 3 }
      ]
    };

    const parsedInteraction = InteractionSpecSchema.parse(interaction);
    expect(parsedInteraction.layer1_immediate_controls.length).toBeLessThanOrEqual(5);
  });
});
