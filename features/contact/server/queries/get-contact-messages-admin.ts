import "server-only";

import type { ContactMessageTableRow } from "@/features/contact/types";
import prisma from "@/shared/db/prisma";

export async function getContactMessagesAdmin(): Promise<
  ContactMessageTableRow[]
> {
  return prisma.contactMessage.findMany({
    select: {
      id: true,
      name: true,
      phone: true,
      message: true,
      status: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}
