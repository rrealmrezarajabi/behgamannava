import { afterAll, beforeAll, beforeEach, vi } from "vitest";
import { mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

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

const uploadDirectory = process.env.STORAGE_LOCAL_DIRECTORY;

if (!uploadDirectory) {
  throw new Error("Integration tests require STORAGE_LOCAL_DIRECTORY");
}

const resolvedUploadDirectory = path.resolve(uploadDirectory);
const resolvedTemporaryRoot = path.resolve(tmpdir());

if (
  !resolvedUploadDirectory.startsWith(resolvedTemporaryRoot + path.sep) ||
  !path.basename(resolvedUploadDirectory).startsWith("behgaman-")
) {
  throw new Error(
    `Refusing to use unsafe integration upload directory "${resolvedUploadDirectory}"`,
  );
}

vi.mock("server-only", () => ({}));

vi.mock("next/cache", () => ({
  unstable_cache: (fn: (...args: unknown[]) => unknown) => fn,
  revalidateTag: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("@/shared/errors/report-error", () => ({
  reportUnexpectedError: vi.fn(),
}));

beforeAll(async () => {
  await prisma.$connect();
  await mkdir(resolvedUploadDirectory, { recursive: true });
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

  await rm(resolvedUploadDirectory, { recursive: true, force: true });
  await mkdir(resolvedUploadDirectory, { recursive: true });
});

afterAll(async () => {
  await prisma.$disconnect();
  await rm(resolvedUploadDirectory, { recursive: true, force: true });
});
