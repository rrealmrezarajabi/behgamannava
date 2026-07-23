import type { ActionResult } from "@/shared/types/action-result";
import type { ProductDTO } from "./dto";
import type { DeleteProductInput } from "./inputs";

export type DeleteProductActionData = DeleteProductInput;

export type UpdateProductActionData = ProductDTO;

export type ProductActionResult = ActionResult<ProductDTO>;

export type DeleteProductActionResult = ActionResult<DeleteProductActionData>;

export type UpdateProductActionResult = ActionResult<UpdateProductActionData>;

export type ProductUploadData = Pick<ProductDTO, "imageKey">;

export type UploadResponse = ActionResult<ProductUploadData>;
