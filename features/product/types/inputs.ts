import type {
  DeleteProductFormValues,
  ProductFormValues,
  UpdateProductFormValues,
} from "../schemas/product.schema";

export type CreateProductInput = ProductFormValues;

export type DeleteProductInput = DeleteProductFormValues;

export type UpdateProductInput = UpdateProductFormValues;
