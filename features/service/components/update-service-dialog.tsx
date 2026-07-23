"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { UpdateServiceDialogProps } from "@/features/service/types";
import { UpdateServiceForm } from "./update-service-form";

export function UpdateServiceDialog({ service }: UpdateServiceDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" size="sm">
            <Pencil data-icon="inline-start" />
            ویرایش
          </Button>
        }
      />

      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>ویرایش «{service.title}»</DialogTitle>
          <DialogDescription>اطلاعات جدید خدمت را وارد کنید.</DialogDescription>
        </DialogHeader>

        <UpdateServiceForm
          key={`${service.id}-${service.imageKey}`}
          service={service}
          onUpdated={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
