"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LockKeyhole, LogIn } from "lucide-react";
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
    toast.success("خوش آمدید علی رجبی");
    router.refresh();
  }

  return (
    <Card className="relative w-full border-border bg-card shadow-[0_24px_80px_rgba(8,6,20,0.42)]">
      <CardHeader className="gap-2 text-center">
        <p className="text-sm font-semibold text-highlight">
          بهگامان نواگستر صبا
        </p>
        <CardTitle className="text-2xl font-semibold">ورود ادمین</CardTitle>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-1">
            <label
              htmlFor="login-username"
              className="text-sm font-medium text-foreground"
            >
              نام کاربری
            </label>
            <Input
              id="login-username"
              placeholder="نام کاربری"
              autoComplete="username"
              aria-invalid={Boolean(errors.username)}
              aria-describedby={
                errors.username ? "login-username-error" : undefined
              }
              {...register("username")}
              disabled={isSubmitting}
            />

            {errors.username?.message && (
              <p
                id="login-username-error"
                role="alert"
                className="text-sm text-red-500"
              >
                {errors.username.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label
              htmlFor="login-password"
              className="text-sm font-medium text-foreground"
            >
              رمز عبور
            </label>
            <div className="relative">
              <LockKeyhole
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="login-password"
                type="password"
                placeholder="رمز عبور"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "login-password-error" : undefined
                }
                className="pr-10"
                {...register("password")}
                disabled={isSubmitting}
              />
            </div>

            {errors.password?.message && (
              <p
                id="login-password-error"
                role="alert"
                className="text-sm text-red-500"
              >
                {errors.password.message}
              </p>
            )}
          </div>

          {serverError && (
            <p role="alert" className="text-sm text-red-500">
              {serverError}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            <LogIn data-icon="inline-start" />
            {isSubmitting ? "در حال ورود..." : "ورود"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
