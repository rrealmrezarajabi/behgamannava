import "server-only";

import { unstable_cache } from "next/cache";
import type { Prisma } from "@/app/generated/prisma/client";
import type { ProductTableRow } from "@/features/product/types";
import prisma from "@/shared/db/prisma";
import { createPaginationMeta } from "@/shared/pagination";
import { getPublicUrl } from "@/shared/storage/local-storage";
import type {
  PaginatedResult,
  PaginationParams,
} from "@/shared/types/pagination";

type GetProductsParams = PaginationParams & {
  categorySlug?: string;
  searchQuery?: string;
};

export const getProducts = unstable_cache(
  async (params: GetProductsParams): Promise<PaginatedResult<ProductTableRow>> => {
    const { categorySlug, searchQuery, page, pageSize } = params;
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

    const where = filters.length > 0 ? { AND: filters } : undefined;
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
  },
  ["products-list"],
  { tags: ["products"], revalidate: 300 },
);
