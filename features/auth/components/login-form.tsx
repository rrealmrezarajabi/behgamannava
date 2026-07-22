"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  credentialsFieldNames,
  credentialsSchema,
  type CredentialsInput,
} from "@/features/auth/schemas/credentials.schema";
import { loginAction } from "../actions/auth.actions";

export function LoginForm() {
  const router = useRouter();

  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CredentialsInput>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  async function onSubmit(values: CredentialsInput) {
    setServerError(null);

    const result = await loginAction(values);

    if (!result.success) {
      if (result.fieldErrors) {
        for (const field of credentialsFieldNames) {
          const message = result.fieldErrors[field]?.[0];

          if (message) {
            setError(field, {
              type: "server",
              message,
            });
          }
        }

        return;
      }

      setServerError(result.message);
      return;
    }

    router.push(result.data.redirectTo);
    toast.success("خوش آمدید علی رجبی", { position: "top-center" });
    router.refresh();
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>ورود ادمین</CardTitle>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1">
            <Input
              placeholder="نام کاربری"
              autoComplete="username"
              aria-invalid={Boolean(errors.username)}
              {...register("username")}
              disabled={isSubmitting}
            />

            {errors.username?.message && (
              <p className="text-sm text-red-500">{errors.username.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <Input
              type="password"
              placeholder="رمز عبور"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
              disabled={isSubmitting}
            />

            {errors.password?.message && (
              <p className="text-sm text-red-500">{errors.password.message}</p>
            )}
          </div>

          {serverError && (
            <p role="alert" className="text-sm text-red-500">
              {serverError}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "در حال ورود..." : "ورود"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
