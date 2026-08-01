import { expect, type Page } from "@playwright/test";

export async function createCategoryViaUi(page: Page, categoryName: string) {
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

  return categoryRow;
}

export async function deleteCategoryViaUi(page: Page, categoryName: string) {
  await page.goto("/admin/categories");
  await page.waitForLoadState("networkidle");

  const categoryRow = page.getByRole("row").filter({ hasText: categoryName });
  await categoryRow.getByRole("button", { name: "حذف", exact: true }).click();

  const deleteDialog = page.getByRole("alertdialog", {
    name: `حذف «${categoryName}»`,
  });
  await deleteDialog
    .getByRole("button", { name: "حذف", exact: true })
    .click();

  await expect(categoryRow).not.toBeVisible();
}
