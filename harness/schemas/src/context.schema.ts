import { z } from "zod";

export const ContextAuthorityRankSchema = z.enum([
  "approved_teacher_decisions",
  "curriculum_scope_authority",
  "teacher_materials",
  "validated_scientific_references",
  "harness_defaults",
  "llm_general_knowledge"
]);

export const ContextSourceItemSchema = z.object({
  id: z.string(),
  filename: z.string(),
  format: z.enum(["markdown", "pdf", "docx", "txt", "yaml", "csv"]),
  authority: ContextAuthorityRankSchema,
  purpose: z.enum(["curriculum_goal", "phenomenon_description", "numerical_data", "student_instructions", "misconception_source"]),
  provenance: z.string(),
  checksum: z.string().optional(),
  extracted_at: z.string().optional()
});

export const ContextConflictSchema = z.object({
  id: z.string(),
  subject_claim: z.string(),
  source_authority: ContextAuthorityRankSchema,
  scientific_truth: z.string(),
  resolution: z.enum(["override_with_scientific_truth", "accept_pedagogical_simplification", "pending_teacher_review"]),
  rationale: z.string()
});

export const ContextPackManifestSchema = z.object({
  pack_id: z.string(),
  title: z.string(),
  domain: z.string(),
  version: z.string().default("1.0.0"),
  inherits_from: z.string().optional(),
  sources: z.array(ContextSourceItemSchema),
  conflicts: z.array(ContextConflictSchema).default([]),
  normalized_entities: z.object({
    learning_goals: z.array(z.string()).default([]),
    key_formulas: z.array(z.string()).default([]),
    misconceptions: z.array(z.string()).default([]),
    suggested_ranges: z.record(z.string(), z.tuple([z.number(), z.number()])).default({})
  })
});

export type ContextPackManifest = z.infer<typeof ContextPackManifestSchema>;
export type ContextConflict = z.infer<typeof ContextConflictSchema>;
