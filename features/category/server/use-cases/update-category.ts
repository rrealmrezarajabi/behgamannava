import { generateSlug } from "@/lib/slug-generator";
import { revalidateTag } from "next/cache";
import prisma from "@/shared/db/prisma";
import { DuplicateSlugError } from "@/shared/errors";
import type { UpdateCategoryInput } from "@/features/category/types";

export async function updateCategory(input: UpdateCategoryInput) {
  const slug = generateSlug(input.name);

  const existing = await prisma.category.findUnique({
    where: { slug },
  });

  if (existing && existing.id !== input.id) {
    throw new DuplicateSlugError();
  }

  const category = await prisma.category.update({
    where: { id: input.id },
    data: {
      name: input.name,
      slug,
    },
  });

  revalidateTag("categories", "max");
  revalidateTag("products", "max");

  return category;
}
