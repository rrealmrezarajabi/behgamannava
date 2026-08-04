"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Wrench } from "lucide-react";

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
    <section className="bg-(--public-bg-alt) py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <motion.div
          className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between"
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, amount: 0.35 }}
          variants={sectionHeaderReveal}
        >
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-(--brand-highlight)">
              <Wrench className="size-4" />
              خدمات تخصصی
            </div>
            <h2 className="text-3xl font-bold leading-[1.45] text-(--public-text-primary) sm:text-4xl">
              راهکار فنی، متناسب با مسئله واقعی
            </h2>
            <p className="mt-4 text-base leading-8 text-(--public-text-secondary) sm:text-lg">
              از زیرساخت شبکه تا تجهیزات حفاظتی و اداری، هر خدمت با نگاه مهندسی
              و مسیر اجرایی روشن ارائه می‌شود.
            </p>
          </div>

          {showViewAll ? (
            <Button
              variant="outline"
              className="h-11 self-start rounded-xl border-(--public-border-strong) px-5 text-(--public-text-primary) hover:border-(--brand-highlight) hover:bg-(--brand-soft) focus-visible:ring-(--brand-focus-ring) md:self-auto"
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
          viewport={{ once: true, amount: 0.1 }}
          variants={cardGridContainer}
        >
          {visibleServices.map((service) => {
            const hasImage = service.imageKey.trim().length > 0;

            return (
              <motion.article
                key={service.id}
                className="group overflow-hidden rounded-2xl border border-(--public-border) bg-(--public-surface) transition-colors duration-200 hover:border-(--public-border-strong) hover:bg-(--public-surface-elevated)"
                variants={cardReveal}
                whileHover={reduceMotion ? undefined : { y: -4 }}
                transition={{ duration: 0.2 }}
              >
                <div className="relative h-52 overflow-hidden bg-(--public-bg) sm:h-56">
                  {hasImage ? (
                    <Image
                      src={service.imageUrl}
                      alt={service.title}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition duration-300 group-hover:scale-[1.025]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-(--public-surface-elevated)">
                      <Wrench className="size-11 text-(--brand-highlight)" />
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold leading-8 text-(--public-text-primary)">
                    {service.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-(--public-text-secondary)">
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
