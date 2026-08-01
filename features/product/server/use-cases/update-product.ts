import "server-only";

import { generateSlug } from "@/lib/slug-generator";
import prisma from "@/shared/db/prisma";
import { NotFoundError, ProductSlugAlreadyExistsError } from "@/shared/errors";
import { reportUnexpectedError } from "@/shared/errors/report-error";
import { isPrismaErrorCode } from "@/shared/errors/prisma-error";
import { deleteFile } from "@/shared/storage/local-storage";
import type { UpdateProductInput } from "@/features/product/types";
import { revalidateTag } from "next/cache";

export async function updateProduct(input: UpdateProductInput) {
  const slug = generateSlug(input.title);

  const [currentProduct, existingProduct] = await Promise.all([
    prisma.product.findUnique({
      where: { id: input.id },
      select: { imageKey: true },
    }),
    prisma.product.findUnique({
      where: { slug },
      select: { id: true },
    }),
  ]);

  if (!currentProduct) {
    throw new NotFoundError("محصول");
  }

  if (existingProduct && existingProduct.id !== input.id) {
    throw new ProductSlugAlreadyExistsError();
  }

  let product;

  try {
    product = await prisma.product.update({
      where: { id: input.id },
      data: {
        title: input.title,
        slug,
        description: input.description || null,
        price: input.price,
        categoryId: input.categoryId,
        imageKey: input.imageKey,
      },
    });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      throw new ProductSlugAlreadyExistsError();
    }

    if (isPrismaErrorCode(error, "P2025")) {
      throw new NotFoundError("محصول");
    }

    throw error;
  }

  if (currentProduct.imageKey !== input.imageKey) {
    try {
      await deleteFile(currentProduct.imageKey);
    } catch (error) {
      reportUnexpectedError(error);
    }
  }

  revalidateTag("products", "max");

  return product;
}
