"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type DebouncedSearchProps = {
  label: string;
  placeholder: string;
  appearance?: "admin" | "public";
  delay?: number;
  queryParam?: string;
  className?: string;
};

export function DebouncedSearch({
  queryParam = "q",
  ...props
}: DebouncedSearchProps) {
  const searchParams = useSearchParams();
  const currentQuery = searchParams.get(queryParam) ?? "";

  return (
    <DebouncedSearchField
      key={`${queryParam}:${currentQuery}`}
      queryParam={queryParam}
      initialQuery={currentQuery}
      {...props}
    />
  );
}

type DebouncedSearchFieldProps = DebouncedSearchProps & {
  initialQuery: string;
};

function DebouncedSearchField({
  label,
  placeholder,
  appearance = "admin",
  delay = 350,
  queryParam = "q",
  className,
  initialQuery,
}: DebouncedSearchFieldProps) {
  const inputId = useId();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const serializedSearchParams = searchParams.toString();
  const currentQuery = searchParams.get(queryParam) ?? "";
  const [value, setValue] = useState(initialQuery);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const normalizedValue = value.trim();

    if (normalizedValue === currentQuery) {
      return;
    }

    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(serializedSearchParams);

      if (normalizedValue) {
        params.set(queryParam, normalizedValue);
      } else {
        params.delete(queryParam);
      }

      const queryString = params.toString();
      const href = queryString ? `${pathname}?${queryString}` : pathname;

      startTransition(() => {
        router.replace(href, { scroll: false });
      });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [
    currentQuery,
    delay,
    pathname,
    queryParam,
    router,
    serializedSearchParams,
    value,
  ]);

  const isPublic = appearance === "public";

  return (
    <div className={cn("relative w-full", className)} aria-busy={isPending}>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>

      <span
        className={cn(
          "pointer-events-none absolute inset-y-0 start-3 z-10 flex items-center",
          isPublic
            ? "text-(--public-text-muted)"
            : "text-muted-foreground",
        )}
      >
        {isPending ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Search className="size-4" aria-hidden="true" />
        )}
      </span>

      <Input
        id={inputId}
        type="search"
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        className={cn(
          "pe-11 ps-10",
          isPublic &&
            "h-12 rounded-xl border-(--public-border-strong) bg-(--public-surface) text-(--public-text-primary) placeholder:text-(--public-text-muted) focus-visible:border-(--brand-highlight) focus-visible:ring-(--brand-focus-ring)",
        )}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && value) {
            event.preventDefault();
            setValue("");
          }
        }}
      />

      {value ? (
        <button
          type="button"
          className={cn(
            "absolute inset-e-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg outline-none transition-colors focus-visible:ring-3",
            isPublic
              ? "text-(--public-text-muted) hover:bg-(--public-surface-hover) hover:text-(--public-text-primary) focus-visible:ring-(--brand-focus-ring)"
              : "text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/25",
          )}
          aria-label="پاک کردن جست‌وجو"
          onClick={() => setValue("")}
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      ) : null}

      <span className="sr-only" role="status" aria-live="polite">
        {isPending ? "در حال جست‌وجو" : ""}
      </span>
    </div>
  );
}
