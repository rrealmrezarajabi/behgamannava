import "server-only";

import prisma from "@/shared/db/prisma";

const TEHRAN_TIME_ZONE = "Asia/Tehran";
const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TEHRAN_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const dateLabelFormatter = new Intl.DateTimeFormat("fa-IR", {
  timeZone: TEHRAN_TIME_ZONE,
  day: "numeric",
  month: "long",
});

function getDateKey(date: Date) {
  const parts = dateKeyFormatter.formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

export type DashboardOverview = Awaited<
  ReturnType<typeof getDashboardOverview>
>;

export async function getDashboardOverview() {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * DAY_IN_MILLISECONDS);
  const messageTrendStart = new Date(now.getTime() - 7 * DAY_IN_MILLISECONDS);

  const [
    productCount,
    recentProductCount,
    serviceCount,
    recentServiceCount,
    unreadMessageCount,
    messageCount,
    categories,
    recentMessages,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    prisma.service.count(),
    prisma.service.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    prisma.contactMessage.count({ where: { status: "NEW" } }),
    prisma.contactMessage.count(),
    prisma.category.findMany({
      select: {
        id: true,
        name: true,
        _count: { select: { products: true } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.contactMessage.findMany({
      where: { createdAt: { gte: messageTrendStart } },
      select: { createdAt: true },
    }),
  ]);

  const messagesByDate = recentMessages.reduce<Record<string, number>>(
    (totals, message) => {
      const key = getDateKey(message.createdAt);
      totals[key] = (totals[key] ?? 0) + 1;
      return totals;
    },
    {},
  );

  const messageTrend = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now.getTime() - (6 - index) * DAY_IN_MILLISECONDS);
    const key = getDateKey(date);

    return {
      date: key,
      label: dateLabelFormatter.format(date),
      total: messagesByDate[key] ?? 0,
    };
  });

  const categoryDistribution = categories
    .map((category) => ({
      name: category.name,
      total: category._count.products,
    }))
    .sort((first, second) => second.total - first.total)
    .slice(0, 6);

  return {
    stats: {
      products: {
        total: productCount,
        recent: recentProductCount,
      },
      categories: {
        total: categories.length,
        empty: categories.filter((category) => category._count.products === 0)
          .length,
      },
      services: {
        total: serviceCount,
        recent: recentServiceCount,
      },
      messages: {
        total: messageCount,
        unread: unreadMessageCount,
      },
    },
    messageTrend,
    categoryDistribution,
  };
}
