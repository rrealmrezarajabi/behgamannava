import { describe, it, expect } from "vitest";
import { generateSlug } from "./slug-generator";

describe("generateSlug", () => {
  it("transliterates a single Persian word to lowercase Latin", () => {
    expect(generateSlug("سلام")).toBe("salam");
  });

  it("preserves Persian word boundaries with hyphens", () => {
    expect(generateSlug("سلام دنیا")).toBe("salam-dania");
    expect(generateSlug("کفش ورزشی مردانه")).toBe(
      "kafsh-varzshi-mardanh",
    );
  });

  it("trims leading/trailing surrounding whitespace", () => {
    expect(generateSlug("  سلام  ")).toBe("salam");
  });

  it("preserves Latin words and ASCII digits", () => {
    expect(generateSlug("Hello World")).toBe("hello-world");
    expect(generateSlug("Product 123")).toBe("product-123");
  });

  it("normalizes Persian and Arabic digits to ASCII", () => {
    expect(generateSlug("۱۲۳")).toBe("123");
    expect(generateSlug("١٢٣")).toBe("123");
  });

  it("returns an empty string for empty or whitespace-only input", () => {
    expect(generateSlug("")).toBe("");
    expect(generateSlug("   ")).toBe("");
  });

  it("uses punctuation as a word separator", () => {
    expect(generateSlug("پیراهن-آبی")).toBe("pirahn-abi");
  });

  it("drops non-Persian characters mixed into Persian text", () => {
    expect(generateSlug("کالای @#$ خاص")).toBe("kalay-khas");
  });

  it("supports mixed Persian and Latin input", () => {
    expect(generateSlug("محصول HP 123")).toBe("mahsol-hp-123");
  });
});
