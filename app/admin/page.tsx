import Link from "next/link";
import {
  ArrowUpLeft,
  FolderTree,
  Mail,
  Package,
  Wrench,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DashboardCharts } from "@/features/dashboard/components/dashboard-charts";
import { getDashboardOverview } from "@/features/dashboard/server/queries/get-dashboard-overview";
import { cn } from "@/lib/utils";

const numberFormatter = new Intl.NumberFormat("fa-IR");

export default async function AdminDashboard() {
  const overview = await getDashboardOverview();
  const { stats } = overview;

  const dashboardItems = [
    {
      title: "محصولات",
      value: stats.products.total,
      description: `${numberFormatter.format(stats.products.recent)} مورد جدید در ۳۰ روز اخیر`,
      href: "/admin/products",
      icon: Package,
      highlighted: false,
    },
    {
      title: "دسته‌بندی‌ها",
      value: stats.categories.total,
      description:
        stats.categories.empty > 0
          ? `${numberFormatter.format(stats.categories.empty)} دسته بدون محصول`
          : "همه دسته‌ها دارای محصول هستند",
      href: "/admin/categories",
      icon: FolderTree,
      highlighted: false,
    },
    {
      title: "خدمات",
      value: stats.services.total,
      description: `${numberFormatter.format(stats.services.recent)} مورد جدید در ۳۰ روز اخیر`,
      href: "/admin/services",
      icon: Wrench,
      highlighted: false,
    },
    {
      title: "پیام‌های جدید",
      value: stats.messages.unread,
      description: `از مجموع ${numberFormatter.format(stats.messages.total)} پیام دریافتی`,
      href: "/admin/messages",
      icon: Mail,
      highlighted: stats.messages.unread > 0,
    },
  ] as const;

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">داشبورد</h1>
          <p className="text-sm text-muted-foreground">
            نمای کلی محتوا و پیام‌های وب‌سایت بهگامان.
          </p>
        </div>
        {stats.messages.unread > 0 ? (
          <Badge
            variant="outline"
            className="h-7 border-primary/30 bg-primary/10 px-2.5 text-primary"
          >
            <span className="size-1.5 rounded-full bg-primary" />
            {numberFormatter.format(stats.messages.unread)} پیام نیازمند بررسی
          </Badge>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardItems.map((item) => (
          <Card
            key={item.title}
            className={cn(
              "relative transition-colors hover:border-[var(--admin-border-strong)] hover:bg-[var(--admin-panel-elevated)]",
              item.highlighted && "border-primary/35",
            )}
          >
            <CardHeader>
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground",
                    item.highlighted && "bg-primary/10 text-primary",
                  )}
                >
                  <item.icon className="size-4.5" />
                </span>
                <div>
                  <CardDescription>{item.title}</CardDescription>
                  <CardTitle className="mt-0.5 text-2xl font-semibold">
                    {numberFormatter.format(item.value)}
                  </CardTitle>
                </div>
              </div>
              <CardAction>
                <Link
                  href={item.href}
                  className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label={`مشاهده ${item.title}`}
                >
                  <ArrowUpLeft className="size-4" />
                </Link>
              </CardAction>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              {item.description}
            </CardContent>
          </Card>
        ))}
      </div>

      <DashboardCharts
        messageTrend={overview.messageTrend}
        categoryDistribution={overview.categoryDistribution}
      />
    </div>
  );
}
