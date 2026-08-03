import "server-only";

import type { ProductCategoryOption } from "@/features/product/types";
import prisma from "@/shared/db/prisma";

export async function getCategoryOptions(): Promise<ProductCategoryOption[]> {
  return prisma.category.findMany({
    select: {
      id: true,
      name: true,
    },
    orderBy: [{ name: "asc" }, { id: "asc" }],
  });
}
