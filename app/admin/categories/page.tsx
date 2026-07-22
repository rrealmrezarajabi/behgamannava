import {
  CategoryCreateDialog,
  CategoryTable,
  getCategoriesAdmin,
} from "@/features/category";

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
