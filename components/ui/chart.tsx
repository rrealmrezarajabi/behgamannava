"use client";

import * as React from "react";
import {
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  type TooltipContentProps,
} from "recharts";

import { cn } from "@/lib/utils";

export type ChartConfig = Record<
  string,
  {
    label: React.ReactNode;
    color: string;
  }
>;

const ChartContext = React.createContext<ChartConfig | null>(null);

function useChart() {
  const context = React.useContext(ChartContext);

  if (!context) {
    throw new Error("useChart must be used inside a ChartContainer");
  }

  return context;
}

function ChartContainer({
  id,
  className,
  children,
  config,
  ...props
}: React.ComponentProps<"div"> & {
  config: ChartConfig;
  children: React.ComponentProps<typeof ResponsiveContainer>["children"];
}) {
  const uniqueId = React.useId();
  const chartId = `chart-${id ?? uniqueId.replace(/:/g, "")}`;

  return (
    <ChartContext.Provider value={config}>
      <div
        data-chart={chartId}
        className={cn(
          "flex aspect-video justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line]:stroke-border/70 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-layer]:outline-none [&_.recharts-sector]:outline-none [&_.recharts-surface]:outline-none",
          className,
        )}
        style={
          {
            ...Object.fromEntries(
              Object.entries(config).map(([key, item]) => [
                `--color-${key}`,
                item.color,
              ]),
            ),
          } as React.CSSProperties
        }
        {...props}
      >
        <ResponsiveContainer>{children}</ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
}

const ChartTooltip = RechartsTooltip;

function ChartTooltipContent({
  active,
  payload,
  label,
  className,
}: Partial<TooltipContentProps<number, string>> & {
  className?: string;
}) {
  const config = useChart();

  if (!active || !payload?.length) {
    return null;
  }

  const payloadName = (
    payload[0]?.payload as { name?: string } | undefined
  )?.name;
  const tooltipLabel = label ?? payloadName;

  return (
    <div
      className={cn(
        "grid min-w-32 gap-2 rounded-lg border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md",
        className,
      )}
      dir="rtl"
    >
      {tooltipLabel ? (
        <p className="font-medium text-foreground">
          {String(tooltipLabel)}
        </p>
      ) : null}
      <div className="grid gap-1.5">
        {payload.map((item) => {
          const key = String(item.dataKey ?? item.name);
          const itemConfig = config[key];

          return (
            <div
              key={`${key}-${String(item.value)}`}
              className="flex items-center justify-between gap-5 text-muted-foreground"
            >
              <span className="flex items-center gap-2">
                <span
                  className="size-2 rounded-[2px]"
                  style={{ backgroundColor: item.color ?? itemConfig?.color }}
                />
                {itemConfig?.label ?? item.name}
              </span>
              <span className="font-mono font-medium text-foreground" dir="ltr">
                {Number(item.value).toLocaleString("fa-IR")}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export { ChartContainer, ChartTooltip, ChartTooltipContent };
