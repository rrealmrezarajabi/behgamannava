import type { Service } from "@/app/generated/prisma/client";

export type ServiceDTO = Pick<
  Service,
  "id" | "title" | "slug" | "description" | "imageKey"
>;

export type ServiceTableRow = ServiceDTO &
  Pick<Service, "createdAt"> & {
    imageUrl: string;
  };
