import { Wrench } from "lucide-react";

export default function AdminServicesPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">خدمات</h1>
        <p className="text-sm text-muted-foreground">
          مدیریت خدمات بهگامان نواگستر صبا به‌زودی از این بخش انجام می‌شود.
        </p>
      </div>

      <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card p-8 text-center">
        <div className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Wrench className="size-6" />
        </div>
        <p className="font-medium">بخش خدمات آماده توسعه است.</p>
        <p className="max-w-md text-sm text-muted-foreground">
          ساختار صفحه با پنل ادمین هماهنگ شده تا فیچر بعدی روی همین چارچوب
          اضافه شود.
        </p>
      </div>
    </div>
  );
}
