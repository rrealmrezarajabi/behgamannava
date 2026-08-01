import { generateSlug } from "@/lib/slug-generator";
import { revalidateTag } from "next/cache";
import prisma from "@/shared/db/prisma";
import { DuplicateSlugError, NotFoundError } from "@/shared/errors";
import { isPrismaErrorCode } from "@/shared/errors/prisma-error";
import type { UpdateCategoryInput } from "@/features/category/types";

export async function updateCategory(input: UpdateCategoryInput) {
  const slug = generateSlug(input.name);

  const existing = await prisma.category.findUnique({
    where: { slug },
  });

  if (existing && existing.id !== input.id) {
    throw new DuplicateSlugError();
  }

  let category;

  try {
    category = await prisma.category.update({
      where: { id: input.id },
      data: {
        name: input.name,
        slug,
      },
    });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      throw new DuplicateSlugError();
    }

    if (isPrismaErrorCode(error, "P2025")) {
      throw new NotFoundError("دسته‌بندی");
    }

    throw error;
  }

  revalidateTag("categories", "max");
  revalidateTag("products", "max");

  return category;
}
