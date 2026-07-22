import { NextResponse } from "next/server";

import { auth } from "@/shared/auth/auth";
import { saveFile } from "@/shared/storage/local-storage";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json(
      { success: false, code: "UNAUTHORIZED", message: "اجازه دسترسی ندارید" },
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
      },
      { status: 400 },
    );
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return NextResponse.json(
      {
        success: false,
        code: "VALIDATION_ERROR",
        message: "فرمت فایل مجاز نیست",
      },
      { status: 400 },
    );
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json(
      {
        success: false,
        code: "VALIDATION_ERROR",
        message: "حجم فایل نباید بیشتر از ۵ مگابایت باشد",
      },
      { status: 400 },
    );
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const imageKey = await saveFile(buffer, file.type);

    return NextResponse.json({
      success: true,
      data: { imageKey },
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        code: "STORAGE_ERROR",
        message: "ذخیره‌سازی فایل ناموفق بود",
      },
      { status: 500 },
    );
  }
}