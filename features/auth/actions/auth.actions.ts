"use server";

import { signIn, signOut } from "@/shared/auth/auth";
import { toActionErrorResult } from "@/shared/errors/to-action-result";
import { credentialsSchema } from "../schemas/credentials.schema";
import type { LoginActionResult } from "../types";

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

  try {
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
