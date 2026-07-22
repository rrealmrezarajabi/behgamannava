"use server";

import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/shared/types/action-result";
import { toActionErrorResult } from "@/shared/errors/to-action-result";
import {
  categorySchema,
  deleteCategorySchema,
} from "../schemas/category.schema";
import { createCategory } from "../server/use-cases/create-category";
import { deleteCategory } from "../server/use-cases/delete-category";
import type {
  CategoryActionData,
  DeleteCategoryActionData,
} from "../types/category.types";

type CategoryActionResult = ActionResult<CategoryActionData>;
type DeleteCategoryActionResult = ActionResult<DeleteCategoryActionData>;

//create category action

export async function createCategoryAction(
  input: unknown,
): Promise<CategoryActionResult> {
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
      data: {
        id: category.id,
        name: category.name,
        slug: category.slug,
      },
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}

//delete category action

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
