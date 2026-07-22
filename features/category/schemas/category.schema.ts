import { z } from "zod";

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "نام دسته‌بندی باید حداقل ۲ کاراکتر باشد")
    .max(50, "نام دسته‌بندی نباید بیشتر از ۵۰ کاراکتر باشد"),
});

export const deleteCategorySchema = z.object({
  id: z.string().min(1),
});

export const updateCategorySchema = categorySchema.extend({
  id: z.string().min(1),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;
export type DeleteCategoryFormValues = z.infer<typeof deleteCategorySchema>;
export type UpdateCategoryFormValues = z.infer<typeof updateCategorySchema>;
