import Link from "next/link";
import { ListFilter } from "lucide-react";

import { cn } from "@/lib/utils";
import type { CategoryTableRow } from "@/features/category/types";

type ProductCategoryFilterProps = {
  categories: CategoryTableRow[];
  selectedCategorySlug?: string;
  searchQuery?: string;
};

export function ProductCategoryFilter({
  categories,
  selectedCategorySlug,
  searchQuery,
}: ProductCategoryFilterProps) {
  const totalProductCount = categories.reduce(
    (total, category) => total + category._count.products,
    0,
  );
  const categoryRows = [
    {
      id: "all",
      name: "همه محصولات",
      slug: undefined,
      productCount: totalProductCount,
    },
    ...categories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      productCount: category._count.products,
    })),
  ];

  function getCategoryHref(categorySlug?: string) {
    const params = new URLSearchParams();

    if (categorySlug) {
      params.set("category", categorySlug);
    }

    if (searchQuery) {
      params.set("q", searchQuery);
    }

    const queryString = params.toString();
    return queryString ? `/products?${queryString}` : "/products";
  }

  return (
    <aside className="min-w-0 rounded-lg border border-(--public-border) bg-(--public-surface) p-3 shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
      <div className="mb-3 flex items-center gap-2 px-1">
        <ListFilter className="size-4 text-(--brand-highlight)" />
        <h2 className="text-sm font-bold text-(--public-text-primary)">
          دسته‌بندی‌ها
        </h2>
      </div>

      <nav
        className="flex max-w-full gap-2 overflow-x-auto pb-1 lg:grid lg:overflow-visible lg:pb-0"
        aria-label="فیلتر دسته‌بندی محصولات"
      >
        {categoryRows.map((category) => {
          const isActive = selectedCategorySlug
            ? selectedCategorySlug === category.slug
            : !category.slug;

          return (
            <Link
              key={category.id}
              href={getCategoryHref(category.slug)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex h-9 min-w-[120px] max-w-[168px] shrink-0 items-center justify-between gap-2 rounded-md border border-(--public-border) bg-(--public-bg-alt) px-2.5 text-sm font-semibold text-(--public-text-secondary) transition-colors hover:border-(--brand-highlight) hover:bg-[#172338] hover:text-(--public-text-primary) focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-(--brand-focus-ring) lg:w-full lg:max-w-none lg:shrink",
                isActive &&
                  "border-(--brand-highlight) bg-[rgba(37,99,235,0.14)] text-(--brand-highlight)",
              )}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className={cn(
                    "size-1.5 shrink-0 rounded-full bg-(--public-border-strong)",
                    isActive && "bg-(--brand-highlight)",
                  )}
                />
                <span className="truncate">{category.name}</span>
              </span>
              <span
                className={cn(
                  "inline-flex h-5 min-w-7 shrink-0 items-center justify-center rounded-full bg-(--public-surface) px-2 text-xs font-bold text-(--public-text-muted)",
                  isActive && "text-(--brand-highlight)",
                )}
              >
                {category.productCount}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
