declare const f2f: {
  new (): {
    simplef2f(value: string): string;
  };
};

const transliterator = new f2f();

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
