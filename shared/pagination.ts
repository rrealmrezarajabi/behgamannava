import type { PaginationMeta } from "@/shared/types/pagination";

export const ADMIN_PAGE_SIZE = 10;
export const PUBLIC_PRODUCTS_PAGE_SIZE = 12;

export function parsePageParam(value?: string | string[]) {
  const normalizedValue = Array.isArray(value) ? value[0] : value;

  if (!normalizedValue || !/^\d+$/.test(normalizedValue)) {
    return 1;
  }

  const page = Number(normalizedValue);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export function createPaginationMeta(
  total: number,
  requestedPage: number,
  pageSize: number,
): PaginationMeta & { skip: number } {
  const totalPages = Math.ceil(total / pageSize);
  const lastAvailablePage = Math.max(totalPages, 1);
  const page = Math.min(Math.max(requestedPage, 1), lastAvailablePage);

  return {
    page,
    pageSize,
    total,
    totalPages,
    skip: (page - 1) * pageSize,
  };
}
