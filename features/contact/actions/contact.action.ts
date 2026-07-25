"use server";

import { revalidatePath } from "next/cache";
import type { ContactMessage } from "@/app/generated/prisma/client";
import { createContactMessageSchema } from "@/features/contact/schemas/contact.schema";
import { createContactMessage } from "@/features/contact/server/use-cases/create-contact-message";
import { toActionErrorResult } from "@/shared/errors/to-action-result";
import type { ActionResult } from "@/shared/types/action-result";

type ContactMessageDTO = Pick<
  ContactMessage,
  "id" | "name" | "phone" | "message" | "status"
>;

type SubmitContactMessageActionResult = ActionResult<ContactMessageDTO>;

function toContactMessageDTO(message: ContactMessage): ContactMessageDTO {
  return {
    id: message.id,
    name: message.name,
    phone: message.phone,
    message: message.message,
    status: message.status,
  };
}

export async function submitContactMessageAction(
  input: unknown,
): Promise<SubmitContactMessageActionResult> {
  const parsed = createContactMessageSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      message: "اطلاعات واردشده معتبر نیست",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const message = await createContactMessage(parsed.data);

    revalidatePath("/admin/messages");

    return {
      success: true,
      data: toContactMessageDTO(message),
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}
