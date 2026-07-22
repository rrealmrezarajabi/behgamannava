"use server";

import { revalidatePath } from "next/cache";
import type { Category } from "@/app/generated/prisma/client";
import { toActionErrorResult } from "@/shared/errors/to-action-result";
import {
  categorySchema,
  deleteCategorySchema,
  updateCategorySchema,
} from "../schemas/category.schema";
import { createCategory } from "../server/use-cases/create-category";
import { deleteCategory } from "../server/use-cases/delete-category";
import { updateCategory } from "../server/use-cases/update-category";
import type {
  CategoryActionData,
  CreateCategoryActionResult,
  DeleteCategoryActionResult,
  UpdateCategoryActionResult,
} from "../types";

function toCategoryActionData(category: Category): CategoryActionData {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
  };
}

export async function createCategoryAction(
  input: unknown,
): Promise<CreateCategoryActionResult> {
  try {
    const parsed = categorySchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        code: "VALIDATION_ERROR",
        message: "اطلاعات واردشده معتبر نیست",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const category = await createCategory(parsed.data);

    revalidatePath("/admin/categories");

    return {
      success: true,
      data: toCategoryActionData(category),
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}

export async function deleteCategoryAction(
  input: unknown,
): Promise<DeleteCategoryActionResult> {
  try {
    const parsed = deleteCategorySchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        code: "VALIDATION_ERROR",
        message: "اطلاعات واردشده معتبر نیست",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    await deleteCategory(parsed.data);

    revalidatePath("/admin/categories");

    return {
      success: true,
      data: parsed.data,
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}

export async function updateCategoryAction(
  input: unknown,
): Promise<UpdateCategoryActionResult> {
  try {
    const parsed = updateCategorySchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        code: "VALIDATION_ERROR",
        message: "اطلاعات واردشده معتبر نیست",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const category = await updateCategory(parsed.data);

    revalidatePath("/admin/categories");

    return {
      success: true,
      data: toCategoryActionData(category),
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}
