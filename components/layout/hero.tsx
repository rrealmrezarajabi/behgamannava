"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Network,
  ShieldCheck,
  Wrench,
} from "lucide-react";

import {
  landingHeroContainer,
  landingHeroImage,
  landingHeroItem,
} from "@/components/motion/variants";
import { Button } from "@/components/ui/button";
import { HeroProfileCard } from "@/components/layout/hero-profile-card";

const capabilities = [
  { icon: Network, label: "طراحی و پشتیبانی شبکه" },
  { icon: ShieldCheck, label: "سیستم‌های امنیتی و حفاظتی" },
  { icon: Wrench, label: "تعمیرات تجهیزات اداری" },
];

const trustPoints = [
  "مشاوره تا اجرا",
  "پشتیبانی قابل اتکا",
  "راهکار متناسب با کسب‌وکار",
];

export function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative isolate flex min-h-[calc(100svh-72px)] overflow-hidden bg-[var(--public-bg)]">
      <motion.div
        className="absolute inset-0"
        initial={reduceMotion ? false : "hidden"}
        animate="visible"
        variants={landingHeroImage}
      >
        <Image
          src="/images/Hero/hero-1.png"
          alt="تجهیزات شبکه در حال نصب و پیکربندی"
          fill
          className="object-cover object-center"
          priority
          sizes="100vw"
        />
      </motion.div>
      <div className="absolute inset-0 bg-[rgba(7,17,31,0.18)]" />
      <div className="absolute inset-y-0 right-0 w-full bg-[linear-gradient(90deg,rgba(7,17,31,0.08)_0%,rgba(7,17,31,0.62)_46%,rgba(7,17,31,0.94)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(180deg,rgba(7,17,31,0)_0%,#07111F_100%)]" />
      <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(96,165,250,0.45),transparent)]" />
      <HeroProfileCard />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <motion.div
          className="max-w-3xl"
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          variants={landingHeroContainer}
        >
          <motion.div
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--public-border-strong)] bg-[rgba(16,28,47,0.72)] px-3 py-2 text-sm font-medium text-[var(--public-text-secondary)] shadow-[0_1px_2px_rgba(0,0,0,0.28)] backdrop-blur"
            variants={landingHeroItem}
          >
            <CheckCircle2 className="size-4 text-[var(--brand-highlight)]" />
            خدمات فنی مهندسی برای سازمان‌ها و کسب‌وکارها
          </motion.div>

          <motion.h1
            className="max-w-3xl text-4xl font-bold leading-[1.3] text-[var(--public-text-primary)] sm:text-5xl lg:text-[60px] lg:leading-[76px]"
            variants={landingHeroItem}
          >
            بهگامان نواگستر صبا
          </motion.h1>
          <motion.p
            className="mt-5 max-w-2xl text-xl font-semibold leading-9 text-[var(--brand-highlight)] sm:text-2xl"
            variants={landingHeroItem}
          >
            شبکه، ماشین‌های اداری و سیستم‌های امنیتی با اجرای دقیق و پشتیبانی
            پاسخ‌گو
          </motion.p>
          <motion.p
            className="mt-5 max-w-2xl text-base leading-8 text-[var(--public-text-secondary)] sm:text-lg"
            variants={landingHeroItem}
          >
            از طراحی و پیاده‌سازی زیرساخت شبکه تا نصب تجهیزات حفاظتی، فروش
            تجهیزات فناوری اطلاعات و تعمیرات تخصصی، کنار تیم شما می‌مانیم تا
            کارها پایدار، قابل اندازه‌گیری و قابل اعتماد جلو بروند.
          </motion.p>

          <motion.div
            className="mt-8 flex flex-col gap-3 sm:flex-row"
            variants={landingHeroItem}
          >
            <Button
              size="lg"
              className="h-[52px] rounded-xl bg-[var(--brand-primary)] px-6 text-white shadow-[0_16px_48px_rgba(37,99,235,0.18)] hover:bg-[var(--brand-primary-hover)] focus-visible:ring-[var(--brand-focus-ring)]"
              render={<Link href="/services" />}
            >
              مشاهده خدمات
              <ArrowLeft className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="h-[52px] rounded-xl border-[var(--public-border-strong)] px-6 text-[var(--public-text-secondary)] hover:border-[var(--brand-highlight)] hover:bg-[#172338] hover:text-[var(--public-text-primary)] focus-visible:ring-[var(--brand-focus-ring)]"
              render={<Link href="/contact" />}
            >
              دریافت مشاوره
            </Button>
          </motion.div>

          <motion.div
            className="mt-10 grid gap-3 sm:grid-cols-3"
            variants={landingHeroItem}
          >
            {capabilities.map((item) => (
              <motion.div
                key={item.label}
                className="flex min-h-16 items-center gap-3 rounded-2xl border border-[var(--public-border)] bg-[rgba(16,28,47,0.78)] px-4 py-3 text-sm font-semibold text-[var(--public-text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.28)] backdrop-blur transition-colors hover:border-[var(--public-border-strong)] hover:bg-[var(--public-surface-elevated)]"
                whileHover={reduceMotion ? undefined : { y: -4, scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                <item.icon className="size-5 text-[var(--brand-highlight)]" />
                <span>{item.label}</span>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium text-[var(--public-text-secondary)]"
            variants={landingHeroItem}
          >
            {trustPoints.map((point) => (
              <span key={point} className="inline-flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-[var(--brand-highlight)]" />
                {point}
              </span>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
