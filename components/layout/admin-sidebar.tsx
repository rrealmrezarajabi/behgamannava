"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { adminNavItems } from "./admin-nav-items";
import { LogoutButton } from "@/features/auth";

type AdminSidebarProps = {
  onNavigate?: () => void;
};

export function AdminSidebar({ onNavigate }: AdminSidebarProps = {}) {
  const pathname = usePathname();

  return (
    <nav className="flex h-full flex-col gap-6 p-6">
      <div className="space-y-1 border-b border-sidebar-border pb-6">
        <p className="text-lg font-semibold text-sidebar-foreground">
          بهگامان نواگستر صبا
        </p>
        <p className="text-xs text-muted-foreground">پنل مدیریت</p>
      </div>

      <div className="flex flex-col gap-2">
        {adminNavItems.map((item) => {
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm shadow-primary/20"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.title}
            </Link>
          );
        })}
      </div>

      <div className="mt-auto space-y-2 border-t border-sidebar-border pt-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <ExternalLink className="h-4 w-4" />
          مشاهده سایت
        </Link>
        <LogoutButton className="h-11 w-full justify-start gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive" />
      </div>
    </nav>
  );
}
