import { FolderTree, Mail, Package, Wrench } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const dashboardItems = [
  {
    title: "محصولات",
    description: "مدیریت کالاها، قیمت‌ها و تصاویر",
    icon: Package,
  },
  {
    title: "دسته‌بندی‌ها",
    description: "ساختاردهی محصولات فروشگاه",
    icon: FolderTree,
  },
  {
    title: "خدمات",
    description: "آماده برای توسعه بخش خدمات",
    icon: Wrench,
  },
  {
    title: "پیام‌ها",
    description: "آماده برای مدیریت درخواست‌ها",
    icon: Mail,
  },
] as const;

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">داشبورد</h1>
        <p className="text-sm text-muted-foreground">
          نمای کلی بخش‌های مدیریتی بهگامان نواگستر صبا.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardItems.map((item) => (
          <Card key={item.title}>
            <CardHeader>
              <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <item.icon className="size-5" />
              </div>
              <CardTitle>{item.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {item.description}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
