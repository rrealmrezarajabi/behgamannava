export type CreateProductInput = {
  title: string;
  description: string;
  price: number;
  categoryId: string;
  imageKey: string;
};

export type ProductDTO = CreateProductInput & {
  id: string;
  slug: string;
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
  products: ProductTableRow[];
};

export type DeleteProductInput = {
  id: string;
};

export type DeleteProductActionData = {
  id: string;
};

export type DeleteProductButtonProps = {
  id: string;
  title: string;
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
