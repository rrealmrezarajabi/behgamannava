import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ContactMessageTableRow } from "@/features/contact/types";
import { DeleteContactMessageButton } from "./delete-contact-message-button";
import { ContactMessageStatusBadge } from "./contact-message-status-badge";
import { ViewContactMessageDialog } from "./view-contact-message-dialog";

type ContactMessageTableProps = {
  messages: ContactMessageTableRow[];
};

const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function ContactMessageTable({ messages }: ContactMessageTableProps) {
  if (messages.length === 0) {
    return (
      <div className="rounded-xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">
        هنوز هیچ پیامی ثبت نشده است.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-card max-lg:border-0 max-lg:bg-transparent">
      <Table className="admin-responsive-table table-fixed">
        <colgroup>
          <col className="w-[20%]" />
          <col className="w-[16%]" />
          <col className="w-[28%]" />
          <col className="w-[14%]" />
          <col className="w-[14%]" />
          <col className="w-[8%]" />
        </colgroup>
        <TableHeader>
          <TableRow>
            <TableHead>فرستنده</TableHead>
            <TableHead>شماره تماس</TableHead>
            <TableHead>خلاصه پیام</TableHead>
            <TableHead>وضعیت</TableHead>
            <TableHead>زمان ثبت</TableHead>
            <TableHead className="text-left">عملیات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {messages.map((message) => {
            const createdAtLabel = dateFormatter.format(message.createdAt);

            return (
              <TableRow key={message.id}>
                <TableCell data-mobile-primary>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{message.name}</p>
                  </div>
                </TableCell>
                <TableCell
                  data-label="شماره تماس"
                  className="text-right text-muted-foreground"
                >
                  <span className="block text-right" dir="ltr">
                    {message.phone}
                  </span>
                </TableCell>
                <TableCell data-label="خلاصه پیام">
                  <p className="truncate text-muted-foreground">
                    {message.message}
                  </p>
                </TableCell>
                <TableCell data-label="وضعیت">
                  <ContactMessageStatusBadge
                    id={message.id}
                    status={message.status}
                  />
                </TableCell>
                <TableCell
                  data-label="زمان ثبت"
                  className="text-muted-foreground"
                >
                  {createdAtLabel}
                </TableCell>
                <TableCell data-label="عملیات">
                  <div className="flex justify-end gap-2">
                    <ViewContactMessageDialog
                      message={message}
                      createdAtLabel={createdAtLabel}
                    />
                    <DeleteContactMessageButton
                      id={message.id}
                      name={message.name}
                    />
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
