import "server-only";

import type { ServiceTableRow } from "@/features/service/types";
import prisma from "@/shared/db/prisma";
import { createPaginationMeta } from "@/shared/pagination";
import { getPublicUrl } from "@/shared/storage/local-storage";
import type {
  PaginatedResult,
  PaginationParams,
} from "@/shared/types/pagination";

export async function getServicesAdmin(
  params: PaginationParams,
): Promise<PaginatedResult<ServiceTableRow>> {
  const total = await prisma.service.count();
  const { skip, ...pagination } = createPaginationMeta(
    total,
    params.page,
    params.pageSize,
  );
  const services = await prisma.service.findMany({
    skip,
    take: params.pageSize,
    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      imageKey: true,
      createdAt: true,
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });

  return {
    ...pagination,
    items: services.map((service) => ({
      ...service,
      imageUrl: getPublicUrl(service.imageKey),
    })),
  };
}
