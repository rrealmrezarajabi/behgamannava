import { revalidateTag } from "next/cache";

import prisma from "@/shared/db/prisma";
import { CategoryInUseError, NotFoundError } from "@/shared/errors";
import { isPrismaErrorCode } from "@/shared/errors/prisma-error";
import type { DeleteCategoryInput } from "@/features/category/types";

export async function deleteCategory(input: DeleteCategoryInput) {
  try {
    await prisma.category.delete({
      where: { id: input.id },
    });

    revalidateTag("categories", "max");
    revalidateTag("products", "max");
  } catch (error) {
    if (isPrismaErrorCode(error, "P2003")) {
      throw new CategoryInUseError();
    }

    if (isPrismaErrorCode(error, "P2025")) {
      throw new NotFoundError("دسته‌بندی");
    }

    throw error;
  }
}
