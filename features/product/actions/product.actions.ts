"use server";

import { revalidatePath } from "next/cache";
import type { Product } from "@/app/generated/prisma/client";
import { auth } from "@/shared/auth/auth";
import {
  deleteProductSchema,
  productSchema,
  updateProductSchema,
} from "@/features/product/schemas/product.schema";

import { createProduct } from "@/features/product/server/use-cases/create-product";
import { deleteProduct } from "@/features/product/server/use-cases/delete-product";
import { updateProduct } from "@/features/product/server/use-cases/update-product";
import { toActionErrorResult } from "@/shared/errors/to-action-result";
import type {
  DeleteProductActionResult,
  ProductDTO,
  ProductActionResult,
  UpdateProductActionResult,
} from "@/features/product/types";

function toProductDTO(product: Product): ProductDTO {
  return {
    id: product.id,
    title: product.title,
    slug: product.slug,
    description: product.description,
    price: product.price,
    imageKey: product.imageKey,
    categoryId: product.categoryId,
  };
}

function revalidateProductPages() {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin/products");
}

export async function createProductAction(
  input: unknown,
): Promise<ProductActionResult> {
  try {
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

    const product = await createProduct(parsed.data);

    revalidateProductPages();

    return {
      success: true,
      data: toProductDTO(product),
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}

export async function deleteProductAction(
  input: unknown,
): Promise<DeleteProductActionResult> {
  try {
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

    const deletedProduct = await deleteProduct(parsed.data);

    revalidateProductPages();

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
): Promise<UpdateProductActionResult> {
  try {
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

    const product = await updateProduct(parsed.data);

    revalidateProductPages();

    return {
      success: true,
      data: toProductDTO(product),
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}
