import "server-only";

import sharp from "sharp";

const MAX_INPUT_PIXELS = 40_000_000;
const MAX_IMAGE_DIMENSION = 1920;
const PROCESSING_TIMEOUT_SECONDS = 10;
const WEBP_QUALITY = 80;

export const OPTIMIZED_IMAGE_MIME_TYPE = "image/webp";

export class InvalidImageError extends Error {
  constructor(cause?: unknown) {
    super("فایل انتخاب‌شده تصویر معتبر و قابل پردازشی نیست", { cause });
    this.name = "InvalidImageError";
  }
}

/**
 * Decodes untrusted uploads with a pixel limit, strips metadata, applies EXIF
 * orientation, bounds the dimensions, and emits one predictable web format.
 */
export async function optimizeUploadedImage(input: Buffer): Promise<Buffer> {
  try {
    return await sharp(input, {
      failOn: "warning",
      limitInputPixels: MAX_INPUT_PIXELS,
      animated: false,
    })
      .timeout({ seconds: PROCESSING_TIMEOUT_SECONDS })
      .rotate()
      .resize({
        width: MAX_IMAGE_DIMENSION,
        height: MAX_IMAGE_DIMENSION,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({
        quality: WEBP_QUALITY,
        effort: 4,
        smartSubsample: true,
      })
      .toBuffer();
  } catch (error) {
    throw new InvalidImageError(error);
  }
}
