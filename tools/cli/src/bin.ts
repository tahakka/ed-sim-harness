#!/usr/bin/env node
import { Command } from "commander";
import { createNewProject } from "./commands/new.js";
import { planProject } from "./commands/plan.js";
import { addContextFile, inspectContext, buildContextSnippet } from "./commands/context.js";
import { listDecisions, addDecision } from "./commands/decision.js";
import { validateProject } from "./commands/validate.js";
import { runScienceTests, runBrowserTests } from "./commands/test.js";
import { captureVisualBaseline } from "./commands/visual.js";
import { auditUI } from "./commands/audit.js";
import { inspectDeps } from "./commands/deps.js";
import { inspectAsset } from "./commands/asset.js";
import { measurePerformance } from "./commands/performance.js";
import { generateRelease } from "./commands/release.js";
import { showStatus } from "./commands/status.js";
import { switchProject, listProjects } from "./commands/switch.js";
import { runDoctor } from "./commands/doctor.js";

const program = new Command();

program
  .name("simharness")
  .description("Teacher Simulation Harness CLI — authoring, validation, and release governance")
  .version("1.0.0");

// status
program
  .command("status")
  .description("Display current repository state, active project, and work progress from .project/")
  .action(showStatus);

// doctor
program
  .command("doctor")
  .description("Perform comprehensive health and environment diagnostics on repository, memory, specs, and packages")
  .option("--fix", "Attempt automatic remediation where possible")
  .action((options) => runDoctor(options));

// switch / use
program
  .command("switch <name>")
  .alias("use")
  .description("Switch active simulation focus and restore its project-specific state memory")
  .action((name) => switchProject(name));

// list / projects
program
  .command("list")
  .alias("projects")
  .description("List all golden simulations and user projects in the harness")
  .action(listProjects);

// new
program
  .command("new <name>")
  .description("Scaffold a new educational simulation project (from scratch or template)")
  .option("-t, --template <template>", "Template type: html5-2d-canvas, html5-svg, webxr-three", "html5-2d-canvas")
  .option("-b, --blank", "Scaffold minimal blank skeleton without template boilerplate", false)
  .action((name, options) => createNewProject(name, options.template, options.blank));

// plan
program
  .command("plan <name>")
  .description("Synthesize teacher interview into brief.yaml and draft specifications")
  .action(planProject);

// context
const contextCmd = program.command("context").description("Manage course pack materials, provenance, and LLM context");

contextCmd
  .command("add <file>")
  .description("Add raw course material (Markdown, PDF, DOCX, CSV) to active context pack")
  .action(addContextFile);

contextCmd
  .command("inspect")
  .description("Inspect active course pack sources, authority rankings, and conflicts")
  .action(inspectContext);

contextCmd
  .command("build")
  .description("Build targeted prompt snippet for coding agents")
  .requiredOption("--task <task>", "Task description for context generation")
  .action((options) => buildContextSnippet(options.task));

// decision
const decisionCmd = program.command("decision").description("Manage immutable project memory and architecture decisions");

decisionCmd
  .command("list")
  .description("List all recorded Hard, Preferred, and Open decisions")
  .action(listDecisions);

decisionCmd
  .command("add <title>")
  .description("Record an accepted or preferred decision")
  .option("-s, --status <status>", "hard | preferred | open", "preferred")
  .option("-c, --category <category>", "science | pedagogy | ui_ux | architecture | tooling | performance", "architecture")
  .requiredOption("-d, --desc <description>", "Description of the decision")
  .requiredOption("-r, --rationale <rationale>", "Rationale and consequences")
  .option("--approved-by <name>", "Teacher/Auditor name for signed override")
  .option("--override-rationale <rationale>", "Rationale for teacher override")
  .action((title, options) => {
    addDecision({
      title,
      status: options.status,
      category: options.category,
      description: options.desc,
      rationale: options.rationale,
      approvedBy: options.approvedBy,
      overrideRationale: options.overrideRationale
    });
  });

// validate
program
  .command("validate [name]")
  .description("Execute validation gates G0 through G7 on project specifications")
  .action((name) => validateProject(name));

// test
const testCmd = program.command("test").description("Run automated unit, scientific, and browser test suites");

testCmd
  .command("science")
  .description("Execute numerical benchmarks, invariants, and monotonicity tests")
  .action(runScienceTests);

testCmd
  .command("browser")
  .description("Execute Playwright browser, UI, and layout verification tests")
  .action(runBrowserTests);

// visual
const visualCmd = program.command("visual").description("Manage visual regression testing and screenshot baselines");

visualCmd
  .command("capture [name]")
  .description("Capture baseline screenshots across responsive viewports")
  .action((name) => captureVisualBaseline(name));

// audit
const auditCmd = program.command("audit").description("Audit UI/UX and architectural heuristics");

auditCmd
  .command("ui [name]")
  .description("Audit >=70% phenomenon area, <=5 persistent controls, and <=1 persistent panel")
  .action((name) => auditUI(name));

// deps
const depsCmd = program.command("deps").description("Audit dependencies against harness policies");

depsCmd
  .command("inspect [name]")
  .description("Inspect dependencies and verify conformance to native Web API first policy")
  .action((name) => inspectDeps(name));

// asset
const assetCmd = program.command("asset").description("Inspect 3D models and media assets");

assetCmd
  .command("inspect <file>")
  .description("Inspect 3D model (glTF/GLB), image, or audio for budget conformance")
  .action(inspectAsset);

// performance
program
  .command("performance")
  .description("Measure frame rate, frame budget (60 FPS / 90 FPS), and memory allocations")
  .option("--xr", "Measure WebXR 90 FPS target profile")
  .action((options) => measurePerformance(options.xr));

// release
program
  .command("release [name]")
  .description("Execute full G7 Release Audit and compile release certification report")
  .action((name) => generateRelease(name));

program.parse(process.argv);
