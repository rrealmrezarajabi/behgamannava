import { describe, it, expect, vi, beforeEach } from "vitest";
import { auth } from "@/shared/auth/auth";
import { createProduct } from "@/features/product/server/use-cases/create-product";
import { deleteProduct } from "@/features/product/server/use-cases/delete-product";
import { updateProduct } from "@/features/product/server/use-cases/update-product";
import {
  createProductAction,
  deleteProductAction,
  updateProductAction,
} from "./product.actions";

vi.mock("@/shared/auth/auth", () => ({
  auth: vi.fn(),
}));

vi.mock("@/features/product/server/use-cases/create-product", () => ({
  createProduct: vi.fn(),
}));

vi.mock("@/features/product/server/use-cases/delete-product", () => ({
  deleteProduct: vi.fn(),
}));

vi.mock("@/features/product/server/use-cases/update-product", () => ({
  updateProduct: vi.fn(),
}));

type Session = Awaited<ReturnType<typeof auth>>;
const authMock = vi.mocked(auth);
const createProductMock = vi.mocked(createProduct);
const deleteProductMock = vi.mocked(deleteProduct);
const updateProductMock = vi.mocked(updateProduct);

describe("product actions — authorization", () => {
  beforeEach(() => {
    authMock.mockReset();
    createProductMock.mockReset();
    deleteProductMock.mockReset();
    updateProductMock.mockReset();
  });

  describe("createProductAction", () => {
    it("rejects a guest (no session) with UNAUTHORIZED and never calls the use case", async () => {
      authMock.mockResolvedValue(null as unknown as Session);

      const result = await createProductAction({ title: "test" });

      expect(result).toEqual({
        success: false,
        code: "UNAUTHORIZED",
        message: "اجازه دسترسی ندارید",
      });
      expect(createProductMock).not.toHaveBeenCalled();
    });

    it("lets an authenticated session reach validation", async () => {
      authMock.mockResolvedValue({
        user: { id: "u1", name: "admin" },
      } as unknown as Session);

      const result = await createProductAction({});

      expect(result).toMatchObject({
        success: false,
        code: "VALIDATION_ERROR",
      });
      expect(createProductMock).not.toHaveBeenCalled();
    });
  });

  describe("deleteProductAction", () => {
    it("rejects a guest (no session) with UNAUTHORIZED and never calls the use case", async () => {
      authMock.mockResolvedValue(null as unknown as Session);

      const result = await deleteProductAction({ id: "some-id" });

      expect(result).toEqual({
        success: false,
        code: "UNAUTHORIZED",
        message: "اجازه دسترسی ندارید",
      });
      expect(deleteProductMock).not.toHaveBeenCalled();
    });

    it("lets an authenticated session reach validation", async () => {
      authMock.mockResolvedValue({
        user: { id: "u1", name: "admin" },
      } as unknown as Session);

      const result = await deleteProductAction({});

      expect(result).toMatchObject({
        success: false,
        code: "VALIDATION_ERROR",
      });
      expect(deleteProductMock).not.toHaveBeenCalled();
    });
  });

  describe("updateProductAction", () => {
    it("rejects a guest (no session) with UNAUTHORIZED and never calls the use case", async () => {
      authMock.mockResolvedValue(null as unknown as Session);

      const result = await updateProductAction({
        id: "some-id",
        title: "new title",
      });

      expect(result).toEqual({
        success: false,
        code: "UNAUTHORIZED",
        message: "اجازه دسترسی ندارید",
      });
      expect(updateProductMock).not.toHaveBeenCalled();
    });

    it("lets an authenticated session reach validation", async () => {
      authMock.mockResolvedValue({
        user: { id: "u1", name: "admin" },
      } as unknown as Session);

      const result = await updateProductAction({});

      expect(result).toMatchObject({
        success: false,
        code: "VALIDATION_ERROR",
      });
      expect(updateProductMock).not.toHaveBeenCalled();
    });
  });
});
