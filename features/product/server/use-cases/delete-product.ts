import "server-only";

import prisma from "@/shared/db/prisma";
import { NotFoundError } from "@/shared/errors";
import { isPrismaErrorCode } from "@/shared/errors/prisma-error";
import { reportUnexpectedError } from "@/shared/errors/report-error";
import { deleteFile } from "@/shared/storage/local-storage";
import type { DeleteProductInput } from "@/features/product/types";
import { revalidateTag } from "next/cache";

export async function deleteProduct(input: DeleteProductInput) {
  let product;

  try {
    product = await prisma.product.delete({
      where: { id: input.id },
      select: {
        id: true,
        imageKey: true,
      },
    });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2025")) {
      throw new NotFoundError("محصول");
    }

    throw error;
  }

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
