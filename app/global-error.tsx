"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="fa" dir="rtl" className="h-full">
      <body className="flex min-h-full items-center justify-center bg-background px-4 text-foreground">
        <main
          aria-labelledby="global-error-title"
          className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 text-center shadow-xl"
        >
          <h1 id="global-error-title" className="text-2xl font-bold">
            مشکلی پیش آمده است
          </h1>
          <p className="mt-3 leading-7 text-muted-foreground">
            بارگذاری این صفحه با خطا مواجه شد. لطفاً دوباره تلاش کنید.
          </p>
          <button
            type="button"
            className="mt-6 h-11 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground outline-none transition-colors hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/30"
            onClick={reset}
          >
            تلاش دوباره
          </button>
        </main>
      </body>
    </html>
  );
}
