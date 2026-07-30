import "server-only";

import type { Prisma } from "@/app/generated/prisma/client";
import type { ProductTableRow } from "@/features/product/types";
import prisma from "@/shared/db/prisma";
import { getPublicUrl } from "@/shared/storage/local-storage";

export async function getProductsAdmin(
  searchQuery?: string,
): Promise<ProductTableRow[]> {
  const normalizedSearchQuery = searchQuery?.trim();
  const where: Prisma.ProductWhereInput | undefined = normalizedSearchQuery
    ? {
        title: {
          contains: normalizedSearchQuery,
          mode: "insensitive",
        },
      }
    : undefined;

  const products = await prisma.product.findMany({
    where,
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
}
