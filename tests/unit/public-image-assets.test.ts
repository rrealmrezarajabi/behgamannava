import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sharp from "sharp";

const MAX_HERO_FILE_SIZE_BYTES = 150 * 1024;

describe("public image assets", () => {
  it("keeps the landing hero in a compact web format", async () => {
    const heroPath = path.resolve("public/hero-1.webp");
    const hero = await readFile(heroPath);
    const metadata = await sharp(hero).metadata();

    expect(metadata.format).toBe("webp");
    expect(metadata.width).toBeLessThanOrEqual(1920);
    expect(metadata.height).toBeLessThanOrEqual(1920);
    expect(hero.byteLength).toBeLessThanOrEqual(MAX_HERO_FILE_SIZE_BYTES);
  });
});
