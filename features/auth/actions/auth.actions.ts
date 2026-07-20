"use server";

import { AuthError } from "next-auth";


import type { ActionResult } from "@/shared/types/action-result";
import { credentialsSchema } from "../schemas/credentials.schema";
import { signIn , signOut } from "@/shared/auth/auth";


type LoginActionResult = ActionResult<{
  redirectTo: string;
}>;

export async function loginAction(input: unknown): Promise<LoginActionResult> {
  const parsed = credentialsSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      message: "اطلاعات واردشده معتبر نیست",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const credentials = parsed.data;

  try {
    await signIn("credentials", {
      username: credentials.username,
      password: credentials.password,
      redirect: false,
    });

    return {
      success: true,
      data: {
        redirectTo: "/admin",
      },
    };
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return {
          success: false,
          code: "INVALID_CREDENTIALS",
          message: "نام کاربری یا رمز عبور اشتباه است",
        };
      }

      return {
        success: false,
        code: "AUTH_ERROR",
        message: "ورود به حساب انجام نشد",
      };
    }

    console.error("Unexpected login error:", error);

    return {
      success: false,
      code: "UNKNOWN_ERROR",
      message: "خطای غیرمنتظره‌ای رخ داد",
    };
  }
}

export async function logOutAction(){

  await signOut({
    redirectTo:"/login"
  })
}
