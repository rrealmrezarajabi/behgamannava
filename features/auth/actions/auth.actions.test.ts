import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { AuthError, CredentialsSignin } from "next-auth";

import { signIn, signOut } from "@/shared/auth/auth";
import { reportUnexpectedError } from "@/shared/errors/report-error";
import { getClientIp } from "@/shared/rate-limit/get-client-ip";
import { loginRateLimit } from "@/shared/rate-limit/limiter";
import { loginAction, logOutAction } from "./auth.actions";

vi.mock("@/shared/auth/auth", () => ({
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock("@/shared/errors/report-error", () => ({
  reportUnexpectedError: vi.fn(),
}));

vi.mock("@/shared/rate-limit/get-client-ip", () => ({
  getClientIp: vi.fn(),
}));

vi.mock("@/shared/rate-limit/limiter", () => ({
  loginRateLimit: {
    limit: vi.fn(),
  },
}));

const signInMock = vi.mocked(signIn);
const signOutMock = vi.mocked(signOut);
const reportUnexpectedErrorMock = vi.mocked(reportUnexpectedError);
const getClientIpMock = vi.mocked(getClientIp);
const rateLimitMock = vi.mocked(loginRateLimit.limit);

describe("auth actions", () => {
  beforeEach(() => {
    signInMock.mockReset();
    signOutMock.mockReset();
    reportUnexpectedErrorMock.mockReset();
    getClientIpMock.mockReset();
    rateLimitMock.mockReset();

    getClientIpMock.mockResolvedValue("203.0.113.10");
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("loginAction", () => {
    it("returns RATE_LIMITED with a deterministic wait time and never calls signIn", async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-07-26T08:00:00.000Z"));
      rateLimitMock.mockResolvedValue({
        success: false,
        reset: Date.now() + 5 * 60 * 1000,
      } as never);

      const result = await loginAction({
        username: "admin",
        password: "secret",
      });

      expect(result).toEqual({
        success: false,
        code: "RATE_LIMITED",
        message:
          "تعداد تلاش‌های ورود بیش از حد مجاز است. لطفاً 5 دقیقه دیگر دوباره تلاش کنید",
      });
      expect(getClientIpMock).toHaveBeenCalledOnce();
      expect(rateLimitMock).toHaveBeenCalledWith("203.0.113.10");
      expect(signInMock).not.toHaveBeenCalled();
    });

    it("returns field errors for invalid credentials without calling signIn", async () => {
      rateLimitMock.mockResolvedValue({ success: true, reset: 0 } as never);

      const result = await loginAction({
        username: "   ",
        password: "",
      });

      expect(result).toEqual({
        success: false,
        code: "VALIDATION_ERROR",
        message: "اطلاعات واردشده معتبر نیست",
        fieldErrors: {
          username: ["نام کاربری الزامی است"],
          password: ["رمز عبور الزامی است"],
        },
      });
      expect(rateLimitMock).toHaveBeenCalledWith("203.0.113.10");
      expect(signInMock).not.toHaveBeenCalled();
    });

    it("passes normalized credentials to signIn and returns the admin redirect", async () => {
      rateLimitMock.mockResolvedValue({ success: true, reset: 0 } as never);
      signInMock.mockResolvedValue(undefined as never);

      const result = await loginAction({
        username: "  admin  ",
        password: "secret",
      });

      expect(signInMock).toHaveBeenCalledOnce();
      expect(signInMock).toHaveBeenCalledWith("credentials", {
        username: "admin",
        password: "secret",
        redirect: false,
      });
      expect(result).toEqual({
        success: true,
        data: {
          redirectTo: "/admin",
        },
      });
    });

    it("maps CredentialsSignin to INVALID_CREDENTIALS without reporting it", async () => {
      rateLimitMock.mockResolvedValue({ success: true, reset: 0 } as never);
      signInMock.mockRejectedValue(new CredentialsSignin());

      const result = await loginAction({
        username: "admin",
        password: "wrong-password",
      });

      expect(result).toEqual({
        success: false,
        code: "INVALID_CREDENTIALS",
        message: "نام کاربری یا رمز عبور اشتباه است",
      });
      expect(reportUnexpectedErrorMock).not.toHaveBeenCalled();
    });

    it("maps and reports other Auth.js errors without exposing details", async () => {
      rateLimitMock.mockResolvedValue({ success: true, reset: 0 } as never);
      const authError = new AuthError("sensitive session failure");
      signInMock.mockRejectedValue(authError);

      const result = await loginAction({
        username: "admin",
        password: "secret",
      });

      expect(result).toEqual({
        success: false,
        code: "AUTH_ERROR",
        message: "ورود به حساب انجام نشد",
      });
      expect(reportUnexpectedErrorMock).toHaveBeenCalledOnce();
      expect(reportUnexpectedErrorMock).toHaveBeenCalledWith(authError);
    });
  });

  describe("logOutAction", () => {
    it("signs out and redirects to the login page", async () => {
      signOutMock.mockResolvedValue(undefined as never);

      await logOutAction();

      expect(signOutMock).toHaveBeenCalledOnce();
      expect(signOutMock).toHaveBeenCalledWith({
        redirectTo: "/login",
      });
    });
  });
});
