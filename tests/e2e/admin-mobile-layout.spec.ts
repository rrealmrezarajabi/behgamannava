import { expect, test } from "@playwright/test";

import { loginAsAdmin, useIsolatedClientIp } from "./support/auth";

test.use({ viewport: { width: 390, height: 844 } });

test("Admin mobile navigation closes after route changes and tables fit the viewport", async ({
  page,
}) => {
  await useIsolatedClientIp(page);
  await loginAsAdmin(page);

  await page.getByRole("button", { name: "باز کردن منو" }).click();

  const mobileMenu = page.getByRole("dialog");
  await expect(mobileMenu).toBeVisible();

  const [menuBox, closeButtonBox] = await Promise.all([
    mobileMenu.boundingBox(),
    mobileMenu.getByRole("button", { name: "بستن" }).boundingBox(),
  ]);

  expect(menuBox).not.toBeNull();
  expect(closeButtonBox).not.toBeNull();
  expect(closeButtonBox!.x).toBeLessThan(menuBox!.x + menuBox!.width / 2);

  await mobileMenu.getByRole("link", { name: "محصولات" }).click();

  await expect(page).toHaveURL(/\/admin\/products\/?$/);
  await expect(mobileMenu).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "محصولات", exact: true }),
  ).toBeVisible();

  await expect(
    page.getByRole("columnheader", { name: /نامک/ }),
  ).toHaveCount(0);

  const firstProductRow = page.locator("tbody tr").first();
  await expect(firstProductRow).toBeVisible();
  await expect
    .poll(() => firstProductRow.evaluate((row) => getComputedStyle(row).display))
    .toBe("grid");

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);

  await page.getByRole("button", { name: "باز کردن منو" }).click();
  await mobileMenu.getByRole("link", { name: "دسته‌بندی‌ها" }).click();

  await expect(page).toHaveURL(/\/admin\/categories\/?$/);
  await expect(mobileMenu).toBeHidden();
});
