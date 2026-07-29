"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/shared/image-upload";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  productFieldNames,
  productSchema,
  type ProductFormValues,
} from "@/features/product/schemas/product.schema";
import type { CreateProductFormProps } from "@/features/product/types";
import { createProductAction } from "../actions/product.actions";

export function CreateProductForm({
  categories,
  onCreated,
}: CreateProductFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: "",
      description: "",
      price: 0,
      categoryId: "",
      imageKey: "",
    },
  });

  async function onSubmit(values: ProductFormValues) {
    setServerError(null);

    const result = await createProductAction(values);

    if (!result.success) {
      const fieldErrors = result.fieldErrors;

      if (fieldErrors) {
        for (const field of productFieldNames) {
          const message = fieldErrors[field]?.[0];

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

    reset();
    setPreviewUrl("");
    toast.success("محصول با موفقیت ساخته شد", {
      description: result.data.title,
    });
    onCreated?.(result.data);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label
            htmlFor="create-product-title"
            className="text-sm font-medium text-foreground"
          >
            عنوان محصول
          </label>
          <Input
            id="create-product-title"
            placeholder="عنوان محصول"
            autoComplete="off"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={
              errors.title ? "create-product-title-error" : undefined
            }
            {...register("title")}
            disabled={isSubmitting}
          />

          {errors.title?.message && (
            <p
              id="create-product-title-error"
              role="alert"
              className="text-sm text-red-500"
            >
              {errors.title.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label
            htmlFor="create-product-price"
            className="text-sm font-medium text-foreground"
          >
            قیمت به تومان
          </label>
          <Input
            id="create-product-price"
            type="number"
            min={1}
            placeholder="قیمت به تومان"
            aria-invalid={Boolean(errors.price)}
            aria-describedby={
              errors.price ? "create-product-price-error" : undefined
            }
            {...register("price", { valueAsNumber: true })}
            disabled={isSubmitting}
          />

          {errors.price?.message && (
            <p
              id="create-product-price-error"
              role="alert"
              className="text-sm text-red-500"
            >
              {errors.price.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1">
        <label
          id="create-product-category-label"
          className="text-sm font-medium text-foreground"
        >
          دسته‌بندی
        </label>
        <Controller
          control={control}
          name="categoryId"
          render={({ field }) => (
            <Select
              value={field.value}
              onValueChange={(value) => field.onChange(value ?? "")}
            >
              <SelectTrigger
                className="w-full"
                aria-invalid={Boolean(errors.categoryId)}
                aria-labelledby="create-product-category-label"
                aria-describedby={
                  errors.categoryId
                    ? "create-product-category-error"
                    : undefined
                }
                disabled={isSubmitting || categories.length === 0}
              >
                <SelectValue placeholder="انتخاب دسته‌بندی">
                  {(value: string | null) =>
                    categories.find((category) => category.id === value)
                      ?.name ?? "انتخاب دسته‌بندی"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />

        {errors.categoryId?.message && (
          <p
            id="create-product-category-error"
            role="alert"
            className="text-sm text-red-500"
          >
            {errors.categoryId.message}
          </p>
        )}
      </div>

      <div className="space-y-1">
        <label
          htmlFor="create-product-description"
          className="text-sm font-medium text-foreground"
        >
          توضیحات محصول
        </label>
        <Textarea
          id="create-product-description"
          placeholder="توضیحات محصول"
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description
              ? "create-product-description-error"
              : undefined
          }
          {...register("description")}
          disabled={isSubmitting}
        />

        {errors.description?.message && (
          <p
            id="create-product-description-error"
            role="alert"
            className="text-sm text-red-500"
          >
            {errors.description.message}
          </p>
        )}
      </div>

      <Controller
        control={control}
        name="imageKey"
        render={({ field }) => (
          <ImageUpload
            imageLabel="محصول"
            value={
              field.value && previewUrl
                ? { imageKey: field.value, previewUrl }
                : null
            }
            disabled={isSubmitting}
            error={errors.imageKey?.message}
            onChange={(value) => {
              field.onChange(value?.imageKey ?? "");
              setPreviewUrl(value?.previewUrl ?? "");
            }}
          />
        )}
      />

      {serverError && (
        <p role="alert" className="text-sm text-red-500">
          {serverError}
        </p>
      )}

      <Button
        type="submit"
        className="w-full"
        disabled={isSubmitting || categories.length === 0}
      >
        <Plus data-icon="inline-start" />
        {isSubmitting ? "در حال ساخت..." : "ساخت محصول"}
      </Button>
    </form>
  );
}
