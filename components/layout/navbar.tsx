"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion, useReducedMotion } from "framer-motion";
import {
  LayoutDashboard,
  LoaderCircle,
  Menu,
  MessageCircle,
} from "lucide-react";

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

export function Navbar() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  const { data: session, status } = useSession();

  const isSessionLoading = status === "loading";

  const showAdminLink = status === "authenticated" && Boolean(session?.user);

  return (
    <motion.header
      className="sticky top-0 z-40 border-b border-(--public-border-strong) bg-[rgba(16,12,37,0.96)] shadow-[0_8px_28px_rgba(9,7,24,0.14)] backdrop-blur-xl"
      initial={reduceMotion ? false : { y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: smoothEase }}
    >
      <motion.div
        className="mx-auto flex h-18 w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10"
        initial={reduceMotion ? false : "hidden"}
        animate="visible"
        variants={navbarContainer}
      >
        <motion.div variants={navbarItem}>
          <Link
            href="/"
            className="group flex items-center rounded-md outline-none transition-colors focus-visible:ring-3 focus-visible:ring-(--brand-focus-ring)"
            aria-label="خانه"
          >
            <span className="flex flex-col">
              <span className="text-base font-bold leading-6 text-(--public-text-primary) transition-colors group-hover:text-(--brand-highlight) sm:text-lg">
                بهگامان نواگستر صبا
              </span>
            </span>
          </Link>
        </motion.div>

        <motion.nav
          className="hidden h-full items-center gap-6 md:flex"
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
                  "relative isolate h-full overflow-visible rounded-none px-2 text-(--public-text-secondary) duration-150 ease-out hover:bg-transparent hover:text-(--public-text-primary) focus-visible:ring-(--brand-focus-ring)",
                  isActive &&
                    "text-(--brand-highlight) hover:text-(--brand-highlight)",
                )}
                render={<Link href={link.href} />}
              >
                {isActive ? (
                  <motion.span
                    layoutId="public-navbar-active"
                    className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-(--brand-primary)"
                    transition={{
                      duration: 0.18,
                      ease: smoothEase,
                    }}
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
              className="h-10 gap-2 rounded-xl bg-(--brand-primary) px-4 text-white hover:bg-(--brand-primary-hover) active:bg-(--brand-primary-active) focus-visible:ring-(--brand-focus-ring)"
              render={<Link href="/contact" />}
            >
              <MessageCircle className="size-4" aria-hidden="true" />

              <span>درخواست مشاوره</span>
            </Button>
          </motion.div>

          {isSessionLoading ? (
            <div
              className="flex h-9 w-9 items-center justify-center"
              aria-label="در حال بررسی وضعیت ورود"
            >
              <LoaderCircle
                className="size-4 animate-spin text-(--public-text-muted)"
                aria-hidden="true"
              />
            </div>
          ) : null}

          {showAdminLink ? (
            <motion.div
              whileHover={reduceMotion ? undefined : { y: -2 }}
              variants={navbarItem}
              transition={{ duration: 0.12, ease: "easeOut" }}
            >
              <Button
                variant="outline"
                size="sm"
                className="h-10 gap-2 rounded-xl border-(--public-border-strong) px-4 text-(--public-text-primary) hover:border-(--brand-highlight) hover:bg-(--brand-soft) focus-visible:ring-(--brand-focus-ring)"
                render={<Link href="/admin" />}
              >
                <LayoutDashboard className="size-4" aria-hidden="true" />

                <span>پنل مدیریت</span>
              </Button>
            </motion.div>
          ) : null}
        </motion.div>

        <motion.div className="md:hidden" variants={navbarItem}>
          <Sheet>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon-sm"
                  className="border-(--public-border-strong) text-(--public-text-primary) hover:bg-(--brand-soft) md:hidden"
                  aria-label="باز کردن منو"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>

            <SheetContent
              side="right"
              closeButtonClassName="left-3 right-auto"
              className="w-[84vw] max-w-sm border-(--public-border) bg-(--public-surface) p-0 text-(--public-text-primary)"
            >
              <SheetHeader className="border-b border-(--public-border) p-5 text-right">
                <SheetTitle className="text-(--public-text-primary)">
                  بهگامان نواگستر صبا
                </SheetTitle>
              </SheetHeader>

              <nav
                className="flex flex-col gap-1 p-4"
                aria-label="ناوبری موبایل"
              >
                {navLinks.map((link) => {
                  const isActive =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);

                  return (
                    <SheetClose
                      key={link.href}
                      nativeButton={false}
                      render={<Link href={link.href} />}
                    >
                      <motion.span
                        className={cn(
                          "block rounded-xl px-3 py-3 text-sm font-medium text-(--public-text-secondary) transition-colors hover:bg-(--public-surface-hover) hover:text-(--public-text-primary)",
                          isActive &&
                            "bg-(--brand-soft) text-(--brand-highlight)",
                        )}
                        whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                      >
                        {link.label}
                      </motion.span>
                    </SheetClose>
                  );
                })}
              </nav>

              <div className="mt-auto grid gap-2 border-t border-(--public-border) p-4">
                {isSessionLoading ? (
                  <div className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm text-(--public-text-muted)">
                    <LoaderCircle
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />

                    <span>در حال بررسی وضعیت ورود...</span>
                  </div>
                ) : null}

                {showAdminLink ? (
                  <SheetClose
                    nativeButton={false}
                    render={<Link href="/admin" />}
                  >
                    <span className="flex items-center justify-center gap-2 rounded-xl bg-(--brand-primary) px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-(--brand-primary-hover)">
                      <LayoutDashboard className="size-4" aria-hidden="true" />
                      پنل مدیریت
                    </span>
                  </SheetClose>
                ) : null}

                <Button
                  className="rounded-xl bg-(--brand-primary) hover:bg-(--brand-primary-hover)"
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
