import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { runAllGates } from "../../../../harness/validators/index.js";

export async function validateProject(projectName?: string, _specificGates?: string[]): Promise<boolean> {
  const rootDir = process.cwd();
  let targetProject = projectName;

  if (!targetProject) {
    const projectYamlPath = path.join(rootDir, ".project", "project.yaml");
    if (fs.existsSync(projectYamlPath)) {
      const projMeta = YAML.parse(fs.readFileSync(projectYamlPath, "utf-8"));
      targetProject = projMeta.active_project;
    }
  }

  if (!targetProject) {
    console.error("Error: No target project specified and no active_project found in .project/project.yaml.");
    return false;
  }

  const projectDir = path.join(rootDir, "projects", targetProject);
  const specsDir = fs.existsSync(path.join(projectDir, "specs"))
    ? path.join(projectDir, "specs")
    : path.join(rootDir, "examples", "golden", targetProject, "specs");

  if (!fs.existsSync(specsDir)) {
    console.error(`Error: Specs directory not found for '${targetProject}' in: ${specsDir}`);
    return false;
  }

  console.log(`\n🔍 Running validation gates on project: ${targetProject}`);
  console.log(`📁 Specs path: ${specsDir}\n`);

  const readYaml = (file: string) => {
    const p = path.join(specsDir, file);
    return fs.existsSync(p) ? YAML.parse(fs.readFileSync(p, "utf-8")) : undefined;
  };

  const simSpec = readYaml("simulation.yaml");
  const sciSpec = readYaml("science.yaml");
  const pedSpec = readYaml("pedagogy.yaml");
  const intSpec = readYaml("interaction.yaml");
  const visSpec = readYaml("visual.yaml");

  // Load teacher overrides if any
  const decisionsPath = path.join(rootDir, ".project", "decisions.yaml");
  let teacherOverrides: any[] = [];
  if (fs.existsSync(decisionsPath)) {
    const decData = YAML.parse(fs.readFileSync(decisionsPath, "utf-8"));
    teacherOverrides = (decData.decisions || [])
      .filter((d: any) => d.teacher_override)
      .map((d: any) => ({ ...d.teacher_override, decision_id: d.id }));
  }

  const cert = await runAllGates({
    simulationSpec: simSpec,
    scienceSpec: sciSpec,
    pedagogySpec: pedSpec,
    interactionSpec: intSpec,
    visualSpec: visSpec,
    teacherOverrides
  });

  // Print results
  for (const gate of cert.gateResults) {
    const icon = gate.passed ? "✅" : "❌";
    console.log(`${icon} [${gate.gateId}] ${gate.name} (${gate.durationMs}ms)`);
    for (const f of gate.findings) {
      const sevIcon = f.severity === "BLOCKER" ? "🛑" : f.severity === "WARNING" ? "⚠️ " : "ℹ️ ";
      console.log(`   ${sevIcon} [${f.severity}] ${f.title}: ${f.message}`);
    }
  }

  console.log("\n------------------------------------------------");
  if (cert.overallPassed) {
    console.log(`🎉 ALL GATES PASSED! Ready for deployment. (${cert.warningCount} warnings, ${cert.infoCount} info)`);
  } else {
    console.log(`🛑 VALIDATION FAILED: ${cert.blockerCount} Blocker(s) must be resolved before release.`);
  }

  return cert.overallPassed;
}
