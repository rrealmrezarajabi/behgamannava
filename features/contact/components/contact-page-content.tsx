"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  Clock3,
  MapPin,
  MessageCircle,
  Phone,
  Smartphone,
} from "lucide-react";

import {
  cardGridContainer,
  cardReveal,
  pageHeroContainer,
  pageHeroItem,
  sectionHeaderReveal,
  smoothEase,
} from "@/components/motion/variants";
import { Button } from "@/components/ui/button";
import { ContactMessageForm } from "@/features/contact/components/contact-message-form";

const contactInfo = [
  {
    icon: Smartphone,
    label: "موبایل",
    value: "۰۹۱۸۳۱۴۵۰۴۵",
    href: "tel:09183145045",
  },
  {
    icon: Phone,
    label: "تلفن ثابت",
    value: "۰۸۱-۳۳۱۲۵۵۳۹",
    href: "tel:08133125539",
  },
  {
    icon: MapPin,
    label: "آدرس",
    value: "همدان، اسدآباد، میدان دانشگاه، روبه‌روی اداره امور دارایی",
    href: null,
  },
];

export function ContactPageContent() {
  const reduceMotion = useReducedMotion();

  return (
    <>
      <section className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#07111F_0%,#0B1628_50%,#102A56_100%)] py-16 sm:py-24">
        <motion.div
          aria-hidden="true"
          className="absolute bottom-0 right-0 h-px w-full bg-[linear-gradient(90deg,transparent,rgba(96,165,250,0.55),transparent)]"
          initial={reduceMotion ? false : { scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.9, ease: smoothEase }}
        />
        <motion.div
          aria-hidden="true"
          className="absolute -left-28 top-10 h-64 w-64 rounded-full border border-(--public-border-strong) opacity-30"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.3, scale: 1 }}
          transition={{ duration: 1, ease: smoothEase }}
        />

        <div className="mx-auto w-full max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <motion.div
            className="mx-auto max-w-3xl"
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            variants={pageHeroContainer}
          >
            <motion.div
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-(--public-border-strong) bg-[rgba(16,28,47,0.72)] px-3 py-2 text-sm font-medium text-(--public-text-secondary) shadow-[0_1px_2px_rgba(0,0,0,0.28)] backdrop-blur"
              variants={pageHeroItem}
            >
              <MessageCircle className="size-4 text-(--brand-highlight)" />
              ارتباط با بهگامان
            </motion.div>
            <motion.h1
              className="text-4xl font-bold leading-[1.35] text-(--public-text-primary) sm:text-5xl lg:text-6xl"
              variants={pageHeroItem}
            >
              تماس با ما
            </motion.h1>
            <motion.p
              className="mx-auto mt-5 max-w-2xl text-base leading-8 text-(--public-text-secondary) sm:text-lg"
              variants={pageHeroItem}
            >
              برای مشاوره، اعلام مشکل یا هماهنگی خدمات فنی، پیام بگذارید یا
              مستقیم با فنی مهندسی بهگامان نواگستر صبا تماس بگیرید.
            </motion.p>
          </motion.div>
        </div>
      </section>

      <section className="bg-(--public-bg) py-12 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            className="grid gap-5 md:grid-cols-3"
            initial={reduceMotion ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={cardGridContainer}
          >
            {contactInfo.map((info) => {
              const Icon = info.icon;
              const content = (
                <>
                  <span className="flex size-16 items-center justify-center rounded-full bg-[linear-gradient(135deg,#2563EB,#102A56)] text-white shadow-[0_16px_40px_rgba(37,99,235,0.22)]">
                    <Icon className="size-7" aria-hidden="true" />
                  </span>
                  <span className="mt-5 text-xl font-bold text-(--public-text-primary)">
                    {info.label}
                  </span>
                  <span className="mt-3 text-center text-base leading-7 text-(--public-text-secondary)">
                    {info.value}
                  </span>
                </>
              );

              return (
                <motion.div
                  key={info.label}
                  className="flex min-h-56 flex-col items-center rounded-2xl border border-(--public-border) bg-(--public-surface) p-6 shadow-[0_1px_2px_rgba(0,0,0,0.28)] transition duration-200 hover:border-(--public-border-strong) hover:bg-(--public-surface-elevated)"
                  variants={cardReveal}
                  whileHover={reduceMotion ? undefined : { y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  {info.href ? (
                    <a
                      href={info.href}
                      className="flex h-full w-full flex-col items-center rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-(--brand-focus-ring)"
                    >
                      {content}
                    </a>
                  ) : (
                    content
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      <section className="bg-(--public-bg) pb-16 sm:pb-24">
        <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
          <motion.div
            className="rounded-2xl border border-(--public-border) bg-(--public-surface) p-6 shadow-[0_1px_2px_rgba(0,0,0,0.28)] sm:p-8"
            initial={reduceMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: smoothEase }}
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-(--public-border) bg-(--public-bg-alt) px-3 py-2 text-sm font-medium text-(--public-text-secondary)">
              <SendIcon />
              فرم تماس
            </div>
            <h2 className="text-2xl font-bold leading-[1.45] text-(--public-text-primary) sm:text-3xl">
              پیام خود را برای ما بفرستید
            </h2>
            <p className="mt-3 text-sm leading-7 text-(--public-text-secondary) sm:text-base">
              نام، شماره تماس و توضیح درخواست را وارد کنید تا تیم بهگامان در
              اولین فرصت پیگیری کند.
            </p>
            <div className="mt-7">
              <ContactMessageForm />
            </div>
          </motion.div>

          <motion.div
            className="space-y-6"
            initial={reduceMotion ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={sectionHeaderReveal}
          >
            <div className="rounded-2xl border border-(--public-border) bg-[linear-gradient(135deg,#2563EB,#102A56)] p-6 text-white shadow-[0_20px_60px_rgba(37,99,235,0.2)] sm:p-8">
              <h2 className="text-2xl font-bold leading-[1.45] sm:text-3xl">
                نیاز به مشاوره فوری دارید؟
              </h2>
              <p className="mt-3 text-base leading-8 text-blue-100">
                برای هماهنگی سریع خدمات شبکه، تعمیرات تجهیزات اداری و تامین
                تجهیزات فناوری اطلاعات، تماس مستقیم بهترین مسیر است.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <Button
                  className="h-12 rounded-xl bg-white text-(--brand-primary) hover:bg-blue-50"
                  render={<a href="tel:09183145045" />}
                >
                  <Smartphone className="size-4" aria-hidden="true" />
                  تماس مستقیم
                </Button>
                <Button
                  variant="outline"
                  className="h-12 rounded-xl border-white/50 text-white hover:border-white hover:bg-white/15 hover:text-white"
                  render={<a href="tel:08133125539" />}
                >
                  <Phone className="size-4" aria-hidden="true" />
                  تلفن ثابت
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-(--public-border) bg-(--public-surface) p-6 shadow-[0_1px_2px_rgba(0,0,0,0.28)] sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-(--public-bg-alt) text-(--brand-highlight)">
                  <MapPin className="size-8" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold leading-[1.45] text-(--public-text-primary)">
                    فنی مهندسی بهگامان نواگستر صبا
                  </h2>
                  <p className="mt-3 text-base leading-8 text-(--public-text-secondary)">
                    ارائه‌دهنده خدمات تخصصی شبکه‌های کامپیوتری، تعمیرات تجهیزات
                    اداری و فروش تجهیزات فناوری اطلاعات.
                  </p>
                  <div className="mt-5 flex items-start gap-3 rounded-xl border border-(--public-border) bg-(--public-bg-alt) p-4 text-(--public-text-secondary)">
                    <Clock3 className="mt-1 size-5 shrink-0 text-(--brand-highlight)" />
                    <p className="text-sm leading-7">
                      همدان، اسدآباد، میدان دانشگاه، روبه‌روی اداره امور
                      دارایی، فنی مهندسی بهگامان
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}

function SendIcon() {
  return <MessageCircle className="size-4 text-(--brand-highlight)" />;
}
