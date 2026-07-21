"use server";

import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/shared/types/action-result";
import { toActionErrorResult } from "@/shared/errors/to-action-result";
import { categorySchema } from "../schemas/category.schema";
import { createCategory } from "../server/use-cases/create-category";


type CategoryActionResult = ActionResult<{
  id: string;
  name: string;
  slug: string;
}>;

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
