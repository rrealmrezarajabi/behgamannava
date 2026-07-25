"use server";

import { revalidatePath } from "next/cache";
import type { ContactMessage } from "@/app/generated/prisma/client";
import { auth } from "@/shared/auth/auth";
import {
  createContactMessageSchema,
  deleteContactMessageSchema,
} from "@/features/contact/schemas/contact.schema";
import { createContactMessage } from "@/features/contact/server/use-cases/create-contact-message";
import { deleteContactMessage } from "@/features/contact/server/use-cases/delete-contact-message";
import { toActionErrorResult } from "@/shared/errors/to-action-result";
import type { ActionResult } from "@/shared/types/action-result";

type ContactMessageDTO = Pick<
  ContactMessage,
  "id" | "name" | "phone" | "message" | "status"
>;

type SubmitContactMessageActionResult = ActionResult<ContactMessageDTO>;
type DeleteContactMessageActionResult = ActionResult<{ id: string }>;

function revalidateContactMessagePages() {
  revalidatePath("/admin/messages");
}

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

    revalidateContactMessagePages();

    return {
      success: true,
      data: toContactMessageDTO(message),
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}

export async function deleteContactMessageAction(
  input: unknown,
): Promise<DeleteContactMessageActionResult> {
  const session = await auth();

  if (!session?.user) {
    return {
      success: false,
      code: "UNAUTHORIZED",
      message: "اجازه دسترسی ندارید",
    };
  }

  const parsed = deleteContactMessageSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      message: "اطلاعات واردشده معتبر نیست",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const deletedMessage = await deleteContactMessage(parsed.data);

    revalidateContactMessagePages();

    return {
      success: true,
      data: deletedMessage,
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}
