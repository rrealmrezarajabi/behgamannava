import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";
import type { PaginationMeta } from "@/shared/types/pagination";

type PaginationQuery = Record<string, string | undefined>;

type DataPaginationProps = Pick<PaginationMeta, "page" | "totalPages"> & {
  pathname: string;
  query?: PaginationQuery;
  appearance?: "admin" | "public";
  className?: string;
};

type PageItem = number | "start-ellipsis" | "end-ellipsis";

function getPageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (page <= 3) {
    return [1, 2, 3, "end-ellipsis", totalPages];
  }

  if (page >= totalPages - 2) {
    return [1, "start-ellipsis", totalPages - 2, totalPages - 1, totalPages];
  }

  return [1, "start-ellipsis", page, "end-ellipsis", totalPages];
}

function buildPageHref(
  pathname: string,
  query: PaginationQuery,
  page: number,
) {
  const params = new URLSearchParams();

  Object.entries(query).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });

  if (page > 1) {
    params.set("page", String(page));
  }

  const queryString = params.toString();
  return queryString ? `${pathname}?${queryString}` : pathname;
}

export function DataPagination({
  page,
  totalPages,
  pathname,
  query = {},
  appearance = "admin",
  className,
}: DataPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const isPublic = appearance === "public";
  const pageItems = getPageItems(page, totalPages);
  const rtlPageItems = [...pageItems].reverse();
  const inactiveClassName = isPublic
    ? "border-transparent text-(--public-text-secondary) hover:border-(--public-border-strong) hover:bg-(--public-surface-hover) hover:text-(--public-text-primary)"
    : undefined;
  const activeClassName = isPublic
    ? "border-(--brand-highlight) bg-[rgba(37,99,235,0.14)] text-(--brand-highlight)"
    : undefined;
  const disabledClassName =
    "pointer-events-none opacity-40";

  return (
    <Pagination
      className={cn(
        "border-t pt-5",
        isPublic ? "border-(--public-border)" : "border-border",
        className,
      )}
    >
      <PaginationContent dir="rtl" className="flex-wrap justify-center gap-1">
        <PaginationItem>
          <PaginationNext
            href={
              page < totalPages
                ? buildPageHref(pathname, query, page + 1)
                : undefined
            }
            text="بعدی"
            aria-disabled={page >= totalPages}
            tabIndex={page >= totalPages ? -1 : undefined}
            className={cn(
              inactiveClassName,
              page >= totalPages && disabledClassName,
            )}
          />
        </PaginationItem>

        {rtlPageItems.map((item) => {
          if (typeof item !== "number") {
            return (
              <PaginationItem key={item}>
                <PaginationEllipsis
                  className={isPublic ? "text-(--public-text-muted)" : undefined}
                />
              </PaginationItem>
            );
          }

          const isActive = item === page;

          return (
            <PaginationItem key={item}>
              <PaginationLink
                href={buildPageHref(pathname, query, item)}
                isActive={isActive}
                aria-label={`صفحه ${item.toLocaleString("fa-IR")}`}
                className={cn(
                  isActive ? activeClassName : inactiveClassName,
                )}
              >
                {item.toLocaleString("fa-IR")}
              </PaginationLink>
            </PaginationItem>
          );
        })}

        <PaginationItem>
          <PaginationPrevious
            href={
              page > 1
                ? buildPageHref(pathname, query, page - 1)
                : undefined
            }
            text="قبلی"
            aria-disabled={page <= 1}
            tabIndex={page <= 1 ? -1 : undefined}
            className={cn(inactiveClassName, page <= 1 && disabledClassName)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
