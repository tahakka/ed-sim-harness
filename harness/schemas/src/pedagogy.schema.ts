import { z } from "zod";

export const ScaffoldingStageSchema = z.object({
  id: z.string(),
  title: z.string(),
  instruction: z.string(),
  active_variables: z.array(z.string()),
  goal: z.string(),
  success_criteria: z.string()
});

export const MisconceptionInterventionSchema = z.object({
  id: z.string(),
  misconception: z.string(),
  trigger_condition: z.string(),
  intervention_text: z.string()
});

export const PedagogySpecSchema = z.object({
  cognitive_load_strategy: z.enum(["progressive_disclosure", "guided_exploration", "open_inquiry"]).default("progressive_disclosure"),
  target_audience: z.object({
    grade_level: z.string(),
    prior_knowledge: z.array(z.string()).default([])
  }),
  scaffolding_stages: z.array(ScaffoldingStageSchema).default([]),
  misconceptions: z.array(MisconceptionInterventionSchema).default([]),
  default_student_view: z.object({
    max_visible_controls: z.number().max(5).default(4),
    show_graph_default: z.boolean().default(false),
    allow_direct_manipulation: z.boolean().default(true)
  }),
  teacher_mode_features: z.array(z.string()).default([
    "numerical_readout",
    "energy_drift_monitor",
    "pause_step_controls",
    "variable_override"
  ])
});

export type ScaffoldingStage = z.infer<typeof ScaffoldingStageSchema>;
export type MisconceptionIntervention = z.infer<typeof MisconceptionInterventionSchema>;
export type PedagogySpec = z.infer<typeof PedagogySpecSchema>;
