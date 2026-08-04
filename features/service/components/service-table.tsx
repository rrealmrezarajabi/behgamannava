import Image from "next/image";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ServiceTableProps } from "@/features/service/types";
import { DeleteServiceButton } from "./delete-service-button";
import { UpdateServiceDialog } from "./update-service-dialog";

export function ServiceTable({ services }: ServiceTableProps) {
  if (services.length === 0) {
    return (
      <div className="rounded-xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">
        هنوز هیچ خدمتی ثبت نشده است.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-card max-lg:border-0 max-lg:bg-transparent">
      <Table className="admin-responsive-table table-fixed">
        <colgroup>
          <col className="w-[70%]" />
          <col className="w-[30%]" />
        </colgroup>
        <TableHeader>
          <TableRow>
            <TableHead>خدمت</TableHead>
            <TableHead className="text-left">عملیات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {services.map((service) => (
            <TableRow key={service.id}>
              <TableCell data-mobile-primary>
                <div className="flex items-center gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
                    <Image
                      src={service.imageUrl}
                      alt={service.title}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{service.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {service.description}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell data-label="عملیات">
                <div className="flex justify-end gap-2">
                  <UpdateServiceDialog service={service} />
                  <DeleteServiceButton id={service.id} title={service.title} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
