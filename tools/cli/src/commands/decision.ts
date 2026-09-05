import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { ProjectDecisionsSchema } from "@simharness/schemas";

export function listDecisions(): void {
  const rootDir = process.cwd();
  const filePath = path.join(rootDir, ".project", "decisions.yaml");

  if (!fs.existsSync(filePath)) {
    console.log("No decisions.yaml file found.");
    return;
  }

  const data = YAML.parse(fs.readFileSync(filePath, "utf-8"));
  console.log("\n📜 Persistent Decision Registry (.project/decisions.yaml):\n");

  for (const d of data.decisions || []) {
    const badge = d.status === "hard" ? "🔒 HARD" : d.status === "preferred" ? "💡 PREFERRED" : "❓ OPEN";
    console.log(`[${badge}] ${d.id}: ${d.title} (${d.category})`);
    console.log(`  Description: ${d.description}`);
    console.log(`  Rationale:   ${d.rationale}`);
    if (d.teacher_override) {
      console.log(`  Signed Override by ${d.teacher_override.approved_by}: ${d.teacher_override.rationale}`);
    }
    console.log();
  }
}

export function addDecision(options: {
  id?: string;
  title: string;
  status?: "hard" | "preferred" | "open";
  category?: "science" | "pedagogy" | "ui_ux" | "architecture" | "tooling" | "performance";
  description: string;
  rationale: string;
  approvedBy?: string;
  overrideRationale?: string;
}): void {
  const rootDir = process.cwd();
  const filePath = path.join(rootDir, ".project", "decisions.yaml");

  let data = { decisions: [] as any[] };
  if (fs.existsSync(filePath)) {
    data = YAML.parse(fs.readFileSync(filePath, "utf-8")) || data;
  }

  const nextId = options.id || `DEC-${(data.decisions.length + 1).toString().padStart(3, "0")}`;

  const newDecision: any = {
    id: nextId,
    title: options.title,
    status: options.status || "preferred",
    category: options.category || "architecture",
    description: options.description,
    rationale: options.rationale,
    date: new Date().toISOString().split("T")[0]
  };

  if (options.approvedBy && options.overrideRationale) {
    newDecision.teacher_override = {
      approved_by: options.approvedBy,
      rationale: options.overrideRationale,
      date: new Date().toISOString().split("T")[0]
    };
  }

  data.decisions.push(newDecision);
  ProjectDecisionsSchema.parse(data);

  fs.writeFileSync(filePath, YAML.stringify(data), "utf-8");
  console.log(`✅ Recorded decision [${newDecision.id}] ${newDecision.title} in .project/decisions.yaml`);
}
