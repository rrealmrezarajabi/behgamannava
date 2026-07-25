// features/contact/server/use-cases/create-contact-message.ts
import "server-only";

import prisma from "@/shared/db/prisma";
import type { CreateContactMessageInput } from "../../schemas/contact.schema";

export async function createContactMessage(input: CreateContactMessageInput) {
  return prisma.contactMessage.create({
    data: {
      name: input.name,
      phone: input.phone,
      message: input.message,
    },
  });
}
