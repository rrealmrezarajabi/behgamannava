import "server-only";

import type { DeleteContactMessageInput } from "@/features/contact/schemas/contact.schema";
import prisma from "@/shared/db/prisma";

export async function deleteContactMessage(input: DeleteContactMessageInput) {
  const message = await prisma.contactMessage.delete({
    where: { id: input.id },
    select: { id: true },
  });

  return message;
}
