import { Wrench } from "lucide-react";

import { PublicServiceGrid, getServices } from "@/features/service";

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <>
      <section className="bg-[linear-gradient(135deg,#07111F_0%,#0B1628_52%,#102A56_100%)] py-16 sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-(--public-border-strong) bg-[rgba(16,28,47,0.72)] px-3 py-2 text-sm font-medium text-(--public-text-secondary) shadow-[0_1px_2px_rgba(0,0,0,0.28)] backdrop-blur">
              <Wrench className="size-4 text-(--brand-highlight)" />
              خدمات
            </div>
            <h1 className="text-4xl font-bold leading-[1.35] text-(--public-text-primary) sm:text-5xl">
              خدمات بهگامان نواگستر صبا
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-(--public-text-secondary) sm:text-lg">
              مجموعه‌ای از خدمات فنی مهندسی شبکه، سیستم‌های امنیتی و پشتیبانی
              تجهیزات اداری که از پنل مدیریت سایت به‌روزرسانی می‌شوند.
            </p>
          </div>
        </div>
      </section>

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
