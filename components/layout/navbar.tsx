"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Menu, MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "خانه" },
  { href: "/services", label: "خدمات" },
  { href: "/products", label: "محصولات" },
];

type NavbarProps = {
  showAdminLink?: boolean;
};

export function Navbar({ showAdminLink = false }: NavbarProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--public-border)] bg-[rgba(7,17,31,0.86)] backdrop-blur-2xl">
      <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center rounded-md outline-none transition-colors focus-visible:ring-3 focus-visible:ring-[var(--brand-focus-ring)]"
          aria-label="خانه"
        >
          <span className="flex flex-col">
            <span className="text-base font-bold leading-6 text-[var(--public-text-primary)] sm:text-lg">
              بهگامان نواگستر صبا
            </span>
            <span className="text-xs font-medium text-[var(--public-text-muted)]">
              فنی مهندسی شبکه و تجهیزات اداری
            </span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-5 md:flex"
          aria-label="ناوبری اصلی"
        >
          {navLinks.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Button
                key={link.href}
                variant="ghost"
                size="sm"
                className={cn(
                  "rounded-xl px-4 text-[var(--public-text-secondary)] hover:bg-[rgba(148,163,184,0.10)] hover:text-[var(--public-text-primary)] focus-visible:ring-[var(--brand-focus-ring)]",
                  isActive &&
                    "bg-[rgba(37,99,235,0.14)] text-[var(--brand-highlight)] hover:bg-[rgba(37,99,235,0.18)] hover:text-[var(--brand-highlight)]",
                )}
                render={<Link href={link.href} />}
              >
                {link.label}
              </Button>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Button
            size="sm"
            className="h-9 gap-2 rounded-xl bg-[var(--brand-primary)] px-4 text-white shadow-[0_16px_48px_rgba(37,99,235,0.18)] hover:bg-[var(--brand-primary-hover)] focus-visible:ring-[var(--brand-focus-ring)]"
            render={<Link href="/contact" />}
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            <span>درخواست مشاوره</span>
          </Button>

          {showAdminLink && (
            <Button
              size="sm"
              className="h-9 gap-2 rounded-xl bg-[var(--brand-primary)] px-4 text-white shadow-[0_16px_48px_rgba(37,99,235,0.18)] hover:bg-[var(--brand-primary-hover)] focus-visible:ring-[var(--brand-focus-ring)]"
              render={<Link href="/admin" />}
            >
              <LayoutDashboard className="size-4" aria-hidden="true" />
              <span>پنل مدیریت</span>
            </Button>
          )}
        </div>

        <Sheet>
          <SheetTrigger
            render={
              <Button
                variant="outline"
                size="icon-sm"
                className="border-[var(--public-border-strong)] text-[var(--public-text-primary)] hover:bg-[rgba(148,163,184,0.10)] md:hidden"
                aria-label="باز کردن منو"
              />
            }
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent
            side="right"
            closeButtonClassName="left-3 right-auto"
            className="w-[84vw] max-w-sm border-[var(--public-border)] bg-[var(--public-surface)] p-0 text-[var(--public-text-primary)]"
          >
            <SheetHeader className="border-b border-[var(--public-border)] p-5 text-right">
              <SheetTitle className="text-[var(--public-text-primary)]">
                بهگامان نواگستر صبا
              </SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 p-4" aria-label="ناوبری موبایل">
              {navLinks.map((link) => (
                <SheetClose key={link.href} render={<Link href={link.href} />}>
                  <span
                    className={cn(
                      "block rounded-xl px-3 py-3 text-sm font-medium text-[var(--public-text-secondary)] transition-colors hover:bg-[var(--public-surface-hover)] hover:text-[var(--public-text-primary)]",
                      (link.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(link.href)) &&
                        "bg-[rgba(37,99,235,0.14)] text-[var(--brand-highlight)]",
                    )}
                  >
                    {link.label}
                  </span>
                </SheetClose>
              ))}
            </nav>
            <div className="mt-auto grid gap-2 border-t border-[var(--public-border)] p-4">
              {showAdminLink && (
                <SheetClose render={<Link href="/admin" />}>
                  <span className="flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--brand-primary-hover)]">
                    <LayoutDashboard className="size-4" aria-hidden="true" />
                    پنل مدیریت
                  </span>
                </SheetClose>
              )}
              <Button
                className="rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)]"
                render={<Link href="/contact" />}
              >
                درخواست مشاوره
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
