import "server-only";

import { revalidateTag } from "next/cache";
import prisma from "@/shared/db/prisma";
import { NotFoundError } from "@/shared/errors";
import { isPrismaErrorCode } from "@/shared/errors/prisma-error";
import { reportUnexpectedError } from "@/shared/errors/report-error";
import { deleteFile } from "@/shared/storage/local-storage";
import type { DeleteServiceInput } from "@/features/service/types";

export async function deleteService(input: DeleteServiceInput) {
  let service;

  try {
    service = await prisma.service.delete({
      where: { id: input.id },
      select: {
        id: true,
        imageKey: true,
      },
    });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      throw new NotFoundError("خدمت");
    }

    throw error;
  }

  try {
    await deleteFile(service.imageKey);
  } catch (error) {
    reportUnexpectedError(error);
  }

  revalidateTag("services", "max");

  return {
    id: service.id,
  };
}
