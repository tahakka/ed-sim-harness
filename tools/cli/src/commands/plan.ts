import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { BriefSchema } from "@simharness/schemas";

export function planProject(name: string): void {
  const rootDir = process.cwd();
  const projectDir = path.join(rootDir, "projects", name);
  const specsDir = fs.existsSync(projectDir) ? path.join(projectDir, "specs") : path.join(rootDir, ".project");

  if (!fs.existsSync(specsDir)) {
    fs.mkdirSync(specsDir, { recursive: true });
  }

  const briefPath = path.join(specsDir, "brief.yaml");

  if (!fs.existsSync(briefPath)) {
    const defaultBrief = {
      id: `brief-${name}`,
      title: `${name.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}`,
      subject: "physics",
      topic: "Core Physical Principles",
      target_grade_level: "High School (Grades 11-12)",
      teacher_idea: "Initial conceptual idea from teacher interview.",
      core_phenomenon: "Main observable behavior in the phenomenon viewport.",
      primary_learning_goal: "Understand the relationship between independent and dependent variables.",
      student_misconceptions: [
        "Common misconception to address through guided inquiry"
      ],
      constraints: [
        "Direct manipulation must be provided for primary interactive element",
        "Maintain >= 70% viewport area for phenomenon"
      ],
      suggested_renderer: "html5_canvas",
      created_at: new Date().toISOString()
    };

    fs.writeFileSync(briefPath, YAML.stringify(defaultBrief), "utf-8");
    console.log(`✅ Created initial brief.yaml at: ${briefPath}`);
  } else {
    try {
      const content = YAML.parse(fs.readFileSync(briefPath, "utf-8"));
      BriefSchema.parse(content);
      console.log(`✅ Existing brief.yaml is valid at: ${briefPath}`);
    } catch (err: unknown) {
      console.error(`❌ brief.yaml validation error:`, err instanceof Error ? err.message : String(err));
    }
  }
}
