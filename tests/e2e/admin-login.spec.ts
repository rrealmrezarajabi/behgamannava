import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";

function requiredEnv(name: "ADMIN_USERNAME" | "ADMIN_PASSWORD") {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} must be set before running the end-to-end tests.`);
  }

  return value;
}

test.beforeEach(async ({ page }) => {
  await page.setExtraHTTPHeaders({
    "x-forwarded-for": `playwright-${randomUUID()}`,
  });
});

test("Admin can log in with valid credentials", async ({ page }) => {
  const username = requiredEnv("ADMIN_USERNAME");
  const password = requiredEnv("ADMIN_PASSWORD");

  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("نام کاربری").fill(username);
  await page.getByLabel("رمز عبور").fill(password);
  await page.getByRole("button", { name: "ورود", exact: true }).click();

  await expect(page).toHaveURL(/\/admin\/?$/);
  await expect(
    page.getByRole("heading", { name: "داشبورد", exact: true }),
  ).toBeVisible();
});

test("Invalid login is rejected", async ({ page }) => {
  const username = requiredEnv("ADMIN_USERNAME");
  const invalidPassword = `${requiredEnv("ADMIN_PASSWORD")}-invalid`;

  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("نام کاربری").fill(username);
  await page.getByLabel("رمز عبور").fill(invalidPassword);
  await page.getByRole("button", { name: "ورود", exact: true }).click();

  await expect(page).toHaveURL(/\/login\/?$/);
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "نام کاربری یا رمز عبور اشتباه است" }),
  ).toHaveText("نام کاربری یا رمز عبور اشتباه است");
  await expect(
    page.getByRole("heading", { name: "داشبورد", exact: true }),
  ).not.toBeVisible();
});
