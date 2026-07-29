"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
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
  const inputId = useId();
  const helpId = `${inputId}-help`;
  const errorId = `${inputId}-error`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const describedBy = error ? `${helpId} ${errorId}` : helpId;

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
        id={inputId}
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        aria-label={`انتخاب تصویر ${imageLabel}`}
        aria-describedby={describedBy}
        aria-invalid={Boolean(error)}
        disabled={disabled || isUploading}
        onChange={handleFileChange}
      />

      <div
        className="overflow-hidden rounded-lg border border-dashed bg-muted/20"
        aria-busy={isUploading}
      >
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
              aria-label={`حذف تصویر ${imageLabel}`}
              disabled={disabled || isUploading}
              onClick={handleRemove}
            >
              <X aria-hidden="true" />
            </Button>
          </div>
        ) : (
          <button
            type="button"
            className="flex aspect-video w-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground transition-colors hover:bg-muted/40 disabled:cursor-not-allowed disabled:opacity-50"
            aria-controls={inputId}
            aria-live="polite"
            disabled={disabled || isUploading}
            onClick={() => inputRef.current?.click()}
          >
            {isUploading ? (
              <Loader2
                aria-hidden="true"
                className="size-6 animate-spin"
              />
            ) : (
              <ImageIcon aria-hidden="true" className="size-6" />
            )}
            {isUploading ? "در حال آپلود..." : `انتخاب تصویر ${imageLabel}`}
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <p id={helpId} className="text-xs text-muted-foreground">
          PNG، JPG یا WEBP تا ۵MB
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-controls={inputId}
          disabled={disabled || isUploading}
          onClick={() => inputRef.current?.click()}
        >
          <Upload aria-hidden="true" data-icon="inline-start" />
          آپلود
        </Button>
      </div>

      {error && (
        <p id={errorId} role="alert" className="text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
