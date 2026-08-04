"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Package, Wrench } from "lucide-react";

import {
  pageHeroContainer,
  pageHeroItem,
  smoothEase,
} from "@/components/motion/variants";

type PublicPageHeroProps = {
  kind: "products" | "services";
  eyebrow: string;
  title: string;
  description: string;
};

const icons = {
  products: Package,
  services: Wrench,
};

export function PublicPageHero({
  kind,
  eyebrow,
  title,
  description,
}: PublicPageHeroProps) {
  const reduceMotion = useReducedMotion();
  const Icon = icons[kind];

  return (
    <section className="relative isolate overflow-hidden border-b border-(--public-border) bg-[linear-gradient(135deg,#090718_0%,#100C25_58%,#1B1438_100%)] py-20 sm:py-28">
      <motion.div
        aria-hidden="true"
        className="absolute -left-28 top-10 h-64 w-64 rounded-full border border-(--public-border-strong) opacity-30"
        initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.3, scale: 1 }}
        transition={{ duration: 1, ease: smoothEase }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute bottom-0 right-0 h-px w-full bg-[linear-gradient(90deg,transparent,rgba(196,181,253,0.42),transparent)]"
        initial={reduceMotion ? false : { scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 0.9, ease: smoothEase }}
      />
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <motion.div
          className="max-w-3xl"
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={pageHeroContainer}
        >
          <motion.div
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-(--public-border-strong) bg-(--public-surface) px-3.5 py-2 text-sm font-medium text-(--public-text-secondary)"
            variants={pageHeroItem}
          >
            <Icon className="size-4 text-(--brand-highlight)" />
            {eyebrow}
          </motion.div>
          <motion.h1
            className="text-4xl font-bold leading-[1.35] text-(--public-text-primary) sm:text-5xl"
            variants={pageHeroItem}
          >
            {title}
          </motion.h1>
          <motion.p
            className="mt-5 max-w-2xl text-base leading-8 text-(--public-text-secondary) sm:text-lg"
            variants={pageHeroItem}
          >
            {description}
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
