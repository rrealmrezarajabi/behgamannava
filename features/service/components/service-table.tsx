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
      <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
        هنوز هیچ خدمتی ثبت نشده است.
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table className="table-fixed">
        <colgroup>
          <col className="w-[38%]" />
          <col className="w-[34%]" />
          <col className="w-[28%]" />
        </colgroup>
        <TableHeader>
          <TableRow>
            <TableHead>خدمت</TableHead>
            <TableHead>نامک (slug)</TableHead>
            <TableHead className="text-left">عملیات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {services.map((service) => (
            <TableRow key={service.id}>
              <TableCell>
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
              <TableCell className="text-muted-foreground">
                <span dir="ltr">{service.slug}</span>
              </TableCell>
              <TableCell>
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
