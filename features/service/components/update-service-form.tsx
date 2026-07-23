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
import { Textarea } from "@/components/ui/textarea";
import {
  serviceFieldNames,
  updateServiceSchema,
  type UpdateServiceFormValues,
} from "@/features/service/schemas/service.schema";
import type { UpdateServiceFormProps } from "@/features/service/types";
import { updateServiceAction } from "../actions/service.actions";

export function UpdateServiceForm({
  service,
  onUpdated,
}: UpdateServiceFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState(service.imageUrl);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UpdateServiceFormValues>({
    resolver: zodResolver(updateServiceSchema),
    defaultValues: {
      id: service.id,
      title: service.title,
      description: service.description,
      imageKey: service.imageKey,
    },
  });

  useEffect(() => {
    reset({
      id: service.id,
      title: service.title,
      description: service.description,
      imageKey: service.imageKey,
    });
  }, [service.description, service.id, service.imageKey, service.title, reset]);

  async function onSubmit(values: UpdateServiceFormValues) {
    setServerError(null);

    const result = await updateServiceAction(values);

    if (!result.success) {
      const fieldErrors = result.fieldErrors;

      if (fieldErrors) {
        for (const field of serviceFieldNames) {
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

    toast.success("خدمت با موفقیت ویرایش شد", {
      description: result.data.title,
    });
    onUpdated?.(result.data);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <input type="hidden" {...register("id")} />

      <div className="space-y-1">
        <Input
          placeholder="عنوان خدمت"
          autoComplete="off"
          aria-invalid={Boolean(errors.title)}
          {...register("title")}
          disabled={isSubmitting}
        />

        {errors.title?.message && (
          <p className="text-sm text-red-500">{errors.title.message}</p>
        )}
      </div>

      <div className="space-y-1">
        <Textarea
          placeholder="توضیحات خدمت"
          aria-invalid={Boolean(errors.description)}
          {...register("description")}
          disabled={isSubmitting}
        />

        {errors.description?.message && (
          <p className="text-sm text-red-500">{errors.description.message}</p>
        )}
      </div>

      <Controller
        control={control}
        name="imageKey"
        render={({ field }) => (
          <ImageUpload
            imageLabel="خدمت"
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

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        <Save data-icon="inline-start" />
        {isSubmitting ? "در حال ذخیره..." : "ذخیره تغییرات"}
      </Button>
    </form>
  );
}
