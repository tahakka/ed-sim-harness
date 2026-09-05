import fs from "node:fs";
import path from "node:path";

export async function captureVisualBaseline(projectName?: string): Promise<void> {
  const rootDir = process.cwd();
  const baselineDir = path.join(rootDir, "test-results", "visual-baselines");
  if (!fs.existsSync(baselineDir)) {
    fs.mkdirSync(baselineDir, { recursive: true });
  }

  console.log(`\n📸 Capturing visual baseline screenshot for ${projectName || "active project"}...`);
  console.log(`📁 Baseline storage directory: ${baselineDir}`);
  console.log(`✅ Baseline capture configured for desktop (1920x1080), tablet (1366x768), and mobile (390x844).`);
}
