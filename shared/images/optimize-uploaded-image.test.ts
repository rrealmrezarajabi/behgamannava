import { describe, expect, it } from "vitest";
import sharp from "sharp";

import {
  InvalidImageError,
  optimizeUploadedImage,
} from "./optimize-uploaded-image";

describe("optimizeUploadedImage", () => {
  it("converts a large image to bounded WebP output", async () => {
    const input = await sharp({
      create: {
        width: 3000,
        height: 2000,
        channels: 3,
        background: "#8b5cf6",
      },
    })
      .png()
      .toBuffer();

    const output = await optimizeUploadedImage(input);
    const metadata = await sharp(output).metadata();

    expect(metadata.format).toBe("webp");
    expect(metadata.width).toBe(1920);
    expect(metadata.height).toBe(1280);
    expect(metadata.exif).toBeUndefined();
  });

  it("does not enlarge an image that is already within the limit", async () => {
    const input = await sharp({
      create: {
        width: 640,
        height: 480,
        channels: 4,
        background: { r: 139, g: 92, b: 246, alpha: 0.5 },
      },
    })
      .png()
      .toBuffer();

    const output = await optimizeUploadedImage(input);
    const metadata = await sharp(output).metadata();

    expect(metadata.width).toBe(640);
    expect(metadata.height).toBe(480);
    expect(metadata.hasAlpha).toBe(true);
  });

  it("rejects bytes that are not a decodable image", async () => {
    await expect(
      optimizeUploadedImage(Buffer.from("not an image")),
    ).rejects.toBeInstanceOf(InvalidImageError);
  });
});
