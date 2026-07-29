"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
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
  updateProductSchema,
  type UpdateProductFormValues,
} from "@/features/product/schemas/product.schema";
import type { UpdateProductFormProps } from "@/features/product/types";
import { updateProductAction } from "../actions/product.actions";

export function UpdateProductForm({
  categories,
  product,
  onUpdated,
}: UpdateProductFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState(product.imageUrl);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UpdateProductFormValues>({
    resolver: zodResolver(updateProductSchema),
    defaultValues: {
      id: product.id,
      title: product.title,
      description: product.description ?? "",
      price: product.price,
      categoryId: product.categoryId,
      imageKey: product.imageKey,
    },
  });

  useEffect(() => {
    reset({
      id: product.id,
      title: product.title,
      description: product.description ?? "",
      price: product.price,
      categoryId: product.categoryId,
      imageKey: product.imageKey,
    });
  }, [
    product.categoryId,
    product.description,
    product.id,
    product.imageKey,
    product.price,
    product.title,
    reset,
  ]);

  async function onSubmit(values: UpdateProductFormValues) {
    setServerError(null);

    const result = await updateProductAction(values);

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

    toast.success("محصول با موفقیت ویرایش شد", {
      description: result.data.title,
    });
    onUpdated?.(result.data);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <input type="hidden" {...register("id")} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label
            htmlFor={`update-product-title-${product.id}`}
            className="text-sm font-medium text-foreground"
          >
            عنوان محصول
          </label>
          <Input
            id={`update-product-title-${product.id}`}
            placeholder="عنوان محصول"
            autoComplete="off"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={
              errors.title
                ? `update-product-title-error-${product.id}`
                : undefined
            }
            {...register("title")}
            disabled={isSubmitting}
          />

          {errors.title?.message && (
            <p
              id={`update-product-title-error-${product.id}`}
              role="alert"
              className="text-sm text-red-500"
            >
              {errors.title.message}
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label
            htmlFor={`update-product-price-${product.id}`}
            className="text-sm font-medium text-foreground"
          >
            قیمت به تومان
          </label>
          <Input
            id={`update-product-price-${product.id}`}
            type="number"
            min={1}
            placeholder="قیمت به تومان"
            aria-invalid={Boolean(errors.price)}
            aria-describedby={
              errors.price
                ? `update-product-price-error-${product.id}`
                : undefined
            }
            {...register("price", { valueAsNumber: true })}
            disabled={isSubmitting}
          />

          {errors.price?.message && (
            <p
              id={`update-product-price-error-${product.id}`}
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
          id={`update-product-category-label-${product.id}`}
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
                aria-labelledby={`update-product-category-label-${product.id}`}
                aria-describedby={
                  errors.categoryId
                    ? `update-product-category-error-${product.id}`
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
            id={`update-product-category-error-${product.id}`}
            role="alert"
            className="text-sm text-red-500"
          >
            {errors.categoryId.message}
          </p>
        )}
      </div>

      <div className="space-y-1">
        <label
          htmlFor={`update-product-description-${product.id}`}
          className="text-sm font-medium text-foreground"
        >
          توضیحات محصول
        </label>
        <Textarea
          id={`update-product-description-${product.id}`}
          placeholder="توضیحات محصول"
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description
              ? `update-product-description-error-${product.id}`
              : undefined
          }
          {...register("description")}
          disabled={isSubmitting}
        />

        {errors.description?.message && (
          <p
            id={`update-product-description-error-${product.id}`}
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
        <Save data-icon="inline-start" />
        {isSubmitting ? "در حال ذخیره..." : "ذخیره تغییرات"}
      </Button>
    </form>
  );
}
