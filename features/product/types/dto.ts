import type { Category, Product } from "@/app/generated/prisma/client";

export type ProductDTO = Pick<
  Product,
  | "id"
  | "title"
  | "slug"
  | "description"
  | "price"
  | "categoryId"
  | "imageKey"
>;

export type ProductCategoryOption = Pick<Category, "id" | "name">;

export type ProductTableRow = ProductDTO &
  Pick<Product, "createdAt"> & {
    imageUrl: string;
    category: ProductCategoryOption;
  };
