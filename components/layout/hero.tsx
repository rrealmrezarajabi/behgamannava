"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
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

const brandName = "بهگامان نواگستر صبا";

function TypewriterBrand({ reduceMotion }: { reduceMotion: boolean }) {
  const [text, setText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    let delay = isDeleting ? 48 : 90;

    if (!isDeleting && text === brandName) {
      delay = 3800;
    } else if (isDeleting && text === "") {
      delay = 1200;
    }

    const timeout = window.setTimeout(() => {
      if (!isDeleting && text === brandName) {
        setIsDeleting(true);
        return;
      }

      if (isDeleting && text === "") {
        setIsDeleting(false);
        return;
      }

      setText((currentText) =>
        isDeleting
          ? currentText.slice(0, -1)
          : brandName.slice(0, currentText.length + 1),
      );
    }, delay);

    return () => window.clearTimeout(timeout);
  }, [isDeleting, reduceMotion, text]);

  return (
    <span
      aria-hidden="true"
      className="inline-flex min-h-[1.3em] items-center"
    >
      <motion.span
        className="bg-[linear-gradient(90deg,#bfdbfe_0%,#60a5fa_42%,#eff6ff_65%,#93c5fd_100%)] bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(96,165,250,0.28)]"
        style={{ backgroundSize: "220% 100%" }}
        animate={
          reduceMotion
            ? undefined
            : { backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }
        }
        transition={
          reduceMotion
            ? undefined
            : { duration: 5, repeat: Infinity, ease: "linear" }
        }
      >
        {reduceMotion ? brandName : text}
      </motion.span>
      {!reduceMotion ? (
        <motion.span
          className="mr-1 inline-block h-[0.95em] w-[3px] rounded-full bg-(--brand-highlight) shadow-[0_0_12px_rgba(96,165,250,0.7)]"
          animate={{ opacity: [1, 1, 0, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
        />
      ) : null}
    </span>
  );
}

export function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative isolate flex min-h-[calc(100svh-72px)] overflow-hidden bg-(--public-bg)">
      <motion.div
        className="absolute inset-0"
        initial={reduceMotion ? false : "hidden"}
        animate="visible"
        variants={landingHeroImage}
      >
        <Image
          src="/images/Hero/hero-1.webp"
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
          <motion.h1
            className="max-w-3xl text-4xl font-bold leading-[1.3] text-(--public-text-primary) sm:text-5xl lg:text-[60px] lg:leading-19"
            variants={landingHeroItem}
          >
            <span className="sr-only">{brandName}</span>
            <TypewriterBrand reduceMotion={Boolean(reduceMotion)} />
          </motion.h1>
          <motion.p
            className="mt-5 max-w-2xl text-xl font-semibold leading-9 text-(--brand-highlight) sm:text-2xl"
            variants={landingHeroItem}
          >
            شبکه، ماشین‌های اداری و سیستم‌های امنیتی با اجرای دقیق و پشتیبانی
            پاسخ‌گو
          </motion.p>
          <motion.p
            className="mt-5 max-w-2xl text-base leading-8 text-(--public-text-secondary) sm:text-lg"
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
              className="h-13 rounded-xl bg-(--brand-primary) px-6 text-white shadow-[0_16px_48px_rgba(37,99,235,0.18)] hover:bg-(--brand-primary-hover) focus-visible:ring-(--brand-focus-ring)"
              render={<Link href="/services" />}
            >
              مشاهده خدمات
              <ArrowLeft className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="h-13 rounded-xl border-(--public-border-strong) px-6 text-(--public-text-secondary) hover:border-(--brand-highlight) hover:bg-[#172338] hover:text-(--public-text-primary) focus-visible:ring-(--brand-focus-ring)"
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
                className="flex min-h-16 items-center gap-3 rounded-2xl border border-(--public-border) bg-[rgba(16,28,47,0.78)] px-4 py-3 text-sm font-semibold text-(--public-text-primary) shadow-[0_1px_2px_rgba(0,0,0,0.28)] backdrop-blur transition-colors hover:border-(--public-border-strong) hover:bg-(--public-surface-elevated)"
                whileHover={reduceMotion ? undefined : { y: -4, scale: 1.02 }}
                transition={{ duration: 0.2 }}
              >
                <item.icon className="size-5 text-(--brand-highlight)" />
                <span>{item.label}</span>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium text-(--public-text-secondary)"
            variants={landingHeroItem}
          >
            {trustPoints.map((point) => (
              <span key={point} className="inline-flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-(--brand-highlight)" />
                {point}
              </span>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
