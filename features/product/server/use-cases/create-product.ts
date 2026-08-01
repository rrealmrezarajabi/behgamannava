import "server-only";

import prisma from "@/shared/db/prisma";
import { ProductSlugAlreadyExistsError } from "@/shared/errors";
import { isPrismaErrorCode } from "@/shared/errors/prisma-error";
import { generateSlug } from "@/lib/slug-generator";
import type { CreateProductInput } from "@/features/product/types";
import { revalidateTag } from "next/cache";
export async function createProduct(input: CreateProductInput) {
  const slug = generateSlug(input.title);

  const existing = await prisma.product.findUnique({
    where: { slug },
  });

  if (existing) {
    throw new ProductSlugAlreadyExistsError();
  }

  let product;

  try {
    product = await prisma.product.create({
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

    throw error;
  }

  revalidateTag("products", "max");

  return product;
}
