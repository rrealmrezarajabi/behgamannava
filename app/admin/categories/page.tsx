import { DataPagination } from "@/components/shared/data-pagination";
import {
  CategoryCreateDialog,
  CategoryTable,
  getCategoriesAdmin,
} from "@/features/category";
import { ADMIN_PAGE_SIZE, parsePageParam } from "@/shared/pagination";

type AdminCategoriesPageProps = {
  searchParams?: Promise<{ page?: string | string[] }>;
};

export default async function AdminCategoriesPage({
  searchParams,
}: AdminCategoriesPageProps) {
  const params = await searchParams;
  const categoryPage = await getCategoriesAdmin({
    page: parsePageParam(params?.page),
    pageSize: ADMIN_PAGE_SIZE,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">دسته‌بندی‌ها</h1>
          <p className="text-sm text-muted-foreground">
            دسته‌بندی‌های محصولات را مدیریت کنید.
          </p>
        </div>

        <CategoryCreateDialog />
      </div>

      <CategoryTable categories={categoryPage.items} />

      <DataPagination
        pathname="/admin/categories"
        page={categoryPage.page}
        totalPages={categoryPage.totalPages}
      />
    </div>
  );
}
import { DataPagination } from "@/components/shared/data-pagination";
