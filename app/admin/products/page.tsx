import { DebouncedSearch } from "@/components/shared/debounced-search";
import { getCategoriesAdmin } from "@/features/category";
import {
  getProductsAdmin,
  ProductCreateDialog,
  ProductTable,
} from "@/features/product";

type AdminProductsPageProps = {
  searchParams?: Promise<{
    q?: string | string[];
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
  const [categories, products] = await Promise.all([
    getCategoriesAdmin(),
    getProductsAdmin(searchQuery),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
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
            ? `${numberFormatter.format(products.length)} نتیجه برای «${searchQuery}»`
            : `${numberFormatter.format(products.length)} محصول`}
        </p>
      </div>

      <ProductTable
        categories={categories}
        products={products}
        emptyMessage={
          searchQuery
            ? "محصولی مطابق جست‌وجوی شما پیدا نشد."
            : undefined
        }
      />
    </div>
  );
}
