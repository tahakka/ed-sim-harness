import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

export function createNewProject(name: string, templateType: string = "html5-2d-canvas"): void {
  const rootDir = process.cwd();
  const templateDir = path.join(rootDir, "templates", templateType);
  const targetDir = path.join(rootDir, "projects", name);

  if (!fs.existsSync(templateDir)) {
    console.error(`Error: Template '${templateType}' not found in ${templateDir}`);
    console.log("Available templates: html5-2d-canvas, html5-svg, webxr-three");
    process.exit(1);
  }

  if (fs.existsSync(targetDir)) {
    console.error(`Error: Project '${name}' already exists at ${targetDir}`);
    process.exit(1);
  }

  // Copy template files recursively
  fs.cpSync(templateDir, targetDir, { recursive: true });

  // Update target package.json
  const pkgPath = path.join(targetDir, "package.json");
  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));
    pkg.name = `@simharness/project-${name}`;
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2), "utf-8");
  }

  // Update active_project in .project/project.yaml
  const projectYamlPath = path.join(rootDir, ".project", "project.yaml");
  if (fs.existsSync(projectYamlPath)) {
    const projMeta = YAML.parse(fs.readFileSync(projectYamlPath, "utf-8"));
    projMeta.active_project = name;
    fs.writeFileSync(projectYamlPath, YAML.stringify(projMeta), "utf-8");
  }

  // Update .project/current-work.yaml
  const currentWorkPath = path.join(rootDir, ".project", "current-work.yaml");
  if (fs.existsSync(currentWorkPath)) {
    const work = YAML.parse(fs.readFileSync(currentWorkPath, "utf-8"));
    work.active_task = `Scaffolded simulation project '${name}'`;
    work.completed_tasks.push(`Created project ${name} from template ${templateType}`);
    work.timestamp = new Date().toISOString();
    fs.writeFileSync(currentWorkPath, YAML.stringify(work), "utf-8");
  }

  console.log(`✅ Successfully created new simulation '${name}' from template '${templateType}'!`);
  console.log(`📁 Location: ${targetDir}`);
  console.log(`⚙️  Active project set to: ${name}`);
}
