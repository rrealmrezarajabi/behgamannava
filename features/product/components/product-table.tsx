import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ProductTableProps } from "@/features/product/types";
import { DeleteProductButton } from "./delete-product-button";
import { UpdateProductDialog } from "./update-product-dialog";

const priceFormatter = new Intl.NumberFormat("fa-IR");

export function ProductTable({
  categories,
  products,
  emptyMessage = "هنوز هیچ محصولی ثبت نشده است.",
}: ProductTableProps) {
  if (products.length === 0) {
    return (
      <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table className="table-fixed">
        <colgroup>
          <col className="w-[28%]" />
          <col className="w-[24%]" />
          <col className="w-[14%]" />
          <col className="w-[14%]" />
          <col className="w-[20%]" />
        </colgroup>
        <TableHeader>
          <TableRow>
            <TableHead>محصول</TableHead>
            <TableHead>نامک (slug)</TableHead>
            <TableHead className="text-center">دسته‌بندی</TableHead>
            <TableHead className="text-left">قیمت</TableHead>
            <TableHead className="text-left">عملیات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => (
            <TableRow key={product.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
                    <Image
                      src={product.imageUrl}
                      alt={product.title}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{product.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {product.description || "بدون توضیحات"}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">
                <span dir="ltr">{product.slug}</span>
              </TableCell>
              <TableCell className="text-center">
                <Badge variant="secondary">{product.category.name}</Badge>
              </TableCell>
              <TableCell className="text-left" dir="ltr">
                {priceFormatter.format(product.price)}
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-2">
                  <UpdateProductDialog
                    categories={categories}
                    product={product}
                  />
                  <DeleteProductButton id={product.id} title={product.title} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
