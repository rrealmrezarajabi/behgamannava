import { describe, it, expect, vi, beforeEach } from "vitest";
import { auth } from "@/shared/auth/auth";
import {
  InvalidImageError,
  optimizeUploadedImage,
} from "@/shared/images/optimize-uploaded-image";
import { saveFile } from "@/shared/storage/local-storage";
import { reportUnexpectedError } from "@/shared/errors/report-error";
import { POST } from "./route";

vi.mock("@/shared/auth/auth", () => ({
  auth: vi.fn(),
}));

vi.mock("@/shared/storage/local-storage", () => ({
  saveFile: vi.fn(),
}));

vi.mock("@/shared/images/optimize-uploaded-image", async (importOriginal) => {
  const actual =
    await importOriginal<
      typeof import("@/shared/images/optimize-uploaded-image")
    >();

  return {
    ...actual,
    optimizeUploadedImage: vi.fn(),
  };
});

vi.mock("@/shared/errors/report-error", () => ({
  reportUnexpectedError: vi.fn(),
}));

type Session = Awaited<ReturnType<typeof auth>>;
const authMock = vi.mocked(auth);
const optimizeUploadedImageMock = vi.mocked(optimizeUploadedImage);
const saveFileMock = vi.mocked(saveFile);
const reportUnexpectedErrorMock = vi.mocked(reportUnexpectedError);

const AUTHENTICATED_SESSION = {
  user: { id: "u1", name: "admin" },
} as unknown as Session;

function makeRequest(formData?: FormData) {
  return new Request("http://localhost/api/uploads", {
    method: "POST",
    body: formData,
  });
}

function makeFile(sizeBytes: number, type = "image/png", name = "test.png") {
  return new File([new Uint8Array(sizeBytes)], name, { type });
}

describe("POST /api/uploads", () => {
  beforeEach(() => {
    authMock.mockReset();
    optimizeUploadedImageMock.mockReset();
    optimizeUploadedImageMock.mockImplementation(async (buffer) => buffer);
    saveFileMock.mockReset();
    reportUnexpectedErrorMock.mockReset();
  });

  it("returns 401 UNAUTHORIZED for a guest and never touches storage", async () => {
    authMock.mockResolvedValue(null as unknown as Session);

    const formData = new FormData();
    formData.append("file", makeFile(1024));

    const response = await POST(makeRequest(formData));
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body).toEqual({
      success: false,
      code: "UNAUTHORIZED",
      message: "اجازه دسترسی ندارید",
    });
    expect(saveFileMock).not.toHaveBeenCalled();
  });

  it("returns and reports a safe 500 response when authentication fails", async () => {
    const authError = new Error("session store unavailable");
    authMock.mockRejectedValue(authError);

    const response = await POST(makeRequest());

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      success: false,
      code: "UNKNOWN_ERROR",
      message: "خطای غیرمنتظره‌ای رخ داد",
    });
    expect(reportUnexpectedErrorMock).toHaveBeenCalledExactlyOnceWith(
      authError,
    );
    expect(saveFileMock).not.toHaveBeenCalled();
  });

  it("returns 400 VALIDATION_ERROR when no file is present", async () => {
    authMock.mockResolvedValue(AUTHENTICATED_SESSION);

    const formData = new FormData();
    // no "file" field appended at all

    const response = await POST(makeRequest(formData));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.code).toBe("VALIDATION_ERROR");
    expect(saveFileMock).not.toHaveBeenCalled();
  });

  it("returns 400 VALIDATION_ERROR when the file field is not a File", async () => {
    authMock.mockResolvedValue(AUTHENTICATED_SESSION);

    const formData = new FormData();
    formData.append("file", "not-a-file");

    const response = await POST(makeRequest(formData));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body).toEqual({
      success: false,
      code: "VALIDATION_ERROR",
      message: "فایلی ارسال نشده است",
    });
    expect(saveFileMock).not.toHaveBeenCalled();
  });

  it("returns 400 VALIDATION_ERROR for a disallowed MIME type", async () => {
    authMock.mockResolvedValue(AUTHENTICATED_SESSION);

    const formData = new FormData();
    formData.append("file", makeFile(1024, "application/pdf", "test.pdf"));

    const response = await POST(makeRequest(formData));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.code).toBe("VALIDATION_ERROR");
    expect(body.message).toBe("فرمت فایل مجاز نیست");
    expect(saveFileMock).not.toHaveBeenCalled();
  });

  it("accepts a file exactly at the 5 MB boundary", async () => {
    authMock.mockResolvedValue(AUTHENTICATED_SESSION);
    saveFileMock.mockResolvedValue("generated-key.png");

    const exactlyFiveMb = 5 * 1024 * 1024;
    const formData = new FormData();
    formData.append("file", makeFile(exactlyFiveMb));

    const response = await POST(makeRequest(formData));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(saveFileMock).toHaveBeenCalledWith(
      expect.objectContaining({ length: exactlyFiveMb }),
      "image/webp",
    );
  });

  it("rejects a file one byte over the 5 MB boundary", async () => {
    authMock.mockResolvedValue(AUTHENTICATED_SESSION);

    const overFiveMb = 5 * 1024 * 1024 + 1;
    const formData = new FormData();
    formData.append("file", makeFile(overFiveMb));

    const response = await POST(makeRequest(formData));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.code).toBe("VALIDATION_ERROR");
    expect(body.message).toBe("حجم فایل نباید بیشتر از ۵ مگابایت باشد");
    expect(saveFileMock).not.toHaveBeenCalled();
  });

  it("saves a valid file and returns the generated imageKey", async () => {
    authMock.mockResolvedValue(AUTHENTICATED_SESSION);
    saveFileMock.mockResolvedValue("generated-key.png");

    const formData = new FormData();
    formData.append("file", makeFile(1024, "image/webp", "test.webp"));

    const response = await POST(makeRequest(formData));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      success: true,
      data: { imageKey: "generated-key.png" },
    });
    expect(saveFileMock).toHaveBeenCalledWith(expect.any(Buffer), "image/webp");
  });

  it("rejects content that cannot be decoded as an image", async () => {
    authMock.mockResolvedValue(AUTHENTICATED_SESSION);
    optimizeUploadedImageMock.mockRejectedValue(new InvalidImageError());

    const formData = new FormData();
    formData.append("file", makeFile(1024, "image/png", "fake.png"));

    const response = await POST(makeRequest(formData));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      success: false,
      code: "VALIDATION_ERROR",
      message: "فایل انتخاب‌شده تصویر معتبر و قابل پردازشی نیست",
    });
    expect(saveFileMock).not.toHaveBeenCalled();
    expect(reportUnexpectedErrorMock).not.toHaveBeenCalled();
  });

  it("returns 500 STORAGE_ERROR and reports the error when saving fails", async () => {
    authMock.mockResolvedValue(AUTHENTICATED_SESSION);
    const storageError = new Error("disk full");
    saveFileMock.mockRejectedValue(storageError);

    const formData = new FormData();
    formData.append("file", makeFile(1024));

    const response = await POST(makeRequest(formData));
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual({
      success: false,
      code: "STORAGE_ERROR",
      message: "ذخیره‌سازی فایل ناموفق بود",
    });
    expect(reportUnexpectedErrorMock).toHaveBeenCalledOnce();
    expect(reportUnexpectedErrorMock).toHaveBeenCalledWith(storageError);
  });
});
