import { defineConfig } from "vitest/config";
import { tmpdir } from "node:os";
import path from "node:path";

const TEST_DATABASE_URL =
  "postgresql://behgaman_test:behgaman_test@localhost:5433/behgaman_test";
const TEST_UPLOAD_DIRECTORY = path.join(
  tmpdir(),
  "behgaman-integration-uploads",
);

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
      STORAGE_LOCAL_DIRECTORY: TEST_UPLOAD_DIRECTORY,
      STORAGE_PUBLIC_BASE_URL: "/test-uploads",
    },
  },
});
