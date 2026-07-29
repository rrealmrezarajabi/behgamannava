"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  categorySchema,
  type CategoryFormValues,
} from "@/features/category/schemas/category.schema";
import type { CreateCategoryFormProps } from "@/features/category/types";
import { createCategoryAction } from "../actions/category.actions";

export function CreateCategoryForm({ onCreated }: CreateCategoryFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
    },
  });

  async function onSubmit(values: CategoryFormValues) {
    setServerError(null);

    const result = await createCategoryAction(values);

    if (!result.success) {
      const nameError = result.fieldErrors?.name?.[0];

      if (nameError) {
        setError("name", {
          type: "server",
          message: nameError,
        });

        return;
      }

      setServerError(result.message);
      return;
    }

    reset();
    toast.success("دسته‌بندی با موفقیت ساخته شد", {
      description: result.data.name,
    });
    onCreated?.(result.data);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1">
        <label
          htmlFor="create-category-name"
          className="text-sm font-medium text-foreground"
        >
          نام دسته‌بندی
        </label>
        <Input
          id="create-category-name"
          placeholder="نام دسته‌بندی"
          autoComplete="off"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={
            errors.name ? "create-category-name-error" : undefined
          }
          {...register("name")}
          disabled={isSubmitting}
        />

        {errors.name?.message && (
          <p
            id="create-category-name-error"
            role="alert"
            className="text-sm text-red-500"
          >
            {errors.name.message}
          </p>
        )}
      </div>

      {serverError && (
        <p role="alert" className="text-sm text-red-500">
          {serverError}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        <Plus data-icon="inline-start" />
        {isSubmitting ? "در حال ساخت..." : "ساخت دسته‌بندی"}
      </Button>
    </form>
  );
}
