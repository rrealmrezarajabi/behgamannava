import { describe, it, expect } from "vitest";
import { generateSlug } from "./slug-generator";

describe("generateSlug", () => {
  it("transliterates a single Persian word to lowercase Latin", () => {
    expect(generateSlug("سلام")).toBe("salam");
  });

  it("glues multiple Persian words together with NO separating hyphen", () => {
    // f2f's transliteration strips whitespace before generateSlug's own
    // whitespace-to-hyphen logic ever runs, so words end up concatenated.
    // This documents current behavior; if word-separation is actually
    // desired, this is the test to change once the fix is made.
    expect(generateSlug("سلام دنیا")).toBe("salamdnia");
    expect(generateSlug("کفش ورزشی مردانه")).toBe("kafshorzshimrdanh");
  });

  it("trims leading/trailing surrounding whitespace", () => {
    expect(generateSlug("  سلام  ")).toBe("salam");
  });

  it("returns an empty string for purely non-Persian (Latin) input", () => {
    expect(generateSlug("Hello World")).toBe("");
    expect(generateSlug("Product 123")).toBe("");
  });

  it("returns an empty string for Persian digits", () => {
    expect(generateSlug("۱۲۳")).toBe("");
  });

  it("returns an empty string for empty or whitespace-only input", () => {
    expect(generateSlug("")).toBe("");
    expect(generateSlug("   ")).toBe("");
  });

  it("drops a hyphen typed between Persian words instead of preserving it", () => {
    expect(generateSlug("پیراهن-آبی")).toBe("pirahnabi");
  });

  it("drops non-Persian characters mixed into Persian text", () => {
    expect(generateSlug("کالای @#$ خاص")).toBe("kalaykhas");
  });
});
