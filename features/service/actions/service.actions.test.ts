import { describe, it, expect, vi, beforeEach } from "vitest";
import { auth } from "@/shared/auth/auth";
import { createService } from "@/features/service/server/use-cases/create-service";
import { deleteService } from "@/features/service/server/use-cases/delete-service";
import { updateService } from "@/features/service/server/use-cases/update-service";
import {
  createServiceAction,
  deleteServiceAction,
  updateServiceAction,
} from "./service.actions";

vi.mock("@/shared/auth/auth", () => ({
  auth: vi.fn(),
}));

vi.mock("@/features/service/server/use-cases/create-service", () => ({
  createService: vi.fn(),
}));

vi.mock("@/features/service/server/use-cases/delete-service", () => ({
  deleteService: vi.fn(),
}));

vi.mock("@/features/service/server/use-cases/update-service", () => ({
  updateService: vi.fn(),
}));

type Session = Awaited<ReturnType<typeof auth>>;
const authMock = vi.mocked(auth);
const createServiceMock = vi.mocked(createService);
const deleteServiceMock = vi.mocked(deleteService);
const updateServiceMock = vi.mocked(updateService);

describe("service actions — authorization", () => {
  beforeEach(() => {
    authMock.mockReset();
    createServiceMock.mockReset();
    deleteServiceMock.mockReset();
    updateServiceMock.mockReset();
  });

  describe("createServiceAction", () => {
    it("rejects a guest (no session) with UNAUTHORIZED and never calls the use case", async () => {
      authMock.mockResolvedValue(null as unknown as Session);

      const result = await createServiceAction({ title: "test" });

      expect(result).toEqual({
        success: false,
        code: "UNAUTHORIZED",
        message: "اجازه دسترسی ندارید",
      });
      expect(createServiceMock).not.toHaveBeenCalled();
    });

    it("lets an authenticated session reach validation", async () => {
      authMock.mockResolvedValue({
        user: { id: "u1", name: "admin" },
      } as unknown as Session);

      const result = await createServiceAction({});

      expect(result).toMatchObject({
        success: false,
        code: "VALIDATION_ERROR",
      });
      expect(createServiceMock).not.toHaveBeenCalled();
    });
  });

  describe("deleteServiceAction", () => {
    it("rejects a guest (no session) with UNAUTHORIZED and never calls the use case", async () => {
      authMock.mockResolvedValue(null as unknown as Session);

      const result = await deleteServiceAction({ id: "some-id" });

      expect(result).toEqual({
        success: false,
        code: "UNAUTHORIZED",
        message: "اجازه دسترسی ندارید",
      });
      expect(deleteServiceMock).not.toHaveBeenCalled();
    });

    it("lets an authenticated session reach validation", async () => {
      authMock.mockResolvedValue({
        user: { id: "u1", name: "admin" },
      } as unknown as Session);

      const result = await deleteServiceAction({});

      expect(result).toMatchObject({
        success: false,
        code: "VALIDATION_ERROR",
      });
      expect(deleteServiceMock).not.toHaveBeenCalled();
    });
  });

  describe("updateServiceAction", () => {
    it("rejects a guest (no session) with UNAUTHORIZED and never calls the use case", async () => {
      authMock.mockResolvedValue(null as unknown as Session);

      const result = await updateServiceAction({
        id: "some-id",
        title: "new title",
      });

      expect(result).toEqual({
        success: false,
        code: "UNAUTHORIZED",
        message: "اجازه دسترسی ندارید",
      });
      expect(updateServiceMock).not.toHaveBeenCalled();
    });

    it("lets an authenticated session reach validation", async () => {
      authMock.mockResolvedValue({
        user: { id: "u1", name: "admin" },
      } as unknown as Session);

      const result = await updateServiceAction({});

      expect(result).toMatchObject({
        success: false,
        code: "VALIDATION_ERROR",
      });
      expect(updateServiceMock).not.toHaveBeenCalled();
    });
  });
});
