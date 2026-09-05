import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

export function showStatus(): void {
  const rootDir = process.cwd();
  console.log("\n================ SIMHARNESS SYSTEM STATUS ================");

  // 1. Project Meta
  const projectYaml = path.join(rootDir, ".project", "project.yaml");
  if (fs.existsSync(projectYaml)) {
    const meta = YAML.parse(fs.readFileSync(projectYaml, "utf-8"));
    console.log(`Harness Name:   ${meta.name}`);
    console.log(`Active Project: ${meta.active_project || "(none selected)"}`);
    console.log(`Platforms:      ${meta.platform_targets?.join(", ")}`);
  }

  // 2. Current Work
  const currentWorkYaml = path.join(rootDir, ".project", "current-work.yaml");
  if (fs.existsSync(currentWorkYaml)) {
    const work = YAML.parse(fs.readFileSync(currentWorkYaml, "utf-8"));
    console.log(`\nCurrent Phase:  ${work.phase}`);
    console.log(`Active Task:    ${work.active_task}`);
    console.log(`Completed:      ${work.completed_tasks?.length || 0} tasks`);
    console.log(`Pending:        ${work.pending_tasks?.length || 0} tasks`);
    if (work.blockers?.length > 0) {
      console.log(`🚨 BLOCKERS:     ${work.blockers.join(", ")}`);
    } else {
      console.log(`Blockers:       None`);
    }
  }

  // 3. Decisions Summary
  const decisionsYaml = path.join(rootDir, ".project", "decisions.yaml");
  if (fs.existsSync(decisionsYaml)) {
    const dec = YAML.parse(fs.readFileSync(decisionsYaml, "utf-8"));
    const hard = dec.decisions?.filter((d: any) => d.status === "hard").length || 0;
    const pref = dec.decisions?.filter((d: any) => d.status === "preferred").length || 0;
    const open = dec.decisions?.filter((d: any) => d.status === "open").length || 0;
    console.log(`\nDecisions:      ${hard} Hard (accepted), ${pref} Preferred, ${open} Open`);
  }

  console.log("=========================================================\n");
}
