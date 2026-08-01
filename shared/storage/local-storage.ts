import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import { StorageError } from "@/shared/errors";

const UPLOAD_DIRECTORY = path.resolve(
  /* turbopackIgnore: true */
  process.env.STORAGE_LOCAL_DIRECTORY ?? "./storage/uploads",
);

const PUBLIC_BASE_URL = process.env.STORAGE_PUBLIC_BASE_URL ?? "/uploads";

const MIME_TO_EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const EXTENSION_TO_MIME: Record<string, string> = Object.fromEntries(
  Object.entries(MIME_TO_EXTENSION).map(([mimeType, extension]) => [
    extension,
    mimeType,
  ]),
);

export type StoredFile = {
  contents: ArrayBuffer;
  contentType: string;
};

/**
 * Resolves a storage key to an absolute filesystem path, guaranteeing the
 * result stays inside UPLOAD_DIRECTORY. Throws if the resolved path would
 * escape the upload directory (path traversal protection).
 */
function resolveSafePath(key: string): string {
  const resolved = path.resolve(UPLOAD_DIRECTORY, key);

  if (
    resolved !== UPLOAD_DIRECTORY &&
    !resolved.startsWith(UPLOAD_DIRECTORY + path.sep)
  ) {
    throw new StorageError("مسیر فایل نامعتبر است");
  }

  return resolved;
}

/**
 * Generates a server-controlled, collision-resistant storage key.
 * Never derived from the original filename.
 */
function generateKey(mimeType: string): string {
  const extension = MIME_TO_EXTENSION[mimeType];

  if (!extension) {
    throw new StorageError("نوع فایل پشتیبانی نمی‌شود");
  }

  return `${randomUUID()}.${extension}`;
}

export async function saveFile(
  buffer: Buffer,
  mimeType: string,
): Promise<string> {
  const key = generateKey(mimeType);
  const filePath = resolveSafePath(key);

  try {
    await mkdir(UPLOAD_DIRECTORY, { recursive: true });
    await writeFile(filePath, buffer, { mode: 0o644 });
  } catch (error) {
    throw new StorageError("ذخیره‌سازی فایل ناموفق بود", { cause: error });
  }

  return key;
}

export async function deleteFile(key: string): Promise<void> {
  const filePath = resolveSafePath(key);

  try {
    await unlink(filePath);
  } catch (error) {
    const isNotFound =
      error instanceof Error &&
      "code" in error &&
      (error as NodeJS.ErrnoException).code === "ENOENT";

    if (!isNotFound) {
      throw new StorageError("حذف فایل ناموفق بود", { cause: error });
    }
  }
}

export async function readStoredFile(key: string): Promise<StoredFile | null> {
  const extension = path.extname(key).slice(1).toLowerCase();
  const contentType = EXTENSION_TO_MIME[extension];

  if (!contentType) return null;

  const filePath = resolveSafePath(key);

  try {
    const contents = await readFile(/* turbopackIgnore: true */ filePath);

    return {
      contents: Uint8Array.from(contents).buffer,
      contentType,
    };
  } catch (error) {
    const isNotFound =
      error instanceof Error &&
      "code" in error &&
      (error as NodeJS.ErrnoException).code === "ENOENT";

    if (isNotFound) return null;

    throw new StorageError("خواندن فایل ناموفق بود", { cause: error });
  }
}

export function getPublicUrl(key: string): string {
  return `${PUBLIC_BASE_URL}/${key}`;
}
