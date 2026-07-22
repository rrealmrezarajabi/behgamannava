import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { DeleteCategoryButton } from "@/features/category/components/delete-category-button";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  _count: {
    products: number;
  };
}

interface CategoryTableProps {
  categories: CategoryRow[];
}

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
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>نام</TableHead>
            <TableHead>نامک (slug)</TableHead>
            <TableHead>تعداد محصولات</TableHead>
            <TableHead className="text-left">عملیات</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {categories.map((category) => (
            <TableRow key={category.id}>
              <TableCell className="font-medium">{category.name}</TableCell>
              <TableCell className="text-muted-foreground" dir="ltr">
                {category.slug}
              </TableCell>
              <TableCell>
                <Badge
                  variant={
                    category._count.products > 0 ? "default" : "secondary"
                  }
                >
                  {category._count.products}
                </Badge>
              </TableCell>
              <TableCell className="text-left">
                <DeleteCategoryButton id={category.id} name={category.name} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
