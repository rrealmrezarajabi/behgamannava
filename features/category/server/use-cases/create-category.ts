import { generateSlug } from "@/lib/slug-generator";
import { revalidateTag } from "next/cache";
import prisma from "@/shared/db/prisma";
import { DuplicateSlugError } from "@/shared/errors";
import { isPrismaErrorCode } from "@/shared/errors/prisma-error";
import type { CreateCategoryInput } from "@/features/category/types";

export async function createCategory(input: CreateCategoryInput) {
  const slug = generateSlug(input.name);

  const existing = await prisma.category.findUnique({
    where: { slug },
  });

  if (existing) {
    throw new DuplicateSlugError();
  }

  let category;

  try {
    category = await prisma.category.create({
      data: {
        name: input.name,
        slug,
      },
    });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      throw new DuplicateSlugError();
    }

    throw error;
  }

  revalidateTag("categories", "max");
  revalidateTag("products", "max");

  return category;
}
