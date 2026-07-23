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
import { Textarea } from "@/components/ui/textarea";
import {
  serviceFieldNames,
  serviceSchema,
  type ServiceFormValues,
} from "@/features/service/schemas/service.schema";
import type { CreateServiceFormProps } from "@/features/service/types";
import { createServiceAction } from "../actions/service.actions";

export function CreateServiceForm({ onCreated }: CreateServiceFormProps) {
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
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      title: "",
      description: "",
      imageKey: "",
    },
  });

  async function onSubmit(values: ServiceFormValues) {
    setServerError(null);

    const result = await createServiceAction(values);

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

    reset();
    setPreviewUrl("");
    toast.success("خدمت با موفقیت ساخته شد", {
      description: result.data.title,
    });
    onCreated?.(result.data);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
        <Plus data-icon="inline-start" />
        {isSubmitting ? "در حال ساخت..." : "ساخت خدمت"}
      </Button>
    </form>
  );
}
