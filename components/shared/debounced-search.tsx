"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
} from "react";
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
  label,
  placeholder,
  appearance = "admin",
  delay = 350,
  queryParam = "q",
  className,
}: DebouncedSearchProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const serializedSearchParams = searchParams.toString();
  const currentQuery = searchParams.get(queryParam) ?? "";
  const [searchState, setSearchState] = useState({
    sourceQuery: currentQuery,
    value: currentQuery,
    submittedQuery: null as string | null,
  });
  const [isPending, startTransition] = useTransition();

  if (searchState.sourceQuery !== currentQuery) {
    setSearchState({
      sourceQuery: currentQuery,
      value:
        searchState.submittedQuery === currentQuery
          ? searchState.value
          : currentQuery,
      submittedQuery: null,
    });
  }

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  function updateSearch(nextValue: string) {
    const normalizedValue = nextValue.trim();

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }

    if (normalizedValue === currentQuery) {
      return;
    }

    debounceTimerRef.current = window.setTimeout(() => {
      const params = new URLSearchParams(serializedSearchParams);

      if (normalizedValue) {
        params.set(queryParam, normalizedValue);
      } else {
        params.delete(queryParam);
      }

      params.delete("page");

      const queryString = params.toString();
      const href = queryString ? `${pathname}?${queryString}` : pathname;

      setSearchState((current) => ({
        ...current,
        submittedQuery: normalizedValue,
      }));
      startTransition(() => {
        router.replace(href, { scroll: false });
      });
    }, delay);
  }

  const isPublic = appearance === "public";

  return (
    <div className={cn("relative w-full", className)} aria-busy={isPending}>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>

      <span
        className={cn(
          "pointer-events-none absolute inset-y-0 inset-s-3 z-10 flex items-center",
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
        ref={inputRef}
        type="search"
        value={searchState.value}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        className={cn(
          "peer appearance-none pe-11 ps-10 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden [&::-webkit-search-results-button]:hidden [&::-webkit-search-results-decoration]:hidden",
          isPublic &&
            "h-12 rounded-xl border-(--public-border-strong) bg-(--public-surface) text-(--public-text-primary) placeholder:text-(--public-text-muted) focus-visible:border-(--brand-highlight) focus-visible:ring-(--brand-focus-ring)",
        )}
        onChange={(event) => {
          const nextValue = event.target.value;
          setSearchState((current) => ({
            ...current,
            value: nextValue,
          }));
          updateSearch(nextValue);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && event.currentTarget.value) {
            event.preventDefault();
            setSearchState((current) => ({
              ...current,
              value: "",
            }));
            updateSearch("");
          }
        }}
      />

      <button
        type="button"
        className={cn(
          "absolute inset-e-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg outline-none transition-[color,background-color,opacity] peer-placeholder-shown:pointer-events-none peer-placeholder-shown:opacity-0 focus-visible:ring-3",
          isPublic
            ? "text-(--public-text-muted) hover:bg-(--public-surface-hover) hover:text-(--public-text-primary) focus-visible:ring-(--brand-focus-ring)"
            : "text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring/25",
        )}
        aria-label="پاک کردن جست‌وجو"
        onClick={() => {
          if (!inputRef.current) {
            return;
          }

          setSearchState((current) => ({
            ...current,
            value: "",
          }));
          inputRef.current.focus();
          updateSearch("");
        }}
      >
        <X className="size-4" aria-hidden="true" />
      </button>

      <span className="sr-only" role="status" aria-live="polite">
        {isPending ? "در حال جست‌وجو" : ""}
      </span>
    </div>
  );
}
