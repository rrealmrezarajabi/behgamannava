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
import type { ProductCreateDialogProps } from "@/features/product/types";
import { CreateProductForm } from "./create-product-form";

export function ProductCreateDialog({ categories }: ProductCreateDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="gap-1.5" />}>
        <Plus data-icon="inline-start" />
        ساخت محصول
      </DialogTrigger>

      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>ساخت محصول</DialogTitle>
          <DialogDescription>اطلاعات محصول جدید را وارد کنید.</DialogDescription>
        </DialogHeader>

        <CreateProductForm
          categories={categories}
          onCreated={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
