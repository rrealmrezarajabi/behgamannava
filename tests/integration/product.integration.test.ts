import { beforeEach, describe, expect, it, vi } from "vitest";
import { access, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidateTag } from "next/cache";

import prisma from "@/shared/db/prisma";
import {
  NotFoundError,
  ProductSlugAlreadyExistsError,
} from "@/shared/errors";
import { reportUnexpectedError } from "@/shared/errors/report-error";
import { generateSlug } from "@/lib/slug-generator";
import { createProduct } from "@/features/product/server/use-cases/create-product";
import { deleteProduct } from "@/features/product/server/use-cases/delete-product";
import { updateProduct } from "@/features/product/server/use-cases/update-product";
import { getProducts } from "@/features/product/server/queries/get-products";
import { getProductsAdmin } from "@/features/product/server/queries/get-products-admin";

const revalidateTagMock = vi.mocked(revalidateTag);
const reportUnexpectedErrorMock = vi.mocked(reportUnexpectedError);
const uploadDirectory = process.env.STORAGE_LOCAL_DIRECTORY!;

async function createCategory(name = "دسته تست", slug = "test-category") {
  return prisma.category.create({
    data: {
      name,
      slug,
    },
  });
}

async function createStoredFile(key: string, contents = "image contents") {
  await writeFile(path.join(uploadDirectory, key), contents);
}

function productInput(
  categoryId: string,
  overrides: Partial<{
    title: string;
    description: string;
    price: number;
    imageKey: string;
  }> = {},
) {
  return {
    title: "محصول تست",
    description: "توضیحات محصول",
    price: 125_000,
    categoryId,
    imageKey: "product.png",
    ...overrides,
  };
}

describe("product persistence and image lifecycle", () => {
  beforeEach(() => {
    revalidateTagMock.mockClear();
    reportUnexpectedErrorMock.mockClear();
  });

  it("creates a product with its generated slug and persists an empty description as null", async () => {
    const category = await createCategory();
    await createStoredFile("product.png");

    const product = await createProduct(
      productInput(category.id, {
        title: "لپ تاپ اداری",
        description: "",
      }),
    );

    expect(product).toMatchObject({
      title: "لپ تاپ اداری",
      slug: generateSlug("لپ تاپ اداری"),
      description: null,
      price: 125_000,
      categoryId: category.id,
      imageKey: "product.png",
    });
    await expect(
      prisma.product.findUnique({ where: { id: product.id } }),
    ).resolves.toMatchObject({
      id: product.id,
      description: null,
    });
    expect(revalidateTagMock).toHaveBeenCalledExactlyOnceWith(
      "products",
      "max",
    );
  });

  it("rejects a duplicate generated slug without creating another product", async () => {
    const category = await createCategory();
    await createProduct(
      productInput(category.id, {
        title: "Duplicated Product",
        imageKey: "first.png",
      }),
    );
    revalidateTagMock.mockClear();

    await expect(
      createProduct(
        productInput(category.id, {
          title: "Duplicated Product",
          imageKey: "second.png",
        }),
      ),
    ).rejects.toBeInstanceOf(ProductSlugAlreadyExistsError);
    await expect(prisma.product.count()).resolves.toBe(1);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("leaves no database row when the category foreign key is invalid", async () => {
    await createStoredFile("unowned-upload.png");

    await expect(
      createProduct(
        productInput("cmissingcategory000000000000", {
          imageKey: "unowned-upload.png",
        }),
      ),
    ).rejects.toMatchObject({
      code: "P2003",
    });
    await expect(prisma.product.count()).resolves.toBe(0);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("returns NotFoundError when updating a missing product", async () => {
    const category = await createCategory();

    await expect(
      updateProduct({
        id: "cmissingproduct0000000000000",
        ...productInput(category.id),
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("updates a product while retaining its own slug and image", async () => {
    const category = await createCategory();
    await createStoredFile("same-image.png");
    const product = await createProduct(
      productInput(category.id, {
        title: "Stable Product",
        imageKey: "same-image.png",
      }),
    );
    revalidateTagMock.mockClear();

    const updated = await updateProduct({
      id: product.id,
      ...productInput(category.id, {
        title: "Stable Product",
        price: 250_000,
        imageKey: "same-image.png",
      }),
    });

    expect(updated).toMatchObject({
      id: product.id,
      slug: product.slug,
      price: 250_000,
      imageKey: "same-image.png",
    });
    await expect(
      access(path.join(uploadDirectory, "same-image.png")),
    ).resolves.toBeUndefined();
    expect(revalidateTagMock).toHaveBeenCalledExactlyOnceWith(
      "products",
      "max",
    );
  });

  it("rejects updating a product to another product's slug", async () => {
    const category = await createCategory();
    const first = await createProduct(
      productInput(category.id, {
        title: "First Product",
        imageKey: "first.png",
      }),
    );
    const second = await createProduct(
      productInput(category.id, {
        title: "Second Product",
        imageKey: "second.png",
      }),
    );
    revalidateTagMock.mockClear();

    await expect(
      updateProduct({
        id: second.id,
        ...productInput(category.id, {
          title: first.title,
          imageKey: second.imageKey,
        }),
      }),
    ).rejects.toBeInstanceOf(ProductSlugAlreadyExistsError);
    await expect(
      prisma.product.findUnique({ where: { id: second.id } }),
    ).resolves.toMatchObject({
      title: "Second Product",
      slug: second.slug,
    });
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("replaces an image and removes the previous file", async () => {
    const category = await createCategory();
    await createStoredFile("old-image.png");
    await createStoredFile("new-image.png");
    const product = await createProduct(
      productInput(category.id, { imageKey: "old-image.png" }),
    );
    revalidateTagMock.mockClear();

    const updated = await updateProduct({
      id: product.id,
      ...productInput(category.id, { imageKey: "new-image.png" }),
    });

    expect(updated.imageKey).toBe("new-image.png");
    await expect(
      access(path.join(uploadDirectory, "old-image.png")),
    ).rejects.toMatchObject({ code: "ENOENT" });
    await expect(
      access(path.join(uploadDirectory, "new-image.png")),
    ).resolves.toBeUndefined();
    expect(reportUnexpectedErrorMock).not.toHaveBeenCalled();
  });

  it("deletes both the product row and its image", async () => {
    const category = await createCategory();
    await createStoredFile("delete-me.png");
    const product = await createProduct(
      productInput(category.id, { imageKey: "delete-me.png" }),
    );
    revalidateTagMock.mockClear();

    await expect(deleteProduct({ id: product.id })).resolves.toEqual({
      id: product.id,
    });
    await expect(
      prisma.product.findUnique({ where: { id: product.id } }),
    ).resolves.toBeNull();
    await expect(
      access(path.join(uploadDirectory, "delete-me.png")),
    ).rejects.toMatchObject({ code: "ENOENT" });
    expect(revalidateTagMock).toHaveBeenCalledExactlyOnceWith(
      "products",
      "max",
    );
  });

  it("returns NotFoundError when deleting a missing product", async () => {
    await expect(
      deleteProduct({ id: "cmissingproduct0000000000000" }),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("successfully deletes a row when its image is already missing", async () => {
    const category = await createCategory();
    const product = await createProduct(
      productInput(category.id, { imageKey: "already-missing.png" }),
    );
    revalidateTagMock.mockClear();

    await expect(deleteProduct({ id: product.id })).resolves.toEqual({
      id: product.id,
    });
    await expect(prisma.product.count()).resolves.toBe(0);
    expect(reportUnexpectedErrorMock).not.toHaveBeenCalled();
  });

  it("keeps a committed update successful and reports old-image cleanup failure", async () => {
    const category = await createCategory();
    await mkdir(path.join(uploadDirectory, "old-image-directory"));
    await createStoredFile("replacement.png");
    const product = await createProduct(
      productInput(category.id, { imageKey: "old-image-directory" }),
    );
    revalidateTagMock.mockClear();

    const updated = await updateProduct({
      id: product.id,
      ...productInput(category.id, {
        price: 300_000,
        imageKey: "replacement.png",
      }),
    });

    expect(updated).toMatchObject({
      id: product.id,
      price: 300_000,
      imageKey: "replacement.png",
    });
    await expect(
      prisma.product.findUnique({ where: { id: product.id } }),
    ).resolves.toMatchObject({
      price: 300_000,
      imageKey: "replacement.png",
    });
    expect(reportUnexpectedErrorMock).toHaveBeenCalledOnce();
    expect(reportUnexpectedErrorMock).toHaveBeenCalledWith(
      expect.objectContaining({ code: "STORAGE_ERROR" }),
    );
    await expect(
      access(path.join(uploadDirectory, "old-image-directory")),
    ).resolves.toBeUndefined();
    expect(revalidateTagMock).toHaveBeenCalledExactlyOnceWith(
      "products",
      "max",
    );
  });

  it("keeps a committed delete successful and reports image cleanup failure", async () => {
    const category = await createCategory();
    await mkdir(path.join(uploadDirectory, "delete-failure-directory"));
    const product = await createProduct(
      productInput(category.id, { imageKey: "delete-failure-directory" }),
    );
    revalidateTagMock.mockClear();

    await expect(deleteProduct({ id: product.id })).resolves.toEqual({
      id: product.id,
    });
    await expect(
      prisma.product.findUnique({ where: { id: product.id } }),
    ).resolves.toBeNull();
    expect(reportUnexpectedErrorMock).toHaveBeenCalledOnce();
    expect(reportUnexpectedErrorMock).toHaveBeenCalledWith(
      expect.objectContaining({ code: "STORAGE_ERROR" }),
    );
    await expect(
      access(path.join(uploadDirectory, "delete-failure-directory")),
    ).resolves.toBeUndefined();
    expect(revalidateTagMock).toHaveBeenCalledExactlyOnceWith(
      "products",
      "max",
    );
  });

  it("filters products by category and search while mapping public image URLs", async () => {
    const firstCategory = await createCategory("شبکه", "network");
    const secondCategory = await createCategory("اداری", "office");
    const older = await prisma.product.create({
      data: {
        ...productInput(firstCategory.id, {
          title: "Network Product",
          imageKey: "network.png",
        }),
        slug: "network-product",
        description: null,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      },
    });
    const newer = await prisma.product.create({
      data: {
        ...productInput(secondCategory.id, {
          title: "Office Product",
          imageKey: "office.png",
        }),
        slug: "office-product",
        createdAt: new Date("2026-02-01T00:00:00.000Z"),
      },
    });

    const allProducts = (
      await getProducts({ page: 1, pageSize: 10 })
    ).items;
    const networkProducts = (
      await getProducts({
        categorySlug: "network",
        page: 1,
        pageSize: 10,
      })
    ).items;
    const missingProducts = (
      await getProducts({
        categorySlug: "missing-category",
        page: 1,
        pageSize: 10,
      })
    ).items;
    const publicSearchProducts = (
      await getProducts({
        searchQuery: "office",
        page: 1,
        pageSize: 10,
      })
    ).items;
    const combinedFilters = (
      await getProducts({
        categorySlug: "network",
        searchQuery: "office",
        page: 1,
        pageSize: 10,
      })
    ).items;
    const adminProducts = (
      await getProductsAdmin({ page: 1, pageSize: 10 })
    ).items;
    const adminTitleSearchProducts = (
      await getProductsAdmin({
        searchQuery: "office",
        page: 1,
        pageSize: 10,
      })
    ).items;
    const adminSlugSearchProducts = (
      await getProductsAdmin({
        searchQuery: "network-product",
        page: 1,
        pageSize: 10,
      })
    ).items;
    const adminCategorySearchProducts = (
      await getProductsAdmin({
        searchQuery: "اداری",
        page: 1,
        pageSize: 10,
      })
    ).items;

    expect(allProducts.map((product) => product.id)).toEqual([
      newer.id,
      older.id,
    ]);
    expect(networkProducts).toEqual([
      expect.objectContaining({
        id: older.id,
        imageUrl: "/test-uploads/network.png",
        category: {
          id: firstCategory.id,
          name: "شبکه",
        },
      }),
    ]);
    expect(missingProducts).toEqual([]);
    expect(publicSearchProducts.map((product) => product.id)).toEqual([
      newer.id,
    ]);
    expect(combinedFilters).toEqual([]);
    expect(adminProducts[0]).toMatchObject({
      id: newer.id,
      imageUrl: "/test-uploads/office.png",
    });
    expect(adminTitleSearchProducts.map((product) => product.id)).toEqual([
      newer.id,
    ]);
    expect(adminSlugSearchProducts).toEqual([]);
    expect(adminCategorySearchProducts).toEqual([]);
  });

  it("does not match public product descriptions when searching by title", async () => {
    const category = await createCategory();
    const product = await prisma.product.create({
      data: {
        ...productInput(category.id, {
          title: "Router",
          description: "عبارت فقط در توضیحات",
          imageKey: "router.png",
        }),
        slug: "router",
      },
    });

    await expect(
      getProducts({
        searchQuery: "فقط در توضیحات",
        page: 1,
        pageSize: 10,
      }),
    ).resolves.toMatchObject({ items: [], total: 0 });
    await expect(
      getProducts({
        searchQuery: "router",
        page: 1,
        pageSize: 10,
      }),
    ).resolves.toMatchObject({
      items: [
        expect.objectContaining({
          id: product.id,
        }),
      ],
      total: 1,
    });
  });
});
