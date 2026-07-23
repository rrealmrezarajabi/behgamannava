"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CreateServiceForm } from "./create-service-form";

export function ServiceCreateDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="gap-1.5" />}>
        <Plus data-icon="inline-start" />
        ساخت خدمت
      </DialogTrigger>

      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>ساخت خدمت</DialogTitle>
          <DialogDescription>اطلاعات خدمت جدید را وارد کنید.</DialogDescription>
        </DialogHeader>

        <CreateServiceForm onCreated={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
