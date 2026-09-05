import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

export interface NormalizedExtractedEntities {
  learning_goals: string[];
  key_formulas: string[];
  misconceptions: string[];
  suggested_ranges: Record<string, [number, number]>;
}

export interface UnitSearchResult {
  packId: string;
  unitTitle: string;
  gradeLevel?: string;
  sourceFile: string;
  matchedKeywords: string[];
  score: number;
  entities: NormalizedExtractedEntities;
  summaryText: string;
}

export class ContextNormalizer {
  static normalizeMarkdown(content: string): NormalizedExtractedEntities {
    const goals: string[] = [];
    const formulas: string[] = [];
    const misconceptions: string[] = [];
    const ranges: Record<string, [number, number]> = {};

    const lines = content.split("\n");
    let currentSection = "";

    const clean = (str: string) =>
      str
        .toLowerCase()
        .replace(/ı/g, "i")
        .replace(/ğ/g, "g")
        .replace(/ü/g, "u")
        .replace(/ş/g, "s")
        .replace(/ö/g, "o")
        .replace(/ç/g, "c");

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith("#")) {
        currentSection = clean(trimmed);
      } else if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
        const item = trimmed.replace(/^[-*]\s*/, "");
        if (currentSection.includes("goal") || currentSection.includes("objective") || currentSection.includes("kazanim")) {
          goals.push(item);
        } else if (currentSection.includes("misconception") || currentSection.includes("yanilgi") || currentSection.includes("hata")) {
          misconceptions.push(item);
        } else if (currentSection.includes("formula") || currentSection.includes("equation") || currentSection.includes("formul") || item.includes("=")) {
          formulas.push(item);
        }
      }
    }

    return {
      learning_goals: goals,
      key_formulas: formulas,
      misconceptions,
      suggested_ranges: ranges
    };
  }

  static parseRawFile(filePath: string): NormalizedExtractedEntities {
    const ext = path.extname(filePath).toLowerCase();
    if (!fs.existsSync(filePath)) {
      return { learning_goals: [], key_formulas: [], misconceptions: [], suggested_ranges: {} };
    }

    const content = fs.readFileSync(filePath, "utf-8");
    if (ext === ".md" || ext === ".txt") {
      return this.normalizeMarkdown(content);
    } else if (ext === ".yaml" || ext === ".yml") {
      try {
        const parsed = YAML.parse(content);
        return {
          learning_goals: parsed.learning_goals || [],
          key_formulas: parsed.key_formulas || [],
          misconceptions: parsed.misconceptions || [],
          suggested_ranges: parsed.suggested_ranges || {}
        };
      } catch {
        return { learning_goals: [], key_formulas: [], misconceptions: [], suggested_ranges: {} };
      }
    }

    return { learning_goals: [], key_formulas: [], misconceptions: [], suggested_ranges: {} };
  }

  /**
   * Search across all course-packs directories to find only the relevant unit
   * without loading the entire curriculum bank into agent context.
   */
  static findRelevantUnit(query: string, searchDir: string): UnitSearchResult | null {
    if (!fs.existsSync(searchDir)) return null;

    const keywords = query
      .toLowerCase()
      .replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ]/g, " ")
      .split(/\s+/)
      .filter((k) => k.length > 2);

    let bestResult: UnitSearchResult | null = null;
    let highestScore = 0;

    function walk(dir: string): void {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(fullPath);
        } else if (entry.isFile() && (entry.name.endsWith(".md") || entry.name === "context.yaml")) {
          const content = fs.readFileSync(fullPath, "utf-8");
          const lowerContent = content.toLowerCase();
          const lowerName = entry.name.toLowerCase();

          let score = 0;
          const matched: string[] = [];

          for (const kw of keywords) {
            if (lowerName.includes(kw)) {
              score += 10;
              matched.push(kw);
            }
            const occurrences = (lowerContent.match(new RegExp(kw, "g")) || []).length;
            if (occurrences > 0) {
              score += Math.min(occurrences, 5);
              if (!matched.includes(kw)) matched.push(kw);
            }
          }

          if (score > highestScore) {
            highestScore = score;
            const entities = ContextNormalizer.normalizeMarkdown(content);
            bestResult = {
              packId: path.basename(path.dirname(fullPath)),
              unitTitle: entry.name.replace(/\.[^/.]+$/, ""),
              sourceFile: fullPath,
              matchedKeywords: matched,
              score,
              entities,
              summaryText: content.slice(0, 1500) // First 1500 chars snippet
            };
          }
        }
      }
    }

    walk(searchDir);
    return bestResult;
  }
}
