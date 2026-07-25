import { Badge } from "@/components/ui/badge";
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
      <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
        هنوز هیچ پیامی ثبت نشده است.
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table className="table-fixed">
        <colgroup>
          <col className="w-[20%]" />
          <col className="w-[18%]" />
          <col className="w-[32%]" />
          <col className="w-[14%]" />
          <col className="w-[16%]" />
        </colgroup>
        <TableHeader>
          <TableRow>
            <TableHead>فرستنده</TableHead>
            <TableHead>شماره تماس</TableHead>
            <TableHead>خلاصه پیام</TableHead>
            <TableHead>زمان ثبت</TableHead>
            <TableHead className="text-left">عملیات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {messages.map((message) => {
            const createdAtLabel = dateFormatter.format(message.createdAt);

            return (
              <TableRow key={message.id}>
                <TableCell>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{message.name}</p>
                    <Badge variant="secondary" className="mt-1">
                      {message.status === "NEW" ? "جدید" : "خوانده‌شده"}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground" dir="ltr">
                  {message.phone}
                </TableCell>
                <TableCell>
                  <p className="truncate text-muted-foreground">
                    {message.message}
                  </p>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {createdAtLabel}
                </TableCell>
                <TableCell>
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
