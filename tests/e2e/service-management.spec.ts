import path from "node:path";
import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";

import { loginAsAdmin, useIsolatedClientIp } from "./support/auth";

const serviceImagePath = path.resolve(
  "public/images/services/1770114236851-network.webp",
);

test("Admin can create a service with an image", async ({ page }) => {
  const serviceTitle = `خدمت تست ${randomUUID().slice(0, 8)}`;
  const serviceDescription = "توضیحات خدمت ساخته‌شده توسط تست مرورگر";

  await useIsolatedClientIp(page);
  await loginAsAdmin(page);
  await page.goto("/admin/services");
  await page.waitForLoadState("networkidle");

  await page.getByRole("button", { name: "ساخت خدمت", exact: true }).click();

  const createDialog = page.getByRole("dialog", { name: "ساخت خدمت" });
  await createDialog.getByLabel("عنوان خدمت").fill(serviceTitle);
  await createDialog.getByLabel("توضیحات خدمت").fill(serviceDescription);

  const uploadResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      new URL(response.url()).pathname === "/api/uploads",
  );

  await createDialog
    .getByLabel("انتخاب تصویر خدمت")
    .setInputFiles(serviceImagePath);
  expect((await uploadResponse).ok()).toBe(true);
  await expect(
    createDialog.getByRole("img", { name: "پیش‌نمایش تصویر خدمت" }),
  ).toBeVisible();

  await createDialog
    .getByRole("button", { name: "ساخت خدمت", exact: true })
    .click();

  const serviceRow = page.getByRole("row").filter({ hasText: serviceTitle });
  await expect(serviceRow).toBeVisible();
  await expect(serviceRow).toContainText(serviceDescription);

  const serviceImage = serviceRow.getByRole("img", { name: serviceTitle });
  await expect(serviceImage).toBeVisible();
  await expect
    .poll(() =>
      serviceImage.evaluate(
        (image: HTMLImageElement) => image.complete && image.naturalWidth > 0,
      ),
    )
    .toBe(true);
  await page.waitForLoadState("networkidle");

  await serviceRow.getByRole("button", { name: "حذف", exact: true }).click();

  const deleteDialog = page.getByRole("alertdialog", {
    name: `حذف «${serviceTitle}»`,
  });
  await deleteDialog
    .getByRole("button", { name: "حذف", exact: true })
    .click();

  await expect(serviceRow).not.toBeVisible();
});
