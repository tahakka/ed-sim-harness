import fs from "node:fs";
import path from "node:path";

export function generateClaudeMd(): void {
  const rootDir = process.cwd();
  const policyPath = path.join(rootDir, "AGENT_POLICY.md");
  let policy = "";
  if (fs.existsSync(policyPath)) {
    policy = fs.readFileSync(policyPath, "utf-8");
  }

  const claudeContent = `
# CLAUDE.md — Instructions for Claude Code in Teacher Simulation Harness

${policy}

## Quick Commands
- Status: \`pnpm simharness status\`
- Validate: \`pnpm simharness validate\`
- Test Science: \`pnpm simharness test science\`
- Release Audit: \`pnpm simharness release\`
`.trim();

  const target = path.join(rootDir, "CLAUDE.md");
  fs.writeFileSync(target, claudeContent, "utf-8");
  console.log(`✅ Generated ${target}`);
}
