import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";

import { loginAsAdmin, useIsolatedClientIp } from "./support/auth";
import {
  createCategoryViaUi,
  deleteCategoryViaUi,
} from "./support/category";

test("Admin can create a category", async ({ page }) => {
  const categoryName = `دسته تست ${randomUUID().slice(0, 8)}`;

  await useIsolatedClientIp(page);
  await loginAsAdmin(page);
  const categoryRow = await createCategoryViaUi(page, categoryName);
  await expect(categoryRow).toContainText("0");
  await deleteCategoryViaUi(page, categoryName);
});
