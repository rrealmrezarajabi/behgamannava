import "server-only";

import type { UpdateContactMessageStatusInput } from "@/features/contact/schemas/contact.schema";
import prisma from "@/shared/db/prisma";
import { NotFoundError } from "@/shared/errors";
import { isPrismaErrorCode } from "@/shared/errors/prisma-error";

export async function updateContactMessageStatus(
  input: UpdateContactMessageStatusInput,
) {
  try {
    return await prisma.contactMessage.update({
      where: { id: input.id },
      data: { status: input.status },
    });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      throw new NotFoundError("پیام");
    }

    throw error;
  }
}
