export type GateSeverity = "BLOCKER" | "WARNING" | "INFO";

export interface GateFinding {
  gateId: "G0" | "G1" | "G2" | "G3" | "G4" | "G5" | "G6" | "G7";
  severity: GateSeverity;
  title: string;
  message: string;
  file?: string;
  details?: Record<string, unknown>;
}

export interface GateResult {
  gateId: "G0" | "G1" | "G2" | "G3" | "G4" | "G5" | "G6" | "G7";
  name: string;
  passed: boolean;
  durationMs: number;
  findings: GateFinding[];
}

export interface ReleaseCertification {
  timestamp: string;
  overallPassed: boolean;
  gateResults: GateResult[];
  blockerCount: number;
  warningCount: number;
  infoCount: number;
  teacherOverrides: Array<{
    approved_by: string;
    rationale: string;
    date: string;
    decision_id?: string;
  }>;
}
