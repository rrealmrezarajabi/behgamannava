import type { Metadata } from "next";
import { connection } from "next/server";
import { Wrench } from "lucide-react";

import { PublicPageHero } from "@/components/layout/public-page-hero";
import { PublicServiceGrid, getServices } from "@/features/service";

export const metadata: Metadata = {
  title: "خدمات شبکه و سیستم‌های امنیتی | بهگامان نواگستر صبا",
  description:
    "خدمات طراحی، اجرا و پشتیبانی شبکه، نصب سیستم‌های حفاظتی و امنیتی و تعمیرات تخصصی تجهیزات اداری.",
};

export default async function ServicesPage() {
  await connection();

  const services = await getServices();

  return (
    <>
      <PublicPageHero
        kind="services"
        eyebrow="خدمات"
        title="خدمات بهگامان نواگستر صبا"
        description="مجموعه‌ای از خدمات فنی مهندسی شبکه، سیستم‌های امنیتی و پشتیبانی تجهیزات اداری که از پنل مدیریت سایت به‌روزرسانی می‌شوند."
      />

      {services.length > 0 ? (
        <PublicServiceGrid services={services} />
      ) : (
        <section className="bg-(--public-bg) py-16 sm:py-24">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-dashed border-(--public-border-strong) bg-(--public-surface) p-8 text-center shadow-[0_1px_2px_rgba(0,0,0,0.28)] sm:p-12">
              <Wrench className="mx-auto size-10 text-(--brand-highlight)" />
              <h2 className="mt-5 text-2xl font-bold text-(--public-text-primary)">
                هنوز خدمتی ثبت نشده است
              </h2>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
