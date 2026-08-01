import "dotenv/config";

import path from "node:path";

import { defineConfig, devices } from "@playwright/test";

const localPort = Number(process.env.PLAYWRIGHT_PORT ?? "3000");

if (!Number.isInteger(localPort) || localPort < 1 || localPort > 65535) {
  throw new Error("PLAYWRIGHT_PORT must be a valid TCP port");
}

const baseURL =
  process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${localPort}`;
const usesLocalServer = !process.env.PLAYWRIGHT_BASE_URL;

if (usesLocalServer) {
  process.env.DATABASE_URL =
    "postgresql://behgaman_test:behgaman_test@localhost:5433/behgaman_test";
  process.env.STORAGE_LOCAL_DIRECTORY = path.join(
    process.cwd(),
    "public/uploads/e2e",
  );
  process.env.STORAGE_PUBLIC_BASE_URL = "/uploads/e2e";
}

export default defineConfig({
  testDir: "./tests/e2e",
  // The scenarios mutate one shared test database and Redis keyspace.
  // Running them serially prevents cross-test cache and rate-limit races.
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: "html",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: usesLocalServer
    ? {
        command: `npm run test:e2e:prepare && NEXT_DIST_DIR=.next-e2e npm run dev -- --port ${localPort}`,
        url: baseURL,
        reuseExistingServer: false,
        timeout: 120_000,
      }
    : undefined,
});
