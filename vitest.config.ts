import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"]
    }
  },
  resolve: {
    alias: {
      "@simharness/core": path.resolve(__dirname, "./packages/core/src/index.ts"),
      "@simharness/ui": path.resolve(__dirname, "./packages/ui/src/index.ts"),
      "@simharness/graph": path.resolve(__dirname, "./packages/graph/src/index.ts"),
      "@simharness/xr": path.resolve(__dirname, "./packages/xr/src/index.ts"),
      "@simharness/schemas": path.resolve(__dirname, "./harness/schemas/src/index.ts")
    }
  }
});
