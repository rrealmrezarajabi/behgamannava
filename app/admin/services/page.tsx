import {
  getServicesAdmin,
  ServiceCreateDialog,
  ServiceTable,
} from "@/features/service";

export default async function AdminServicesPage() {
  const services = await getServicesAdmin();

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

      <ServiceTable services={services} />
    </div>
  );
}
