import { z } from "zod";

export const BriefSchema = z.object({
  id: z.string(),
  title: z.string(),
  subject: z.enum(["physics", "chemistry", "biology", "mathematics", "astronomy", "engineering"]),
  topic: z.string(),
  target_grade_level: z.string(),
  teacher_idea: z.string(),
  core_phenomenon: z.string(),
  primary_learning_goal: z.string(),
  student_misconceptions: z.array(z.string()).default([]),
  constraints: z.array(z.string()).default([]),
  suggested_renderer: z.enum(["html5_canvas", "html5_svg", "webxr"]),
  created_at: z.string().datetime().optional()
});

export type BriefSpec = z.infer<typeof BriefSchema>;
