import "server-only";

import { revalidateTag } from "next/cache";
import prisma from "@/shared/db/prisma";
import { reportUnexpectedError } from "@/shared/errors/report-error";
import { deleteFile } from "@/shared/storage/local-storage";
import type { DeleteServiceInput } from "@/features/service/types";

export async function deleteService(input: DeleteServiceInput) {
  const service = await prisma.service.delete({
    where: { id: input.id },
    select: {
      id: true,
      imageKey: true,
    },
  });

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
