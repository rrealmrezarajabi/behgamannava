import { randomUUID } from "node:crypto";

import { expect, type Page, test } from "@playwright/test";

import { loginAsAdmin, useIsolatedClientIp } from "./support/auth";

type ContactMessageInput = {
  name: string;
  phone: string;
  message: string;
};

async function submitContactMessage(page: Page, input: ContactMessageInput) {
  await page.getByLabel("نام و نام خانوادگی").fill(input.name);
  await page.getByLabel("شماره موبایل").fill(input.phone);
  await page.getByLabel("متن پیام").fill(input.message);

  const submitResponse = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      new URL(response.url()).pathname === "/contact",
  );

  await page.getByRole("button", { name: "ارسال پیام", exact: true }).click();
  await submitResponse;
}

async function deleteContactMessageViaUi(page: Page, senderName: string) {
  const messageRow = page.getByRole("row").filter({ hasText: senderName });
  await messageRow.getByRole("button", { name: "حذف", exact: true }).click();

  const deleteDialog = page.getByRole("alertdialog", {
    name: `حذف پیام «${senderName}»`,
  });
  await deleteDialog
    .getByRole("button", { name: "حذف", exact: true })
    .click();

  await expect(messageRow).not.toBeVisible();
}

test("A contact message can be submitted successfully", async ({ page }) => {
  const senderName = `کاربر تست ${randomUUID().slice(0, 8)}`;
  const phone = "09123456789";
  const message = "این پیام معتبر توسط تست مرورگر ارسال شده است.";

  await useIsolatedClientIp(page);
  await page.goto("/contact");
  await page.waitForLoadState("networkidle");
  await submitContactMessage(page, { name: senderName, phone, message });

  await expect(page.getByLabel("نام و نام خانوادگی")).toHaveValue("");
  await expect(
    page.getByText("پیام شما با موفقیت ثبت شد", { exact: true }),
  ).toBeVisible();

  await loginAsAdmin(page);
  await page.goto("/admin/messages");
  await page.waitForLoadState("networkidle");

  const messageRow = page.getByRole("row").filter({ hasText: senderName });
  await expect(messageRow).toBeVisible();
  await expect(messageRow).toContainText(phone);
  await expect(messageRow).toContainText(message);
  await expect(messageRow).toContainText("خوانده‌نشده");

  await deleteContactMessageViaUi(page, senderName);
});

test("Contact message submission is rate limited after two requests", async ({
  page,
}) => {
  const uniqueSuffix = randomUUID().slice(0, 8);
  const phone = "09123456789";
  const allowedMessages = [
    {
      name: `فرستنده اول ${uniqueSuffix}`,
      phone,
      message: "اولین پیام معتبر برای بررسی محدودیت ارسال است.",
    },
    {
      name: `فرستنده دوم ${uniqueSuffix}`,
      phone,
      message: "دومین پیام معتبر برای بررسی محدودیت ارسال است.",
    },
  ];
  const blockedMessage = {
    name: `فرستنده سوم ${uniqueSuffix}`,
    phone,
    message: "این پیام سوم باید توسط محدودیت ارسال مسدود شود.",
  };

  await useIsolatedClientIp(page);
  await page.goto("/contact");
  await page.waitForLoadState("networkidle");

  for (const allowedMessage of allowedMessages) {
    await submitContactMessage(page, allowedMessage);
    await expect(page.getByLabel("نام و نام خانوادگی")).toHaveValue("");
  }

  await submitContactMessage(page, blockedMessage);

  await expect(page).toHaveURL(/\/contact\/?$/);
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "شما به سقف ارسال پیام رسیده‌اید" }),
  ).toContainText("شما به سقف ارسال پیام رسیده‌اید");

  await loginAsAdmin(page);
  await page.goto("/admin/messages");
  await page.waitForLoadState("networkidle");

  for (const allowedMessage of allowedMessages) {
    await expect(
      page.getByRole("row").filter({ hasText: allowedMessage.name }),
    ).toBeVisible();
  }
  await expect(
    page.getByRole("row").filter({ hasText: blockedMessage.name }),
  ).toHaveCount(0);

  for (const allowedMessage of allowedMessages) {
    await deleteContactMessageViaUi(page, allowedMessage.name);
  }
});
