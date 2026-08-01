"use server";

import { signIn, signOut } from "@/shared/auth/auth";
import { toActionErrorResult } from "@/shared/errors/to-action-result";
import { getClientIp } from "@/shared/rate-limit/get-client-ip";
import { loginRateLimit } from "@/shared/rate-limit/limiter";
import { credentialsSchema } from "../schemas/credentials.schema";
import type { LoginActionResult } from "../types";

export async function loginAction(input: unknown): Promise<LoginActionResult> {
  try {
    const ip = await getClientIp();
    const { success: withinLimit, reset } = await loginRateLimit.limit(ip);

    if (!withinLimit) {
      const minutesLeft = Math.ceil((reset - Date.now()) / 1000 / 60);

      return {
        success: false,
        code: "RATE_LIMITED",
        message: `تعداد تلاش‌های ورود بیش از حد مجاز است. لطفاً ${minutesLeft} دقیقه دیگر دوباره تلاش کنید`,
      };
    }

    const parsed = credentialsSchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        code: "VALIDATION_ERROR",
        message: "اطلاعات واردشده معتبر نیست",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    await signIn("credentials", {
      username: parsed.data.username,
      password: parsed.data.password,
      redirect: false,
    });

    return {
      success: true,
      data: {
        redirectTo: "/admin",
      },
    };
  } catch (error) {
    return toActionErrorResult(error);
  }
}

export async function logOutAction() {
  await signOut({
    redirectTo: "/login",
  });
}
