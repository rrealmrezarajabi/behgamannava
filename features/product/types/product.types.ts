export type CreateProductInput = {
  title: string;
  description?: string;
  price: number;
  categoryId: string;
  imageKey: string;
};

export type ProductDTO = Omit<CreateProductInput, "description"> & {
  id: string;
  slug: string;
  description: string | null;
};

export type ProductCategoryOption = {
  id: string;
  name: string;
};

export type CreateProductFormProps = {
  categories: ProductCategoryOption[];
  onCreated?: (product: ProductDTO) => void;
};

export type ProductCreateDialogProps = {
  categories: ProductCategoryOption[];
};

export type ProductTableRow = ProductDTO & {
  imageUrl: string;
  createdAt: Date;
  category: ProductCategoryOption;
};

export type ProductTableProps = {
  categories: ProductCategoryOption[];
  products: ProductTableRow[];
};

export type DeleteProductInput = {
  id: string;
};

export type UpdateProductInput = CreateProductInput & {
  id: string;
};

export type DeleteProductActionData = {
  id: string;
};

export type UpdateProductActionData = ProductDTO;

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

export type UploadResponse =
  | {
      success: true;
      data: {
        imageKey: string;
      };
    }
  | {
      success: false;
      code: string;
      message: string;
    };
