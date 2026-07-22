import "server-only";

import prisma from "@/shared/db/prisma";

export async function getProductsAdmin() {
  return prisma.product.findMany({
    include: {
      category: {
        select: { id: true, name: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}
