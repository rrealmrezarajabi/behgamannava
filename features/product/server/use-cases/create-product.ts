import "server-only";

import prisma from "@/shared/db/prisma";
import { ProductSlugAlreadyExistsError } from "@/shared/errors";
import { generateSlug } from "@/lib/slug-generator";
import { CreateProductInput } from "../../types/prosuct.types";

export async function createProduct(input: CreateProductInput) {
  const slug = generateSlug(input.title);

  const existing = await prisma.product.findUnique({
    where: { slug },
  });

  if (existing) {
    throw new ProductSlugAlreadyExistsError();
  }

  const product = await prisma.product.create({
    data: {
      title: input.title,
      slug,
      description: input.description,
      price: input.price,
      categoryId: input.categoryId,
      imageKey: input.imageKey,
    },
  });

  return product;
}
