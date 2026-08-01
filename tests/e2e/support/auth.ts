import { randomUUID } from "node:crypto";

import { expect, type Page } from "@playwright/test";

export function requiredEnv(name: "ADMIN_USERNAME" | "ADMIN_PASSWORD") {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} must be set before running the end-to-end tests.`);
  }

  return value;
}

export async function useIsolatedClientIp(page: Page) {
  await page.route("**/monitoring**", async (route) => {
    await route.fulfill({ status: 200, body: "" });
  });
  await page.setExtraHTTPHeaders({
    "x-forwarded-for": `playwright-${randomUUID()}`,
  });
}

export async function loginAsAdmin(page: Page) {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("نام کاربری").fill(requiredEnv("ADMIN_USERNAME"));
  await page.getByLabel("رمز عبور").fill(requiredEnv("ADMIN_PASSWORD"));
  await page.getByRole("button", { name: "ورود", exact: true }).click();

  await expect(page).toHaveURL(/\/admin\/?$/);
  await expect(
    page.getByRole("heading", { name: "داشبورد", exact: true }),
  ).toBeVisible();
}
