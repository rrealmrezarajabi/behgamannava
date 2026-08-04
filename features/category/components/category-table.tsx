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
      <div className="rounded-xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">
        هنوز هیچ دسته‌بندی‌ای ثبت نشده است.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-card max-lg:border-0 max-lg:bg-transparent">
      <Table className="admin-responsive-table table-fixed">
        <colgroup>
          <col className="w-[45%]" />
          <col className="w-[25%]" />
          <col className="w-[30%]" />
        </colgroup>
        <TableHeader>
          <TableRow>
            <TableHead>نام</TableHead>
            <TableHead className="text-center">تعداد محصولات</TableHead>
            <TableHead className="text-left">عملیات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.map((category) => (
            <TableRow key={category.id}>
              <TableCell data-mobile-primary className="font-medium">
                {category.name}
              </TableCell>
              <TableCell data-label="تعداد محصولات" className="text-center">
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
              <TableCell data-label="عملیات">
                <div className="flex justify-end gap-2">
                  <UpdateCategoryDialog category={category} />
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
