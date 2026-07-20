"use client";

import type { ButtonHTMLAttributes } from "react";
import { useFormStatus } from "react-dom";
import { LogOut } from "lucide-react";


import { Button } from "@/components/ui/button";
import { logOutAction } from "../actions/auth.actions";

function SubmitButton({
  className,
}: {
  className?: ButtonHTMLAttributes<HTMLButtonElement>["className"];
}) {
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
}: {
  className?: ButtonHTMLAttributes<HTMLButtonElement>["className"];
}) {
  return (
    <form action={logOutAction}>
      <SubmitButton className={className} />
    </form>
  );
}
