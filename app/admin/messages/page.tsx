import { Mail } from "lucide-react";

export default function AdminMessagesPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">پیام‌ها</h1>
        <p className="text-sm text-muted-foreground">
          پیام‌ها و درخواست‌های کاربران از این بخش مدیریت می‌شوند.
        </p>
      </div>

      <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card p-8 text-center">
        <div className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Mail className="size-6" />
        </div>
        <p className="font-medium">هنوز پیامی برای نمایش وجود ندارد.</p>
        <p className="max-w-md text-sm text-muted-foreground">
          این صفحه با زبان بصری پنل هماهنگ شده و برای اتصال به داده‌های واقعی
          آماده است.
        </p>
      </div>
    </div>
  );
}
