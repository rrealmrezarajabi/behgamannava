import type { Category, Product } from "@/app/generated/prisma/client";
import type { ActionResult } from "@/shared/types/action-result";
import type {
  DeleteProductFormValues,
  ProductFormValues,
  UpdateProductFormValues,
} from "../schemas/product.schema";

export type CreateProductInput = ProductFormValues;

export type DeleteProductInput = DeleteProductFormValues;

export type UpdateProductInput = UpdateProductFormValues;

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

export type CreateProductFormProps = {
  categories: ProductCategoryOption[];
  onCreated?: (product: ProductDTO) => void;
};

export type ProductCreateDialogProps = {
  categories: ProductCategoryOption[];
};

export type ProductTableRow = ProductDTO &
  Pick<Product, "createdAt"> & {
    imageUrl: string;
    category: ProductCategoryOption;
  };

export type ProductTableProps = {
  categories: ProductCategoryOption[];
  products: ProductTableRow[];
};

export type DeleteProductActionData = DeleteProductInput;

export type UpdateProductActionData = ProductDTO;

export type ProductActionResult = ActionResult<ProductDTO>;

export type DeleteProductActionResult = ActionResult<DeleteProductActionData>;

export type UpdateProductActionResult = ActionResult<UpdateProductActionData>;

export type DeleteProductButtonProps = {
  id: string;
  title: string;
};

export type UpdateProductFormProps = {
  categories: ProductCategoryOption[];
  product: ProductTableRow;
  onUpdated?: (product: ProductDTO) => void;
};

export type UpdateProductDialogProps = {
  categories: ProductCategoryOption[];
  product: ProductTableRow;
};

export type ImageUploadValue = {
  imageKey: string;
  previewUrl: string;
};

export type ImageUploadProps = {
  value?: ImageUploadValue | null;
  disabled?: boolean;
  error?: string;
  onChange: (value: ImageUploadValue | null) => void;
};

export type ProductUploadData = Pick<ProductDTO, "imageKey">;

export type UploadResponse = ActionResult<ProductUploadData>;
