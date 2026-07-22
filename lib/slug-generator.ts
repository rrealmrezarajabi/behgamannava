import F2F from "f2f";

const transliterator = new F2F();

export function generateSlug(name: string): string {
  const transliterated = transliterator.simplef2f(name);

  return transliterated
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
