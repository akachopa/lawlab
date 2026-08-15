import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["packages/**/*.test.ts", "apps/web/**/*.test.ts", "prisma/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@lawlab/config": path.resolve(__dirname, "packages/config/src/index.ts"),
      "@lawlab/auth": path.resolve(__dirname, "packages/auth/src/index.ts"),
      "@lawlab/ai": path.resolve(__dirname, "packages/ai/src/index.ts"),
      "@lawlab/legal-engine": path.resolve(__dirname, "packages/legal-engine/src/index.ts"),
      "@lawlab/search": path.resolve(__dirname, "packages/search/src/index.ts"),
    },
  },
});
