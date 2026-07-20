"use client";

import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { AdminSidebar } from "./admin-sidebar";
import { LogoutButton } from "@/features/auth/components/logout-button";

export function AdminHeader({ username }: { username: string }) {
  return (
    <header className="flex h-14 items-center justify-between border-b px-4">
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
        <SheetContent side="right" className="w-64 p-0">
          <AdminSidebar />
        </SheetContent>
      </Sheet>

      <span className="hidden md:block font-semibold">پنل مدیریت بهگمان</span>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Avatar className="h-7 w-7">
            <AvatarFallback>{username.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <span className="hidden sm:inline text-sm">{username}</span>
        </div>
        <LogoutButton />
      </div>
    </header>
  );
}
