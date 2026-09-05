import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

export function inspectDeps(projectName?: string): void {
  const rootDir = process.cwd();
  console.log("\n📦 Inspecting simulation dependencies...\n");

  const harnessConfigPath = path.join(rootDir, "harness.yaml");
  let allowedDeps: string[] = ["@simharness/core", "@simharness/ui", "@simharness/graph", "@simharness/xr", "three"];

  if (fs.existsSync(harnessConfigPath)) {
    const config = YAML.parse(fs.readFileSync(harnessConfigPath, "utf-8"));
    allowedDeps = config.allowed_dependencies?.runtime || allowedDeps;
  }

  const pkgPaths = [
    path.join(rootDir, "package.json"),
    projectName ? path.join(rootDir, "projects", projectName, "package.json") : null
  ].filter(Boolean) as string[];

  let unapprovedFound = false;

  for (const p of pkgPaths) {
    if (fs.existsSync(p)) {
      const pkg = JSON.parse(fs.readFileSync(p, "utf-8"));
      const deps = Object.keys(pkg.dependencies || {});
      console.log(`Checking: ${path.relative(rootDir, p)}`);

      for (const dep of deps) {
        if (!allowedDeps.includes(dep)) {
          console.log(`  ⚠️  UNAPPROVED DEPENDENCY: '${dep}'`);
          console.log(`     -> Principle: Prefer Native Browser APIs or @simharness/* shared packages before adding external npm libraries.`);
          unapprovedFound = true;
        } else {
          console.log(`  ✅ ${dep} (Approved)`);
        }
      }
    }
  }

  if (!unapprovedFound) {
    console.log("\n🎉 Clean dependency profile! All packages comply with harness dependency policies.");
  }
}
