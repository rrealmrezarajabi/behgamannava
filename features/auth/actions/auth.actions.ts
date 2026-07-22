"use server";

import { signIn, signOut } from "@/shared/auth/auth";
import type { ActionResult } from "@/shared/types/action-result";
import { toActionErrorResult } from "@/shared/errors/to-action-result";
import { credentialsSchema } from "../schemas/credentials.schema";
import type { LoginActionData } from "../types/auth.types";

type LoginActionResult = ActionResult<LoginActionData>;

export async function loginAction(input: unknown): Promise<LoginActionResult> {
  //first it will check the input format to validates it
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
