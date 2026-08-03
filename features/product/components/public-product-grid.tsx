"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Package, SearchX, Tags } from "lucide-react";

import {
  cardGridContainer,
  cardReveal,
  sectionHeaderReveal,
  smoothEase,
} from "@/components/motion/variants";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ProductTableRow } from "@/features/product/types";

type PublicProductGridProps = {
  products: ProductTableRow[];
  limit?: number;
  showViewAll?: boolean;
  sidebar?: ReactNode;
  toolbar?: ReactNode;
  pagination?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
};

const priceFormatter = new Intl.NumberFormat("fa-IR");

export function PublicProductGrid({
  products,
  limit,
  showViewAll = false,
  sidebar,
  toolbar,
  pagination,
  emptyTitle = "هنوز محصولی ثبت نشده است",
  emptyDescription = "پس از ثبت محصول، اطلاعات آن در این بخش نمایش داده می‌شود.",
}: PublicProductGridProps) {
  const visibleProducts = limit ? products.slice(0, limit) : products;
  const reduceMotion = useReducedMotion();

  return (
    <section className="bg-(--public-bg-alt) py-16 sm:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.35 }}
          variants={sectionHeaderReveal}
        >
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-(--public-border) bg-(--public-surface) px-3 py-2 text-sm font-medium text-(--public-text-secondary)">
              <Package className="size-4 text-(--brand-highlight)" />
              محصولات منتخب
            </div>
            <h2 className="text-3xl font-bold leading-[1.45] text-(--public-text-primary) sm:text-4xl">
              تجهیزات آماده برای زیرساخت قابل اتکا
            </h2>
            <p className="mt-4 text-base leading-8 text-(--public-text-secondary) sm:text-lg">
              بخشی از محصولات قابل ارائه بهگامان نواگستر صبا برای شبکه،
              تجهیزات اداری و نیازهای فناوری اطلاعات کسب‌وکارها.
            </p>
          </div>

          {showViewAll ? (
            <Button
              variant="outline"
              className="h-11 self-start rounded-xl border-(--public-border-strong) px-5 text-(--public-text-secondary) hover:border-(--brand-highlight) hover:bg-[#172338] hover:text-(--public-text-primary) focus-visible:ring-(--brand-focus-ring) md:self-auto"
              render={<Link href="/products" />}
            >
              مشاهده همه محصولات
              <ArrowLeft className="size-4" />
            </Button>
          ) : null}
        </motion.div>

        {toolbar ? (
          <motion.div
            className="mt-8"
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: smoothEase }}
          >
            {toolbar}
          </motion.div>
        ) : null}

        <div
          className={cn(
            "mt-10",
            sidebar && "grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]",
          )}
        >
          {sidebar ? (
            <motion.div
              className="min-w-0 self-start lg:sticky lg:top-24"
              initial={reduceMotion ? false : { opacity: 0, x: 18 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, ease: smoothEase }}
            >
              {sidebar}
            </motion.div>
          ) : null}

          {visibleProducts.length > 0 ? (
            <motion.div
              className={cn(
                "grid min-w-0 gap-5 sm:grid-cols-2",
                sidebar ? "xl:grid-cols-3" : "lg:grid-cols-3",
              )}
              initial={reduceMotion ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.14 }}
              variants={cardGridContainer}
            >
              {visibleProducts.map((product) => {
                const hasImage = product.imageKey.trim().length > 0;

                return (
                  <motion.article
                    key={product.id}
                    className="group overflow-hidden rounded-2xl border border-(--public-border) bg-(--public-surface) shadow-[0_1px_2px_rgba(0,0,0,0.28)] transition duration-200 hover:border-(--public-border-strong) hover:bg-(--public-surface-elevated) hover:shadow-[0_8px_24px_rgba(0,0,0,0.30)]"
                    variants={cardReveal}
                    whileHover={reduceMotion ? undefined : { y: -6 }}
                    transition={{ duration: 0.22 }}
                  >
                    <div className="relative h-56 overflow-hidden bg-(--public-bg) sm:h-64">
                      {hasImage ? (
                        <Image
                          src={product.imageUrl}
                          alt={product.title}
                          fill
                          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-(--public-surface-elevated)">
                          <Package className="size-12 text-(--brand-highlight)" />
                        </div>
                      )}
                    </div>

                    <div className="p-6">
                      <div className="flex items-center gap-2 text-sm font-medium text-(--public-text-muted)">
                        <Tags className="size-4 text-(--brand-highlight)" />
                        <span>{product.category.name}</span>
                      </div>

                      <h3 className="mt-4 line-clamp-2 min-h-16 text-xl font-bold leading-8 text-(--public-text-primary)">
                        {product.title}
                      </h3>

                      <p className="mt-3 line-clamp-3 min-h-19.5 text-sm leading-7 text-(--public-text-secondary)">
                        {product.description ||
                          "برای دریافت جزئیات فنی و موجودی این محصول با تیم بهگامان تماس بگیرید."}
                      </p>

                      <div className="mt-6 flex items-center justify-between gap-4 border-t border-(--public-border) pt-5">
                        <span className="text-sm font-medium text-(--public-text-muted)">
                          قیمت
                        </span>
                        <span className="text-lg font-bold text-(--public-text-primary)">
                          {priceFormatter.format(product.price)} تومان
                        </span>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              className="flex min-h-72 min-w-0 flex-col items-center justify-center rounded-2xl border border-dashed border-(--public-border-strong) bg-(--public-surface) p-8 text-center shadow-[0_1px_2px_rgba(0,0,0,0.28)]"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: smoothEase }}
            >
              <SearchX
                className="size-11 text-(--brand-highlight)"
                aria-hidden="true"
              />
              <h3 className="mt-5 text-xl font-bold text-(--public-text-primary)">
                {emptyTitle}
              </h3>
              <p className="mt-3 max-w-md text-sm leading-7 text-(--public-text-secondary)">
                {emptyDescription}
              </p>
            </motion.div>
          )}
        </div>

        {pagination ? (
          <div className={cn("mt-10", sidebar && "lg:ms-[264px]")}>{pagination}</div>
        ) : null}
      </div>
    </section>
  );
}
