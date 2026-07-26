import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthError, CredentialsSignin } from "next-auth";

import {
  DuplicateSlugError,
  StorageError,
} from "@/shared/errors";
import { reportUnexpectedError } from "@/shared/errors/report-error";
import { toActionErrorResult } from "./to-action-result";

vi.mock("@/shared/errors/report-error", () => ({
  reportUnexpectedError: vi.fn(),
}));

const reportUnexpectedErrorMock = vi.mocked(reportUnexpectedError);

describe("toActionErrorResult", () => {
  beforeEach(() => {
    reportUnexpectedErrorMock.mockReset();
  });

  it("returns an expected AppError without reporting it", () => {
    const error = new DuplicateSlugError();

    expect(toActionErrorResult(error)).toEqual({
      success: false,
      code: "DUPLICATE_SLUG",
      message: error.message,
    });
    expect(reportUnexpectedErrorMock).not.toHaveBeenCalled();
  });

  it("returns and reports a storage error", () => {
    const error = new StorageError();

    expect(toActionErrorResult(error)).toEqual({
      success: false,
      code: "STORAGE_ERROR",
      message: error.message,
    });
    expect(reportUnexpectedErrorMock).toHaveBeenCalledWith(error);
  });

  it("maps CredentialsSignin to a safe invalid-credentials result", () => {
    const error = new CredentialsSignin();

    expect(toActionErrorResult(error)).toEqual({
      success: false,
      code: "INVALID_CREDENTIALS",
      message: "نام کاربری یا رمز عبور اشتباه است",
    });
    expect(reportUnexpectedErrorMock).not.toHaveBeenCalled();
  });

  it("reports other Auth.js errors and returns AUTH_ERROR", () => {
    const error = new AuthError("session failed");

    expect(toActionErrorResult(error)).toEqual({
      success: false,
      code: "AUTH_ERROR",
      message: "ورود به حساب انجام نشد",
    });
    expect(reportUnexpectedErrorMock).toHaveBeenCalledWith(error);
  });

  it("reports unknown errors and returns a safe generic result", () => {
    const error = new Error("database connection details");

    expect(toActionErrorResult(error)).toEqual({
      success: false,
      code: "UNKNOWN_ERROR",
      message: "خطای غیرمنتظره‌ای رخ داد",
    });
    expect(reportUnexpectedErrorMock).toHaveBeenCalledWith(error);
  });
});
