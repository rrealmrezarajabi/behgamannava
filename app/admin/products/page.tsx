import { getCategoriesAdmin } from "@/features/category";
import {
  getProductsAdmin,
  ProductCreateDialog,
  ProductTable,
} from "@/features/product";

export default async function AdminProductsPage() {
  const [categories, products] = await Promise.all([
    getCategoriesAdmin(),
    getProductsAdmin(),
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

      <ProductTable categories={categories} products={products} />
    </div>
  );
}
