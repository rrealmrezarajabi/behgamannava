import "server-only";

import type { ServiceTableRow } from "@/features/service/types";
import prisma from "@/shared/db/prisma";
import { getPublicUrl } from "@/shared/storage/local-storage";

export async function getServicesAdmin(): Promise<ServiceTableRow[]> {
  const services = await prisma.service.findMany({
    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      imageKey: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return services.map((service) => ({
    ...service,
    imageUrl: getPublicUrl(service.imageKey),
  }));
}
