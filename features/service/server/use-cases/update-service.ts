import "server-only";

import { generateSlug } from "@/lib/slug-generator";
import { revalidateTag } from "next/cache";
import prisma from "@/shared/db/prisma";
import { NotFoundError, ServiceSlugAlreadyExistsError } from "@/shared/errors";
import { reportUnexpectedError } from "@/shared/errors/report-error";
import { isPrismaErrorCode } from "@/shared/errors/prisma-error";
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

  let service;

  try {
    service = await prisma.service.update({
      where: { id: input.id },
      data: {
        title: input.title,
        slug,
        description: input.description,
        imageKey: input.imageKey,
      },
    });
  } catch (error) {
    if (isPrismaErrorCode(error, "P2002")) {
      throw new ServiceSlugAlreadyExistsError();
    }

    if (isPrismaErrorCode(error, "P2025")) {
      throw new NotFoundError("خدمت");
    }

    throw error;
  }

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
