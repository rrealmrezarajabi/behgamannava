import "server-only";

import { generateSlug } from "@/lib/slug-generator";
import { revalidateTag } from "next/cache";
import prisma from "@/shared/db/prisma";
import { ServiceSlugAlreadyExistsError } from "@/shared/errors";
import { isPrismaErrorCode } from "@/shared/errors/prisma-error";
import type { CreateServiceInput } from "@/features/service/types";

export async function createService(input: CreateServiceInput) {
  const slug = generateSlug(input.title);

  const existing = await prisma.service.findUnique({
    where: { slug },
  });

  if (existing) {
    throw new ServiceSlugAlreadyExistsError();
  }

  let service;

  try {
    service = await prisma.service.create({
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

    throw error;
  }

  revalidateTag("services", "max");

  return service;
}
