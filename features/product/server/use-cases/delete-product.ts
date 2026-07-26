import "server-only";

import prisma from "@/shared/db/prisma";
import { reportUnexpectedError } from "@/shared/errors/report-error";
import { deleteFile } from "@/shared/storage/local-storage";
import type { DeleteProductInput } from "@/features/product/types";
import { revalidateTag } from "next/cache";

export async function deleteProduct(input: DeleteProductInput) {
  const product = await prisma.product.delete({
    where: { id: input.id },
    select: {
      id: true,
      imageKey: true,
    },
  });

  try {
    await deleteFile(product.imageKey);
  } catch (error) {
    reportUnexpectedError(error);
  }

  revalidateTag("products", "max");

  return {
    id: product.id,
  };
}
