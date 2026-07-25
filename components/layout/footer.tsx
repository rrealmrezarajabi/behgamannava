"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { MapPin, Phone, Smartphone } from "lucide-react";

import { footerContainer, footerItem } from "@/components/motion/variants";

const quickLinks = [
  { href: "/", label: "خانه" },
  { href: "/services", label: "خدمات" },
  { href: "/products", label: "محصولات" },
  { href: "/contact", label: "تماس با ما" },
];

const services = [
  "راه‌اندازی و پشتیبانی شبکه",
  "سیستم‌های حفاظتی و امنیتی",
  "تعمیرات تجهیزات اداری",
  "فروش تجهیزات فناوری اطلاعات",
];

export function Footer() {
  const currentYear = new Date().getFullYear();
  const reduceMotion = useReducedMotion();

  return (
    <motion.footer
      className="border-t border-[var(--public-border)] bg-[var(--public-bg-alt)]"
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.18 }}
      variants={footerContainer}
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr_0.9fr_1.1fr]">
          <motion.div variants={footerItem}>
            <Link href="/" className="inline-flex items-center">
              <span className="text-lg font-bold text-[var(--public-text-primary)]">
                بهگامان نواگستر صبا
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[var(--public-text-secondary)]">
              ارائه خدمات تخصصی شبکه، تجهیزات اداری، سیستم‌های امنیتی و فروش
              تجهیزات فناوری اطلاعات با تمرکز بر اعتماد، کیفیت مهندسی و پشتیبانی
              پایدار.
            </p>
          </motion.div>

          <motion.div variants={footerItem}>
            <h2 className="text-sm font-bold text-[var(--public-text-primary)]">
              دسترسی سریع
            </h2>
            <ul className="mt-4 space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-[var(--public-text-secondary)] transition-colors hover:text-[var(--brand-highlight)]"
                  >
                    <motion.span
                      className="inline-block"
                      whileHover={reduceMotion ? undefined : { x: -4 }}
                    >
                      {link.label}
                    </motion.span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div variants={footerItem}>
            <h2 className="text-sm font-bold text-[var(--public-text-primary)]">
              حوزه‌های کاری
            </h2>
            <ul className="mt-4 space-y-3">
              {services.map((service) => (
                <motion.li
                  key={service}
                  className="flex gap-2 text-sm text-[var(--public-text-secondary)]"
                  whileHover={reduceMotion ? undefined : { x: -4 }}
                >
                  <span className="mt-2 size-1.5 rounded-full bg-[var(--brand-highlight)]" />
                  <span>{service}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          <motion.div variants={footerItem}>
            <h2 className="text-sm font-bold text-[var(--public-text-primary)]">
              اطلاعات تماس
            </h2>
            <div className="mt-4 space-y-4 text-sm">
              <a
                href="tel:09183145045"
                className="flex items-start gap-3 text-[var(--public-text-secondary)] transition-colors hover:text-[var(--brand-highlight)]"
              >
                <Smartphone className="mt-0.5 size-5 text-[var(--brand-highlight)]" />
                <span>
                  <span className="block text-xs text-[var(--public-text-muted)]">
                    موبایل
                  </span>
                  <span className="font-semibold text-[var(--public-text-primary)]">
                    ۰۹۱۸۳۱۴۵۰۴۵
                  </span>
                </span>
              </a>
              <a
                href="tel:08133125539"
                className="flex items-start gap-3 text-[var(--public-text-secondary)] transition-colors hover:text-[var(--brand-highlight)]"
              >
                <Phone className="mt-0.5 size-5 text-[var(--brand-highlight)]" />
                <span>
                  <span className="block text-xs text-[var(--public-text-muted)]">
                    تلفن ثابت
                  </span>
                  <span className="font-semibold text-[var(--public-text-primary)]">
                    ۰۸۱-۳۳۱۲۵۵۳۹
                  </span>
                </span>
              </a>

              <div className="flex items-start gap-3 text-[var(--public-text-secondary)]">
                <MapPin className="mt-0.5 size-5 text-[var(--brand-highlight)]" />
                <p className="leading-7">
                  همدان، اسدآباد، میدان دانشگاه، روبه‌روی اداره امور دارایی
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          className="mt-10 flex flex-col gap-3 border-t border-[var(--public-border)] pt-6 text-sm text-[var(--public-text-muted)] md:flex-row md:items-center md:justify-between"
          variants={footerItem}
        >
          <p>© {currentYear} بهگامان نواگستر صبا. تمامی حقوق محفوظ است.</p>
          <p>طراحی و توسعه سایت توسط Mohamad Reza Rajabi</p>
        </motion.div>
      </div>
    </motion.footer>
  );
}
