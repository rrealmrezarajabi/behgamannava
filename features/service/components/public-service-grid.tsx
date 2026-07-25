"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Wrench } from "lucide-react";

import {
  cardGridContainer,
  cardReveal,
  sectionHeaderReveal,
} from "@/components/motion/variants";
import { Button } from "@/components/ui/button";
import type { ServiceTableRow } from "@/features/service/types";

type PublicServiceGridProps = {
  services: ServiceTableRow[];
  limit?: number;
  showViewAll?: boolean;
};

export function PublicServiceGrid({
  services,
  limit,
  showViewAll = false,
}: PublicServiceGridProps) {
  const visibleServices = limit ? services.slice(0, limit) : services;
  const reduceMotion = useReducedMotion();

  return (
    <section className="bg-(--public-bg) py-16 sm:py-24">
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
              <Wrench className="size-4 text-(--brand-highlight)" />
              خدمات تخصصی
            </div>
            <h2 className="text-3xl font-bold leading-[1.45] text-(--public-text-primary) sm:text-4xl">
              خدمات فنی برای زیرساخت پایدار
            </h2>
            <p className="mt-4 text-base leading-8 text-(--public-text-secondary) sm:text-lg">
              بخشی از خدمات قابل ارائه بهگامان نواگستر صبا برای راه‌اندازی،
              نگهداری و پشتیبانی زیرساخت فناوری اطلاعات کسب‌وکارها.
            </p>
          </div>

          {showViewAll ? (
            <Button
              variant="outline"
              className="h-11 self-start rounded-xl border-(--public-border-strong) px-5 text-(--public-text-secondary) hover:border-(--brand-highlight) hover:bg-[#172338] hover:text-(--public-text-primary) focus-visible:ring-(--brand-focus-ring) md:self-auto"
              render={<Link href="/services" />}
            >
              مشاهده همه خدمات
              <ArrowLeft className="size-4" />
            </Button>
          ) : null}
        </motion.div>

        <motion.div
          className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.18 }}
          variants={cardGridContainer}
        >
          {visibleServices.map((service) => {
            const hasImage = service.imageKey.trim().length > 0;

            return (
              <motion.article
                key={service.id}
                className="group overflow-hidden rounded-2xl border border-(--public-border) bg-(--public-surface) shadow-[0_1px_2px_rgba(0,0,0,0.28)] transition duration-200 hover:border-(--public-border-strong) hover:bg-(--public-surface-elevated) hover:shadow-[0_8px_24px_rgba(0,0,0,0.30)]"
                variants={cardReveal}
                whileHover={reduceMotion ? undefined : { y: -6 }}
                transition={{ duration: 0.22 }}
              >
                <div className="relative h-56 overflow-hidden bg-(--public-bg-alt) sm:h-64">
                  {hasImage ? (
                    <Image
                      src={service.imageUrl}
                      alt={service.title}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-(--public-surface-elevated)">
                      <Wrench className="size-12 text-(--brand-highlight)" />
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-2 text-sm font-medium text-(--public-text-muted)">
                    <CheckCircle2 className="size-4 text-(--brand-highlight)" />
                    <span>قابل ارائه برای کسب‌وکارها</span>
                  </div>

                  <h3 className="mt-4 line-clamp-2 min-h-16 text-xl font-bold leading-8 text-(--public-text-primary)">
                    {service.title}
                  </h3>

                  <p className="mt-3 line-clamp-3 min-h-19.5 text-sm leading-7 text-(--public-text-secondary)">
                    {service.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
