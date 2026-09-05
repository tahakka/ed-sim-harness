import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

export function switchProject(projectName: string): void {
  const rootDir = process.cwd();
  const projectDir = path.join(rootDir, "projects", projectName);
  const goldenDir = path.join(rootDir, "examples", "golden", projectName);

  if (!fs.existsSync(projectDir) && !fs.existsSync(goldenDir)) {
    console.error(`Error: Project '${projectName}' does not exist.`);
    console.log("Available user projects in /projects/ or examples in /examples/golden/.");
    return;
  }

  // 1. Update active_project in .project/project.yaml
  const projectYamlPath = path.join(rootDir, ".project", "project.yaml");
  let currentActive = "";
  if (fs.existsSync(projectYamlPath)) {
    const projMeta = YAML.parse(fs.readFileSync(projectYamlPath, "utf-8"));
    currentActive = projMeta.active_project;
    projMeta.active_project = projectName;
    fs.writeFileSync(projectYamlPath, YAML.stringify(projMeta), "utf-8");
  }

  // 2. Manage state in .project/current-work.yaml
  const currentWorkPath = path.join(rootDir, ".project", "current-work.yaml");
  if (fs.existsSync(currentWorkPath)) {
    const work = YAML.parse(fs.readFileSync(currentWorkPath, "utf-8")) || {};
    if (!work.projects_history) {
      work.projects_history = {};
    }

    // Save current project state if active
    if (currentActive && currentActive !== projectName) {
      work.projects_history[currentActive] = {
        phase: work.phase,
        active_task: work.active_task,
        completed_tasks: work.completed_tasks || [],
        pending_tasks: work.pending_tasks || [],
        timestamp: new Date().toISOString()
      };
    }

    // Restore target project state if previously saved, or initialize
    if (work.projects_history[projectName]) {
      const saved = work.projects_history[projectName];
      work.phase = saved.phase;
      work.active_task = saved.active_task;
      work.completed_tasks = saved.completed_tasks;
      work.pending_tasks = saved.pending_tasks;
      work.timestamp = new Date().toISOString();
    } else {
      work.phase = "Active Development";
      work.active_task = `Switched focus to simulation: ${projectName}`;
      work.timestamp = new Date().toISOString();
    }

    fs.writeFileSync(currentWorkPath, YAML.stringify(work), "utf-8");
  }

  console.log(`\n🔀 Switched active simulation focus to: '${projectName}'`);
  console.log(`📁 Project path: ${fs.existsSync(projectDir) ? projectDir : goldenDir}`);
  console.log(`⚙️  Restored project-specific state and task memory.`);
}

export function listProjects(): void {
  const rootDir = process.cwd();
  const projectsDir = path.join(rootDir, "projects");
  const goldenDir = path.join(rootDir, "examples", "golden");

  const projectYamlPath = path.join(rootDir, ".project", "project.yaml");
  let active = "";
  if (fs.existsSync(projectYamlPath)) {
    active = YAML.parse(fs.readFileSync(projectYamlPath, "utf-8"))?.active_project || "";
  }

  console.log("\n📁 SIMULATION PROJECTS IN HARNESS:\n");

  console.log("🌟 Golden Examples:");
  if (fs.existsSync(goldenDir)) {
    const goldens = fs.readdirSync(goldenDir);
    for (const g of goldens) {
      const isCurrent = g === active ? "👉 [ACTIVE]" : "  ";
      console.log(`  ${isCurrent} ${g} (examples/golden/${g})`);
    }
  }

  console.log("\n🧪 User Projects:");
  if (fs.existsSync(projectsDir)) {
    const projects = fs.readdirSync(projectsDir).filter((f) => fs.statSync(path.join(projectsDir, f)).isDirectory());
    if (projects.length === 0) {
      console.log("  _No user projects created yet. Use 'simharness new <name>' to scaffold one._");
    } else {
      for (const p of projects) {
        const isCurrent = p === active ? "👉 [ACTIVE]" : "  ";
        console.log(`  ${isCurrent} ${p} (projects/${p})`);
      }
    }
  }

  console.log("\nUse 'simharness switch <name>' to switch active project context.\n");
}
