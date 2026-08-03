import "server-only";

import { unstable_cache } from "next/cache";

import type { ProductTableRow } from "@/features/product/types";
import prisma from "@/shared/db/prisma";
import { getPublicUrl } from "@/shared/storage/local-storage";

export const getFeaturedProducts = unstable_cache(
  async (limit = 6): Promise<ProductTableRow[]> => {
    const products = await prisma.product.findMany({
      take: limit,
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
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });

    return products.map((product) => ({
      ...product,
      imageUrl: getPublicUrl(product.imageKey),
    }));
  },
  ["featured-products"],
  { tags: ["products"], revalidate: 300 },
);
