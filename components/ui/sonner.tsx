"use client"

import { useTheme } from "next-themes"
import type { CSSProperties } from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={(theme === "light" ? "dark" : theme) as ToasterProps["theme"]}
      dir="rtl"
      position="top-left"
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--success-bg": "color-mix(in srgb, var(--success) 14%, var(--popover))",
          "--success-text": "var(--popover-foreground)",
          "--success-border": "color-mix(in srgb, var(--success) 55%, var(--border))",
          "--error-bg": "color-mix(in srgb, var(--destructive) 14%, var(--popover))",
          "--error-text": "var(--popover-foreground)",
          "--error-border": "color-mix(in srgb, var(--destructive) 55%, var(--border))",
          "--warning-bg": "color-mix(in srgb, var(--warning) 18%, var(--popover))",
          "--warning-text": "var(--popover-foreground)",
          "--warning-border": "color-mix(in srgb, var(--warning) 55%, var(--border))",
          "--info-bg": "color-mix(in srgb, var(--primary) 14%, var(--popover))",
          "--info-text": "var(--popover-foreground)",
          "--info-border": "color-mix(in srgb, var(--primary) 55%, var(--border))",
          "--border-radius": "var(--radius)",
        } as CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "!border-[var(--admin-border-strong)] !bg-[var(--admin-panel-elevated)] !text-[var(--admin-text-primary)] text-sm shadow-xl shadow-[#080614]/30 data-[type=success]:!border-[#22C55E]/70 data-[type=error]:!border-[#EF4444]/70 data-[type=warning]:!border-[#F59E0B]/70 data-[type=info]:!border-[#8B5CF6]/70 data-[type=loading]:!border-[#8B5CF6]/70",
          title: "!font-medium !text-[var(--admin-text-primary)]",
          description: "!text-[var(--admin-text-secondary)]",
          success: "!text-[#22C55E]",
          error: "!text-[#EF4444]",
          warning: "!text-[#F59E0B]",
          info: "!text-[#C4B5FD]",
          loading: "!text-[#C4B5FD]",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
