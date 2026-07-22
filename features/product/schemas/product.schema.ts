import { z } from "zod";

export const productSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "عنوان محصول باید حداقل ۲ کاراکتر باشد")
    .max(120, "عنوان محصول نباید بیشتر از ۱۲۰ کاراکتر باشد"),
  description: z.string().trim().min(1, "توضیحات الزامی است"),
  price: z
    .number({ error: "قیمت باید عدد باشد" })
    .int("قیمت باید عدد صحیح باشد")
    .positive("قیمت باید بزرگ‌تر از صفر باشد"),
  categoryId: z.string().min(1, "انتخاب دسته‌بندی الزامی است"),
  imageKey: z.string().min(1, "آپلود تصویر الزامی است"),
});

export const deleteProductSchema = z.object({
  id: z.string().min(1),
});

export const updateProductSchema = productSchema.extend({
  id: z.string().min(1),
});

export type ProductFormValues = z.infer<typeof productSchema>;
export type UpdateProductFormValues = z.infer<typeof updateProductSchema>;
