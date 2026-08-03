import { DataPagination } from "@/components/shared/data-pagination";
import {
  getServicesAdmin,
  ServiceCreateDialog,
  ServiceTable,
} from "@/features/service";
import { ADMIN_PAGE_SIZE, parsePageParam } from "@/shared/pagination";

type AdminServicesPageProps = {
  searchParams?: Promise<{ page?: string | string[] }>;
};

export default async function AdminServicesPage({
  searchParams,
}: AdminServicesPageProps) {
  const params = await searchParams;
  const servicePage = await getServicesAdmin({
    page: parsePageParam(params?.page),
    pageSize: ADMIN_PAGE_SIZE,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">خدمات</h1>
          <p className="text-sm text-muted-foreground">
            خدمات شرکت را مدیریت کنید.
          </p>
        </div>

        <ServiceCreateDialog />
      </div>

      <ServiceTable services={servicePage.items} />

      <DataPagination
        pathname="/admin/services"
        page={servicePage.page}
        totalPages={servicePage.totalPages}
      />
    </div>
  );
}
