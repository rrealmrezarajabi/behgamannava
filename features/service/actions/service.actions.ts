"use server";

import { revalidatePath } from "next/cache";
import type { Service } from "@/app/generated/prisma/client";
import { auth } from "@/shared/auth/auth";
import {
  deleteServiceSchema,
  serviceSchema,
  updateServiceSchema,
} from "@/features/service/schemas/service.schema";
import { createService } from "@/features/service/server/use-cases/create-service";
import { deleteService } from "@/features/service/server/use-cases/delete-service";
import { updateService } from "@/features/service/server/use-cases/update-service";
import { toActionErrorResult } from "@/shared/errors/to-action-result";
import type {
  DeleteServiceActionResult,
  ServiceActionResult,
  ServiceDTO,
  UpdateServiceActionResult,
} from "@/features/service/types";

function toServiceDTO(service: Service): ServiceDTO {
  return {
    id: service.id,
    title: service.title,
    slug: service.slug,
    description: service.description,
    imageKey: service.imageKey,
  };
}

function revalidateServicePages() {
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/admin/services");
}

export async function createServiceAction(
  input: unknown,
): Promise<ServiceActionResult> {
  try {
    const session = await auth();

    if (!session?.user) {
      return {
        success: false,
        code: "UNAUTHORIZED",
        message: "اجازه دسترسی ندارید",
      };
    }

    const parsed = serviceSchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        code: "VALIDATION_ERROR",
        message: "اطلاعات واردشده معتبر نیست",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const service = await createService(parsed.data);

    revalidateServicePages();

    return {
      success: true,
      data: toServiceDTO(service),
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}

export async function deleteServiceAction(
  input: unknown,
): Promise<DeleteServiceActionResult> {
  try {
    const session = await auth();

    if (!session?.user) {
      return {
        success: false,
        code: "UNAUTHORIZED",
        message: "اجازه دسترسی ندارید",
      };
    }

    const parsed = deleteServiceSchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        code: "VALIDATION_ERROR",
        message: "اطلاعات واردشده معتبر نیست",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const deletedService = await deleteService(parsed.data);

    revalidateServicePages();

    return {
      success: true,
      data: deletedService,
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}

export async function updateServiceAction(
  input: unknown,
): Promise<UpdateServiceActionResult> {
  try {
    const session = await auth();

    if (!session?.user) {
      return {
        success: false,
        code: "UNAUTHORIZED",
        message: "اجازه دسترسی ندارید",
      };
    }

    const parsed = updateServiceSchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        code: "VALIDATION_ERROR",
        message: "اطلاعات واردشده معتبر نیست",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const service = await updateService(parsed.data);

    revalidateServicePages();

    return {
      success: true,
      data: toServiceDTO(service),
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}
