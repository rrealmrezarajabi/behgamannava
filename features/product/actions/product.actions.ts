"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/shared/auth/auth";
import {
  deleteProductSchema,
  productSchema,
  updateProductSchema,
} from "@/features/product/schemas/product.schema";

import { createProduct } from "@/features/product/server/use-cases/create-product";
import { deleteProduct } from "@/features/product/server/use-cases/delete-product";
import { updateProduct } from "@/features/product/server/use-cases/update-product";
import type { ActionResult } from "@/shared/types/action-result";
import { toActionErrorResult } from "@/shared/errors/to-action-result";
import type {
  DeleteProductActionData,
  ProductDTO,
  UpdateProductActionData,
} from "../types";

export async function createProductAction(
  input: unknown,
): Promise<ActionResult<ProductDTO>> {
  const session = await auth();

  if (!session?.user) {
    return {
      success: false,
      code: "UNAUTHORIZED",
      message: "اجازه دسترسی ندارید",
    };
  }

  const parsed = productSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      message: "اطلاعات واردشده معتبر نیست",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const product = await createProduct(parsed.data);

    revalidatePath("/admin/products");

    return {
      success: true,
      data: {
        id: product.id,
        title: product.title,
        slug: product.slug,
        description: product.description,
        price: product.price,
        imageKey: product.imageKey,
        categoryId: product.categoryId,
      },
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}

export async function deleteProductAction(
  input: unknown,
): Promise<ActionResult<DeleteProductActionData>> {
  const session = await auth();

  if (!session?.user) {
    return {
      success: false,
      code: "UNAUTHORIZED",
      message: "اجازه دسترسی ندارید",
    };
  }

  const parsed = deleteProductSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      message: "اطلاعات واردشده معتبر نیست",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const deletedProduct = await deleteProduct(parsed.data);

    revalidatePath("/admin/products");

    return {
      success: true,
      data: deletedProduct,
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}

export async function updateProductAction(
  input: unknown,
): Promise<ActionResult<UpdateProductActionData>> {
  const session = await auth();

  if (!session?.user) {
    return {
      success: false,
      code: "UNAUTHORIZED",
      message: "اجازه دسترسی ندارید",
    };
  }

  const parsed = updateProductSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      message: "اطلاعات واردشده معتبر نیست",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const product = await updateProduct(parsed.data);

    revalidatePath("/admin/products");

    return {
      success: true,
      data: {
        id: product.id,
        title: product.title,
        slug: product.slug,
        description: product.description,
        price: product.price,
        imageKey: product.imageKey,
        categoryId: product.categoryId,
      },
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}
