import { AuthError } from "next-auth";

import type { ActionResult } from "@/shared/types/action-result";
import { AppError, InvalidCredentialsError, StorageError } from "@/shared/errors";
import { reportUnexpectedError } from "@/shared/errors/report-error";

export function toActionErrorResult(error: unknown): ActionResult<never> {
  if (error instanceof StorageError) {
    reportUnexpectedError(error);

    return {
      success: false,
      code: error.code,
      message: error.message,
    };
  }

  if (error instanceof AppError) {
    return {
      success: false,
      code: error.code,
      message: error.message,
    };
  }

  if (error instanceof AuthError) {
    if (error.type === "CredentialsSignin") {
      const authError = new InvalidCredentialsError();

      return {
        success: false,
        code: authError.code,
        message: authError.message,
      };
    }

    reportUnexpectedError(error);

    return {
      success: false,
      code: "AUTH_ERROR",
      message: "ورود به حساب انجام نشد",
    };
  }

  reportUnexpectedError(error);

  return {
    success: false,
    code: "UNKNOWN_ERROR",
    message: "خطای غیرمنتظره‌ای رخ داد",
  };
}
