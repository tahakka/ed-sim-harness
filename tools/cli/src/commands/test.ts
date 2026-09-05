import { spawn } from "node:child_process";

export function runScienceTests(): void {
  console.log("🧪 Executing scientific benchmark, invariant, and monotonicity test suite...");
  const proc = spawn("npx", ["vitest", "run", "packages/core", "harness/schemas"], {
    stdio: "inherit",
    shell: true
  });
  proc.on("exit", (code) => {
    if (code === 0) {
      console.log("\n✅ All scientific verification tests passed cleanly!");
    } else {
      console.error(`\n❌ Science tests failed with exit code ${code}`);
      process.exit(code ?? 1);
    }
  });
}

export function runBrowserTests(): void {
  console.log("🌐 Executing Playwright browser, UI, and layout verification tests...");
  const proc = spawn("npx", ["playwright", "test"], {
    stdio: "inherit",
    shell: true
  });
  proc.on("exit", (code) => {
    if (code === 0) {
      console.log("\n✅ All browser and accessibility tests passed!");
    } else {
      console.error(`\n❌ Browser tests failed with exit code ${code}`);
      process.exit(code ?? 1);
    }
  });
}
