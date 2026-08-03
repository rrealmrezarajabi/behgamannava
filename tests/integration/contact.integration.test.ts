import { describe, expect, it } from "vitest";

import prisma from "@/shared/db/prisma";
import { NotFoundError } from "@/shared/errors";
import { createContactMessage } from "@/features/contact/server/use-cases/create-contact-message";
import { deleteContactMessage } from "@/features/contact/server/use-cases/delete-contact-message";
import { updateContactMessageStatus } from "@/features/contact/server/use-cases/update-contact-message-status";
import { getContactMessagesAdmin } from "@/features/contact/server/queries/get-contact-messages-admin";

function contactInput(
  overrides: Partial<{
    name: string;
    phone: string;
    message: string;
  }> = {},
) {
  return {
    name: "کاربر تست",
    phone: "09123456789",
    message: "این یک پیام تست است.",
    ...overrides,
  };
}

describe("contact message persistence", () => {
  it("persists submitted fields with NEW as the default status", async () => {
    const message = await createContactMessage(contactInput());

    expect(message).toMatchObject({
      name: "کاربر تست",
      phone: "09123456789",
      message: "این یک پیام تست است.",
      status: "NEW",
    });
    expect(message.createdAt).toBeInstanceOf(Date);
    await expect(
      prisma.contactMessage.findUnique({ where: { id: message.id } }),
    ).resolves.toMatchObject({
      id: message.id,
      status: "NEW",
    });
  });

  it("returns an empty list when no messages exist", async () => {
    await expect(
      getContactMessagesAdmin({ page: 1, pageSize: 10 }),
    ).resolves.toMatchObject({
      items: [],
      total: 0,
      totalPages: 0,
      page: 1,
      pageSize: 10,
    });
  });

  it("returns the newest messages first with only the admin projection", async () => {
    const older = await prisma.contactMessage.create({
      data: {
        ...contactInput({
          name: "پیام قدیمی",
          phone: "09120000001",
        }),
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      },
    });
    const newer = await prisma.contactMessage.create({
      data: {
        ...contactInput({
          name: "پیام جدید",
          phone: "09120000002",
        }),
        status: "READ",
        createdAt: new Date("2026-02-01T00:00:00.000Z"),
      },
    });

    const messagePage = await getContactMessagesAdmin({
      page: 1,
      pageSize: 10,
    });
    const messages = messagePage.items;

    expect(messages.map((message) => message.id)).toEqual([
      newer.id,
      older.id,
    ]);
    expect(messages[0]).toEqual({
      id: newer.id,
      name: "پیام جدید",
      phone: "09120000002",
      message: "این یک پیام تست است.",
      status: "READ",
      createdAt: new Date("2026-02-01T00:00:00.000Z"),
    });
    expect(messages[0]).not.toHaveProperty("updatedAt");
  });

  it("updates a message status from NEW to READ and back to NEW", async () => {
    const message = await createContactMessage(contactInput());

    const readMessage = await updateContactMessageStatus({
      id: message.id,
      status: "READ",
    });
    const newMessage = await updateContactMessageStatus({
      id: message.id,
      status: "NEW",
    });

    expect(readMessage.status).toBe("READ");
    expect(newMessage.status).toBe("NEW");
    await expect(
      prisma.contactMessage.findUnique({ where: { id: message.id } }),
    ).resolves.toMatchObject({
      id: message.id,
      status: "NEW",
    });
  });

  it("rejects a status update for a missing message", async () => {
    await expect(
      updateContactMessageStatus({
        id: "cmissingmessage0000000000000",
        status: "READ",
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
    await expect(prisma.contactMessage.count()).resolves.toBe(0);
  });

  it("deletes a message and returns only its id", async () => {
    const message = await createContactMessage(contactInput());

    await expect(deleteContactMessage({ id: message.id })).resolves.toEqual({
      id: message.id,
    });
    await expect(
      prisma.contactMessage.findUnique({ where: { id: message.id } }),
    ).resolves.toBeNull();
  });

  it("rejects deleting a missing message without affecting other rows", async () => {
    const existing = await createContactMessage(contactInput());

    await expect(
      deleteContactMessage({ id: "cmissingmessage0000000000000" }),
    ).rejects.toBeInstanceOf(NotFoundError);
    await expect(
      prisma.contactMessage.findUnique({ where: { id: existing.id } }),
    ).resolves.toMatchObject({
      id: existing.id,
    });
  });
});
