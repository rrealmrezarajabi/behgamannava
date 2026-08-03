import "server-only";

import type { ContactMessageTableRow } from "@/features/contact/types";
import prisma from "@/shared/db/prisma";
import { createPaginationMeta } from "@/shared/pagination";
import type {
  PaginatedResult,
  PaginationParams,
} from "@/shared/types/pagination";

export async function getContactMessagesAdmin(
  params: PaginationParams,
): Promise<PaginatedResult<ContactMessageTableRow>> {
  const total = await prisma.contactMessage.count();
  const { skip, ...pagination } = createPaginationMeta(
    total,
    params.page,
    params.pageSize,
  );
  const messages = await prisma.contactMessage.findMany({
    skip,
    take: params.pageSize,
    select: {
      id: true,
      name: true,
      phone: true,
      message: true,
      status: true,
      createdAt: true,
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });

  return {
    ...pagination,
    items: messages,
  };
}
