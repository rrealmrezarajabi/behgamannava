"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { ImageIcon, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/shared/types/action-result";

export type ImageUploadValue = {
  imageKey: string;
  previewUrl: string;
};

export type ImageUploadProps = {
  value?: ImageUploadValue | null;
  disabled?: boolean;
  error?: string;
  imageLabel: string;
  onChange: (value: ImageUploadValue | null) => void;
};

type UploadResponse = ActionResult<{
  imageKey: string;
}>;

export function ImageUpload({
  value,
  disabled,
  error,
  imageLabel,
  onChange,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const previewUrl = value?.previewUrl;

    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [value?.previewUrl]);

  async function uploadFile(file: File): Promise<ImageUploadValue | null> {
    const previewUrl = URL.createObjectURL(file);
    const formData = new FormData();
    formData.append("file", file);

    setIsUploading(true);

    try {
      const response = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as UploadResponse;

      if (!result.success) {
        toast.error(result.message);
        URL.revokeObjectURL(previewUrl);
        return null;
      }

      return {
        imageKey: result.data.imageKey,
        previewUrl,
      };
    } catch {
      toast.error("آپلود تصویر ناموفق بود");
      URL.revokeObjectURL(previewUrl);
      return null;
    } finally {
      setIsUploading(false);
    }
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const uploaded = await uploadFile(file);

    if (uploaded) {
      if (value?.previewUrl) {
        URL.revokeObjectURL(value.previewUrl);
      }

      onChange(uploaded);
    }

    event.target.value = "";
  }

  function handleRemove() {
    if (value?.previewUrl) {
      URL.revokeObjectURL(value.previewUrl);
    }

    onChange(null);
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        disabled={disabled || isUploading}
        onChange={handleFileChange}
      />

      <div className="overflow-hidden rounded-lg border border-dashed bg-muted/20">
        {value?.previewUrl ? (
          <div className="relative aspect-video bg-muted">
            <Image
              src={value.previewUrl}
              alt={`پیش‌نمایش تصویر ${imageLabel}`}
              fill
              unoptimized
              sizes="(max-width: 640px) 100vw, 576px"
              className="object-cover"
            />
            <Button
              type="button"
              variant="destructive"
              size="icon-sm"
              className="absolute top-2 inset-e-2"
              disabled={disabled || isUploading}
              onClick={handleRemove}
            >
              <X />
            </Button>
          </div>
        ) : (
          <button
            type="button"
            className="flex aspect-video w-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground transition-colors hover:bg-muted/40 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={disabled || isUploading}
            onClick={() => inputRef.current?.click()}
          >
            {isUploading ? (
              <Loader2 className="size-6 animate-spin" />
            ) : (
              <ImageIcon className="size-6" />
            )}
            {isUploading ? "در حال آپلود..." : `انتخاب تصویر ${imageLabel}`}
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">PNG، JPG یا WEBP تا ۵MB</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || isUploading}
          onClick={() => inputRef.current?.click()}
        >
          <Upload data-icon="inline-start" />
          آپلود
        </Button>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
