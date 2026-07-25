// features/contact/schemas/contact.schema.ts
import { z } from "zod";

export const createContactMessageSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "نام الزامی است")
    .max(120, "نام نمی‌تواند بیش از ۱۲۰ کاراکتر باشد"),
  phone: z
    .string()
    .trim()
    .regex(/^09\d{9}$/, "شماره موبایل معتبر نیست"),
  message: z
    .string()
    .trim()
    .min(10, "پیام باید حداقل ۱۰ کاراکتر باشد")
    .max(3000, "پیام نمی‌تواند بیش از ۳۰۰۰ کاراکتر باشد"),
});

export type CreateContactMessageInput = z.infer<
  typeof createContactMessageSchema
>;

export const contactMessageFieldNames = [
  "name",
  "phone",
  "message",
] as const satisfies readonly (keyof CreateContactMessageInput)[];

export const deleteContactMessageSchema = z.object({
  id: z.string().min(1),
});

export type DeleteContactMessageInput = z.infer<
  typeof deleteContactMessageSchema
>;

export const updateContactMessageStatusSchema = z.object({
  id: z.string().cuid(),
  status: z.enum(["NEW", "READ"]),
});

export type UpdateContactMessageStatusInput = z.infer<
  typeof updateContactMessageStatusSchema
>;
