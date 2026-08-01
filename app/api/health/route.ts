import { NextResponse } from "next/server";

import prisma from "@/shared/db/prisma";

export const dynamic = "force-dynamic";

const responseInit = {
  headers: {
    "Cache-Control": "no-store",
  },
};

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json({ status: "ok" }, responseInit);
  } catch {
    return NextResponse.json(
      { status: "unavailable" },
      { ...responseInit, status: 503 },
    );
  }
}
