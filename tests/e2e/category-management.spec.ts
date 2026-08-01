import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";

import { loginAsAdmin, useIsolatedClientIp } from "./support/auth";

test("Admin can create a category", async ({ page }) => {
  const categoryName = `دسته تست ${randomUUID().slice(0, 8)}`;

  await useIsolatedClientIp(page);
  await loginAsAdmin(page);
  await page.goto("/admin/categories");
  await page.waitForLoadState("networkidle");

  await page
    .getByRole("button", { name: "ساخت دسته‌بندی", exact: true })
    .click();

  const createDialog = page.getByRole("dialog", { name: "ساخت دسته‌بندی" });
  await createDialog.getByLabel("نام دسته‌بندی").fill(categoryName);
  await createDialog
    .getByRole("button", { name: "ساخت دسته‌بندی", exact: true })
    .click();

  const categoryRow = page.getByRole("row").filter({ hasText: categoryName });
  await expect(categoryRow).toBeVisible();
  await expect(categoryRow).toContainText("0");

  await categoryRow.getByRole("button", { name: "حذف", exact: true }).click();

  const deleteDialog = page.getByRole("alertdialog", {
    name: `حذف «${categoryName}»`,
  });
  await deleteDialog
    .getByRole("button", { name: "حذف", exact: true })
    .click();

  await expect(categoryRow).not.toBeVisible();
});
