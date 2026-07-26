import { afterAll, beforeAll, beforeEach, vi } from "vitest";

import prisma from "@/shared/db/prisma";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("Integration tests require DATABASE_URL");
}

const databaseName = new URL(databaseUrl).pathname.slice(1).toLowerCase();

if (!databaseName.includes("test")) {
  throw new Error(
    `Refusing to run integration tests against non-test database "${databaseName}"`,
  );
}

vi.mock("server-only", () => ({}));

vi.mock("next/cache", () => ({
  unstable_cache: (fn: (...args: unknown[]) => unknown) => fn,
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
}));

beforeAll(async () => {
  await prisma.$connect();
});

beforeEach(async () => {
  vi.clearAllMocks();

  await prisma.$transaction([
    prisma.product.deleteMany(),
    prisma.category.deleteMany(),
    prisma.service.deleteMany(),
    prisma.contactMessage.deleteMany(),
    prisma.user.deleteMany(),
  ]);
});

afterAll(async () => {
  await prisma.$disconnect();
});
