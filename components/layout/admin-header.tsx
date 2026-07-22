"use client";

import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { AdminSidebar } from "./admin-sidebar";

export function AdminHeader({ username }: { username: string }) {
  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <Sheet>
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
        <SheetContent side="right" className="dark w-[280px] border-sidebar-border bg-sidebar p-0">
          <AdminSidebar />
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
            <AvatarFallback className="bg-muted text-sm text-foreground">
              {username.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
