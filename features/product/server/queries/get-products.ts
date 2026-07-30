import "server-only";

import { unstable_cache } from "next/cache";
import type { Prisma } from "@/app/generated/prisma/client";
import type { ProductTableRow } from "@/features/product/types";
import prisma from "@/shared/db/prisma";
import { getPublicUrl } from "@/shared/storage/local-storage";

export const getProducts = unstable_cache(
  async (
    categorySlug?: string,
    searchQuery?: string,
  ): Promise<ProductTableRow[]> => {
    const normalizedSearchQuery = searchQuery?.trim();
    const filters: Prisma.ProductWhereInput[] = [];

    if (categorySlug) {
      filters.push({
        category: {
          slug: categorySlug,
        },
      });
    }

    if (normalizedSearchQuery) {
      filters.push({
        title: {
          contains: normalizedSearchQuery,
          mode: "insensitive",
        },
      });
    }

    const products = await prisma.product.findMany({
      where: filters.length > 0 ? { AND: filters } : undefined,
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        price: true,
        imageKey: true,
        categoryId: true,
        createdAt: true,
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return products.map((product) => ({
      ...product,
      imageUrl: getPublicUrl(product.imageKey),
    }));
  },
  ["products-list"],
  { tags: ["products"], revalidate: 300 },
);
