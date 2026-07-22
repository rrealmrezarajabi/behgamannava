import "server-only";

import prisma from "@/shared/db/prisma";
import { deleteFile } from "@/shared/storage/local-storage";
import type { DeleteProductInput } from "@/features/product/types";

export async function deleteProduct(input: DeleteProductInput) {
  const product = await prisma.product.delete({
    where: { id: input.id },
    select: {
      id: true,
      imageKey: true,
    },
  });

  await deleteFile(product.imageKey);

  return {
    id: product.id,
  };
}
