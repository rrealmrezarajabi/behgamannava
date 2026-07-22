import type { ButtonHTMLAttributes } from "react";
import type { ActionResult } from "@/shared/types/action-result";

export type LoginActionData = {
  redirectTo: string;
};

export type LoginActionResult = ActionResult<LoginActionData>;

export type LogoutButtonProps = {
  className?: ButtonHTMLAttributes<HTMLButtonElement>["className"];
};
