import { defineConfig } from "vitest/config";

const TEST_DATABASE_URL =
  "postgresql://behgaman_test:behgaman_test@localhost:5433/behgaman_test";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    globals: true,
    setupFiles: ["./tests/integration/setup.ts"],
    include: ["tests/integration/**/*.integration.test.ts"],
    fileParallelism: false,
    env: {
      DATABASE_URL: TEST_DATABASE_URL,
    },
  },
});
