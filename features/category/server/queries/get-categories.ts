import "server-only";

import { unstable_cache } from "next/cache";
import type { CategoryTableRow } from "@/features/category/types";
import prisma from "@/shared/db/prisma";

export const getCategories = unstable_cache(
  async (): Promise<CategoryTableRow[]> => {
    return prisma.category.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
        _count: {
          select: { products: true },
        },
      },
    });
  },
  ["categories-list"],
  { tags: ["categories"], revalidate: 300 },
);
