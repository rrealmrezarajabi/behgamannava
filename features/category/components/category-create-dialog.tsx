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
import { CreateCategoryForm } from "./create-category-form";

export function CategoryCreateDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="gap-1.5" />}>
        <Plus data-icon="inline-start" />
        ساخت دسته‌بندی
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>ساخت دسته‌بندی</DialogTitle>
          <DialogDescription>نام دسته‌بندی جدید را وارد کنید.</DialogDescription>
        </DialogHeader>

        <CreateCategoryForm onCreated={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
