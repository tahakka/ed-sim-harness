import { GateResult, ReleaseCertification } from "./types.js";

export function generateReleaseCertification(
  gateResults: GateResult[],
  teacherOverrides: Array<{ approved_by: string; rationale: string; date: string; decision_id?: string }> = []
): ReleaseCertification {
  let blockerCount = 0;
  let warningCount = 0;
  let infoCount = 0;

  for (const res of gateResults) {
    for (const finding of res.findings) {
      if (finding.severity === "BLOCKER") blockerCount++;
      else if (finding.severity === "WARNING") warningCount++;
      else if (finding.severity === "INFO") infoCount++;
    }
  }

  const overallPassed = blockerCount === 0;

  return {
    timestamp: new Date().toISOString(),
    overallPassed,
    gateResults,
    blockerCount,
    warningCount,
    infoCount,
    teacherOverrides
  };
}

export function formatReleaseReportMarkdown(cert: ReleaseCertification): string {
  const statusBadge = cert.overallPassed ? "✅ PASSED RELEASE AUDIT" : "❌ RELEASE BLOCKED";

  const rows = cert.gateResults
    .map((g) => `| **${g.gateId}** | ${g.name} | ${g.passed ? "✅ Pass" : "❌ Fail"} | ${g.findings.length} findings | ${g.durationMs}ms |`)
    .join("\n");

  const findingsList = cert.gateResults
    .flatMap((g) => g.findings)
    .map((f) => `- **[${f.severity}] [${f.gateId}] ${f.title}**: ${f.message}${f.file ? ` (*${f.file}*)` : ""}`)
    .join("\n");

  const overridesList =
    cert.teacherOverrides.length > 0
      ? cert.teacherOverrides
          .map((o) => `- **Approved by**: ${o.approved_by} on ${o.date}\n  *Rationale*: ${o.rationale}`)
          .join("\n")
      : "_None recorded_";

  return `
# Simulation Release Certification Report

**Status**: ${statusBadge}  
**Audit Timestamp**: ${cert.timestamp}  
**Summary**: ${cert.blockerCount} Blockers, ${cert.warningCount} Warnings, ${cert.infoCount} Info

---

## Gate Results Summary

| Gate | Name | Status | Findings | Duration |
| :--- | :--- | :--- | :--- | :--- |
${rows}

---

## Findings Log

${findingsList || "_No findings recorded across all gates. Outstanding clean bill of health!_"}

---

## Teacher Overrides & Signed Disclosures

${overridesList}
`.trim();
}
