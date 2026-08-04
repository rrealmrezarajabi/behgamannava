"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  Clock3,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Smartphone,
} from "lucide-react";

import {
  pageHeroContainer,
  pageHeroItem,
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
      <section className="relative isolate overflow-hidden border-b border-(--public-border) bg-[linear-gradient(135deg,#090718_0%,#100C25_58%,#1B1438_100%)] py-20 sm:py-28">
        <div
          aria-hidden="true"
          className="absolute -left-24 top-2 size-72 rounded-full border border-(--public-border-strong) opacity-25"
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
              <MessageCircle className="size-4 text-(--brand-highlight)" />
              ارتباط با بهگامان
            </motion.div>
            <motion.h1
              className="text-4xl font-bold leading-[1.35] text-(--public-text-primary) sm:text-5xl"
              variants={pageHeroItem}
            >
              درباره مسئله فنی‌تان با ما صحبت کنید
            </motion.h1>
            <motion.p
              className="mt-5 max-w-2xl text-base leading-8 text-(--public-text-secondary) sm:text-lg"
              variants={pageHeroItem}
            >
              برای مشاوره، اعلام مشکل یا هماهنگی خدمات فنی پیام بگذارید؛ تیم ما
              درخواست شما را بررسی و مسیر بعدی را شفاف اعلام می‌کند.
            </motion.p>
          </motion.div>
        </div>
      </section>

      <section className="bg-(--public-bg) py-20 sm:py-28">
        <div className="mx-auto grid w-full max-w-[1440px] gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,0.72fr)] lg:px-10">
          <motion.div
            className="rounded-2xl border border-(--public-border) bg-(--public-surface) p-6 sm:p-9"
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: smoothEase }}
          >
            <div className="flex size-11 items-center justify-center rounded-xl bg-(--brand-soft) text-(--brand-highlight)">
              <Send className="size-5" />
            </div>
            <h2 className="mt-5 text-2xl font-bold leading-10 text-(--public-text-primary) sm:text-3xl">
              پیام خود را برای ما بفرستید
            </h2>
            <p className="mt-2 text-sm leading-7 text-(--public-text-secondary) sm:text-base">
              نام، شماره تماس و توضیح درخواست را وارد کنید تا تیم بهگامان در
              اولین فرصت پیگیری کند.
            </p>
            <div className="mt-8">
              <ContactMessageForm />
            </div>
          </motion.div>

          <motion.aside
            className="flex flex-col"
            initial={reduceMotion ? false : { opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: smoothEase }}
          >
            <div className="border-b border-(--public-border) pb-6">
              <p className="text-sm font-semibold text-(--brand-highlight)">
                راه‌های ارتباطی
              </p>
              <h2 className="mt-3 text-2xl font-bold text-(--public-text-primary)">
                فنی مهندسی بهگامان نواگستر صبا
              </h2>
            </div>

            <div className="divide-y divide-(--public-border)">
              {contactInfo.map((info) => {
                const Icon = info.icon;
                const content = (
                  <>
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-(--brand-soft) text-(--brand-highlight)">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs text-(--public-text-muted)">
                        {info.label}
                      </span>
                      <span className="mt-1 block text-sm font-semibold leading-7 text-(--public-text-primary)">
                        {info.value}
                      </span>
                    </span>
                  </>
                );

                return info.href ? (
                  <a
                    key={info.label}
                    href={info.href}
                    className="flex items-center gap-4 py-5 outline-none transition-colors hover:text-(--brand-highlight) focus-visible:ring-3 focus-visible:ring-(--brand-focus-ring)"
                  >
                    {content}
                  </a>
                ) : (
                  <div key={info.label} className="flex items-start gap-4 py-5">
                    {content}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 rounded-2xl border border-(--public-border-strong) bg-(--public-surface-elevated) p-6 sm:p-7">
              <div className="flex items-center gap-2 text-(--brand-highlight)">
                <Clock3 className="size-5" />
                <span className="text-sm font-semibold">هماهنگی سریع</span>
              </div>
              <h3 className="mt-4 text-xl font-bold leading-8 text-(--public-text-primary)">
                نیاز به مشاوره فوری دارید؟
              </h3>
              <p className="mt-2 text-sm leading-7 text-(--public-text-secondary)">
                برای هماهنگی سریع خدمات و بررسی اولیه، تماس مستقیم بهترین مسیر
                است.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <Button render={<a href="tel:09183145045" />}>
                  <Smartphone className="size-4" />
                  تماس مستقیم
                </Button>
                <Button variant="outline" render={<a href="tel:08133125539" />}>
                  <Phone className="size-4" />
                  تلفن ثابت
                </Button>
              </div>
            </div>
          </motion.aside>
        </div>
      </section>
    </>
  );
}
