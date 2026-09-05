import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { ContextNormalizer } from "../../../../course-packs/engine/normalizer.js";

export function addContextFile(filePath: string): void {
  const rootDir = process.cwd();
  const contextDir = path.join(rootDir, "course-packs", "active");
  if (!fs.existsSync(contextDir)) {
    fs.mkdirSync(contextDir, { recursive: true });
  }

  const manifestPath = path.join(contextDir, "context.yaml");
  let manifest = {
    pack_id: "active-course-pack",
    title: "Active Course Materials",
    domain: "physics",
    version: "1.0.0",
    sources: [] as any[],
    conflicts: [],
    normalized_entities: {
      learning_goals: [],
      key_formulas: [],
      misconceptions: [],
      suggested_ranges: {}
    }
  };

  if (fs.existsSync(manifestPath)) {
    try {
      manifest = YAML.parse(fs.readFileSync(manifestPath, "utf-8")) || manifest;
    } catch {
      // Use fallback
    }
  }

  const ext = path.extname(filePath).replace(".", "").toLowerCase();
  const baseName = path.basename(filePath);
  const targetFile = path.join(contextDir, baseName);

  if (fs.existsSync(filePath)) {
    fs.copyFileSync(filePath, targetFile);
  } else {
    fs.writeFileSync(targetFile, `# Context source: ${baseName}\n`, "utf-8");
  }

  manifest.sources.push({
    id: `src-${Date.now().toString().slice(-4)}`,
    filename: baseName,
    format: ext || "txt",
    authority: "teacher_materials",
    purpose: "curriculum_goal",
    provenance: `Imported via simharness context add: ${filePath}`,
    extracted_at: new Date().toISOString()
  });

  fs.writeFileSync(manifestPath, YAML.stringify(manifest), "utf-8");
  console.log(`✅ Ingested context file: ${baseName}`);
  console.log(`📋 Total sources in active course pack: ${manifest.sources.length}`);
}

export function inspectContext(): void {
  const rootDir = process.cwd();
  const coursePacksDir = path.join(rootDir, "course-packs");

  console.log("\n📚 AVAILABLE COURSE & CURRICULUM PACKS:\n");

  if (fs.existsSync(coursePacksDir)) {
    const packs = fs.readdirSync(coursePacksDir).filter((f) => {
      const p = path.join(coursePacksDir, f);
      return fs.statSync(p).isDirectory() && f !== "engine";
    });

    for (const p of packs) {
      const manifestPath = path.join(coursePacksDir, p, "context.yaml");
      let title = p;
      let sourcesCount = 0;

      if (fs.existsSync(manifestPath)) {
        try {
          const m = YAML.parse(fs.readFileSync(manifestPath, "utf-8"));
          title = m.title || p;
          sourcesCount = m.sources?.length || 0;
        } catch {}
      }

      console.log(`📁 [${p}] — ${title} (${sourcesCount} sources)`);
    }
  }

  console.log("\nUse 'simharness context build --task <task>' to query targeted unit snippets.\n");
}

export function buildContextSnippet(task: string): void {
  const rootDir = process.cwd();
  const coursePacksDir = path.join(rootDir, "course-packs");

  console.log(`\n🔍 Searching targeted curriculum unit for task: "${task}"...`);

  const matched = ContextNormalizer.findRelevantUnit(task, coursePacksDir);

  if (matched && matched.score > 0) {
    const goals = matched.entities.learning_goals.slice(0, 4);
    const formulas = matched.entities.key_formulas.slice(0, 4);
    const misconceptions = matched.entities.misconceptions.slice(0, 3);

    const promptSnippet = `
==================== TARGETED CURRICULUM CONTEXT ====================
Unit Matched:  ${matched.unitTitle} (Pack: ${matched.packId})
Source File:   ${path.relative(rootDir, matched.sourceFile)}
Keywords:      ${matched.matchedKeywords.join(", ")}
Relevance:     Score ${matched.score} (Isolated to this unit only — 0 token bloat)

📌 Learning Objectives / Hedef Kazanımlar:
${goals.length > 0 ? goals.map((g) => `  - ${g}`).join("\n") : "  - (Inherited from general curriculum standards)"}

⚡ Key Formulas & Physics Laws:
${formulas.length > 0 ? formulas.map((f) => `  - ${f}`).join("\n") : "  - (Standard kinematic / optical formulations)"}

⚠️ Common Misconceptions to Address:
${misconceptions.length > 0 ? misconceptions.map((m) => `  - ${m}`).join("\n") : "  - (Identify during teacher interview)"}

Authority Order: Approved Teacher Decisions > Curriculum > Teacher Material > Validated Reference > Harness Defaults > LLM
Rules: Phenomenon area >= 70%, persistent controls <= 5, persistent panels <= 1.
=====================================================================
`.trim();

    console.log(promptSnippet);
  } else {
    console.log(`ℹ️  No unit matched keywords in "${task}". Falling back to default harness standards.`);
    console.log(`Authority Order: Approved Teacher Decisions > Curriculum > Teacher Material > Validated Reference > Harness Defaults > LLM\n`);
  }
}
