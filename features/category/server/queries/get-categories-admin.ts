import prisma from "@/shared/db/prisma";

export async function getCategoriesAdmin() {
  return prisma.category.findMany({
    orderBy: { createdAt: "desc" },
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
}
