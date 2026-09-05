import fs from "node:fs";
import path from "node:path";

export function generateCursorRules(): void {
  const rootDir = process.cwd();
  const policyPath = path.join(rootDir, "AGENT_POLICY.md");
  let policy = "";
  if (fs.existsSync(policyPath)) {
    policy = fs.readFileSync(policyPath, "utf-8");
  }

  const cursorContent = `
# Cursor Rules for Teacher Simulation Harness
# AUTO-GENERATED from AGENT_POLICY.md

${policy}

# Working Rules for Cursor Agent
- Always check .project/decisions.yaml before modifying architecture.
- Always validate canonical specs before altering renderers.
- Use pnpm simharness validate to verify gates.
`.trim();

  const target = path.join(rootDir, ".cursorrules");
  fs.writeFileSync(target, cursorContent, "utf-8");
  console.log(`✅ Generated ${target}`);
}
