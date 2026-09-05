import { z } from "zod";

export const DecisionStatusSchema = z.enum(["hard", "preferred", "open"]);

export const TeacherOverrideSchema = z.object({
  approved_by: z.string(),
  rationale: z.string(),
  date: z.string()
});

export const DecisionSchema = z.object({
  id: z.string(),
  title: z.string(),
  status: DecisionStatusSchema,
  category: z.enum(["science", "pedagogy", "ui_ux", "architecture", "tooling", "performance"]),
  description: z.string(),
  rationale: z.string(),
  date: z.string(),
  teacher_override: TeacherOverrideSchema.optional()
});

export const ProjectDecisionsSchema = z.object({
  decisions: z.array(DecisionSchema)
});

export const CurrentWorkSchema = z.object({
  phase: z.string(),
  active_task: z.string(),
  completed_tasks: z.array(z.string()).default([]),
  pending_tasks: z.array(z.string()).default([]),
  blockers: z.array(z.string()).default([]),
  timestamp: z.string()
});

export const ProjectMetaSchema = z.object({
  name: z.string(),
  version: z.string(),
  description: z.string().optional(),
  active_project: z.string().nullable(),
  platform_targets: z.array(z.string()),
  repository_mode: z.enum(["monorepo", "standalone"]).default("monorepo")
});

export type Decision = z.infer<typeof DecisionSchema>;
export type ProjectDecisions = z.infer<typeof ProjectDecisionsSchema>;
export type CurrentWork = z.infer<typeof CurrentWorkSchema>;
export type ProjectMeta = z.infer<typeof ProjectMetaSchema>;
