import F2F from "f2f";

const transliterator = new F2F();

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function normalizeDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const persianIndex = PERSIAN_DIGITS.indexOf(digit);

    if (persianIndex >= 0) {
      return String(persianIndex);
    }

    return String(ARABIC_DIGITS.indexOf(digit));
  });
}

export function generateSlug(name: string): string {
  const normalized = normalizeDigits(name)
    .normalize("NFKC")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک");

  const tokens = normalized.match(/[a-zA-Z0-9]+|[\u0600-\u06FF]+/g) ?? [];

  return tokens
    .map((token) =>
      /[\u0600-\u06FF]/.test(token)
        ? transliterator.simplef2f(token)
        : token.toLowerCase(),
    )
    .filter(Boolean)
    .join("-");
}
