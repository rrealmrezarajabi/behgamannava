"use client";

import { Eye } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { ContactMessageTableRow } from "@/features/contact/types";

type ViewContactMessageDialogProps = {
  message: ContactMessageTableRow;
  createdAtLabel: string;
};

export function ViewContactMessageDialog({
  message,
  createdAtLabel,
}: ViewContactMessageDialogProps) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button variant="outline" size="sm">
            <Eye data-icon="inline-start" />
            مشاهده
          </Button>
        }
      />
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>پیام {message.name}</DialogTitle>
          <DialogDescription>
            ثبت‌شده در {createdAtLabel} با شماره تماس{" "}
            <span dir="ltr">{message.phone}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              {message.status === "NEW" ? "خوانده‌نشده" : "خوانده‌شده"}
            </Badge>
            <span className="text-sm text-muted-foreground">
              شناسه پیام: <span dir="ltr">{message.id}</span>
            </span>
          </div>

          <div className="max-h-[52vh] overflow-y-auto whitespace-pre-wrap rounded-xl border bg-muted/30 p-4 leading-8 text-foreground">
            {message.message}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
