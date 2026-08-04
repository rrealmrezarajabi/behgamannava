import { NextResponse } from "next/server";

import type { UploadResponse } from "@/features/product/types";
import { auth } from "@/shared/auth/auth";
import { reportUnexpectedError } from "@/shared/errors/report-error";
import {
  InvalidImageError,
  OPTIMIZED_IMAGE_MIME_TYPE,
  optimizeUploadedImage,
} from "@/shared/images/optimize-uploaded-image";
import { saveFile } from "@/shared/storage/local-storage";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: Request) {
  try {
    return await handleUpload(request);
  } catch (error) {
    reportUnexpectedError(error);

    return NextResponse.json(
      {
        success: false,
        code: "UNKNOWN_ERROR",
        message: "خطای غیرمنتظره‌ای رخ داد",
      } satisfies UploadResponse,
      { status: 500 },
    );
  }
}

async function handleUpload(request: Request) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json(
      {
        success: false,
        code: "UNAUTHORIZED",
        message: "اجازه دسترسی ندارید",
      } satisfies UploadResponse,
      { status: 401 },
    );
  }

  // TODO: apply rate limiting once Upstash Redis is set up (issue #12)

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      {
        success: false,
        code: "VALIDATION_ERROR",
        message: "فایلی ارسال نشده است",
      } satisfies UploadResponse,
      { status: 400 },
    );
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return NextResponse.json(
      {
        success: false,
        code: "VALIDATION_ERROR",
        message: "فرمت فایل مجاز نیست",
      } satisfies UploadResponse,
      { status: 400 },
    );
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json(
      {
        success: false,
        code: "VALIDATION_ERROR",
        message: "حجم فایل نباید بیشتر از ۵ مگابایت باشد",
      } satisfies UploadResponse,
      { status: 400 },
    );
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const originalBuffer = Buffer.from(arrayBuffer);
    const optimizedBuffer = await optimizeUploadedImage(originalBuffer);

    const imageKey = await saveFile(
      optimizedBuffer,
      OPTIMIZED_IMAGE_MIME_TYPE,
    );

    return NextResponse.json({
      success: true,
      data: { imageKey },
    } satisfies UploadResponse);
  } catch (error) {
    if (error instanceof InvalidImageError) {
      return NextResponse.json(
        {
          success: false,
          code: "VALIDATION_ERROR",
          message: error.message,
        } satisfies UploadResponse,
        { status: 400 },
      );
    }

    reportUnexpectedError(error);

    return NextResponse.json(
      {
        success: false,
        code: "STORAGE_ERROR",
        message: "ذخیره‌سازی فایل ناموفق بود",
      } satisfies UploadResponse,
      { status: 500 },
    );
  }
}
