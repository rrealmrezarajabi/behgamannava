import "server-only";

import { generateSlug } from "@/lib/slug-generator";
import { revalidateTag } from "next/cache";
import prisma from "@/shared/db/prisma";
import { NotFoundError, ServiceSlugAlreadyExistsError } from "@/shared/errors";
import { reportUnexpectedError } from "@/shared/errors/report-error";
import { deleteFile } from "@/shared/storage/local-storage";
import type { UpdateServiceInput } from "@/features/service/types";

export async function updateService(input: UpdateServiceInput) {
  const slug = generateSlug(input.title);

  const [currentService, existingService] = await Promise.all([
    prisma.service.findUnique({
      where: { id: input.id },
      select: { imageKey: true },
    }),
    prisma.service.findUnique({
      where: { slug },
      select: { id: true },
    }),
  ]);

  if (!currentService) {
    throw new NotFoundError("خدمت");
  }

  if (existingService && existingService.id !== input.id) {
    throw new ServiceSlugAlreadyExistsError();
  }

  const service = await prisma.service.update({
    where: { id: input.id },
    data: {
      title: input.title,
      slug,
      description: input.description,
      imageKey: input.imageKey,
    },
  });

  if (currentService.imageKey !== input.imageKey) {
    try {
      await deleteFile(currentService.imageKey);
    } catch (error) {
      reportUnexpectedError(error);
    }
  }

  revalidateTag("services", "max");

  return service;
}
