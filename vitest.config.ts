import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: [
      "tests/unit/**/*.test.ts",
      "app/**/*.test.ts",
      "features/**/*.test.ts",
      "shared/**/*.test.ts",
      "lib/**/*.test.ts",
    ],
    exclude: ["tests/integration/**", "tests/e2e/**", "node_modules/**"],
  },
});
