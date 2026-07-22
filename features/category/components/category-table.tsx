import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { CategoryTableProps } from "@/features/category/types";
import { DeleteCategoryButton } from "./delete-category-button";
import { UpdateCategoryDialog } from "./update-category-dialog";

export function CategoryTable({ categories }: CategoryTableProps) {
  if (categories.length === 0) {
    return (
      <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
        هنوز هیچ دسته‌بندی‌ای ثبت نشده است.
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table className="table-fixed">
        <colgroup>
          <col className="w-[28%]" />
          <col className="w-[32%]" />
          <col className="w-[16%]" />
          <col className="w-[24%]" />
        </colgroup>
        <TableHeader>
          <TableRow>
            <TableHead>نام</TableHead>
            <TableHead>نامک (slug)</TableHead>
            <TableHead className="text-center">تعداد محصولات</TableHead>
            <TableHead className="text-left">عملیات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.map((category) => (
            <TableRow key={category.id}>
              <TableCell className="font-medium">{category.name}</TableCell>
              <TableCell className="text-muted-foreground">
                <span dir="ltr">{category.slug}</span>
              </TableCell>
              <TableCell className="text-center">
                <Badge
                  className={
                    category._count.products > 0
                      ? "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300"
                      : "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
                  }
                >
                  {category._count.products}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-2">
                  <UpdateCategoryDialog
                    category={{
                      id: category.id,
                      name: category.name,
                      slug: category.slug,
                    }}
                  />
                  <DeleteCategoryButton id={category.id} name={category.name} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
