import type { ContactMessage } from "@/app/generated/prisma/client";

export type ContactMessageDTO = Pick<
  ContactMessage,
  "id" | "name" | "phone" | "message" | "status"
>;

export type ContactMessageTableRow = ContactMessageDTO &
  Pick<ContactMessage, "createdAt">;

export type DeleteContactMessageData = Pick<ContactMessage, "id">;
