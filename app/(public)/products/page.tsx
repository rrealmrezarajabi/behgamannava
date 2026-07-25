import { Package } from "lucide-react";

import { PublicPageHero } from "@/components/layout/public-page-hero";
import { getCategories } from "@/features/category";
import {
  ProductCategoryFilter,
  PublicProductGrid,
  getProducts,
} from "@/features/product";

type ProductsPageProps = {
  searchParams?: Promise<{
    category?: string | string[];
  }>;
};

function getSelectedCategorySlug(category?: string | string[]) {
  return Array.isArray(category) ? category[0] : category;
}

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;
  const selectedCategorySlug = getSelectedCategorySlug(params?.category);
  const [products, categories] = await Promise.all([
    getProducts(selectedCategorySlug),
    getCategories(),
  ]);

  return (
    <>
      <PublicPageHero
        kind="products"
        eyebrow="محصولات"
        title="محصولات بهگامان نواگستر صبا"
        description="مجموعه‌ای از تجهیزات فناوری اطلاعات، شبکه و محصولات مرتبط با زیرساخت کسب‌وکار که از پنل مدیریت سایت به‌روزرسانی می‌شوند."
      />

      {products.length > 0 ? (
        <PublicProductGrid
          products={products}
          sidebar={
            categories.length > 0 ? (
              <ProductCategoryFilter
                categories={categories}
                selectedCategorySlug={selectedCategorySlug}
              />
            ) : null
          }
        />
      ) : (
        <section className="bg-(--public-bg-alt) py-16 sm:py-24">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-dashed border-(--public-border-strong) bg-(--public-surface) p-8 text-center shadow-[0_1px_2px_rgba(0,0,0,0.28)] sm:p-12">
              <Package className="mx-auto size-10 text-(--brand-highlight)" />
              <h2 className="mt-5 text-2xl font-bold text-(--public-text-primary)">
                هنوز محصولی ثبت نشده است
              </h2>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
