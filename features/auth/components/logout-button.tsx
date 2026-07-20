"use client";

import { useFormStatus } from "react-dom";
import { LogOut } from "lucide-react";


import { Button } from "@/components/ui/button";
import { logOutAction } from "../actions/auth.actions";

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" variant="outline" disabled={pending}>
      <LogOut className="size-4" />
      {pending ? "در حال خروج..." : "خروج از حساب"}
    </Button>
  );
}

export function LogoutButton() {
  return (
    <form action={logOutAction}>
      <SubmitButton />
    </form>
  );
}
