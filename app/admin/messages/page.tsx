import { DataPagination } from "@/components/shared/data-pagination";
import { ContactMessageTable, getContactMessagesAdmin } from "@/features/contact";
import { ADMIN_PAGE_SIZE, parsePageParam } from "@/shared/pagination";

type AdminMessagesPageProps = {
  searchParams?: Promise<{ page?: string | string[] }>;
};

export default async function AdminMessagesPage({
  searchParams,
}: AdminMessagesPageProps) {
  const params = await searchParams;
  const messagePage = await getContactMessagesAdmin({
    page: parsePageParam(params?.page),
    pageSize: ADMIN_PAGE_SIZE,
  });

  return (
    <div className="mx-auto max-w-[1500px] space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">پیام‌ها</h1>
        <p className="text-sm text-muted-foreground">
          پیام‌ها و درخواست‌های کاربران را بر اساس جدیدترین‌ها مدیریت کنید.
        </p>
      </div>

      <ContactMessageTable messages={messagePage.items} />

      <DataPagination
        pathname="/admin/messages"
        page={messagePage.page}
        totalPages={messagePage.totalPages}
      />
    </div>
  );
}
