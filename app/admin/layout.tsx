import { redirect } from "next/navigation";

import { auth } from "@/shared/auth/auth";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { AdminHeader } from "@/components/layout/admin-header";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="dark flex min-h-screen bg-background text-foreground" dir="rtl">
      <aside className="hidden w-[272px] shrink-0 border-l border-sidebar-border bg-sidebar md:block">
        <AdminSidebar />
      </aside>

      <div className="flex flex-1 flex-col">
        <AdminHeader username={session.user.name ?? "ادمین"} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">{children}</main>
      </div>
    </div>
  );
}
