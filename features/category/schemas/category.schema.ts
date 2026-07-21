import { z } from "zod";

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "نام دسته‌بندی باید حداقل ۲ کاراکتر باشد")
    .max(50, "نام دسته‌بندی نباید بیشتر از ۵۰ کاراکتر باشد"),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;
