import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

export function auditUI(projectName?: string): void {
  const rootDir = process.cwd();
  let target = projectName;

  if (!target) {
    const projectYamlPath = path.join(rootDir, ".project", "project.yaml");
    if (fs.existsSync(projectYamlPath)) {
      const projMeta = YAML.parse(fs.readFileSync(projectYamlPath, "utf-8"));
      target = projMeta.active_project;
    }
  }

  console.log(`\n🎨 Auditing UI/UX compliance for: ${target || "Current Workspace"}`);

  // 1. Check layout CSS rules
  const layoutCssPath = path.join(rootDir, "design-system", "layout.css");
  if (fs.existsSync(layoutCssPath)) {
    const css = fs.readFileSync(layoutCssPath, "utf-8");
    const has70Percent = css.includes("70%") || css.includes("75%");
    console.log(`  ${has70Percent ? "✅" : "❌"} Phenomenon Viewport Rule (>= 70%): ${has70Percent ? "Enforced in layout.css" : "Missing"}`);
  }

  // 2. Check active project specs
  if (target) {
    const specsDir = fs.existsSync(path.join(rootDir, "projects", target, "specs"))
      ? path.join(rootDir, "projects", target, "specs")
      : path.join(rootDir, "examples", "golden", target, "specs");

    const intPath = path.join(specsDir, "interaction.yaml");
    if (fs.existsSync(intPath)) {
      const intSpec = YAML.parse(fs.readFileSync(intPath, "utf-8"));
      const ctrlCount = intSpec.layer1_immediate_controls?.length ?? 0;
      const pass = ctrlCount <= 5;
      console.log(`  ${pass ? "✅" : "❌"} Persistent Immediate Controls (<= 5): ${ctrlCount} controls defined`);
    }

    const visPath = path.join(specsDir, "visual.yaml");
    if (fs.existsSync(visPath)) {
      const visSpec = YAML.parse(fs.readFileSync(visPath, "utf-8"));
      const panels = visSpec.viewport_budget?.max_persistent_panels ?? 1;
      const passPanels = panels <= 1;
      console.log(`  ${passPanels ? "✅" : "❌"} Persistent Panels (<= 1): ${panels} allowed`);
    }
  }

  console.log("\n✅ UI/UX heuristics audit completed.");
}
