export interface CreateProductInput {
  title: string;
  description: string;
  price: number;
  categoryId: string;
  imageKey: string;
}
export interface ProductDTO {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  imageKey: string;
  categoryId: string;
}