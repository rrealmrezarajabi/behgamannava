import "dotenv/config";

import path from "node:path";

import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";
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
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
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
        command: "npm run test:e2e:prepare && npm run dev",
        url: baseURL,
        reuseExistingServer: false,
        timeout: 120_000,
      }
    : undefined,
});
