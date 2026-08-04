import Link from "next/link";
import { ArrowLeft, MessageCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

export function PublicCta() {
  return (
    <section className="bg-(--public-bg) px-4 pt-8 pb-20 sm:px-6 sm:pt-12 sm:pb-28 lg:px-10">
      <div className="relative mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-8 overflow-hidden rounded-3xl border border-(--public-border-strong) bg-(--public-surface-elevated) px-7 py-10 sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:px-14">
        <div
          aria-hidden="true"
          className="absolute -left-24 -top-28 size-64 rounded-full bg-(--brand-primary) opacity-12 blur-3xl"
        />
        <div className="relative max-w-2xl">
          <div className="flex items-center gap-2 text-sm font-semibold text-(--brand-highlight)">
            <MessageCircle className="size-4" />
            شروع یک همکاری مطمئن
          </div>
          <h2 className="mt-4 text-2xl font-bold leading-10 text-(--public-text-primary) sm:text-3xl">
            برای زیرساخت فنی کسب‌وکارتان به یک مسیر روشن نیاز دارید؟
          </h2>
          <p className="mt-3 text-base leading-8 text-(--public-text-secondary)">
            مسئله را با ما در میان بگذارید تا راهکار مناسب، زمان اجرا و مسیر
            پشتیبانی را شفاف بررسی کنیم.
          </p>
        </div>
        <Button
          size="lg"
          className="relative h-13 w-full rounded-xl bg-(--brand-primary) px-6 text-white hover:bg-(--brand-primary-hover) active:bg-(--brand-primary-active) sm:w-auto"
          render={<Link href="/contact" />}
        >
          درخواست مشاوره
          <ArrowLeft className="size-4" />
        </Button>
      </div>
    </section>
  );
}
