import { generateCursorRules } from "./generate-cursorrules.js";
import { generateClaudeMd } from "./generate-claude-md.js";

export function generateAllAdapters(): void {
  generateCursorRules();
  generateClaudeMd();
}

generateAllAdapters();
