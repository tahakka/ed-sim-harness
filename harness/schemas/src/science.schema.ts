import { z } from "zod";

export const VariableTypeSchema = z.enum(["independent", "dependent", "constant", "parameter"]);

export const VariableSchema = z.object({
  id: z.string(),
  name: z.string(),
  symbol: z.string(),
  unit: z.string(),
  dimensions: z.object({
    M: z.number().default(0), // Mass
    L: z.number().default(0), // Length
    T: z.number().default(0), // Time
    I: z.number().default(0), // Current
    Theta: z.number().default(0), // Temperature
    N: z.number().default(0), // Amount of substance
    J: z.number().default(0)  // Luminous intensity
  }).optional(),
  type: VariableTypeSchema,
  default_value: z.number(),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional(),
  description: z.string()
});

export const InvariantSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(["conservation_energy", "conservation_momentum", "conservation_charge", "conservation_mass", "custom"]),
  expression: z.string(), // Evaluatable or descriptive
  tolerance_percent: z.number().default(0.5)
});

export const BenchmarkSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  inputs: z.record(z.string(), z.number()),
  expected_outputs: z.record(z.string(), z.number()),
  tolerance_percent: z.number().default(1.0)
});

export const MonotonicityRuleSchema = z.object({
  id: z.string(),
  independent_var: z.string(),
  dependent_var: z.string(),
  relation: z.enum(["strictly_increasing", "strictly_decreasing", "non_decreasing", "non_increasing"]),
  domain_range: z.tuple([z.number(), z.number()]).optional()
});

export const BoundaryConditionSchema = z.object({
  variable: z.string(),
  condition: z.string(),
  expected_state: z.string()
});

export const ScienceSpecSchema = z.object({
  domain: z.string(),
  governing_equations: z.array(z.object({
    id: z.string(),
    name: z.string(),
    latex: z.string(),
    description: z.string()
  })),
  variables: z.array(VariableSchema).min(1),
  invariants: z.array(InvariantSchema).default([]),
  benchmarks: z.array(BenchmarkSchema).default([]),
  monotonicity_rules: z.array(MonotonicityRuleSchema).default([]),
  boundary_conditions: z.array(BoundaryConditionSchema).default([]),
  numerical_method: z.object({
    integrator: z.enum(["rk4", "velocity_verlet", "symplectic_euler", "analytical"]),
    dt_seconds: z.number().default(0.016),
    substeps: z.number().default(1),
    adaptive: z.boolean().default(false)
  })
});

export type Variable = z.infer<typeof VariableSchema>;
export type Invariant = z.infer<typeof InvariantSchema>;
export type Benchmark = z.infer<typeof BenchmarkSchema>;
export type MonotonicityRule = z.infer<typeof MonotonicityRuleSchema>;
export type ScienceSpec = z.infer<typeof ScienceSpecSchema>;
