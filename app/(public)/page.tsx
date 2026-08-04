import type { Metadata } from "next";
import { connection } from "next/server";

import { Hero } from "@/components/layout/hero";
import { PublicCta } from "@/components/layout/public-cta";
import { getFeaturedProducts, PublicProductGrid } from "@/features/product";
import { getServices, PublicServiceGrid } from "@/features/service";

export const metadata: Metadata = {
  title: "بهگامان نواگستر صبا | خدمات شبکه و تجهیزات اداری",
  description:
    "ارائه خدمات طراحی و پشتیبانی شبکه، سیستم‌های امنیتی، تعمیرات تجهیزات اداری و فروش تجهیزات فناوری اطلاعات در اسدآباد.",
};

export default async function HomePage() {
  await connection();

  const [products, services] = await Promise.all([
    getFeaturedProducts(),
    getServices(),
  ]);

  return (
    <>
      <Hero />
      {services.length > 0 ? (
        <PublicServiceGrid services={services} limit={3} showViewAll />
      ) : null}
      {products.length > 0 ? (
        <PublicProductGrid products={products} limit={3} showViewAll />
      ) : null}
      <PublicCta />
    </>
  );
}
