import path from "node:path";
import { rm, mkdir } from "node:fs/promises";

import bcrypt from "bcrypt";

import { PrismaClient } from "../../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("E2E tests require DATABASE_URL.");
}

const databaseName = new URL(databaseUrl).pathname.slice(1).toLowerCase();

if (!databaseName.includes("test")) {
  throw new Error(
    `Refusing to prepare a non-test database named "${databaseName}".`,
  );
}

function requiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`E2E tests require ${name}.`);
  }

  return value;
}

const username = requiredEnv("ADMIN_USERNAME");
const password = requiredEnv("ADMIN_PASSWORD");

const uploadDirectory = process.env.STORAGE_LOCAL_DIRECTORY;
const expectedUploadDirectory = path.resolve("public/uploads/e2e");

if (!uploadDirectory || path.resolve(uploadDirectory) !== expectedUploadDirectory) {
  throw new Error(
    `Refusing to clear an unsafe E2E upload directory: "${uploadDirectory}".`,
  );
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

async function main() {
  try {
    await prisma.$transaction([
      prisma.product.deleteMany(),
      prisma.category.deleteMany(),
      prisma.service.deleteMany(),
      prisma.contactMessage.deleteMany(),
      prisma.user.deleteMany(),
    ]);

    await prisma.user.create({
      data: {
        username,
        passwordHash: await bcrypt.hash(password, 4),
      },
    });

    await rm(expectedUploadDirectory, { recursive: true, force: true });
    await mkdir(expectedUploadDirectory, { recursive: true });
  } finally {
    await prisma.$disconnect();
  }
}

void main();
