import { describe, it, expect, vi, beforeEach } from "vitest";
import { auth } from "@/shared/auth/auth";
import { getClientIp } from "@/shared/rate-limit/get-client-ip";
import { contactFormRateLimit } from "@/shared/rate-limit/limiter";
import { createContactMessage } from "@/features/contact/server/use-cases/create-contact-message";
import { deleteContactMessage } from "@/features/contact/server/use-cases/delete-contact-message";
import { updateContactMessageStatus } from "@/features/contact/server/use-cases/update-contact-message-status";
import {
  submitContactMessageAction,
  deleteContactMessageAction,
  updateContactMessageStatusAction,
} from "./contact.action";

vi.mock("@/shared/auth/auth", () => ({
  auth: vi.fn(),
}));

vi.mock("@/shared/rate-limit/get-client-ip", () => ({
  getClientIp: vi.fn(),
}));

vi.mock("@/shared/rate-limit/limiter", () => ({
  contactFormRateLimit: {
    limit: vi.fn(),
  },
}));

vi.mock("@/features/contact/server/use-cases/create-contact-message", () => ({
  createContactMessage: vi.fn(),
}));

vi.mock("@/features/contact/server/use-cases/delete-contact-message", () => ({
  deleteContactMessage: vi.fn(),
}));

vi.mock(
  "@/features/contact/server/use-cases/update-contact-message-status",
  () => ({
    updateContactMessageStatus: vi.fn(),
  }),
);

type Session = Awaited<ReturnType<typeof auth>>;
const authMock = vi.mocked(auth);
const getClientIpMock = vi.mocked(getClientIp);
const rateLimitMock = vi.mocked(contactFormRateLimit.limit);
const createContactMessageMock = vi.mocked(createContactMessage);
const deleteContactMessageMock = vi.mocked(deleteContactMessage);
const updateContactMessageStatusMock = vi.mocked(updateContactMessageStatus);

describe("contact actions", () => {
  beforeEach(() => {
    authMock.mockReset();
    getClientIpMock.mockReset();
    rateLimitMock.mockReset();
    createContactMessageMock.mockReset();
    deleteContactMessageMock.mockReset();
    updateContactMessageStatusMock.mockReset();

    getClientIpMock.mockResolvedValue("127.0.0.1");
  });

  describe("submitContactMessageAction — public, rate-limited (no auth required)", () => {
    it("rejects with RATE_LIMITED when the limiter denies the request, and never calls the use case", async () => {
      const resetInFiveMinutes = Date.now() + 5 * 60 * 1000;
      rateLimitMock.mockResolvedValue({
        success: false,
        reset: resetInFiveMinutes,
      } as never);

      const result = await submitContactMessageAction({ name: "test" });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.code).toBe("RATE_LIMITED");
        expect(result.message).toContain("5 دقیقه");
      }
      expect(getClientIpMock).toHaveBeenCalledOnce();
      expect(rateLimitMock).toHaveBeenCalledWith("127.0.0.1");
      expect(createContactMessageMock).not.toHaveBeenCalled();
    });

    it("proceeds to validation when the limiter allows the request", async () => {
      rateLimitMock.mockResolvedValue({ success: true, reset: 0 } as never);

      // Deliberately invalid input: getting VALIDATION_ERROR (not RATE_LIMITED)
      // proves the request passed the rate-limit gate.
      const result = await submitContactMessageAction({});

      expect(result).toMatchObject({
        success: false,
        code: "VALIDATION_ERROR",
      });
      expect(getClientIpMock).toHaveBeenCalledOnce();
      expect(rateLimitMock).toHaveBeenCalledWith("127.0.0.1");
      expect(createContactMessageMock).not.toHaveBeenCalled();
    });

    it("does not call auth() at all — submission must stay public", async () => {
      rateLimitMock.mockResolvedValue({ success: true, reset: 0 } as never);

      await submitContactMessageAction({});

      expect(authMock).not.toHaveBeenCalled();
    });
  });

  describe("deleteContactMessageAction — admin only", () => {
    it("rejects a guest (no session) with UNAUTHORIZED and never calls the use case", async () => {
      authMock.mockResolvedValue(null as unknown as Session);

      const result = await deleteContactMessageAction({ id: "some-id" });

      expect(result).toEqual({
        success: false,
        code: "UNAUTHORIZED",
        message: "اجازه دسترسی ندارید",
      });
      expect(deleteContactMessageMock).not.toHaveBeenCalled();
    });

    it("lets an authenticated session reach validation", async () => {
      authMock.mockResolvedValue({
        user: { id: "u1", name: "admin" },
      } as unknown as Session);

      const result = await deleteContactMessageAction({});

      expect(result).toMatchObject({
        success: false,
        code: "VALIDATION_ERROR",
      });
      expect(deleteContactMessageMock).not.toHaveBeenCalled();
    });
  });

  describe("updateContactMessageStatusAction — admin only", () => {
    it("rejects a guest (no session) with UNAUTHORIZED and never calls the use case", async () => {
      authMock.mockResolvedValue(null as unknown as Session);

      const result = await updateContactMessageStatusAction({
        id: "some-id",
        status: "READ",
      });

      expect(result).toEqual({
        success: false,
        code: "UNAUTHORIZED",
        message: "اجازه دسترسی ندارید",
      });
      expect(updateContactMessageStatusMock).not.toHaveBeenCalled();
    });

    it("lets an authenticated session reach validation", async () => {
      authMock.mockResolvedValue({
        user: { id: "u1", name: "admin" },
      } as unknown as Session);

      const result = await updateContactMessageStatusAction({});

      expect(result).toMatchObject({
        success: false,
        code: "VALIDATION_ERROR",
      });
      expect(updateContactMessageStatusMock).not.toHaveBeenCalled();
    });
  });
});
