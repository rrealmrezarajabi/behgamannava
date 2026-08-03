import "server-only";

import type { Prisma } from "@/app/generated/prisma/client";
import type { ProductTableRow } from "@/features/product/types";
import prisma from "@/shared/db/prisma";
import { createPaginationMeta } from "@/shared/pagination";
import { getPublicUrl } from "@/shared/storage/local-storage";
import type {
  PaginatedResult,
  PaginationParams,
} from "@/shared/types/pagination";

type GetProductsAdminParams = PaginationParams & {
  searchQuery?: string;
};

export async function getProductsAdmin(
  params: GetProductsAdminParams,
): Promise<PaginatedResult<ProductTableRow>> {
  const { page, pageSize, searchQuery } = params;
  const normalizedSearchQuery = searchQuery?.trim();
  const where: Prisma.ProductWhereInput | undefined = normalizedSearchQuery
    ? {
        title: {
          contains: normalizedSearchQuery,
          mode: "insensitive",
        },
      }
    : undefined;

  const total = await prisma.product.count({ where });
  const { skip, ...pagination } = createPaginationMeta(
    total,
    page,
    pageSize,
  );
  const products = await prisma.product.findMany({
    where,
    skip,
    take: pageSize,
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

  return {
    ...pagination,
    items: products.map((product) => ({
      ...product,
      imageUrl: getPublicUrl(product.imageKey),
    })),
  };
}
