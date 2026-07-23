import type { ProductCategoryOption, ProductDTO, ProductTableRow } from "./dto";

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
