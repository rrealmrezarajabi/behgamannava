import { Prisma } from "@/app/generated/prisma/client";

import prisma from "@/shared/db/prisma";
import { CategoryInUseError } from "@/shared/errors";
import type { DeleteCategoryInput } from "@/features/category/types";

export async function deleteCategory(input: DeleteCategoryInput) {
  try {
    await prisma.category.delete({
      where: { id: input.id },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      throw new CategoryInUseError();
    }

    throw error;
  }
}
