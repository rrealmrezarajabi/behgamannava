import Link from "next/link";

import { cn } from "@/lib/utils";
import type { CategoryTableRow } from "@/features/category/types";

type ProductCategoryFilterProps = {
  categories: CategoryTableRow[];
  selectedCategorySlug?: string;
};

export function ProductCategoryFilter({
  categories,
  selectedCategorySlug,
}: ProductCategoryFilterProps) {
  return (
    <section className="bg-(--public-bg-alt) pt-10">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-3">
          <Link
            href="/products"
            className={cn(
              "inline-flex h-11 items-center justify-center rounded-xl border border-(--public-border) bg-(--public-surface) px-4 text-sm font-semibold text-(--public-text-secondary) transition-colors hover:border-(--brand-highlight) hover:bg-[#172338] hover:text-(--public-text-primary) focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-(--brand-focus-ring)",
              !selectedCategorySlug &&
                "border-(--brand-highlight) bg-[rgba(37,99,235,0.14)] text-(--brand-highlight)",
            )}
          >
            همه محصولات
          </Link>

          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${encodeURIComponent(category.slug)}`}
              className={cn(
                "inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-(--public-border) bg-(--public-surface) px-4 text-sm font-semibold text-(--public-text-secondary) transition-colors hover:border-(--brand-highlight) hover:bg-[#172338] hover:text-(--public-text-primary) focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-(--brand-focus-ring)",
                selectedCategorySlug === category.slug &&
                  "border-(--brand-highlight) bg-[rgba(37,99,235,0.14)] text-(--brand-highlight)",
              )}
            >
              <span>{category.name}</span>
              <span className="text-xs font-bold text-(--public-text-muted)">
                {category._count.products}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
