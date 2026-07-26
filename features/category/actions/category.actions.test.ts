import { describe, it, expect, vi, beforeEach } from "vitest";
import { auth } from "@/shared/auth/auth";
import { createCategory } from "../server/use-cases/create-category";
import { deleteCategory } from "../server/use-cases/delete-category";
import { updateCategory } from "../server/use-cases/update-category";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "./category.actions";

vi.mock("@/shared/auth/auth", () => ({
  auth: vi.fn(),
}));

vi.mock("../server/use-cases/create-category", () => ({
  createCategory: vi.fn(),
}));

vi.mock("../server/use-cases/delete-category", () => ({
  deleteCategory: vi.fn(),
}));

vi.mock("../server/use-cases/update-category", () => ({
  updateCategory: vi.fn(),
}));

type Session = Awaited<ReturnType<typeof auth>>;
const authMock = vi.mocked(auth);
const createCategoryMock = vi.mocked(createCategory);
const deleteCategoryMock = vi.mocked(deleteCategory);
const updateCategoryMock = vi.mocked(updateCategory);

describe("category actions — authorization", () => {
  beforeEach(() => {
    authMock.mockReset();
    createCategoryMock.mockReset();
    deleteCategoryMock.mockReset();
    updateCategoryMock.mockReset();
  });

  describe("createCategoryAction", () => {
    it("rejects a guest (no session) with UNAUTHORIZED and never calls the use case", async () => {
      authMock.mockResolvedValue(null as unknown as Session);

      const result = await createCategoryAction({ name: "test" });

      expect(result).toEqual({
        success: false,
        code: "UNAUTHORIZED",
        message: "اجازه دسترسی ندارید",
      });
      expect(createCategoryMock).not.toHaveBeenCalled();
    });

    it("lets an authenticated session reach validation", async () => {
      authMock.mockResolvedValue({
        user: { id: "u1", name: "admin" },
      } as unknown as Session);

      // Deliberately invalid input: if we get VALIDATION_ERROR (not
      // UNAUTHORIZED), that proves the request passed the auth gate.
      const result = await createCategoryAction({});

      expect(result).toMatchObject({
        success: false,
        code: "VALIDATION_ERROR",
      });
      expect(createCategoryMock).not.toHaveBeenCalled();
    });
  });

  describe("deleteCategoryAction", () => {
    it("rejects a guest (no session) with UNAUTHORIZED and never calls the use case", async () => {
      authMock.mockResolvedValue(null as unknown as Session);

      const result = await deleteCategoryAction({ id: "some-id" });

      expect(result).toEqual({
        success: false,
        code: "UNAUTHORIZED",
        message: "اجازه دسترسی ندارید",
      });
      expect(deleteCategoryMock).not.toHaveBeenCalled();
    });

    it("lets an authenticated session reach validation", async () => {
      authMock.mockResolvedValue({
        user: { id: "u1", name: "admin" },
      } as unknown as Session);

      const result = await deleteCategoryAction({});

      expect(result).toMatchObject({
        success: false,
        code: "VALIDATION_ERROR",
      });
      expect(deleteCategoryMock).not.toHaveBeenCalled();
    });
  });

  describe("updateCategoryAction", () => {
    it("rejects a guest (no session) with UNAUTHORIZED and never calls the use case", async () => {
      authMock.mockResolvedValue(null as unknown as Session);

      const result = await updateCategoryAction({
        id: "some-id",
        name: "new name",
      });

      expect(result).toEqual({
        success: false,
        code: "UNAUTHORIZED",
        message: "اجازه دسترسی ندارید",
      });
      expect(updateCategoryMock).not.toHaveBeenCalled();
    });

    it("lets an authenticated session reach validation", async () => {
      authMock.mockResolvedValue({
        user: { id: "u1", name: "admin" },
      } as unknown as Session);

      const result = await updateCategoryAction({});

      expect(result).toMatchObject({
        success: false,
        code: "VALIDATION_ERROR",
      });
      expect(updateCategoryMock).not.toHaveBeenCalled();
    });
  });
});
