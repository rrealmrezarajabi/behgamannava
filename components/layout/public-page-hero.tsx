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
    <section className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#07111F_0%,#0B1628_52%,#102A56_100%)] py-16 sm:py-24">
      <motion.div
        aria-hidden="true"
        className="absolute -left-28 top-10 h-64 w-64 rounded-full border border-(--public-border-strong) opacity-30"
        initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.3, scale: 1 }}
        transition={{ duration: 1, ease: smoothEase }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute bottom-0 right-0 h-px w-full bg-[linear-gradient(90deg,transparent,rgba(96,165,250,0.55),transparent)]"
        initial={reduceMotion ? false : { scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 0.9, ease: smoothEase }}
      />
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="max-w-3xl"
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={pageHeroContainer}
        >
          <motion.div
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-(--public-border-strong) bg-[rgba(16,28,47,0.72)] px-3 py-2 text-sm font-medium text-(--public-text-secondary) shadow-[0_1px_2px_rgba(0,0,0,0.28)] backdrop-blur"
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
