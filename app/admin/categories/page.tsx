import { CategoryCreateDialog } from "@/features/category/components/category-create-dialog";
import { CategoryTable } from "@/features/category/components/category-table";
import { getCategoriesAdmin } from "@/features/category/server/queries/get-categories-admin";

export default async function AdminCategoriesPage() {
  const categories = await getCategoriesAdmin();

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

      <CategoryTable categories={categories} />
    </div>
  );
}
