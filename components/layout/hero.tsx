"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Headphones,
  Network,
  ShieldCheck,
} from "lucide-react";

import {
  landingHeroContainer,
  landingHeroImage,
  landingHeroItem,
} from "@/components/motion/variants";
import { Button } from "@/components/ui/button";

const benefits = [
  { icon: Network, label: "طراحی تا اجرا" },
  { icon: ShieldCheck, label: "راهکار متناسب" },
  { icon: Headphones, label: "پشتیبانی پاسخ‌گو" },
];

export function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative isolate overflow-hidden bg-(--public-bg)">
      <div
        aria-hidden="true"
        className="absolute -top-56 left-[44%] h-112 w-112 rounded-full bg-(--brand-primary) opacity-12 blur-3xl max-lg:hidden"
      />

      <div
        className="relative z-[2] mx-auto grid min-h-[760px] w-full max-w-[1440px] items-center gap-14 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,0.88fr)_minmax(560px,1.12fr)] lg:px-10 lg:py-24"
        dir="ltr"
      >
        <motion.div
          className="relative z-10 max-w-2xl text-right"
          dir="rtl"
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={landingHeroContainer}
        >
          <motion.div
            className="inline-flex items-center gap-2 rounded-full border border-(--public-border) bg-(--public-surface) px-3.5 py-2 text-sm font-medium text-(--public-text-secondary)"
            variants={landingHeroItem}
          >
            <span className="size-2 rounded-full bg-(--brand-primary)" />
            شبکه، امنیت و تجهیزات اداری
          </motion.div>

          <motion.h1
            className="mt-7 text-[2.7rem] font-bold leading-[1.35] tracking-[-0.025em] text-(--public-text-primary) sm:text-5xl lg:text-[3.7rem] lg:leading-[1.28]"
            variants={landingHeroItem}
          >
            فنی مهندسی <span className="text-(--brand-highlight)">بهگامان</span>
          </motion.h1>

          <motion.h2
            className="mt-5 text-xl font-semibold leading-9 text-(--public-text-primary) sm:text-2xl"
            variants={landingHeroItem}
          >
            زیرساختی مطمئن برای کسب‌وکار مدرن
          </motion.h2>

          <motion.p
            className="mt-3 max-w-xl text-sm leading-7 text-(--public-text-secondary) sm:text-base sm:leading-8"
            variants={landingHeroItem}
          >
            طراحی و پشتیبانی شبکه، سیستم‌های امنیتی و تعمیرات تجهیزات اداری؛
            یک مسیر دقیق از مشاوره تا اجرای پایدار و پشتیبانی واقعی.
          </motion.p>

          <motion.div
            className="mt-9 flex flex-col gap-3 sm:flex-row"
            variants={landingHeroItem}
          >
            <Button
              size="lg"
              className="h-13 rounded-xl bg-(--brand-primary) px-6 text-white shadow-[0_14px_38px_rgba(139,92,246,0.18)] hover:bg-(--brand-primary-hover) active:bg-(--brand-primary-active) focus-visible:ring-(--brand-focus-ring)"
              render={<Link href="/services" />}
            >
              مشاهده خدمات
              <ArrowLeft className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="h-13 rounded-xl border-(--public-border-strong) px-6 text-(--public-text-primary) hover:border-(--brand-highlight) hover:bg-(--brand-soft) focus-visible:ring-(--brand-focus-ring)"
              render={<Link href="/contact" />}
            >
              دریافت مشاوره
            </Button>
          </motion.div>

        </motion.div>

        <motion.div
          className="relative mx-auto w-full max-w-3xl"
          dir="rtl"
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={landingHeroImage}
        >
          <div className="absolute -inset-4 -z-10 rounded-[32px] bg-(--brand-primary) opacity-16 blur-3xl" />
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-(--public-border-strong) bg-(--public-surface)">
            <Image
              src="/images/Hero/hero-1.webp"
              alt="کارشناس در حال نصب و پیکربندی تجهیزات شبکه"
              fill
              className="object-cover object-center saturate-[0.82] [filter:hue-rotate(18deg)_saturate(.82)_contrast(1.04)]"
              priority
              sizes="(min-width: 1024px) 54vw, 100vw"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,7,24,0.04),rgba(30,18,58,0.28))]" />
          </div>

          <div
            className="mt-6 grid gap-3 sm:grid-cols-3"
            dir="rtl"
          >
            {benefits.map((item) => (
              <div
                key={item.label}
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-(--public-border) bg-(--public-surface) px-3 text-sm font-medium text-(--public-text-secondary) transition-colors hover:border-(--public-border-strong) hover:bg-(--public-surface-elevated)"
              >
                <item.icon className="size-4 text-(--brand-highlight)" />
                {item.label}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[70%] w-full opacity-95 max-sm:h-[38%] max-sm:opacity-55"
      >
        <defs>
          <pattern
            id="hero-dot-pattern-primary"
            width="18"
            height="18"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r="1" fill="#c4b5fd" opacity="0.5" />
          </pattern>
          <pattern
            id="hero-dot-pattern-secondary"
            width="18"
            height="18"
            x="9"
            y="9"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r="1" fill="#a78bfa" opacity="0.32" />
          </pattern>
          <filter
            id="hero-dot-soft-glow"
            x="-12%"
            y="-20%"
            width="124%"
            height="140%"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="2.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient
            id="hero-dot-mask-gradient"
            x1="0"
            y1="0"
            x2="0"
            y2="360"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="white" stopOpacity="0" />
            <stop offset="0.18" stopColor="white" stopOpacity="0.08" />
            <stop offset="0.48" stopColor="white" stopOpacity="0.9" />
            <stop offset="1" stopColor="white" stopOpacity="0.38" />
          </linearGradient>
          <mask id="hero-dot-vertical-fade">
            <rect
              width="1440"
              height="360"
              fill="url(#hero-dot-mask-gradient)"
            />
          </mask>
        </defs>

        <g
          mask="url(#hero-dot-vertical-fade)"
          filter="url(#hero-dot-soft-glow)"
        >
          <path
            d="M1440 58C1285 28 1180 118 1015 88C850 58 760 160 590 136C410 112 300 224 0 252V360H1440Z"
            fill="url(#hero-dot-pattern-primary)"
          />
          <path
            d="M1440 132C1270 98 1155 184 995 158C830 130 700 235 540 208C360 180 220 282 0 304V360H1440Z"
            fill="url(#hero-dot-pattern-secondary)"
          />
        </g>
      </svg>
    </section>
  );
}
