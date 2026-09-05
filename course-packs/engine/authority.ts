export type AuthorityRank =
  | "approved_teacher_decisions"
  | "curriculum_scope_authority"
  | "teacher_materials"
  | "validated_scientific_references"
  | "harness_defaults"
  | "llm_general_knowledge";

export const AuthorityWeights: Record<AuthorityRank, number> = {
  approved_teacher_decisions: 60,
  curriculum_scope_authority: 50,
  teacher_materials: 40,
  validated_scientific_references: 30,
  harness_defaults: 20,
  llm_general_knowledge: 10
};

export interface ConflictResolution {
  claim: string;
  sourceAuthority: AuthorityRank;
  scientificTruth: string;
  resolution: "override_with_scientific_truth" | "accept_pedagogical_simplification" | "pending_teacher_review";
  rationale: string;
}

export class AuthorityResolver {
  static resolveConflict(
    teacherClaim: string,
    scientificTruth: string,
    isPedagogicalSimplification: boolean = false,
    teacherOverrideRationale?: string
  ): ConflictResolution {
    if (isPedagogicalSimplification && teacherOverrideRationale) {
      return {
        claim: teacherClaim,
        sourceAuthority: "approved_teacher_decisions",
        scientificTruth,
        resolution: "accept_pedagogical_simplification",
        rationale: `Accepted teacher simplification: ${teacherOverrideRationale}`
      };
    }

    // Default scientific guardrail: scientific truth takes precedence over informal materials
    return {
      claim: teacherClaim,
      sourceAuthority: "teacher_materials",
      scientificTruth,
      resolution: "override_with_scientific_truth",
      rationale: "Scientific law cannot be overridden by unapproved notes or teacher materials."
    };
  }
}
