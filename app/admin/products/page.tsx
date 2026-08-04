import { DebouncedSearch } from "@/components/shared/debounced-search";
import { DataPagination } from "@/components/shared/data-pagination";
import { getCategoryOptions } from "@/features/category";
import {
  getProductsAdmin,
  ProductCreateDialog,
  ProductTable,
} from "@/features/product";
import { ADMIN_PAGE_SIZE, parsePageParam } from "@/shared/pagination";

type AdminProductsPageProps = {
  searchParams?: Promise<{
    q?: string | string[];
    page?: string | string[];
  }>;
};

function getSearchQuery(value?: string | string[]) {
  return (Array.isArray(value) ? value[0] : value)?.trim();
}

const numberFormatter = new Intl.NumberFormat("fa-IR");

export default async function AdminProductsPage({
  searchParams,
}: AdminProductsPageProps) {
  const params = await searchParams;
  const searchQuery = getSearchQuery(params?.q);
  const requestedPage = parsePageParam(params?.page);
  const [categories, productPage] = await Promise.all([
    getCategoryOptions(),
    getProductsAdmin({
      searchQuery,
      page: requestedPage,
      pageSize: ADMIN_PAGE_SIZE,
    }),
  ]);

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">محصولات</h1>
          <p className="text-sm text-muted-foreground">
            محصولات فروشگاه را مدیریت کنید.
          </p>
        </div>

        <ProductCreateDialog categories={categories} />
      </div>

      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <DebouncedSearch
          label="جست‌وجوی محصولات پنل مدیریت"
          placeholder="جست‌وجو در عنوان محصولات..."
          className="max-w-xl"
        />
        <p
          className="shrink-0 text-sm text-muted-foreground"
          role="status"
          aria-live="polite"
        >
          {searchQuery
            ? `${numberFormatter.format(productPage.total)} نتیجه برای «${searchQuery}»`
            : `${numberFormatter.format(productPage.total)} محصول`}
        </p>
      </div>

      <ProductTable
        categories={categories}
        products={productPage.items}
        emptyMessage={
          searchQuery
            ? "محصولی مطابق جست‌وجوی شما پیدا نشد."
            : undefined
        }
      />

      <DataPagination
        pathname="/admin/products"
        query={{ q: searchQuery }}
        page={productPage.page}
        totalPages={productPage.totalPages}
      />
    </div>
  );
}
