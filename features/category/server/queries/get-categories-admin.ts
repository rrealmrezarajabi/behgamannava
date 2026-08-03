import type { CategoryTableRow } from "@/features/category/types";
import prisma from "@/shared/db/prisma";
import { createPaginationMeta } from "@/shared/pagination";
import type {
  PaginatedResult,
  PaginationParams,
} from "@/shared/types/pagination";

export async function getCategoriesAdmin(
  params: PaginationParams,
): Promise<PaginatedResult<CategoryTableRow>> {
  const total = await prisma.category.count();
  const { skip, ...pagination } = createPaginationMeta(
    total,
    params.page,
    params.pageSize,
  );
  const categories = await prisma.category.findMany({
    skip,
    take: params.pageSize,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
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

  return {
    ...pagination,
    items: categories,
  };
}
