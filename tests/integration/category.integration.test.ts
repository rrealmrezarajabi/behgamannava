import { beforeEach, describe, expect, it, vi } from "vitest";
import { revalidateTag } from "next/cache";

import prisma from "@/shared/db/prisma";
import {
  CategoryInUseError,
  DuplicateSlugError,
  NotFoundError,
} from "@/shared/errors";
import { generateSlug } from "@/lib/slug-generator";
import { createCategory } from "@/features/category/server/use-cases/create-category";
import { deleteCategory } from "@/features/category/server/use-cases/delete-category";
import { updateCategory } from "@/features/category/server/use-cases/update-category";
import { getCategoriesAdmin } from "@/features/category/server/queries/get-categories-admin";

const revalidateTagMock = vi.mocked(revalidateTag);

describe("category persistence", () => {
  beforeEach(() => {
    revalidateTagMock.mockClear();
  });

  it("creates a category with a generated slug and invalidates dependent reads", async () => {
    const category = await createCategory({ name: "تجهیزات شبکه" });

    expect(category).toMatchObject({
      name: "تجهیزات شبکه",
      slug: generateSlug("تجهیزات شبکه"),
    });
    await expect(
      prisma.category.findUnique({ where: { id: category.id } }),
    ).resolves.toMatchObject({
      id: category.id,
      name: "تجهیزات شبکه",
      slug: category.slug,
    });
    expect(revalidateTagMock.mock.calls).toEqual([
      ["categories", "max"],
      ["products", "max"],
    ]);
  });

  it("rejects a duplicate generated slug without creating another row", async () => {
    await createCategory({ name: "Network Equipment" });
    revalidateTagMock.mockClear();

    await expect(
      createCategory({ name: "Network Equipment" }),
    ).rejects.toBeInstanceOf(DuplicateSlugError);
    await expect(prisma.category.count()).resolves.toBe(1);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("allows a category to retain its own slug during update", async () => {
    const category = await createCategory({ name: "پرینتر" });
    revalidateTagMock.mockClear();

    const updated = await updateCategory({
      id: category.id,
      name: "پرینتر",
    });

    expect(updated).toMatchObject({
      id: category.id,
      name: "پرینتر",
      slug: category.slug,
    });
    expect(revalidateTagMock.mock.calls).toEqual([
      ["categories", "max"],
      ["products", "max"],
    ]);
  });

  it("rejects updating a category to another category's slug", async () => {
    const first = await createCategory({ name: "پرینتر" });
    const second = await createCategory({ name: "مانیتور" });
    revalidateTagMock.mockClear();

    await expect(
      updateCategory({
        id: second.id,
        name: first.name,
      }),
    ).rejects.toBeInstanceOf(DuplicateSlugError);
    await expect(
      prisma.category.findUnique({ where: { id: second.id } }),
    ).resolves.toMatchObject({
      name: "مانیتور",
      slug: second.slug,
    });
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("deletes an unused category and invalidates dependent reads", async () => {
    const category = await createCategory({ name: "بدون محصول" });
    revalidateTagMock.mockClear();

    await deleteCategory({ id: category.id });

    await expect(
      prisma.category.findUnique({ where: { id: category.id } }),
    ).resolves.toBeNull();
    expect(revalidateTagMock.mock.calls).toEqual([
      ["categories", "max"],
      ["products", "max"],
    ]);
  });

  it("maps the product foreign-key restriction to CategoryInUseError", async () => {
    const category = await createCategory({ name: "دسته دارای محصول" });
    const product = await prisma.product.create({
      data: {
        title: "محصول تست",
        slug: "integration-test-product",
        description: null,
        price: 1000,
        imageKey: "test-image.png",
        categoryId: category.id,
      },
    });
    revalidateTagMock.mockClear();

    await expect(
      deleteCategory({ id: category.id }),
    ).rejects.toBeInstanceOf(CategoryInUseError);
    await expect(
      prisma.category.findUnique({ where: { id: category.id } }),
    ).resolves.not.toBeNull();
    await expect(
      prisma.product.findUnique({ where: { id: product.id } }),
    ).resolves.not.toBeNull();
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("maps a missing category to NotFoundError without invalidating", async () => {
    const missingId = "cmissingcategory000000000000";

    await expect(deleteCategory({ id: missingId })).rejects.toBeInstanceOf(
      NotFoundError,
    );
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("returns newest categories first with their real product counts", async () => {
    const older = await prisma.category.create({
      data: {
        name: "قدیمی",
        slug: "older-category",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      },
    });
    const newer = await prisma.category.create({
      data: {
        name: "جدید",
        slug: "newer-category",
        createdAt: new Date("2026-02-01T00:00:00.000Z"),
      },
    });
    await prisma.product.create({
      data: {
        title: "محصول شمارش",
        slug: "counted-product",
        description: null,
        price: 1000,
        imageKey: "counted.png",
        categoryId: older.id,
      },
    });

    const categoryPage = await getCategoriesAdmin({
      page: 1,
      pageSize: 10,
    });
    const categories = categoryPage.items;

    expect(categories.map((category) => category.id)).toEqual([
      newer.id,
      older.id,
    ]);
    expect(categories).toEqual([
      expect.objectContaining({
        id: newer.id,
        _count: { products: 0 },
      }),
      expect.objectContaining({
        id: older.id,
        _count: { products: 1 },
      }),
    ]);
  });
});
