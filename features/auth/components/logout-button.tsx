"use client";

import { useFormStatus } from "react-dom";
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { LogoutButtonProps } from "@/features/auth/types";
import { logOutAction } from "../actions/auth.actions";

function SubmitButton({ className }: LogoutButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant="ghost"
      disabled={pending}
      className={className}
    >
      <LogOut className="size-4" />
      {pending ? "در حال خروج..." : "خروج از حساب"}
    </Button>
  );
}

export function LogoutButton({
  className,
}: LogoutButtonProps) {
  return (
    <form action={logOutAction}>
      <SubmitButton className={className} />
    </form>
  );
}
