"use client";

import Link from "next/link";
import {
  Area,
  AreaChart,
  Cell,
  CartesianGrid,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowUpLeft, ChartPie, MessageSquareText } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

type MessageTrendItem = {
  date: string;
  label: string;
  total: number;
};

type CategoryDistributionItem = {
  name: string;
  total: number;
};

const messageChartConfig = {
  total: {
    label: "پیام‌ها",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const productChartConfig = {
  total: {
    label: "محصول",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const categoryColors = [
  "#60a5fa",
  "#93c5fd",
  "#3b82f6",
  "#bfdbfe",
  "#7db3ff",
  "#5b8def",
] as const;

export function DashboardCharts({
  messageTrend,
  categoryDistribution,
}: {
  messageTrend: MessageTrendItem[];
  categoryDistribution: CategoryDistributionItem[];
}) {
  const weeklyMessageCount = messageTrend.reduce(
    (total, item) => total + item.total,
    0,
  );
  const categorizedProductCount = categoryDistribution.reduce(
    (total, item) => total + item.total,
    0,
  );
  const hasCategorizedProducts = categorizedProductCount > 0;

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,1fr)]">
      <Card>
        <CardHeader className="border-b">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <MessageSquareText className="size-4" />
            </span>
            <div>
              <CardTitle>روند پیام‌های دریافتی</CardTitle>
              <CardDescription>
                {weeklyMessageCount.toLocaleString("fa-IR")} پیام در ۷ روز اخیر
              </CardDescription>
            </div>
          </div>
          <CardAction>
            <Button
              variant="ghost"
              size="sm"
              render={<Link href="/admin/messages" />}
            >
              مشاهده پیام‌ها
              <ArrowUpLeft data-icon="inline-end" />
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="pt-2">
          <ChartContainer
            config={messageChartConfig}
            className="h-[260px] w-full"
          >
            <AreaChart
              accessibilityLayer
              data={messageTrend}
              margin={{ top: 20, right: 8, left: 8, bottom: 0 }}
            >
              <defs>
                <linearGradient id="message-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--color-total)"
                    stopOpacity={0.28}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--color-total)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tickMargin={12}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value) => Number(value).toLocaleString("fa-IR")}
                width={30}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent />}
              />
              <Area
                dataKey="total"
                type="monotone"
                fill="url(#message-fill)"
                stroke="var(--color-total)"
                strokeWidth={2}
                dot={{ fill: "var(--color-total)", r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, strokeWidth: 0 }}
              />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ChartPie className="size-4" />
            </span>
            <div>
              <CardTitle>محصولات بر اساس دسته</CardTitle>
              <CardDescription>ترکیب پرتعدادترین دسته‌بندی‌ها</CardDescription>
            </div>
          </div>
          <CardAction>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="مشاهده محصولات"
              render={<Link href="/admin/products" />}
            >
              <ArrowUpLeft />
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="pt-3">
          {hasCategorizedProducts ? (
            <div className="space-y-2">
              <div className="relative mx-auto h-[164px] max-w-[260px]">
                <ChartContainer
                  config={productChartConfig}
                  className="h-full w-full"
                >
                  <PieChart accessibilityLayer>
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent />}
                    />
                    <Pie
                      data={categoryDistribution}
                      dataKey="total"
                      nameKey="name"
                      innerRadius={50}
                      outerRadius={72}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {categoryDistribution.map((category, index) => (
                        <Cell
                          key={category.name}
                          fill={categoryColors[index % categoryColors.length]}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-0.5">
                  <span className="font-mono text-2xl font-semibold text-foreground">
                    {categorizedProductCount.toLocaleString("fa-IR")}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    محصول
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-5 gap-y-2">
                {categoryDistribution.map((category, index) => (
                  <div
                    key={category.name}
                    className="flex min-w-0 items-center gap-2 text-xs"
                  >
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          categoryColors[index % categoryColors.length],
                      }}
                    />
                    <span
                      className="min-w-0 flex-1 truncate text-muted-foreground"
                      title={category.name}
                    >
                      {category.name}
                    </span>
                    <span className="shrink-0 font-mono font-medium text-foreground">
                      {category.total.toLocaleString("fa-IR")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex h-[260px] flex-col items-center justify-center gap-2 text-center">
              <span className="flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                <ChartPie className="size-5" />
              </span>
              <p className="font-medium">هنوز محصولی ثبت نشده</p>
              <p className="max-w-60 text-xs text-muted-foreground">
                بعد از افزودن محصول، سهم هر دسته‌بندی اینجا نمایش داده می‌شود.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
