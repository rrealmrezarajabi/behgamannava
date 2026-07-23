import { z } from "zod";

export const serviceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "عنوان خدمت باید حداقل ۲ کاراکتر باشد")
    .max(120, "عنوان خدمت نباید بیشتر از ۱۲۰ کاراکتر باشد"),
  description: z
    .string()
    .trim()
    .min(2, "توضیحات خدمت باید حداقل ۲ کاراکتر باشد"),
  imageKey: z.string().min(1, "آپلود تصویر الزامی است"),
});

export const deleteServiceSchema = z.object({
  id: z.string().min(1),
});

export const updateServiceSchema = serviceSchema.extend({
  id: z.string().min(1),
});

export type ServiceFormValues = z.infer<typeof serviceSchema>;
export type DeleteServiceFormValues = z.infer<typeof deleteServiceSchema>;
export type UpdateServiceFormValues = z.infer<typeof updateServiceSchema>;

export const serviceFieldNames = [
  "title",
  "description",
  "imageKey",
] as const satisfies readonly (keyof ServiceFormValues)[];
