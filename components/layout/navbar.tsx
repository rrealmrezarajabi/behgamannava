"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { LayoutDashboard, Menu, MessageCircle } from "lucide-react";

import {
  navbarContainer,
  navbarItem,
  smoothEase,
} from "@/components/motion/variants";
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
  const reduceMotion = useReducedMotion();

  return (
    <motion.header
      className="sticky top-0 z-40 border-b border-[var(--public-border)] bg-[rgba(7,17,31,0.86)] backdrop-blur-2xl"
      initial={reduceMotion ? false : { y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: smoothEase }}
    >
      <motion.div
        className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        initial={reduceMotion ? false : "hidden"}
        animate="visible"
        variants={navbarContainer}
      >
        <motion.div variants={navbarItem}>
          <Link
            href="/"
            className="group flex items-center rounded-md outline-none transition-colors focus-visible:ring-3 focus-visible:ring-[var(--brand-focus-ring)]"
            aria-label="خانه"
          >
            <span className="flex flex-col">
              <span className="text-base font-bold leading-6 text-[var(--public-text-primary)] transition-colors group-hover:text-[var(--brand-highlight)] sm:text-lg">
                بهگامان نواگستر صبا
              </span>
              <span className="text-xs font-medium text-[var(--public-text-muted)]">
                فنی مهندسی شبکه و تجهیزات اداری
              </span>
            </span>
          </Link>
        </motion.div>

        <motion.nav
          className="hidden items-center gap-5 md:flex"
          aria-label="ناوبری اصلی"
          variants={navbarContainer}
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
                  "relative isolate overflow-hidden rounded-xl px-4 text-[var(--public-text-secondary)] duration-150 ease-out hover:bg-[rgba(148,163,184,0.10)] hover:text-[var(--public-text-primary)] focus-visible:ring-[var(--brand-focus-ring)]",
                  isActive &&
                    "text-[var(--brand-highlight)] hover:text-[var(--brand-highlight)]",
                )}
                render={<Link href={link.href} />}
              >
                {isActive ? (
                  <motion.span
                    layoutId="public-navbar-active"
                    className="absolute inset-0 -z-10 rounded-xl bg-[rgba(37,99,235,0.14)]"
                    transition={{ duration: 0.18, ease: smoothEase }}
                  />
                ) : null}
                <motion.span
                  className="inline-block transition-transform duration-100 ease-out group-hover/button:-translate-y-0.5"
                  variants={navbarItem}
                >
                  {link.label}
                </motion.span>
              </Button>
            );
          })}
        </motion.nav>

        <motion.div
          className="hidden items-center gap-3 md:flex"
          variants={navbarItem}
        >
          <motion.div
            whileHover={reduceMotion ? undefined : { y: -2 }}
            transition={{ duration: 0.12, ease: "easeOut" }}
          >
            <Button
              size="sm"
              className="h-9 gap-2 rounded-xl bg-[var(--brand-primary)] px-4 text-white shadow-[0_16px_48px_rgba(37,99,235,0.18)] hover:bg-[var(--brand-primary-hover)] focus-visible:ring-[var(--brand-focus-ring)]"
              render={<Link href="/contact" />}
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              <span>درخواست مشاوره</span>
            </Button>
          </motion.div>

          {showAdminLink && (
            <motion.div
              whileHover={reduceMotion ? undefined : { y: -2 }}
              variants={navbarItem}
              transition={{ duration: 0.12, ease: "easeOut" }}
            >
              <Button
                size="sm"
                className="h-9 gap-2 rounded-xl bg-[var(--brand-primary)] px-4 text-white shadow-[0_16px_48px_rgba(37,99,235,0.18)] hover:bg-[var(--brand-primary-hover)] focus-visible:ring-[var(--brand-focus-ring)]"
                render={<Link href="/admin" />}
              >
                <LayoutDashboard className="size-4" aria-hidden="true" />
                <span>پنل مدیریت</span>
              </Button>
            </motion.div>
          )}
        </motion.div>

        <motion.div className="md:hidden" variants={navbarItem}>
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
              <nav
                className="flex flex-col gap-1 p-4"
                aria-label="ناوبری موبایل"
              >
                {navLinks.map((link) => (
                  <SheetClose
                    key={link.href}
                    render={<Link href={link.href} />}
                  >
                    <motion.span
                      className={cn(
                        "block rounded-xl px-3 py-3 text-sm font-medium text-[var(--public-text-secondary)] transition-colors hover:bg-[var(--public-surface-hover)] hover:text-[var(--public-text-primary)]",
                        (link.href === "/"
                          ? pathname === "/"
                          : pathname.startsWith(link.href)) &&
                          "bg-[rgba(37,99,235,0.14)] text-[var(--brand-highlight)]",
                      )}
                      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                    >
                      {link.label}
                    </motion.span>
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
        </motion.div>
      </motion.div>
    </motion.header>
  );
}
