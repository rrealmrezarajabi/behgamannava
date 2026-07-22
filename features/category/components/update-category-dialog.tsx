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
import type { UpdateCategoryDialogProps } from "@/features/category/types";
import { UpdateCategoryForm } from "./update-category-form";

export function UpdateCategoryDialog({ category }: UpdateCategoryDialogProps) {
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

      <DialogContent>
        <DialogHeader>
          <DialogTitle>ویرایش «{category.name}»</DialogTitle>
          <DialogDescription>نام جدید دسته‌بندی را وارد کنید.</DialogDescription>
        </DialogHeader>

        <UpdateCategoryForm
          category={category}
          onUpdated={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
