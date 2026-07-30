import type { ProductCategoryOption, ProductDTO, ProductTableRow } from "./dto";
export type {
  ImageUploadProps,
  ImageUploadValue,
} from "@/components/shared/image-upload";

export type CreateProductFormProps = {
  categories: ProductCategoryOption[];
  onCreated?: (product: ProductDTO) => void;
};

export type ProductCreateDialogProps = {
  categories: ProductCategoryOption[];
};

export type ProductTableProps = {
  categories: ProductCategoryOption[];
  products: ProductTableRow[];
  emptyMessage?: string;
};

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
