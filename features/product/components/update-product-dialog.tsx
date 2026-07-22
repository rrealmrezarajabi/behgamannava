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
import type { UpdateProductDialogProps } from "@/features/product/types";
import { UpdateProductForm } from "./update-product-form";

export function UpdateProductDialog({
  categories,
  product,
}: UpdateProductDialogProps) {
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
          <DialogTitle>ویرایش «{product.title}»</DialogTitle>
          <DialogDescription>اطلاعات جدید محصول را وارد کنید.</DialogDescription>
        </DialogHeader>

        <UpdateProductForm
          key={`${product.id}-${product.imageKey}`}
          categories={categories}
          product={product}
          onUpdated={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
