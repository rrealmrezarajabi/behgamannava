import "server-only";

import type { DeleteContactMessageInput } from "@/features/contact/schemas/contact.schema";
import prisma from "@/shared/db/prisma";
import { NotFoundError } from "@/shared/errors";
import { isPrismaErrorCode } from "@/shared/errors/prisma-error";

export async function deleteContactMessage(input: DeleteContactMessageInput) {
  let message;

  try {
    message = await prisma.contactMessage.delete({
      where: { id: input.id },
      select: { id: true },
    });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      throw new NotFoundError("پیام");
    }

    throw error;
  }

  return message;
}
