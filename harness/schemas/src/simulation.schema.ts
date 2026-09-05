import { z } from "zod";

export const SimulationSpecSchema = z.object({
  id: z.string(),
  title: z.string(),
  version: z.string().default("1.0.0"),
  subject: z.enum(["physics", "chemistry", "biology", "mathematics", "astronomy", "engineering"]),
  topic: z.string(),
  target_grade_level: z.string(),
  renderer: z.enum(["html5_canvas", "html5_svg", "webxr"]),
  learning_objectives: z.array(z.string()).min(1, "At least one learning objective is required"),
  description: z.string(),
  authors: z.array(z.string()).default([]),
  status: z.enum(["draft", "in_development", "validation_ready", "released"]).default("draft"),
  created_at: z.string().optional()
});

export type SimulationSpec = z.infer<typeof SimulationSpecSchema>;
