import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  access,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

let temporaryRoot: string;
let uploadDirectory: string;

async function loadStorage(directory = uploadDirectory) {
  process.env.STORAGE_LOCAL_DIRECTORY = directory;
  process.env.STORAGE_PUBLIC_BASE_URL = "/test-uploads";
  vi.resetModules();

  return import("./local-storage");
}

describe("local storage", () => {
  beforeEach(async () => {
    temporaryRoot = await mkdtemp(path.join(tmpdir(), "behgaman-storage-"));
    uploadDirectory = path.join(temporaryRoot, "uploads");
  });

  afterEach(async () => {
    delete process.env.STORAGE_LOCAL_DIRECTORY;
    process.env.STORAGE_PUBLIC_BASE_URL = "/uploads";
    vi.resetModules();
    await rm(temporaryRoot, { recursive: true, force: true });
  });

  it.each([
    ["image/jpeg", "jpg"],
    ["image/png", "png"],
    ["image/webp", "webp"],
  ])(
    "saves %s bytes under an opaque UUID key with a .%s extension",
    async (mimeType, extension) => {
      const { saveFile } = await loadStorage();
      const contents = Buffer.from([0, 1, 2, 3, 254, 255]);

      const key = await saveFile(contents, mimeType);
      const [uuid, actualExtension] = key.split(".");

      expect(uuid).toMatch(UUID_PATTERN);
      expect(actualExtension).toBe(extension);
      await expect(readFile(path.join(uploadDirectory, key))).resolves.toEqual(
        contents,
      );
    },
  );

  it("rejects an unsupported MIME type without creating the upload directory", async () => {
    const { saveFile } = await loadStorage();

    await expect(
      saveFile(Buffer.from("not-an-image"), "application/pdf"),
    ).rejects.toMatchObject({
      code: "STORAGE_ERROR",
      message: "نوع فایل پشتیبانی نمی‌شود",
    });
    await expect(access(uploadDirectory)).rejects.toMatchObject({
      code: "ENOENT",
    });
  });

  it("creates the upload directory and removes a stored file", async () => {
    const { deleteFile, saveFile } = await loadStorage();
    const key = await saveFile(Buffer.from("image"), "image/png");
    const filePath = path.join(uploadDirectory, key);

    await expect(access(filePath)).resolves.toBeUndefined();
    await expect(deleteFile(key)).resolves.toBeUndefined();
    await expect(access(filePath)).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("treats deletion of an already missing file as a successful no-op", async () => {
    const { deleteFile } = await loadStorage();

    await expect(deleteFile("missing-file.png")).resolves.toBeUndefined();
  });

  it.each(["../outside.png", "nested/../../outside.png"])(
    "rejects a traversal key: %s",
    async (key) => {
      const outsideFile = path.join(temporaryRoot, "outside.png");
      await writeFile(outsideFile, "must remain");
      const { deleteFile } = await loadStorage();

      await expect(deleteFile(key)).rejects.toMatchObject({
        code: "STORAGE_ERROR",
        message: "مسیر فایل نامعتبر است",
      });
      await expect(readFile(outsideFile, "utf8")).resolves.toBe("must remain");
    },
  );

  it("rejects an absolute key outside the upload directory", async () => {
    const outsideFile = path.join(temporaryRoot, "absolute-outside.png");
    await writeFile(outsideFile, "must remain");
    const { deleteFile } = await loadStorage();

    await expect(deleteFile(outsideFile)).rejects.toMatchObject({
      code: "STORAGE_ERROR",
      message: "مسیر فایل نامعتبر است",
    });
    await expect(readFile(outsideFile, "utf8")).resolves.toBe("must remain");
  });

  it("maps directory creation/write failures to StorageError", async () => {
    const blockedUploadPath = path.join(temporaryRoot, "not-a-directory");
    await writeFile(blockedUploadPath, "blocking file");
    const { saveFile } = await loadStorage(blockedUploadPath);

    await expect(
      saveFile(Buffer.from("image"), "image/png"),
    ).rejects.toMatchObject({
      code: "STORAGE_ERROR",
      message: "ذخیره‌سازی فایل ناموفق بود",
      cause: expect.any(Error),
    });
  });

  it("maps non-ENOENT unlink failures to StorageError", async () => {
    await mkdir(path.join(uploadDirectory, "directory-key"), {
      recursive: true,
    });
    const { deleteFile } = await loadStorage();

    await expect(deleteFile("directory-key")).rejects.toMatchObject({
      code: "STORAGE_ERROR",
      message: "حذف فایل ناموفق بود",
      cause: expect.any(Error),
    });
  });

  it("builds a public URL without exposing the filesystem directory", async () => {
    const { getPublicUrl } = await loadStorage();

    expect(getPublicUrl("opaque-key.webp")).toBe(
      "/test-uploads/opaque-key.webp",
    );
  });

  it("reads a stored file with its trusted content type", async () => {
    const { readStoredFile, saveFile } = await loadStorage();
    const contents = Buffer.from([1, 2, 3, 4]);
    const key = await saveFile(contents, "image/webp");

    await expect(readStoredFile(key)).resolves.toEqual({
      contents: Uint8Array.from(contents).buffer,
      contentType: "image/webp",
    });
  });

  it("returns null for missing or unsupported public files", async () => {
    const { readStoredFile } = await loadStorage();

    await expect(readStoredFile("missing.png")).resolves.toBeNull();
    await expect(readStoredFile("document.svg")).resolves.toBeNull();
  });

  it("rejects traversal while reading a stored file", async () => {
    const { readStoredFile } = await loadStorage();

    await expect(readStoredFile("../outside.png")).rejects.toMatchObject({
      code: "STORAGE_ERROR",
      message: "مسیر فایل نامعتبر است",
    });
  });
});
