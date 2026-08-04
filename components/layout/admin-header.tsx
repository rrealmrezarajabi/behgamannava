"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { AdminSidebar } from "./admin-sidebar";

export function AdminHeader({ username }: { username: string }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-17 items-center justify-between border-b border-border bg-[var(--admin-panel)] px-4 sm:px-6 lg:px-8">
      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <SheetTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              aria-label="باز کردن منو"
            />
          }
        >
          <Menu className="h-5 w-5" />
        </SheetTrigger>
        <SheetContent
          side="right"
          closeButtonClassName="left-3 right-auto"
          className="dark w-70 border-sidebar-border bg-sidebar p-0"
        >
          <AdminSidebar onNavigate={() => setIsMobileMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="hidden md:block">
        <p className="text-base font-semibold">پنل مدیریت بهگامان</p>
        <p className="text-xs text-muted-foreground">
          مدیریت محتوا، محصولات و پیام‌ها
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="hidden text-sm text-muted-foreground sm:inline">
            {username}
          </span>
          <Avatar className="size-9 border border-border">
            <AvatarFallback className="bg-primary/12 text-sm text-[var(--brand-highlight)]">
              {username.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
