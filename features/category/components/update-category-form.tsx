"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  updateCategorySchema,
  type UpdateCategoryFormValues,
} from "@/features/category/schemas/category.schema";
import type { UpdateCategoryFormProps } from "@/features/category/types";
import { updateCategoryAction } from "../actions/category.actions";

export function UpdateCategoryForm({
  category,
  onUpdated,
}: UpdateCategoryFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UpdateCategoryFormValues>({
    resolver: zodResolver(updateCategorySchema),
    defaultValues: {
      id: category.id,
      name: category.name,
    },
  });

  useEffect(() => {
    reset({
      id: category.id,
      name: category.name,
    });
  }, [category.id, category.name, reset]);

  async function onSubmit(values: UpdateCategoryFormValues) {
    setServerError(null);

    const result = await updateCategoryAction(values);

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

    toast.success("دسته‌بندی با موفقیت ویرایش شد", {
      description: result.data.name,
    });
    onUpdated?.(result.data);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <input type="hidden" {...register("id")} />

      <div className="space-y-1">
        <label
          htmlFor={`update-category-name-${category.id}`}
          className="text-sm font-medium text-foreground"
        >
          نام دسته‌بندی
        </label>
        <Input
          id={`update-category-name-${category.id}`}
          placeholder="نام دسته‌بندی"
          autoComplete="off"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={
            errors.name
              ? `update-category-name-error-${category.id}`
              : undefined
          }
          {...register("name")}
          disabled={isSubmitting}
        />

        {errors.name?.message && (
          <p
            id={`update-category-name-error-${category.id}`}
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
        <Save data-icon="inline-start" />
        {isSubmitting ? "در حال ذخیره..." : "ذخیره تغییرات"}
      </Button>
    </form>
  );
}
