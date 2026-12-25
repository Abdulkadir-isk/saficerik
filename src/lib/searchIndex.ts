import { normalizeInciKey } from "./normalize";

/**
 * Türkçe karakter (İ/I/ı/i) duyarlı ortak arama indeksi üretir.
 * Sözlük ve katalog aramalarında tekrarlanan normalize+Map kalıbını tekilleştirir.
 */
export function createHaystackIndex<T>(
  items: readonly T[],
  getKey: (item: T) => string,
  getSearchText: (item: T) => string
): Map<string, string> {
  const index = new Map<string, string>();
  for (const item of items) {
    index.set(getKey(item), normalizeInciKey(getSearchText(item)));
  }
  return index;
}
