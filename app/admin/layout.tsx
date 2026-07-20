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
    <div className="flex min-h-screen" dir="rtl">
      <aside className="hidden md:block w-64 border-l">
        <AdminSidebar />
      </aside>

      <div className="flex flex-1 flex-col">
        <AdminHeader username={session.user.name ?? "ادمین"} />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
