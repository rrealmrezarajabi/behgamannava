import { NextResponse } from "next/server";

import { reportUnexpectedError } from "@/shared/errors/report-error";
import { readStoredFile } from "@/shared/storage/local-storage";

type RouteContext = {
  params: Promise<{ key: string }>;
};

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { key } = await context.params;
    const storedFile = await readStoredFile(key);

    if (!storedFile) {
      return NextResponse.json({ message: "فایل پیدا نشد" }, { status: 404 });
    }

    return new Response(storedFile.contents, {
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Type": storedFile.contentType,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    reportUnexpectedError(error);

    return NextResponse.json(
      { message: "خواندن فایل ناموفق بود" },
      { status: 500 },
    );
  }
}
