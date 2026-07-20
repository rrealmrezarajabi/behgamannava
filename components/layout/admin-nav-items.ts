import {
  LayoutDashboard,
  Package,
  Wrench,
  FolderTree,
  Mail,
} from "lucide-react";

export const adminNavItems = [
  { title: "داشبورد", href: "/admin", icon: LayoutDashboard },
  { title: "محصولات", href: "/admin/products", icon: Package },
  { title: "خدمات", href: "/admin/services", icon: Wrench },
  { title: "دسته‌بندی‌ها", href: "/admin/categories", icon: FolderTree },
  { title: "پیام‌ها", href: "/admin/messages", icon: Mail },
] as const;
