import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import YAML from "yaml";
import {
  ProjectMetaSchema,
  ProjectDecisionsSchema,
  CurrentWorkSchema,
  SimulationSpecSchema,
  ScienceSpecSchema,
  PedagogySpecSchema,
  InteractionSpecSchema,
  VisualSpecSchema,
  ValidationSpecSchema
} from "../../../../harness/schemas/src/index.js";

export interface DiagnosticItem {
  category: string;
  name: string;
  status: "OK" | "WARN" | "FAIL";
  message: string;
  remediation?: string;
}

export interface DoctorReport {
  passed: boolean;
  totalChecks: number;
  okCount: number;
  warnCount: number;
  failCount: number;
  items: DiagnosticItem[];
}

export async function runDoctor(options: { fix?: boolean } = {}): Promise<DoctorReport> {
  const rootDir = process.cwd();
  const items: DiagnosticItem[] = [];

  const check = (
    category: string,
    name: string,
    condition: boolean,
    successMsg: string,
    failMsg: string,
    remediation?: string,
    isWarning: boolean = false
  ) => {
    if (condition) {
      items.push({ category, name, status: "OK", message: successMsg });
    } else {
      items.push({
        category,
        name,
        status: isWarning ? "WARN" : "FAIL",
        message: failMsg,
        remediation
      });
    }
  };

  // 1. Toolchain & Runtime Environment
  const nodeVer = process.version;
  const majorNode = parseInt(nodeVer.replace(/^v/, "").split(".")[0], 10);
  check(
    "Toolchain",
    "Node.js Version",
    majorNode >= 18,
    `Node.js ${nodeVer} detected (>= 18 required)`,
    `Node.js ${nodeVer} detected. Version 18+ is required, 20+ recommended.`,
    "Please upgrade Node.js using nvm, fnm, or official installer."
  );

  let pnpmInstalled = false;
  let pnpmVer = "";
  try {
    pnpmVer = execSync("pnpm -v", { encoding: "utf-8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    pnpmInstalled = true;
  } catch {
    // Check if pnpm-lock or pnpm-workspace exists
    if (fs.existsSync(path.join(rootDir, "pnpm-workspace.yaml"))) {
      pnpmInstalled = true;
      pnpmVer = "workspace configured";
    }
  }

  check(
    "Toolchain",
    "pnpm Package Manager",
    pnpmInstalled,
    `pnpm detected (${pnpmVer || "active"})`,
    "pnpm is not detected in PATH",
    "Install pnpm globally via 'npm install -g pnpm' or 'corepack enable'.",
    true
  );

  const gitExists = fs.existsSync(path.join(rootDir, ".git"));
  check(
    "Toolchain",
    "Git Repository",
    gitExists,
    "Git repository initialized",
    "Directory is not a Git repository",
    "Run 'git init' to enable versioning and baseline diffing."
  );

  // 2. Harness Governance & Policies
  const harnessYamlExists = fs.existsSync(path.join(rootDir, "harness.yaml"));
  check(
    "Governance",
    "Harness Configuration",
    harnessYamlExists,
    "harness.yaml found",
    "harness.yaml missing from repository root",
    "Create harness.yaml with gate definitions and authority settings."
  );

  const agentPolicyExists = fs.existsSync(path.join(rootDir, "AGENT_POLICY.md"));
  check(
    "Governance",
    "Agent Policy",
    agentPolicyExists,
    "AGENT_POLICY.md found",
    "AGENT_POLICY.md missing",
    "Ensure AGENT_POLICY.md exists to constrain autonomous coding agents."
  );

  const agentBootstrapExists = fs.existsSync(path.join(rootDir, "AGENT_BOOTSTRAP.md"));
  check(
    "Governance",
    "Agent Bootstrap Guide",
    agentBootstrapExists,
    "AGENT_BOOTSTRAP.md found",
    "AGENT_BOOTSTRAP.md missing",
    "Ensure AGENT_BOOTSTRAP.md exists for agent onboarding."
  );

  // 3. Stateful Project Memory (.project/)
  const projectDir = path.join(rootDir, ".project");
  const projectDirExists = fs.existsSync(projectDir);
  check(
    "Memory",
    ".project/ Directory",
    projectDirExists,
    ".project/ directory exists",
    ".project/ directory missing",
    "Run 'simharness new <name>' or scaffold the .project directory."
  );

  let activeProjectName: string | null = null;

  if (projectDirExists) {
    // project.yaml
    const projectYamlPath = path.join(projectDir, "project.yaml");
    if (fs.existsSync(projectYamlPath)) {
      try {
        const raw = YAML.parse(fs.readFileSync(projectYamlPath, "utf-8"));
        const parsed = ProjectMetaSchema.safeParse(raw);
        if (parsed.success) {
          activeProjectName = parsed.data.active_project;
          check(
            "Memory",
            "project.yaml Schema",
            true,
            `project.yaml valid (active: ${activeProjectName ?? "none"})`,
            ""
          );
        } else {
          check(
            "Memory",
            "project.yaml Schema",
            false,
            "",
            `project.yaml schema error: ${parsed.error.issues.map((i) => i.message).join(", ")}`,
            "Check required fields in .project/project.yaml (name, version, platform_targets)."
          );
        }
      } catch (err: any) {
        check(
          "Memory",
          "project.yaml Parsing",
          false,
          "",
          `Failed to parse project.yaml: ${err.message}`,
          "Fix YAML syntax in .project/project.yaml."
        );
      }
    } else {
      check(
        "Memory",
        "project.yaml Existence",
        false,
        "",
        ".project/project.yaml is missing",
        "Create .project/project.yaml to declare repository target."
      );
    }

    // current-work.yaml
    const currentWorkPath = path.join(projectDir, "current-work.yaml");
    if (fs.existsSync(currentWorkPath)) {
      try {
        const raw = YAML.parse(fs.readFileSync(currentWorkPath, "utf-8"));
        const parsed = CurrentWorkSchema.safeParse(raw);
        check(
          "Memory",
          "current-work.yaml Schema",
          parsed.success,
          `current-work.yaml valid (phase: ${raw.phase || "active"})`,
          `current-work.yaml schema error: ${parsed.error?.issues.map((i) => i.message).join(", ")}`,
          "Ensure current-work.yaml has phase, active_task, timestamp."
        );
      } catch (err: any) {
        check(
          "Memory",
          "current-work.yaml Parsing",
          false,
          "",
          `Failed to parse current-work.yaml: ${err.message}`,
          "Fix YAML syntax in .project/current-work.yaml."
        );
      }
    } else {
      check(
        "Memory",
        "current-work.yaml Existence",
        false,
        "",
        ".project/current-work.yaml missing",
        "Create .project/current-work.yaml to preserve task continuity.",
        true
      );
    }

    // decisions.yaml
    const decisionsPath = path.join(projectDir, "decisions.yaml");
    if (fs.existsSync(decisionsPath)) {
      try {
        const raw = YAML.parse(fs.readFileSync(decisionsPath, "utf-8"));
        const parsed = ProjectDecisionsSchema.safeParse(raw);
        check(
          "Memory",
          "decisions.yaml Schema",
          parsed.success,
          `decisions.yaml valid (${raw.decisions?.length || 0} decisions recorded)`,
          `decisions.yaml schema error: ${parsed.error?.issues.map((i) => i.message).join(", ")}`,
          "Fix decision entry formatting in .project/decisions.yaml."
        );
      } catch (err: any) {
        check(
          "Memory",
          "decisions.yaml Parsing",
          false,
          "",
          `Failed to parse decisions.yaml: ${err.message}`,
          "Fix YAML syntax in .project/decisions.yaml."
        );
      }
    }

    // Check active project exists
    if (activeProjectName) {
      const activeProjPath1 = path.join(rootDir, "projects", activeProjectName);
      const activeProjPath2 = path.join(rootDir, "examples", "golden", activeProjectName);
      const exists = fs.existsSync(activeProjPath1) || fs.existsSync(activeProjPath2);
      check(
        "Memory",
        "Active Project Target",
        exists,
        `Active project '${activeProjectName}' found in workspace`,
        `Active project '${activeProjectName}' not found in projects/ or examples/golden/`,
        `Run 'simharness switch <valid-name>' or 'simharness list' to select a valid project.`
      );
    }
  }

  // 4. Golden Simulations Canonical Specs Verification
  const goldenDir = path.join(rootDir, "examples", "golden");
  if (fs.existsSync(goldenDir)) {
    const simulations = fs
      .readdirSync(goldenDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);

    for (const sim of simulations) {
      const specsPath = path.join(goldenDir, sim, "specs");
      const hasSpecs = fs.existsSync(specsPath);

      check(
        "Golden Specs",
        `${sim} specs/ directory`,
        hasSpecs,
        `Specs folder found for ${sim}`,
        `Specs folder missing in ${sim}`,
        `Create specs/ directory with canonical specifications.`
      );

      if (hasSpecs) {
        const validateSpecFile = (filename: string, schema: any, label: string) => {
          const filePath = path.join(specsPath, filename);
          if (!fs.existsSync(filePath)) {
            check(
              "Golden Specs",
              `${sim} ${filename}`,
              false,
              "",
              `Missing required spec: ${filename} in ${sim}`,
              `Create ${filename} matching canonical schema.`
            );
            return;
          }
          try {
            const content = YAML.parse(fs.readFileSync(filePath, "utf-8"));
            const res = schema.safeParse(content);
            check(
              "Golden Specs",
              `${sim} ${filename}`,
              res.success,
              `${filename} conforms to ${label}`,
              `Invalid ${filename}: ${res.error?.issues.map((i: any) => `${i.path.join(".")}: ${i.message}`).join("; ")}`,
              `Update ${filename} to satisfy Zod schema.`
            );
          } catch (e: any) {
            check(
              "Golden Specs",
              `${sim} ${filename}`,
              false,
              "",
              `Syntax error in ${filename}: ${e.message}`,
              `Fix YAML formatting in ${filePath}`
            );
          }
        };

        validateSpecFile("simulation.yaml", SimulationSpecSchema, "SimulationSpec");
        validateSpecFile("science.yaml", ScienceSpecSchema, "ScienceSpec");
        validateSpecFile("pedagogy.yaml", PedagogySpecSchema, "PedagogySpec");
        validateSpecFile("interaction.yaml", InteractionSpecSchema, "InteractionSpec");
        validateSpecFile("visual.yaml", VisualSpecSchema, "VisualSpec");
        validateSpecFile("validation.yaml", ValidationSpecSchema, "ValidationSpec");
      }
    }
  }

  // 5. Workspace Packages Check
  const requiredPackages = [
    { rel: "packages/core", name: "@simharness/core" },
    { rel: "packages/ui", name: "@simharness/ui" },
    { rel: "packages/graph", name: "@simharness/graph" },
    { rel: "packages/xr", name: "@simharness/xr" },
    { rel: "tools/cli", name: "simharness-cli" },
    { rel: "course-packs", name: "course-packs" },
    { rel: "templates/html5-2d-canvas", name: "template: canvas-2d" },
    { rel: "templates/html5-svg", name: "template: svg" },
    { rel: "templates/webxr-three", name: "template: webxr" },
    { rel: "templates/blank", name: "template: blank" }
  ];

  for (const pkg of requiredPackages) {
    const pkgPath = path.join(rootDir, pkg.rel);
    check(
      "Packages",
      pkg.name,
      fs.existsSync(pkgPath),
      `${pkg.name} exists in ${pkg.rel}`,
      `${pkg.name} missing from ${pkg.rel}`,
      `Ensure workspace package at ${pkg.rel} is present.`
    );
  }

  // Calculate totals
  const totalChecks = items.length;
  const okCount = items.filter((i) => i.status === "OK").length;
  const warnCount = items.filter((i) => i.status === "WARN").length;
  const failCount = items.filter((i) => i.status === "FAIL").length;
  const passed = failCount === 0;

  // Render output
  console.log("\n🩺 SIMHARNESS DOCTOR — System & Workspace Diagnostics\n");

  let currentCategory = "";
  for (const item of items) {
    if (item.category !== currentCategory) {
      currentCategory = item.category;
      console.log(`\n📌 [${currentCategory.toUpperCase()}]`);
    }

    let badge = "✅";
    if (item.status === "WARN") badge = "⚠️ ";
    if (item.status === "FAIL") badge = "❌";

    console.log(`  ${badge} ${item.name}: ${item.message}`);
    if (item.status !== "OK" && item.remediation) {
      console.log(`     💡 Fix: ${item.remediation}`);
    }
  }

  console.log("\n" + "=".repeat(60));
  if (passed) {
    console.log(`✨ ALL SYSTEMS HEALTHY! (${okCount}/${totalChecks} checks passed, ${warnCount} warnings)`);
    console.log("   Harness is certified and ready for autonomous coding agent operations.\n");
  } else {
    console.log(`🛑 DOCTOR FOUND ${failCount} BLOCKING ISSUE(S)! (${okCount} passed, ${warnCount} warnings)`);
    console.log("   Please resolve the blockers above before deploying or certifying simulations.\n");
  }

  return {
    passed,
    totalChecks,
    okCount,
    warnCount,
    failCount,
    items
  };
}
