import "server-only";

import prisma from "@/shared/db/prisma";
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

  await deleteFile(service.imageKey);

  return {
    id: service.id,
  };
}
