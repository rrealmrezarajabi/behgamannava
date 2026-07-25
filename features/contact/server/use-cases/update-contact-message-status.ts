import "server-only";

import type { UpdateContactMessageStatusInput } from "@/features/contact/schemas/contact.schema";
import prisma from "@/shared/db/prisma";

export async function updateContactMessageStatus(
  input: UpdateContactMessageStatusInput,
) {
  return prisma.contactMessage.update({
    where: { id: input.id },
    data: { status: input.status },
  });
}
