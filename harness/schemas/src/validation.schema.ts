import { z } from "zod";

export const GateSeveritySchema = z.enum(["BLOCKER", "WARNING", "INFO"]);

export const ValidationGateConfigSchema = z.object({
  id: z.enum(["G0", "G1", "G2", "G3", "G4", "G5", "G6", "G7"]),
  name: z.string(),
  required: z.boolean().default(true),
  thresholds: z.record(z.string(), z.any()).default({})
});

export const ValidationSpecSchema = z.object({
  simulation_id: z.string(),
  enabled_gates: z.array(z.enum(["G0", "G1", "G2", "G3", "G4", "G5", "G6", "G7"])),
  science_tests: z.object({
    run_conservation_checks: z.boolean().default(true),
    run_boundary_tests: z.boolean().default(true),
    run_monotonicity_tests: z.boolean().default(true),
    max_energy_drift_percent: z.number().default(0.5)
  }),
  ui_tests: z.object({
    enforce_70_percent_phenomenon: z.boolean().default(true),
    max_persistent_controls: z.number().default(5),
    check_wcag_contrast: z.boolean().default(true),
    check_keyboard_accessibility: z.boolean().default(true)
  }),
  performance_tests: z.object({
    min_fps: z.number().default(60),
    max_memory_mb: z.number().default(150),
    max_bundle_size_kb: z.number().default(500)
  }),
  webxr_tests: z.object({
    target_fps: z.number().default(90),
    max_frame_time_ms: z.number().default(11.1),
    max_draw_calls: z.number().default(100),
    max_triangles: z.number().default(50000)
  }).optional()
});

export type ValidationSpec = z.infer<typeof ValidationSpecSchema>;
