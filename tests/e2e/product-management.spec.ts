import path from "node:path";
import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";

import { loginAsAdmin, useIsolatedClientIp } from "./support/auth";
import {
  createCategoryViaUi,
  deleteCategoryViaUi,
} from "./support/category";

const productImagePath = path.resolve("public/images/Hero/hero-1.webp");
const priceFormatter = new Intl.NumberFormat("fa-IR");

test("Admin can create a product with an image", async ({ page }) => {
  const uniqueSuffix = randomUUID().slice(0, 8);
  const categoryName = `دسته محصول ${uniqueSuffix}`;
  const productTitle = `محصول تست ${uniqueSuffix}`;
  const productDescription = "توضیحات محصول ساخته‌شده توسط تست مرورگر";
  const productPrice = 1_250_000;

  await useIsolatedClientIp(page);
  await loginAsAdmin(page);
  await createCategoryViaUi(page, categoryName);

  await page.goto("/admin/products");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "ساخت محصول", exact: true }).click();

  const createDialog = page.getByRole("dialog", { name: "ساخت محصول" });
  await createDialog.getByLabel("عنوان محصول").fill(productTitle);
  await createDialog.getByLabel("قیمت به تومان").fill(String(productPrice));
  await createDialog.getByLabel("توضیحات محصول").fill(productDescription);
  await createDialog.getByRole("combobox", { name: "دسته‌بندی" }).click();
  await page.getByRole("option", { name: categoryName, exact: true }).click();

  const uploadResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      new URL(response.url()).pathname === "/api/uploads",
  );

  await createDialog
    .getByLabel("انتخاب تصویر محصول")
    .setInputFiles(productImagePath);
  expect((await uploadResponse).ok()).toBe(true);
  await expect(
    createDialog.getByRole("img", { name: "پیش‌نمایش تصویر محصول" }),
  ).toBeVisible();

  await createDialog
    .getByRole("button", { name: "ساخت محصول", exact: true })
    .click();

  const productRow = page.getByRole("row").filter({ hasText: productTitle });
  await expect(productRow).toBeVisible();
  await expect(productRow).toContainText(productDescription);
  await expect(productRow).toContainText(categoryName);
  await expect(productRow).toContainText(priceFormatter.format(productPrice));

  const productImage = productRow.getByRole("img", { name: productTitle });
  await expect(productImage).toBeVisible();
  await expect
    .poll(() =>
      productImage.evaluate(
        (image: HTMLImageElement) => image.complete && image.naturalWidth > 0,
      ),
    )
    .toBe(true);
  await page.waitForLoadState("networkidle");

  await productRow.getByRole("button", { name: "حذف", exact: true }).click();

  const deleteDialog = page.getByRole("alertdialog", {
    name: `حذف «${productTitle}»`,
  });
  await deleteDialog
    .getByRole("button", { name: "حذف", exact: true })
    .click();

  await expect(productRow).not.toBeVisible();
  await deleteCategoryViaUi(page, categoryName);
});
