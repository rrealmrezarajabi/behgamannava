import type { Metadata } from "next";

import { PublicPageHero } from "@/components/layout/public-page-hero";
import { DebouncedSearch } from "@/components/shared/debounced-search";
import { DataPagination } from "@/components/shared/data-pagination";
import { getCategories } from "@/features/category";
import {
  ProductCategoryFilter,
  PublicProductGrid,
  getProducts,
} from "@/features/product";
import {
  parsePageParam,
  PUBLIC_PRODUCTS_PAGE_SIZE,
} from "@/shared/pagination";

export const metadata: Metadata = {
  title: "محصولات شبکه و فناوری اطلاعات | بهگامان نواگستر صبا",
  description:
    "مشاهده محصولات و تجهیزات شبکه، فناوری اطلاعات و ماشین‌های اداری قابل ارائه توسط بهگامان نواگستر صبا.",
};

type ProductsPageProps = {
  searchParams?: Promise<{
    category?: string | string[];
    q?: string | string[];
    page?: string | string[];
  }>;
};

function getSearchParamValue(value?: string | string[]) {
  return (Array.isArray(value) ? value[0] : value)?.trim();
}

const numberFormatter = new Intl.NumberFormat("fa-IR");

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;
  const selectedCategorySlug = getSearchParamValue(params?.category);
  const searchQuery = getSearchParamValue(params?.q);
  const requestedPage = parsePageParam(params?.page);
  const [productPage, categories] = await Promise.all([
    getProducts({
      categorySlug: selectedCategorySlug,
      searchQuery,
      page: requestedPage,
      pageSize: PUBLIC_PRODUCTS_PAGE_SIZE,
    }),
    getCategories(),
  ]);
  const emptyTitle = searchQuery
    ? "محصولی مطابق جست‌وجوی شما پیدا نشد"
    : selectedCategorySlug
      ? "در این دسته‌بندی محصولی ثبت نشده است"
      : "هنوز محصولی ثبت نشده است";

  return (
    <>
      <PublicPageHero
        kind="products"
        eyebrow="محصولات"
        title="محصولات بهگامان نواگستر صبا"
        description="مجموعه‌ای از تجهیزات فناوری اطلاعات، شبکه و محصولات مرتبط با زیرساخت کسب‌وکار که از پنل مدیریت سایت به‌روزرسانی می‌شوند."
      />

      <PublicProductGrid
        products={productPage.items}
        toolbar={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <DebouncedSearch
              appearance="public"
              label="جست‌وجوی محصولات"
              placeholder="جست‌وجو در عنوان محصولات..."
              className="max-w-2xl"
            />
            <p
              className="shrink-0 text-sm font-medium text-(--public-text-muted)"
              role="status"
              aria-live="polite"
            >
              {searchQuery
                ? `${numberFormatter.format(productPage.total)} نتیجه برای «${searchQuery}»`
                : `${numberFormatter.format(productPage.total)} محصول`}
            </p>
          </div>
        }
        sidebar={
          categories.length > 0 ? (
            <ProductCategoryFilter
              categories={categories}
              selectedCategorySlug={selectedCategorySlug}
              searchQuery={searchQuery}
            />
          ) : null
        }
        emptyTitle={emptyTitle}
        emptyDescription={
          searchQuery
            ? "عبارت دیگری را امتحان کنید یا فیلتر دسته‌بندی را تغییر دهید."
            : "پس از ثبت محصول، اطلاعات آن در این بخش نمایش داده می‌شود."
        }
        pagination={
          <DataPagination
            pathname="/products"
            query={{
              category: selectedCategorySlug,
              q: searchQuery,
            }}
            page={productPage.page}
            totalPages={productPage.totalPages}
            appearance="public"
          />
        }
      />
    </>
  );
}
